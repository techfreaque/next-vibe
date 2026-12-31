/**
 * E2E: "Save & Use" in the settings of a skill the user is not on.
 *
 * It must save the form first and switch to the skill only after the save went
 * through. Until 2026-12-27 it only switched: the edited context memory budget
 * (and model, prompt, tools) was dropped without a word.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import {
  getTourSelector,
  TOUR_DATA_ATTRS,
} from "../../ai-stream/stream/widget/chat-ui/data-attrs";
import { chatSettings } from "../../chat/settings/db";
import { scopedTranslation as settingsT } from "../../chat/settings/i18n";
import { ChatSettingsRepository } from "../../chat/settings/repository";
import { suppressOnboarding } from "../../chat/testing/e2e-seed";
import { DEFAULT_SKILLS } from "../config";
import { scopedTranslation as favoriteT } from "./[id]/i18n";
import { chatFavorites } from "./db";
import { scopedTranslation as favoritesT } from "./i18n";

const SKILL_ID = "devils-advocate";
const VARIANT_ID =
  DEFAULT_SKILLS.find((skill) => skill.id === SKILL_ID)?.variants[0]?.id ?? "";
const SLUG = "save-and-use";
/** The mode the customer is on. */
const OTHER = "coder";
const logger = createEndpointLogger(false, defaultLocale);
const picker = getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR);
const READY_TIMEOUT_MS = 30_000;
const TEST_TIMEOUT_MS = 240_000;

const VIEWS: { locale: CountryLanguage; width: number; height: number }[] = [
  { locale: "en-US", width: 1280, height: 900 },
  { locale: "en-US", width: 390, height: 844 },
  { locale: "de-DE", width: 1280, height: 900 },
  { locale: "de-DE", width: 390, height: 844 },
];

/** A customer on another mode who has one more skill with default settings. */
async function setup({
  loginAs,
  cleanup,
  context,
}: Pick<E2EFixtures, "loginAs" | "cleanup" | "context">): Promise<string> {
  const customer = await createE2ECreditUser("save-and-use", 0);
  cleanup(customer.remove);
  await loginAs(customer.user);
  await suppressOnboarding(context);
  await db.insert(chatFavorites).values([
    { userId: customer.user.id, slug: OTHER, skillId: OTHER, position: 0 },
    {
      userId: customer.user.id,
      slug: SLUG,
      skillId: SKILL_ID,
      variantId: VARIANT_ID,
      position: 1,
    },
  ]);
  const active = await ChatSettingsRepository.upsertSettings(
    { activeFavoriteId: OTHER, selectedSkill: OTHER },
    customer.user,
    logger,
    settingsT.scopedT(defaultLocale).t,
    defaultLocale,
  );
  expect(active.success).toBe(true);
  return customer.user.id;
}

async function storedBudget(userId: string): Promise<number | null> {
  const [row] = await db
    .select({ compactTrigger: chatFavorites.compactTrigger })
    .from(chatFavorites)
    .where(and(eq(chatFavorites.userId, userId), eq(chatFavorites.slug, SLUG)));
  return row?.compactTrigger ?? null;
}

async function activeFavorite(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ activeFavoriteId: chatSettings.activeFavoriteId })
    .from(chatSettings)
    .where(eq(chatSettings.userId, userId));
  return row?.activeFavoriteId ?? null;
}

/** Waits until the skill is the active one (bun has no expect.poll). */
async function expectActive(userId: string): Promise<void> {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline && (await activeFavorite(userId)) !== SLUG) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 200);
    });
  }
  expect(await activeFavorite(userId)).toBe(SLUG);
}

