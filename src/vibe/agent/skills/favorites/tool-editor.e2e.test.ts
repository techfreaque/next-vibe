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
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Locator, Page } from "playwright";
import { describe, expect } from "vitest";

import { scopedTranslation as toolsT } from "next-vibe/help-tool/shell/i18n";

import {
  getTourSelector,
  TOUR_DATA_ATTRS,
} from "../../ai-stream/stream/widget/chat-ui/data-attrs";
import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import { chatThreads } from "../../chat/db";
import { chatSettings } from "../../chat/settings/db";
import { scopedTranslation as settingsT } from "../../chat/settings/i18n";
import { ChatSettingsRepository } from "../../chat/settings/repository";
import { THREAD_MESSAGES_ALIAS } from "../../chat/threads/[threadId]/messages/constants";
import { scopedTranslation as messagesT } from "../../chat/threads/[threadId]/messages/i18n";
import {
  chatReady,
  seedPublicChatConsent,
  seedThread,
  suppressOnboarding,
} from "../../chat/testing/e2e-seed";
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
const { t: tMessages } = messagesT.scopedT(defaultLocale);
const { t: tTools } = toolsT.scopedT(defaultLocale);

async function storedTools(userId: string): Promise<string[] | null> {
  const [row] = await db
    .select({ tools: chatFavorites.availableTools })
    .from(chatFavorites)
    .where(and(eq(chatFavorites.userId, userId), eq(chatFavorites.slug, SLUG)));
  return row?.tools?.map(({ toolId }) => toolId) ?? null;
}

/** The slot's row in the open picker, which folds further slots of a skill. */
async function showSlot(page: Page, slug: string): Promise<Locator> {
  const row = page.locator(`[data-favorite-row="${slug}"]`);
  const more = page.getByText(/^\d+ more models$/);
  await row.or(more).first().waitFor({ timeout: READY_TIMEOUT_MS });
  if (!(await row.isVisible())) {
    await more.click();
  }
  await row.waitFor({ state: "visible", timeout: READY_TIMEOUT_MS });
  return row;
}

/** Opens the slot's tool editor from the current chat or a freshly opened path. */
async function openEditor(
  { page, gotoReady }: Pick<E2EFixtures, "page" | "gotoReady">,
  path: string | null,
  slug: string,
): Promise<Locator> {
  const open = page
    .locator(`${getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR)}:enabled`)
    .first();
  if (path !== null) {
    // Prime the original shared-cache scenario only when opening a fresh chat.
    const composerRead = page.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith("/help-tool"),
    );
    await gotoReady(path, async () => {
      await page.locator("[data-hydrated]").first().waitFor({
        state: "attached",
        timeout: READY_TIMEOUT_MS,
      });
      await open.waitFor({ state: "visible", timeout: READY_TIMEOUT_MS });
    });
    await (await composerRead).finished();
  }
  await open.click();
  const row = await showSlot(page, slug);
  await row.hover();
  await row.getByRole("button", { name: t("get.actions.menu") }).click();
  const loaded = page.waitForResponse(
    (response) =>
      response.request().method() !== "PATCH" &&
      new URL(response.url()).pathname.endsWith(`/skills/favorites/${slug}`),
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
  return search;
}

async function save(page: Page, slug: string): Promise<void> {
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      new URL(response.url()).pathname.endsWith(`/skills/favorites/${slug}`),
  );
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await (await saved).finished();
}

