/**
 * E2E: the tool editor of a favorite, opened from the chat.
 *
 * It must offer every tool the AI may be given, not the favorite's pins. Until
 * 2026-12-27 the composer's tools button filled the shared help cache with the
 * pinned view first: a tool that was switched off could not be switched on
 * again (T-250: ai-run).
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { and, eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { scopedTranslation as toolsT } from "@/_pages/tools/i18n";

import {
  getTourSelector,
  TOUR_DATA_ATTRS,
} from "../../ai-stream/stream/widget/chat-ui/data-attrs";
import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import { scopedTranslation as settingsT } from "../../chat/settings/i18n";
import { ChatSettingsRepository } from "../../chat/settings/repository";
import { suppressOnboarding } from "../../chat/testing/e2e-seed";
import { chatFavorites } from "./db";
import { scopedTranslation as favoritesT } from "./i18n";

const SLUG = "tool-editor";
/** Lists web search and fetch-url only. */
const SKILL_ID = "contract-reviewer";
const TOOL = "ai-run";
const READY_TIMEOUT_MS = 30_000;
const TEST_TIMEOUT_MS = 240_000;
const logger = createEndpointLogger(false, defaultLocale);
const { t } = favoritesT.scopedT(defaultLocale);
const { t: tTools } = toolsT.scopedT(defaultLocale);

async function storedTools(userId: string): Promise<string[] | null> {
  const [row] = await db
    .select({ tools: chatFavorites.availableTools })
    .from(chatFavorites)
    .where(and(eq(chatFavorites.userId, userId), eq(chatFavorites.slug, SLUG)));
  return row?.tools?.map(({ toolId }) => toolId) ?? null;
}

/** Opens the favorite's settings in the chat and flips the tool; returns the tool count shown. */
async function flipTool({
  page,
  gotoReady,
}: Pick<E2EFixtures, "page" | "gotoReady">): Promise<number> {
  const open = page
    .locator(`${getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR)}:enabled`)
    .first();
  // The composer's own help read is the one that used to decide the list.
  const composerRead = page.waitForResponse((response) =>
    new URL(response.url()).pathname.endsWith("/help-tool"),
  );
  await gotoReady("/threads/private/new", async () => {
    await page.locator("[data-hydrated]").first().waitFor({
      state: "attached",
      timeout: READY_TIMEOUT_MS,
    });
    await open.waitFor({ state: "visible", timeout: READY_TIMEOUT_MS });
  });
  await (await composerRead).finished();
  await open.click();
  const row = page.locator(`[data-favorite-row="${SLUG}"]`);
  await row.hover();
  await row.getByRole("button", { name: t("get.actions.menu") }).click();
  const loaded = page.waitForResponse(
    (response) =>
      response.request().method() !== "PATCH" &&
      new URL(response.url()).pathname.endsWith(`/skills/favorites/${SLUG}`),
  );
  await page.getByRole("menuitem", { name: t("get.actions.edit") }).click();
  await (await loaded).finished();
  await page
    .getByRole("slider")
    .first()
    .waitFor({ state: "visible", timeout: READY_TIMEOUT_MS });
  await page.waitForTimeout(500);
  await page.getByText("Override for this slot").last().click();

  const search = page.getByPlaceholder("Search tools...");
  const override = page
    .getByText(tTools("widget.overrideForSlot"))
    .locator("xpath=ancestor::*[.//*[@role='switch']][1]")
    .getByRole("switch")
    .first();
  await override.waitFor({ state: "visible", timeout: READY_TIMEOUT_MS });
  if (!(await search.isVisible())) {
    await override.click();
  }
  const total = await page.getByText(/^\d+ total$/).innerText();

  await search.fill(TOOL);
  await page.getByRole("button", { name: "Expand all" }).click();
  await page
    .getByText("Run AI Agent", { exact: true })
    .first()
    .locator("xpath=ancestor::*[.//*[@role='switch']][1]")
    .getByRole("switch")
    .first()
    .click();
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      new URL(response.url()).pathname.endsWith(`/skills/favorites/${SLUG}`),
  );
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await (await saved).finished();
  return Number.parseInt(total, 10);
}

describe("E2E: favorite tool editor", () => {
  const e2e = useE2E("agent/skills/tool-editor");

  e2e.it(
    "offers every allowed tool, so a tool switched off comes back",
    async (fixtures) => {
      const { page, context, loginAs, cleanup } = fixtures;
      await page.setViewportSize({ width: 1280, height: 1000 });
      const customer = await createE2ECreditUser("tool-editor", 0);
      cleanup(customer.remove);
      await loginAs(customer.user);
      await suppressOnboarding(context);
      const userId = customer.user.id;
      await db
        .insert(chatFavorites)
        .values({ userId, slug: SLUG, skillId: SKILL_ID, position: 0 });
      const active = await ChatSettingsRepository.upsertSettings(
        { activeFavoriteId: SLUG, selectedSkill: SKILL_ID },
        customer.user,
        logger,
        settingsT.scopedT(defaultLocale).t,
      );
      expect(active.success).toBe(true);

      // The skill has 2 tools; the editor must list far more than those.
      expect(await flipTool(fixtures)).toBeGreaterThan(100);
      expect(await storedTools(userId)).toContain(TOOL);
      expect(await flipTool(fixtures)).toBeGreaterThan(100);
      expect(await storedTools(userId)).not.toContain(TOOL);
      expect(await flipTool(fixtures)).toBeGreaterThan(100);
      expect(await storedTools(userId)).toContain(TOOL);
    },
    TEST_TIMEOUT_MS,
  );
});
