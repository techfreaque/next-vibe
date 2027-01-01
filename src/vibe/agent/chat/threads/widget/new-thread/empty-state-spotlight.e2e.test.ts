/**
 * E2E: the new-thread mode grid ends with "Add a mode". The tile fills the
 * grid's blank cell, opens the existing favorite-create form in a dialog, and
 * saving lists the new mode in the grid as the active one. Guests (favorites
 * in this browser) and signed-in users (server favorites) alike.
 * `ADD_MODE_SHOTS=1` writes desktop + phone, light + dark screenshots to
 * scratchpad/ui/add-variant-tile-1127/.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { mkdir } from "node:fs/promises";

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import type { Locator, Page } from "playwright";
import { describe, expect } from "vitest";

import { DEFAULT_CHAT_MODEL_ID } from "../../../../ai-stream/constants";
import { ChatModelId } from "../../../../ai-stream/models";
import { TOUR_DATA_ATTRS } from "../../../../ai-stream/stream/widget/chat-ui/data-attrs";
import { scopedTranslation as createT } from "../../../../skills/favorites/create/i18n";
import { DEFAULT_SKILLS } from "../../../../skills/config";
import { chatFavorites } from "../../../../skills/favorites/db";
import { scopedTranslation as favoritesT } from "../../../../skills/favorites/i18n";
import { STORAGE_KEYS } from "../../../constants";
import { chatSettings } from "../../../settings/db";
import { scopedTranslation as settingsT } from "../../../settings/i18n";
import { ChatSettingsRepository } from "../../../settings/repository";
import { scopedTranslation } from "../../i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: tCreate } = createT.scopedT(defaultLocale);
const { t: tFavorites } = favoritesT.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const SHOTS_DIR = "scratchpad/ui/add-variant-tile-1127";
/** Screenshots reload the page per viewport: allow for a slow dev server. */
const TEST_TIMEOUT_MS = 300_000;
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 900 };
const VARIANT_SHOTS_DIR = "scratchpad/codex/new-thread-variants-1202b";
const THEA_FAVORITES = [
  { variantId: "smart-cheap", name: "Smart & cheap" },
  { variantId: "brilliant", name: "Brilliant" },
  { variantId: "cheap", name: "Open & Smart" },
  { variantId: "oracle", name: "Classic" },
  { variantId: "elon-tusk", name: "Elon Tusk" },
  { variantId: "vision", name: "All-Seeing" },
  { variantId: "uncensored", name: "Uncensored" },
];

function modeGrid(page: Page): Locator {
  // A phone can briefly hold the desktop shell too; the live grid is last.
  return page
    .locator(`[aria-label="${t("widget.emptyState.spotlight.allModes")}"]`)
    .last();
}

function modeRow(page: Page, name: string): Locator {
  return modeGrid(page).getByRole("button", { name: new RegExp(`^${name},`) });
}

function addTile(page: Page): Locator {
  return modeGrid(page).getByRole("button", {
    name: new RegExp(t("widget.emptyState.spotlight.addMode.title")),
  });
}

/** Skip the selector's first-run popup; optionally preselect a skill (guests). */
async function prepare(page: Page, skillId: string | null): Promise<void> {
  await page.addInitScript(
    ([onboardingKey, skill]) => {
      try {
        localStorage.setItem(onboardingKey, "true");
        if (skill) {
          localStorage.setItem(
            "chat-settings-v5",
            JSON.stringify({ selectedSkill: skill }),
          );
        }
      } catch {
        // storage blocked: the test then fails on the grid assertions
      }
    },
    [STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN, skillId] as const,
  );
}

async function openNewThread(
  fixtures: E2EFixtures,
  folder: "incognito" | "private",
): Promise<void> {
  await fixtures.gotoReady(`/threads/${folder}/new`, async () => {
    // The tile is server-rendered: wait for React before clicking it.
    await fixtures.page.locator("form[data-hydrated]").first().waitFor();
    await addTile(fixtures.page).waitFor();
  });
}

function shotsEnabled(): boolean {
  return process.env["ADD_MODE_SHOTS"] === "1";
}

async function applyTheme(page: Page, theme: "light" | "dark"): Promise<void> {
  await page.emulateMedia({ colorScheme: theme });
  await page.evaluate((mode) => {
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(mode);
    document.documentElement.style.colorScheme = mode;
  }, theme);
}

/**
 * Desktop + phone, light + dark. Each viewport loads the page fresh, so the
 * phone shot shows the phone layout (closed sidebar), not a resized desktop.
 * Ends back on a fresh desktop load.
 */