/** Model picker > Options > Edit on the skill; resolves with the budget the slider shows. */
async function openSettings(
  { page, gotoReady }: Pick<E2EFixtures, "page" | "gotoReady">,
  locale: CountryLanguage,
): Promise<string> {
  const { t } = favoritesT.scopedT(locale);
  const open = page.locator(`${picker}:enabled`).first();
  await gotoReady(
    "/threads/private/new",
    async () => {
      // The sidebar chatReady() waits for is not mounted on phones.
      await page.locator("[data-hydrated]").first().waitFor({
        state: "attached",
        timeout: READY_TIMEOUT_MS,
      });
      await open.waitFor({ state: "visible", timeout: READY_TIMEOUT_MS });
    },
    locale,
  );
  await open.click();
  const row = page.locator(`[data-favorite-row="${SLUG}"]`);
  // Other agents' edits reload modules on Atlas and can drop the click
  for (let attempt = 0; attempt < 3; attempt++) {
    await row.hover();
    await row.getByRole("button", { name: t("get.actions.menu") }).click();
    await page.getByRole("menuitem", { name: t("get.actions.edit") }).click();
    const left = await row
      .waitFor({ state: "hidden", timeout: READY_TIMEOUT_MS / 2 })
      .then(() => true)
      .catch(() => false);
    if (left) {
      break;
    }
  }
  // The form comes with the stored values, never with defaults first
  const slider = page.getByRole("slider").first();
  await slider.waitFor({ state: "visible", timeout: READY_TIMEOUT_MS });
  return (await slider.getAttribute("aria-valuenow")) ?? "";
}

async function lowerBudget(page: Page, from: string): Promise<number> {
  const slider = page.getByRole("slider").first();
  await slider.focus();
  await slider.press("ArrowLeft");
  await slider.press("ArrowLeft");
  const value = (await slider.getAttribute("aria-valuenow")) ?? "";
  expect(value).not.toBe(from);
  return Number(value);
}

/** Every write to the favorite and to the chat settings, in order. */
function recordWrites(page: Page): string[] {
  const writes: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (
      request.method() === "PATCH" &&
      pathname.endsWith(`/skills/favorites/${SLUG}`)
    ) {
      writes.push("save");
    }
    if (request.method() === "POST" && pathname.endsWith("/chat/settings")) {
      writes.push("use");
    }
  });
  return writes;
}

