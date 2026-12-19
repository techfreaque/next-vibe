/**
 * E2E: each thread keeps its own skill + model.
 *
 * Support report: after a coder new chat, the researcher thread showed coder
 * and the next message ran (and was billed) as coder. Opening the thread must
 * restore researcher, the send must carry researcher, and the next new chat
 * must start from coder again. The stream request is intercepted and aborted:
 * no inference runs.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { eq } from "drizzle-orm";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { ChatModelId } from "../../ai-stream/models";
import { getTourSelector, TOUR_DATA_ATTRS } from "../../ai-stream/stream/widget/chat-ui/data-attrs";
import { chatFavorites } from "../../skills/favorites/db";
import { chatMessages } from "../db";
import { ChatMessageRole } from "../enum";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";
import { chatSettings } from "./db";
import { scopedTranslation as settingsT } from "./i18n";
import { ChatSettingsRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const STREAM_PATH = "/vibe/agent/ai-stream/stream";

async function selectedSkill(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ skill: chatSettings.selectedSkill })
    .from(chatSettings)
    .where(eq(chatSettings.userId, userId));
  return row?.skill ?? null;
}

async function waitForSkill(
  page: Page,
  userId: string,
  skill: string,
): Promise<void> {
  const deadline = Date.now() + 15_000;
  let seen = await selectedSkill(userId);
  while (seen !== skill && Date.now() < deadline) {
    await page.waitForTimeout(250);
    seen = await selectedSkill(userId);
  }
  expect(seen).toBe(skill);
}

/**
 * Type and send a message; return the stream request body without running
 * it. Every stream POST stays aborted for the rest of the test (the composer
 * retries a send lost on the wire once).
 */
async function captureSend(
  page: Page,
  text: string,
): Promise<{ skill?: string; model?: string }> {
  let resolveBody: (body: string) => void = () => undefined;
  const body = new Promise<string>((resolve) => {
    resolveBody = resolve;
  });
  await page.route(
    (url) => url.pathname.endsWith(STREAM_PATH),
    async (route) => {
      if (route.request().method() === "POST") {
        resolveBody(route.request().postData() ?? "{}");
      }
      await route.abort();
    },
  );
  const input = page
    .locator(`${getTourSelector(TOUR_DATA_ATTRS.CHAT_INPUT)} textarea`)
    .first();
  await input.fill(text);
  await input.press("Enter");
  const parsed: { skill?: string; model?: string } = JSON.parse(await body);
  return parsed;
}

describe("E2E: per-thread skill selection", () => {
  const e2e = useE2E("agent/chat-thread-selection");

  e2e.it(
    "reopening a thread restores its skill after a new chat picked another",
    async ({ page, context, baseUrl, loginAs, uniqueEmail, cleanup, gotoReady }) => {
      const account = await createE2EUser(uniqueEmail("thread-selection"));
      cleanup(() => deleteE2EUser(account));
      await signInAs({ context, baseUrl, loginAs }, account);
      await suppressOnboarding(context);

      await db.insert(chatFavorites).values([
        {
          userId: account.user.id,
          slug: "researcher",
          skillId: "researcher",
          position: 0,
        },
        {
          userId: account.user.id,
          slug: "coder",
          skillId: "coder",
          position: 1,
        },
      ]);

      const title = "Researcher thread (e2e)";
      const threadId = await seedThread(account, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title,
      });
      const userMessageId = crypto.randomUUID();
      await db.insert(chatMessages).values([
        {
          id: userMessageId,
          threadId,
          role: ChatMessageRole.USER,
          content: "Find sources on this.",
          authorId: account.user.id,
          createdAt: new Date(Date.now() - 60_000),
        },
        {
          threadId,
          parentId: userMessageId,
          role: ChatMessageRole.ASSISTANT,
          content: "Here are the sources.",
          isAI: true,
          model: ChatModelId.KIMI_K3,
          skill: "researcher",
          createdAt: new Date(Date.now() - 55_000),
        },
      ]);

      // The user just picked coder for a new chat.
      const saved = await ChatSettingsRepository.upsertSettings(
        {
          activeFavoriteId: "coder",
          selectedSkill: "coder",
          selectedModel: ChatModelId.GEMINI_4_NEON,
        },
        account.user,
        logger,
        settingsT.scopedT(defaultLocale).t,
      );
      expect(saved.success, JSON.stringify(saved)).toBe(true);

      await gotoReady(`/threads/private/new`, chatReady(page));

      // Back to the researcher thread (in-app navigation, like the sidebar).
      await page.getByText(title, { exact: true }).first().click();
      await page.waitForURL(new RegExp(threadId));
      await waitForSkill(page, account.user.id, "researcher");

      const sent = await captureSend(page, "Next question");
      expect(sent.skill).toBe("researcher");
      expect(sent.model).toBe(ChatModelId.KIMI_K3);

      // The next new chat starts from coder, the user's own pick.
      await page
        .locator(getTourSelector(TOUR_DATA_ATTRS.NEW_CHAT_BUTTON))
        .first()
        .click();
      await waitForSkill(page, account.user.id, "coder");
    },
    180_000,
  );
});