async function shots(
  fixtures: E2EFixtures,
  folder: "incognito" | "private",
  name: string,
  /** A mode row that must be listed before shooting (the one just added). */
  row?: string,
): Promise<void> {
  if (!shotsEnabled()) {
    return;
  }
  const { page } = fixtures;
  await mkdir(SHOTS_DIR, { recursive: true });
  for (const viewport of [DESKTOP, PHONE]) {
    await page.setViewportSize(viewport);
    await openNewThread(fixtures, folder);
    if (row) {
      await modeRow(page, row).waitFor();
    }
    for (const theme of ["light", "dark"] as const) {
      await applyTheme(page, theme);
      await addTile(page).scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `${SHOTS_DIR}/${name}-${viewport === PHONE ? "phone" : "desktop"}-${theme}.png`,
        animations: "disabled",
      });
    }
  }
  await page.setViewportSize(DESKTOP);
  await page.emulateMedia({ colorScheme: "light" });
  await openNewThread(fixtures, folder);
}

/** A default skill's stock mode count, from the catalog (it grows over time). */
function stockModeCount(skillId: string): number {
  return DEFAULT_SKILLS.find((skill) => skill.id === skillId)?.variants.length ?? 0;
}

/** Tile is the last cell; on an even mode count it spans both columns. */
async function expectTileFillsGrid(
  page: Page,
  stockModes: number,
): Promise<void> {
  const cells = modeGrid(page).locator(":scope > button");
  expect(await cells.count()).toBe(stockModes + 1);
  const tile = await addTile(page).boundingBox();
  const first = await cells.first().boundingBox();
  expect(tile).not.toBeNull();
  expect(first).not.toBeNull();
  if (!tile || !first) {
    return;
  }
  if (stockModes % 2 === 1) {
    // Fills the blank right-hand cell: same width and row height as a mode
    expect(Math.abs(tile.width - first.width)).toBeLessThan(2);
    const left = await cells.nth(stockModes - 1).boundingBox();
    expect(left).not.toBeNull();
    if (left) {
      expect(Math.abs(left.y - tile.y)).toBeLessThan(2);
      expect(Math.abs(left.height - tile.height)).toBeLessThan(2);
    }
  }
}

async function addMode(
  page: Page,
  label: string,
  shotName: string,
): Promise<void> {
  await addTile(page).click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  if (shotsEnabled()) {
    await dialog
      .getByText(tCreate("post.customVariantName.label"), { exact: true })
      .waitFor();
    await page.screenshot({
      path: `${SHOTS_DIR}/${shotName}-dialog-desktop.png`,
      animations: "disabled",
    });
  }
  // The form's own "Label" field (custom variant name)
  await dialog
    .getByText(tCreate("post.customVariantName.label"), { exact: true })
    .locator("xpath=following-sibling::input")
    .fill(label);
  await dialog
    .getByRole("button", { name: tCreate("post.addModeButton.label") })
    .click();
  await dialog.waitFor({ state: "detached" });
  const row = modeRow(page, label);
  await row.waitFor();
  expect(await row.getAttribute("aria-current")).toBe("true");
}

async function signIn(
  fixtures: E2EFixtures,
  tag: string,
): Promise<JwtPrivatePayloadType | null> {
  const created = await createTestUser(fixtures.uniqueEmail(tag), "E2E Modes");
  expect(created.success, JSON.stringify(created)).toBe(true);
  if (!created.success) {
    return null;
  }
  const account = created.data;
  fixtures.cleanup(() => deleteTestUser(account.user.id));
  await fixtures.loginAs(account.user);
  return account.user;
}

async function seedTheaFavorites(
  page: Page,
  account: JwtPrivatePayloadType | null,
): Promise<void> {
  const activeFavoriteId = "thea-smart-cheap";
  const settings = {
    selectedSkill: "thea__smart-cheap",
    activeFavoriteId,
    selectedModel: DEFAULT_CHAT_MODEL_ID,
  };
  if (account) {
    await db.insert(chatFavorites).values(
      THEA_FAVORITES.map(({ variantId }, position) => ({
        userId: account.id,
        slug: `thea-${variantId}`,
        skillId: "thea",
        variantId,
        position,
      })),
    );
    const saved = await ChatSettingsRepository.upsertSettings(
      settings,
      account,
      logger,
      settingsT.scopedT(defaultLocale).t,
      defaultLocale,
    );
    expect(saved.success, JSON.stringify(saved)).toBe(true);
    return;
  }

  await page.addInitScript(
    ({ favorites, favoritesKey, settings }) => {
      if (localStorage.getItem(favoritesKey) === null) {
        localStorage.setItem(favoritesKey, JSON.stringify(favorites));
        localStorage.setItem("chat-settings-v5", JSON.stringify(settings));
      }
    },
    {
      favorites: THEA_FAVORITES.map(({ variantId }, position) => ({
        id: `thea-${variantId}`,
        skillId: `thea__${variantId}`,
        customIcon: null,
        modelSelection: null,
        voiceModelSelection: null,
        position,
      })),
      favoritesKey: STORAGE_KEYS.FAVORITE_CHARACTERS,
      settings,
    },
  );
}

