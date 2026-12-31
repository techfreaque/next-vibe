/**
 * E2E: the memory switch of a favorite, used as a person does.
 *
 * Off locks everything that says memory (Cortex tools, the composer's Cortex
 * button) and the memory budget; the conversation length stays usable and
 * limits that budget without changing the stored choice. On brings the old values
 * back. MEMORY_SWITCH_SHOTS=<folder> saves pictures of every state,
 * MEMORY_SWITCH_LOCALES=hi-IN,fr-FR runs other languages.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { mkdirSync } from "node:fs";

import { and, eq } from "drizzle-orm";
import {
  type CountryLanguage,
  CountryLanguageValues,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { scopedTranslation as toolsT } from "next-vibe/help-tool/shell/i18n";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Locator, Page } from "playwright";
import { describe, expect } from "vitest";

import { ChatModelId } from "../../ai-stream/models";
import {
  getTourSelector,
  TOUR_DATA_ATTRS,
} from "../../ai-stream/stream/widget/chat-ui/data-attrs";
import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import { STORAGE_KEYS } from "../../chat/constants";
import { scopedTranslation as settingsT } from "../../chat/settings/i18n";
import { ChatSettingsRepository } from "../../chat/settings/repository";
import { suppressOnboarding } from "../../chat/testing/e2e-seed";
import { scopedTranslation as cortexT } from "../../cortex/i18n";
import { ModelSelectionType } from "../enum";
import { scopedTranslation as editorT } from "./[id]/i18n";
import { chatFavorites } from "./db";
import { scopedTranslation as favoritesT } from "./i18n";

const SLUG = "memory-switch";
const READY_MS = 30_000;
const TEST_MS = 240_000;
const SHOTS = process.env["MEMORY_SWITCH_SHOTS"];
const ASKED = process.env["MEMORY_SWITCH_LOCALES"]?.split(",");
const LOCALES = ASKED
  ? Object.values(CountryLanguageValues).filter((locale) => ASKED.includes(locale))
  : [defaultLocale, "de-DE" as const, "pl-PL" as const];
const logger = createEndpointLogger(false, defaultLocale);

const SIZES = [
  { size: "phone", width: 390, height: 844 },
  { size: "desktop", width: 1920, height: 1080 },
] as const;

/** One picture per theme. */
async function shoot(page: Page, name: string): Promise<void> {
  if (!SHOTS) {
    return;
  }
  mkdirSync(SHOTS, { recursive: true });
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((dark) => {
      document.documentElement.classList.toggle("dark", dark);
    }, theme === "dark");
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/${name}-${theme}.png` });
  }
}

/** Puts the row in the middle, so its neighbours are in the picture. */
async function center(row: Locator): Promise<void> {
  await row.evaluate((element) => element.scrollIntoView({ block: "center" }));
}

describe("E2E: memory switch of a favorite", () => {
  const e2e = useE2E("agent/skills/memory-switch");

  for (const { locale, size, width, height } of LOCALES.flatMap((locale) =>
    SIZES.map((screen) => ({ locale, ...screen })),
  )) {
    e2e.it(
      `off locks what says memory, on brings it back (${locale} ${size})`,
      async ({ page, context, loginAs, cleanup, gotoReady }) => {
        const { t } = editorT.scopedT(locale);
        const { t: tList } = favoritesT.scopedT(locale);
        const { t: tTools } = toolsT.scopedT(locale);
        const { t: tCortex } = cortexT.scopedT(locale);
        const { t: tSettings } = settingsT.scopedT(locale);
        await page.setViewportSize({ width, height });
        const customer = await createE2ECreditUser("memory-switch", 0);
        cleanup(customer.remove);
        await loginAs(customer.user);
        await suppressOnboarding(context);
        const userId = customer.user.id;
        const before = {
          compactTrigger: 60_000,
          deniedTools: [
            { toolId: "cortex-read", requiresConfirmation: false },
          ],
        };
        await db.insert(chatFavorites).values({
          userId,
          slug: SLUG,
          skillId: "coder",
          position: 0,
          ...before,
        });
        const active = await ChatSettingsRepository.upsertSettings(
          { activeFavoriteId: SLUG, selectedSkill: "coder" },
          customer.user,
          logger,
          settingsT.scopedT(defaultLocale).t,
          defaultLocale,
        );
        expect(active.success).toBe(true);

        const selector = page
          .locator(`${getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR)}:enabled`)
          .first();
        const memory = page.getByRole("switch", {
          name: t("patch.memoryEnabled.label"),
          exact: true,
        });
        const length = page.getByRole("slider").nth(0);
        const budget = page.getByRole("slider").nth(1);
        const used = (tokens: number): Promise<void> =>
          page
            .locator(`[role="slider"][aria-valuenow="${tokens}"]`)
            .waitFor({ state: "visible", timeout: READY_MS });
        const reset = page.getByRole("button", {
          name: tSettings("post.conversationLength.resetToDefault").split(
            " ({value})",
          )[0],
        });
        const number = (tokens: number): string =>
          new Intl.NumberFormat(toIntlLocale(locale)).format(tokens);
        const open = async (): Promise<void> => {
          await selector.click();
          const row = page.locator(`[data-favorite-row="${SLUG}"]`);
          await row.waitFor({ state: "visible", timeout: READY_MS });
          await row.hover();
          await row
            .getByRole("button", { name: tList("get.actions.menu") })
            .click();
          await page
            .getByRole("menuitem", { name: tList("get.actions.edit") })
            .click();
          await memory.waitFor({ state: "visible", timeout: READY_MS });
          await page.waitForTimeout(500);
        };
        const save = async (): Promise<void> => {
          const saved = page.waitForResponse(
            (response) =>
              response.request().method() === "PATCH" &&
              new URL(response.url()).pathname.endsWith(
                `/skills/favorites/${SLUG}`,
              ),
          );
          await page
            .getByRole("button", {
              name: t("patch.saveButton.label"),
              exact: true,
            })
            .click();
          expect((await saved).ok()).toBe(true);
        };
        const stored = async (): Promise<
          typeof chatFavorites.$inferSelect | undefined
        > =>
          (
            await db
              .select()
              .from(chatFavorites)
              .where(
                and(
                  eq(chatFavorites.userId, userId),
                  eq(chatFavorites.slug, SLUG),
                ),
              )
          )[0];
        // Without a title: it does not open. The saved favorite reaches the
        // composer with its next read.
        const cortexOff = (): Locator =>
          page
            .locator("button:not([title])")
            .filter({ hasText: tCortex("button.label") })
            .last();

        const load = (): Promise<void> =>
          gotoReady(
            "/threads/private/new",
            async () => {
              await page.locator("[data-hydrated]").first().waitFor({
                state: "attached",
                timeout: READY_MS,
              });
              await selector.waitFor({ state: "visible", timeout: READY_MS });
            },
            locale,
          );
        await load();
        await open();
        await center(budget);
        expect(await memory.getAttribute("aria-checked")).toBe("true");
        // 60,000 of conversation leave 10,000 for memory: the default fits.
        await used(7_500);
        await shoot(page, `${locale}-${size}-1-on`);
        await center(length);
        await shoot(page, `${locale}-${size}-0-length`);
        await center(budget);
        await budget.press("Home");
        await used(500);
        await page
          .getByText(tCortex("memoryBudget.start", { notes: "4" }))
          .waitFor();
        await center(budget);
        await shoot(page, `${locale}-${size}-2-small`);
        // The conversation length first, the memory second.
        await reset.nth(1).click();
        await used(7_500);
        await center(budget);
        await shoot(page, `${locale}-${size}-3-reset`);

        // A longer conversation has room for more memory at once.
        await reset.first().click();
        await budget.press("End");
        await used(45_000);
        await center(budget);
        await shoot(page, `${locale}-${size}-4-large`);
        // A shorter one takes it back and says so; the choice stays.
        const limited = page.getByText(
          tCortex("memoryBudget.limited", {
            used: number(10_200),
            chosen: number(45_000),
          }),
        );
        await length.press("Home");
        await used(500);
        for (let step = 0; step < 6; step++) {
          await length.press("PageUp");
        }
        await used(10_200);
        await limited.waitFor();
        await center(budget);
        await shoot(page, `${locale}-${size}-5-limited`);
        await reset.first().click();
        await used(45_000);
        await limited.waitFor({ state: "detached" });

        await memory.click();
        expect(await memory.getAttribute("aria-checked")).toBe("false");
        await page.getByText(t("patch.memoryEnabled.offDescription")).waitFor();
        // The conversation length stays usable, the memory budget does not.
        await page.getByText(tCortex("memoryBudget.off")).waitFor();
        expect(await length.getAttribute("data-disabled")).toBeNull();
        expect(await budget.getAttribute("data-disabled")).not.toBeNull();
        expect(await budget.getAttribute("aria-valuenow")).toBe("45000");
        await center(budget);
        await shoot(page, `${locale}-${size}-6-off`);

        // Denied Tools: the Cortex rows say why they cannot be changed.
        await page
          .getByText(t("patch.deniedTools.label"), { exact: true })
          .click();
        await page
          .getByPlaceholder(t("patch.deniedTools.searchPlaceholder"))
          .fill("cortex-read");
        const locked = page.getByText(tTools("widget.toolMemoryOff")).first();
        await locked.waitFor({ timeout: READY_MS });
        await locked.click();
        // Nothing left to clear: the stored entry belongs to memory.
        expect(
          await page
            .getByRole("button", { name: t("patch.deniedTools.clearAll") })
            .count(),
        ).toBe(0);
        await center(locked);
        await shoot(page, `${locale}-${size}-7-off-denied-tools`);
        await save();

        const off = await stored();
        expect(off?.memoryEnabled).toBe(false);
        expect(off?.compactTrigger).toBeNull();
        expect(off?.memoryLimit).toBe(45_000);
        expect(off?.deniedTools).toEqual(before.deniedTools);

        // The composer says the same.
        await page.keyboard.press("Escape");
        await cortexOff().click();
        await page.getByText(tCortex("button.memoryOffDescription")).waitFor();
        await shoot(page, `${locale}-${size}-8-off-composer`);
        await page.keyboard.press("Escape");

        await open();
        expect(await memory.getAttribute("aria-checked")).toBe("false");
        await memory.click();
        await used(45_000);
        await save();
        const on = await stored();
        expect(on?.memoryEnabled).toBe(true);
        expect(on?.memoryLimit).toBe(45_000);
        expect(on?.deniedTools).toEqual(before.deniedTools);

        // A smaller model limits the same choice, the larger one frees it.
        for (const [model, tokens] of [
          [ChatModelId.UNCENSORED_LM_V1_2, 6_400],
          [ChatModelId.KIMI_K3, 45_000],
        ] as const) {
          await db
            .update(chatFavorites)
            .set({
              modelSelection: {
                selectionType: ModelSelectionType.MANUAL,
                manualModelId: model,
              },
            })
            .where(eq(chatFavorites.userId, userId));
          await load();
          await open();
          await used(tokens);
          if (tokens === 6_400) {
            await center(budget);
            await shoot(page, `${locale}-${size}-9-small-model`);
          }
        }
        expect((await stored())?.memoryLimit).toBe(45_000);
      },
      TEST_MS,
    );
  }

  e2e.it(
    "a guest's choice stays in the browser",
    async ({ page, context, gotoReady }) => {
      const { t } = editorT.scopedT(defaultLocale);
      const { t: tList } = favoritesT.scopedT(defaultLocale);
      await suppressOnboarding(context);
      const load = (): Promise<void> =>
        gotoReady("/threads/incognito", async () => {
          await page.locator("[data-hydrated]").first().waitFor({
            state: "attached",
            timeout: READY_MS,
          });
        });
      const read = (): Promise<string | null> =>
        page.evaluate(
          (key) => window.localStorage.getItem(key),
          STORAGE_KEYS.FAVORITE_CHARACTERS,
        );
      await load();
      await page.evaluate<void, [string, string]>(
        ([key, value]) => window.localStorage.setItem(key, value),
        [
          STORAGE_KEYS.FAVORITE_CHARACTERS,
          JSON.stringify([
            {
              id: SLUG,
              skillId: "coder",
              customIcon: null,
              voiceModelSelection: null,
              modelSelection: null,
              position: 0,
            },
          ]),
        ],
      );
      const memory = page.getByRole("switch", {
        name: t("patch.memoryEnabled.label"),
        exact: true,
      });
      const budget = page.getByRole("slider").nth(1);
      const open = async (): Promise<void> => {
        await load();
        await page
          .locator(`${getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR)}:enabled`)
          .first()
          .click();
        const row = page.locator(`[data-favorite-row="${SLUG}"]`);
        await row.waitFor({ state: "visible", timeout: READY_MS });
        await row.hover();
        await row
          .getByRole("button", { name: tList("get.actions.menu") })
          .click();
        await page
          .getByRole("menuitem", { name: tList("get.actions.edit") })
          .click();
        await memory.waitFor({ state: "visible", timeout: READY_MS });
      };
      await open();
      await budget.press("Home");
      await memory.click();
      await center(budget);
      await shoot(page, "guest");
      await page
        .getByRole("button", { name: t("patch.saveButton.label"), exact: true })
        .click();
      await page.waitForFunction(
        (key) =>
          window.localStorage.getItem(key)?.includes('"memoryEnabled":false'),
        STORAGE_KEYS.FAVORITE_CHARACTERS,
        { timeout: READY_MS },
      );
      expect(await read()).toContain('"memoryLimit":500');

      await open();
      expect(await memory.getAttribute("aria-checked")).toBe("false");
      expect(await budget.getAttribute("aria-valuenow")).toBe("500");
    },
    TEST_MS,
  );
});