describe("E2E: Save & Use", () => {
  const e2e = useE2E("agent/skills/save-and-use");

  for (const { locale, width, height } of VIEWS) {
    const { t } = favoriteT.scopedT(locale);
    const button = (page: Page): ReturnType<Page["getByRole"]> =>
      page.getByRole("button", { name: t("patch.saveAndUseButton.label") });

    e2e.it(
      `saves once, then switches (${locale}, ${width}px)`,
      async (fixtures) => {
        const { page } = fixtures;
        await page.setViewportSize({ width, height });
        const userId = await setup(fixtures);
        const before = await openSettings(fixtures, locale);
        const budget = await lowerBudget(page, before);
        const writes = recordWrites(page);

        await button(page).dblclick();

        await expectActive(userId);
        expect(await storedBudget(userId)).toBe(budget);
        expect(writes).toEqual(["save", "use"]);

        // Reload: the form shows what was saved.
        expect(await openSettings(fixtures, locale)).toBe(String(budget));
      },
      TEST_TIMEOUT_MS,
    );

    e2e.it(
      `keeps the form open and switches nothing when saving fails (${locale}, ${width}px)`,
      async (fixtures) => {
        const { page } = fixtures;
        await page.setViewportSize({ width, height });
        const userId = await setup(fixtures);
        const before = await openSettings(fixtures, locale);
        const budget = await lowerBudget(page, before);
        const writes = recordWrites(page);
        const isSave = (url: URL): boolean =>
          url.pathname.endsWith(`/skills/favorites/${SLUG}`);
        await page.route(isSave, (route) =>
          route.request().method() === "PATCH"
            ? route.fulfill({
                status: 500,
                json: {
                  success: false,
                  message: "Test: save refused",
                  errorType: {
                    errorKey: "errorTypes.internal_error",
                    errorCode: 500,
                  },
                },
              })
            : route.continue(),
        );

        await button(page).click();

        const message = page.getByText(t("patch.saveAndUseButton.notSaved"));
        await message.waitFor({ state: "visible", timeout: READY_TIMEOUT_MS });
        const box = await message.boundingBox();
        expect(box && box.y >= 0 && box.y + box.height <= height).toBe(true);
        expect(
          await page.getByRole("slider").first().getAttribute("aria-valuenow"),
        ).toBe(String(budget));
        expect(writes).toEqual(["save"]);
        expect(await storedBudget(userId)).toBeNull();
        expect(await activeFavorite(userId)).toBe(OTHER);

        // The same button saves once the server accepts it again.
        await page.unroute(isSave);
        await button(page).click();
        await expectActive(userId);
        expect(await storedBudget(userId)).toBe(budget);
      },
      TEST_TIMEOUT_MS,
    );
  }

  e2e.it(
    "shows the settings only once they are loaded, and offers a retry",
    async (fixtures) => {
      const { page } = fixtures;
      const userId = await setup(fixtures);
      const stored = 20_000;
      await db
        .update(chatFavorites)
        .set({ compactTrigger: stored })
        .where(
          and(eq(chatFavorites.userId, userId), eq(chatFavorites.slug, SLUG)),
        );
      // Every value the budget slider ever shows
      await page.addInitScript(() => {
        const seen: string[] = [];
        new MutationObserver(() => {
          const slider = document.querySelector('[role="slider"]');
          const value = slider?.getAttribute("aria-valuenow");
          if (
            slider &&
            value &&
            seen.at(-1) !== value &&
            getComputedStyle(slider).visibility === "visible"
          ) {
            seen.push(value);
            document.body.dataset.seenBudgets = seen.join(",");
          }
        }).observe(document, {
          attributes: true,
          childList: true,
          subtree: true,
        });
      });
      const { t: tFavorites } = favoritesT.scopedT("en-US");
      const menu = tFavorites("get.actions.menu");
      const edit = tFavorites("get.actions.edit");
      let reads = 0;
      await page.route(
        (url) => url.pathname.endsWith(`/skills/favorites/${SLUG}`),
        async (route) => {
          reads += 1;
          if (reads > 1) {
            await route.continue();
            return;
          }
          await new Promise<void>((resolve) => {
            setTimeout(resolve, 1_500);
          });
          await route.fulfill({
            status: 500,
            json: {
              success: false,
              message: "Test: read refused",
              errorType: {
                errorKey: "errorTypes.internal_error",
                errorCode: 500,
              },
            },
          });
        },
      );
      const opened = openSettings(fixtures, "en-US");
      await page.getByText("Test: read refused").first().waitFor();
      expect(await page.getByRole("slider").count()).toBe(0);
      // The unseen form already has its place: nothing jumps when it appears
      const sliderTop = async (): Promise<number> =>
        Math.round(
          (await page.locator('[role="slider"]').first().boundingBox())?.y ?? 0,
        );
      const topBefore = await sliderTop();
      await page.getByRole("button", { name: "Try again" }).click();
      expect(await opened).toBe(String(stored));
      expect(await sliderTop()).toBe(topBefore);
      expect(
        await page.evaluate(() => document.body.dataset.seenBudgets ?? ""),
      ).toBe(String(stored));

      // Opened again the values are in the cache: no loading notice in between
      await page.evaluate(() => {
        new MutationObserver(() => {
          for (const notice of document.querySelectorAll("output")) {
            if (notice.textContent === "Loading") {
              document.body.dataset.seenLoading = "yes";
            }
          }
        }).observe(document, { childList: true, subtree: true });
      });
      await page
        .getByText(favoriteT.scopedT("en-US").t("patch.container.title"), {
          exact: true,
        })
        .locator("..")
        .getByRole("button")
        .first()
        .click();
      const row = page.locator(`[data-favorite-row="${SLUG}"]`);
      await row.hover();
      await row.getByRole("button", { name: menu }).click();
      await page.getByRole("menuitem", { name: edit }).click();
      const slider = page.getByRole("slider").first();
      await slider.waitFor({ state: "visible", timeout: READY_TIMEOUT_MS });
      expect(await slider.getAttribute("aria-valuenow")).toBe(String(stored));
      expect(
        await page.evaluate(() => document.body.dataset.seenLoading ?? ""),
      ).toBe("");
    },
    TEST_TIMEOUT_MS,
  );
});