async function variantShot(page: Page, name: string): Promise<void> {
  if (process.env["INCOGNITO_VARIANT_SHOTS"] === "1") {
    await mkdir(VARIANT_SHOTS_DIR, { recursive: true });
    await page.screenshot({
      path: `${VARIANT_SHOTS_DIR}/${name}.png`,
      animations: "disabled",
    });
  }
}

async function expectRemainingTheaModes(page: Page): Promise<void> {
  await modeRow(page, "Uncensored").waitFor({ state: "detached" });
  await page
    .getByText("Politics? Switch to Uncensored")
    .waitFor({ state: "detached" });
  const modes = modeGrid(page).locator(":scope > button[aria-label]");
  const labels = await modes.evaluateAll((rows) =>
    rows.map((row) => row.getAttribute("aria-label")?.split(",")[0]),
  );
  expect(labels).toEqual(
    THEA_FAVORITES.filter(({ variantId }) => variantId !== "uncensored").map(
      ({ name }) => name,
    ),
  );
  expect(await modeRow(page, "Smart & cheap").getAttribute("aria-current")).toBe(
    "true",
  );
  await page
    .getByText("Current mode: Smart & cheap", { exact: true })
    .waitFor();
  await addTile(page).waitFor();
}

describe("E2E: incognito favorites in the composer and mode grid", () => {
  const e2e = useE2E("agent/new-thread-incognito-favorites");

  for (const storage of ["account", "browser"]) {
    e2e.it(
      `incognito favorites update without reloading (${storage})`,
      async (f) => {
        const { page } = f;
        const account =
          storage === "account" ? await signIn(f, "mode-grid") : null;
        await page.setViewportSize({ width: 1440, height: 1100 });
        await prepare(page, null);
        await seedTheaFavorites(page, account);
        await openNewThread(f, "incognito");
        await modeRow(page, "Uncensored").waitFor();
        const selector = page.locator(
          `[data-tour="${TOUR_DATA_ATTRS.MODEL_SELECTOR}"]`,
        );
        await variantShot(page, `${storage}-before-removal`);
        await selector.click();
        const selectorRows = page.locator('[data-favorite-row^="thea-"]');
        const uncensored = selectorRows.filter({ hasText: "Uncensored" });
        await uncensored.waitFor();
        await uncensored
          .getByRole("button", { name: tFavorites("get.actions.menu") })
          .click();
        await page
          .getByRole("menuitem", {
            name: tFavorites("get.deleteVariantAction"),
          })
          .click();
        let reloads = 0;
        page.on("load", () => {
          reloads += 1;
        });
        await page
          .getByRole("alertdialog")
          .getByRole("button", { name: tFavorites("get.deleteVariantAction") })
          .click();
        await uncensored.waitFor({ state: "detached" });
        expect(await selectorRows.count()).toBe(THEA_FAVORITES.length - 1);
        for (const { variantId, name } of THEA_FAVORITES) {
          if (variantId !== "uncensored") {
            await selectorRows.getByText(name, { exact: true }).waitFor();
          }
        }
        await variantShot(page, `${storage}-composer`);
        await page.keyboard.press("Escape");
        await expectRemainingTheaModes(page);
        expect(reloads).toBe(0);
        await variantShot(page, `${storage}-after-removal`);

        await openNewThread(f, "incognito");
        await expectRemainingTheaModes(page);
      },
      TEST_TIMEOUT_MS,
    );
  }
});