/** Flips the tool in the favorite's settings; returns the tool count shown. */
async function flipTool(
  fixtures: Pick<E2EFixtures, "page" | "gotoReady">,
): Promise<number> {
  const { page } = fixtures;
  const search = await openEditor(fixtures, "/threads/private/new", SLUG);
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
  await save(page, SLUG);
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
        defaultLocale,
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

  e2e.it(
    "a chat keeps the slot picked in it, and all tools on is the whole list (T-251, T-255)",
    async (fixtures) => {
      const { page, context, loginAs, cleanup } = fixtures;
      await page.setViewportSize({ width: 1280, height: 1000 });
      const customer = await createE2ECreditUser("tool-editor-chat", 0);
      cleanup(customer.remove);
      await loginAs(customer.user);
      await suppressOnboarding(context);
      const userId = customer.user.id;
      const twins = ["coder", "coder-2"].map((slug, position) => ({
        id: crypto.randomUUID(),
        userId,
        slug,
        // Its own list names fetch-url by an old alias.
        skillId: "uncensored-coder",
        variantId: "deepseek",
        // Two identical entries are listed once, so each twin has its name.
        customVariantName: slug,
        position,
      }));
      await db
        .insert(chatFavorites)
        .values([
          ...twins,
          { userId, slug: SLUG, skillId: SKILL_ID, position: 2 },
        ]);
      const active = await ChatSettingsRepository.upsertSettings(
        { activeFavoriteId: SLUG, selectedSkill: SKILL_ID },
        customer.user,
        logger,
        settingsT.scopedT(defaultLocale).t,
        defaultLocale,
      );
      expect(active.success).toBe(true);
      const account = {
        user: customer.user,
        email: customer.email,
        publicName: "Buyer",
      };
      await seedPublicChatConsent(account);
      const threadId = await seedThread(account, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Synthetic open chat",
      });
      const path = `/threads/private/${threadId}`;

      await fixtures.gotoReady(path, chatReady(page));
      const selector = page
        .locator(`${getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR)}:enabled`)
        .first();
      await selector.click();
      await showSlot(page, "coder-2");
      const picked = page.waitForResponse(
        (response) =>
          response.request().method() === "PATCH" &&
          new URL(response.url()).pathname.endsWith(
            `/chat/threads/${threadId}`,
          ),
      );
      await page
        .locator('[data-favorite-row="coder-2"] button')
        .first()
        .click();
      expect((await picked).ok()).toBe(true);
      const [thread] = await db
        .select({ slot: chatThreads.defaultFavoriteId })
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId));
      expect(thread?.slot).toBe(twins[1]?.id);

      await openEditor(fixtures, null, "coder-2");
      const total = page.getByText(/^\d+ total$/);
      const count = Number.parseInt(await total.innerText(), 10);
      const deselectAll = page.getByRole("button", {
        name: tTools("widget.deselectAll"),
        exact: true,
      });
      if (await deselectAll.isVisible()) {
        await deselectAll.click();
      }
      await page
        .getByRole("button", {
          name: tTools("widget.selectAll"),
          exact: true,
        })
        .click();
      await page.getByText(`${count} enabled`, { exact: true }).waitFor();
      const categories = total
        .locator("xpath=ancestor::*[.//input][1]")
        .getByRole("switch");
      expect(await categories.count()).toBeGreaterThan(5);
      for (const category of await categories.all()) {
        expect(await category.getAttribute("aria-checked")).toBe("true");
      }
      await save(page, "coder-2");

      // The composer of the open chat counts the same tools as the editor.
      await page
        .locator("button")
        .filter({ hasText: new RegExp(`^Tools\\s*${count}$`) })
        .first()
        .waitFor({ state: "attached", timeout: READY_TIMEOUT_MS });
      const [settings] = await db
        .select({ slot: chatSettings.activeFavoriteId })
        .from(chatSettings)
        .where(eq(chatSettings.userId, userId));
      expect(settings?.slot).toBe(SLUG);
    },
    TEST_TIMEOUT_MS,
  );

  e2e.it(
    "the reader of earlier messages is on for Uncensored Coder and can be switched (T-278)",
    async (fixtures) => {
      const { page, context, loginAs, cleanup } = fixtures;
      await page.setViewportSize({ width: 1280, height: 1000 });
      const customer = await createE2ECreditUser("tool-editor-reader", 0);
      cleanup(customer.remove);
      await loginAs(customer.user);
      await suppressOnboarding(context);
      await db.insert(chatFavorites).values({
        userId: customer.user.id,
        slug: SLUG,
        skillId: "uncensored-coder",
        variantId: "deepseek",
        position: 0,
      });
      const active = await ChatSettingsRepository.upsertSettings(
        { activeFavoriteId: SLUG, selectedSkill: "uncensored-coder" },
        customer.user,
        logger,
        settingsT.scopedT(defaultLocale).t,
        defaultLocale,
      );
      expect(active.success).toBe(true);

      await fixtures.gotoReady("/threads/private/new", chatReady(page));
      const search = await openEditor(fixtures, null, SLUG);
      await search.fill(THREAD_MESSAGES_ALIAS);
      await page.getByRole("button", { name: "Expand all" }).click();
      const reader = page
        .getByText(tMessages("get.title"), { exact: true })
        .first()
        .locator("xpath=ancestor::*[.//*[@role='switch']][1]")
        .getByRole("switch")
        .first();
      expect(await reader.getAttribute("aria-checked")).toBe("true");
      await reader.click();
      expect(await reader.getAttribute("aria-checked")).toBe("false");
      await save(page, SLUG);
      const kept = await storedTools(customer.user.id);
      expect(kept?.length).toBeGreaterThan(100);
      expect(kept).not.toContain(THREAD_MESSAGES_ALIAS);
    },
    TEST_TIMEOUT_MS,
  );
});