describe("E2E: add a mode from the new-thread grid", () => {
  const e2e = useE2E("agent/new-thread-add-mode");

  e2e.it(
    "guest: Thea's modes plus the tile, adding selects it",
    async (f) => {
      await f.page.setViewportSize(DESKTOP);
      await prepare(f.page, null);
      await openNewThread(f, "incognito");
      await expectTileFillsGrid(f.page, stockModeCount("thea"));
      await shots(f, "incognito", "guest-thea");
      await addMode(f.page, "My Thea", "guest-thea");
      // Survives a reload: stored in this browser with its name
      await openNewThread(f, "incognito");
      await modeRow(f.page, "My Thea").waitFor();
      expect(
        await modeRow(f.page, "My Thea").getAttribute("aria-current"),
      ).toBe("true");
      await shots(f, "incognito", "guest-thea-added", "My Thea");
    },
    TEST_TIMEOUT_MS,
  );

  e2e.it(
    "guest: coder's modes plus the tile in the next cell",
    async (f) => {
      await f.page.setViewportSize(DESKTOP);
      await prepare(f.page, "coder");
      await openNewThread(f, "incognito");
      await expectTileFillsGrid(f.page, stockModeCount("coder"));
      await shots(f, "incognito", "guest-coder");
    },
    TEST_TIMEOUT_MS,
  );

  e2e.it(
    "signed in: adding a mode saves a server favorite",
    async (f) => {
      await signIn(f, "add-mode");
      await f.page.setViewportSize(DESKTOP);
      await prepare(f.page, null);
      await openNewThread(f, "private");
      await expectTileFillsGrid(f.page, stockModeCount("thea"));
      await shots(f, "private", "user-thea");
      await addMode(f.page, "Night shift", "user-thea");
      // Survives a reload: it is a stored favorite, not optimistic state
      await openNewThread(f, "private");
      await modeGrid(f.page)
        .getByRole("button", { name: /^Night shift,/ })
        .waitFor();
      await shots(f, "private", "user-thea-added", "Night shift");
    },
    TEST_TIMEOUT_MS,
  );

  e2e.it(
    "signed in: a mode picked before any favorite is saved asks for none",
    async (f) => {
      const account = await signIn(f, "unsaved-mode");
      if (!account) {
        return;
      }
      await f.page.setViewportSize(DESKTOP);
      await prepare(f.page, null);
      // What accounts still hold from picks before this rule.
      const saved = await ChatSettingsRepository.upsertSettings(
        {
          selectedSkill: "thea__oracle",
          activeFavoriteId: "thea__oracle",
          selectedModel: ChatModelId.GPT_6_1_TERRA,
        },
        account,
        logger,
        settingsT.scopedT(defaultLocale).t,
        defaultLocale,
      );
      expect(saved.success, JSON.stringify(saved)).toBe(true);
      const favoriteReads: string[] = [];
      f.page.on("request", (request) => {
        const { pathname } = new URL(request.url());
        if (/\/skills\/favorites\/[^/]*__/.test(pathname)) {
          favoriteReads.push(pathname);
        }
      });
      await openNewThread(f, "incognito");
      await modeRow(f.page, "Classic").waitFor();
      expect(
        await modeRow(f.page, "Classic").getAttribute("aria-current"),
      ).toBe("true");

      const stored = f.page.waitForResponse(
        (response) =>
          response.request().method() === "POST" &&
          response.url().includes("/chat/settings"),
      );
      await modeRow(f.page, "Open & Smart").click();
      expect((await stored).ok()).toBe(true);
      const [row] = await db
        .select({
          favorite: chatSettings.activeFavoriteId,
          skill: chatSettings.selectedSkill,
        })
        .from(chatSettings)
        .where(eq(chatSettings.userId, account.id));
      expect(row).toEqual({ favorite: null, skill: "thea__cheap" });
      await openNewThread(f, "incognito");
      await modeRow(f.page, "Open & Smart").waitFor();
      expect(
        await modeRow(f.page, "Open & Smart").getAttribute("aria-current"),
      ).toBe("true");
      expect(favoriteReads).toEqual([]);
    },
    TEST_TIMEOUT_MS,
  );

  e2e.it(
    "signed in: coder's modes plus the tile in the next cell",
    async (f) => {
      const account = await signIn(f, "add-mode-coder");
      if (!account) {
        return;
      }
      await f.page.setViewportSize(DESKTOP);
      await prepare(f.page, null);
      // Accounts keep settings on the server: pick the skill there.
      const saved = await ChatSettingsRepository.upsertSettings(
        { selectedSkill: "coder", activeFavoriteId: null },
        account,
        logger,
        settingsT.scopedT(defaultLocale).t,
        defaultLocale,
      );
      expect(saved.success, JSON.stringify(saved)).toBe(true);
      await openNewThread(f, "private");
      await expectTileFillsGrid(f.page, stockModeCount("coder"));
      await shots(f, "private", "user-coder");
    },
    TEST_TIMEOUT_MS,
  );
});
