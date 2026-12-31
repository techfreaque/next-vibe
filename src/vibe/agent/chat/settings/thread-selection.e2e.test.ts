import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import type { Page } from "playwright";
import { describe, expect } from "vitest";
import { z } from "zod";

import { ChatModelId } from "../../ai-stream/models";
import {
  getTourSelector,
  TOUR_DATA_ATTRS,
} from "../../ai-stream/stream/widget/chat-ui/data-attrs";
import { ModelSelectionType } from "../../skills/enum";
import { chatFavorites } from "../../skills/favorites/db";
import { chatMessages, chatThreads } from "../db";
import {
  ChatMessageRole,
  ThreadModerationStatus,
  ThreadStatus,
  ThreadStreamingState,
} from "../enum";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  promotePublicChatTestAdmin,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";
import threadById from "../threads/[threadId]/definition";
import { ThreadByIdRepository } from "../threads/[threadId]/repository";
import { chatSettings } from "./db";
import { scopedTranslation as settingsT } from "./i18n";
import { ChatSettingsRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const STREAM_PATH = "/vibe/agent/ai-stream/stream";
const modelSelector = getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR);
const streamSelection = z.object({
  skill: z.string(),
  model: z.enum(ChatModelId),
});

async function captureSend(
  page: Page,
  content: string,
): Promise<z.infer<typeof streamSelection>> {
  await page.locator(`${modelSelector}:enabled`).first().waitFor();
  const failedRequest = page.waitForEvent("requestfailed", {
    predicate: (request) =>
      new URL(request.url()).pathname.endsWith(STREAM_PATH) &&
      request.method() === "POST",
  });
  const input = page
    .locator(`${getTourSelector(TOUR_DATA_ATTRS.CHAT_INPUT)} textarea`)
    .first();
  await input.fill(content);
  await input.press("Enter");
  return streamSelection.parse((await failedRequest).postDataJSON());
}

describe("E2E: per-thread skill selection", () => {
  const e2e = useE2E("agent/chat-thread-selection");

  e2e.it(
    "keeps a pick made before a reply across reload and failed sends without changing a new-chat tab",
    async ({
      page,
      context,
      baseUrl,
      loginAs,
      uniqueEmail,
      cleanup,
      gotoReady,
    }) => {
      const account = await createE2EUser(uniqueEmail("thread-selection"));
      cleanup(() => deleteE2EUser(account));
      await signInAs({ context, baseUrl, loginAs }, account);
      await suppressOnboarding(context);

      const threadId = await seedThread(account, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Synthetic empty chat",
      });
      const researcher = { skill: "researcher", model: ChatModelId.KIMI_K3 };
      const coder = { skill: "coder", model: ChatModelId.GEMINI_4_NEON };
      await db.insert(chatFavorites).values(
        [researcher, coder].map(({ skill, model }, position) => ({
          userId: account.user.id,
          slug: skill,
          skillId: skill,
          position,
          modelSelection: {
            selectionType: ModelSelectionType.MANUAL,
            manualModelId: model,
          },
        })),
      );
      const saved = await ChatSettingsRepository.upsertSettings(
        {
          activeFavoriteId: coder.skill,
          selectedSkill: coder.skill,
          selectedModel: coder.model,
        },
        account.user,
        logger,
        settingsT.scopedT(defaultLocale).t,
        defaultLocale,
      );
      expect(saved.success).toBe(true);

      // Abort every stream in both tabs. No inference can run even on retry.
      await context.route(
        (url) => url.pathname.endsWith(STREAM_PATH),
        (route) => route.abort(),
      );
      await gotoReady(`/threads/private/${threadId}`, chatReady(page));
      const newChat = await context.newPage();
      await newChat.goto(`/${defaultLocale}/threads/private/new`);
      await chatReady(newChat)();

      await page.locator(modelSelector).first().click();
      const confirmation = page.waitForResponse(
        (response) =>
          response.request().method() === "PATCH" &&
          new URL(response.url()).pathname.endsWith(
            `/chat/threads/${threadId}`,
          ),
      );
      await page
        .locator('[data-favorite-row="researcher"] button')
        .first()
        .click();
      expect((await confirmation).ok()).toBe(true);
      const [stored] = await db
        .select({
          model: chatThreads.defaultModel,
          skill: chatThreads.defaultSkill,
        })
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId));
      expect(stored).toEqual(researcher);

      const foreign = await createE2EUser(
        uniqueEmail("selection-other-editor"),
      );
      cleanup(() => deleteE2EUser(foreign));
      const admin = await promotePublicChatTestAdmin(foreign);
      const denied = await sendTestRequest({
        endpoint: threadById.PATCH,
        user: admin,
        toolExecutionContext: undefined,
        urlPathParams: { threadId },
        data: {
          rootFolderId: DefaultFolderId.PRIVATE,
          defaultModel: coder.model,
          defaultSkill: coder.skill,
        },
      });
      expect(denied.success ? null : denied.errorType).toEqual(
        ErrorResponseTypes.FORBIDDEN,
      );

      const mirrorId = await seedThread(account, {
        rootFolderId: DefaultFolderId.REMOTE,
        title: "Synthetic remote mirror",
      });
      const peer = "synthetic-selection-peer";
      await db
        .update(chatThreads)
        .set({ originInstanceId: peer })
        .where(eq(chatThreads.id, mirrorId));
      for (const id of [threadId, mirrorId]) {
        await ThreadByIdRepository.applyRemoteThreadUpdate({
          requestData: {
            rootFolderId: DefaultFolderId.PRIVATE,
            defaultModel: coder.model,
            defaultSkill: coder.skill,
          },
          responseData: { updatedAt: new Date() },
          urlPathParams: { threadId: id },
          payload: undefined,
          instanceId: peer,
          originInstanceId: peer,
          user: account.user,
          locale: defaultLocale,
          logger,
          isServer: true,
        });
        const [synced] = await db
          .select({
            model: chatThreads.defaultModel,
            skill: chatThreads.defaultSkill,
          })
          .from(chatThreads)
          .where(eq(chatThreads.id, id));
        expect(synced).toEqual(id === mirrorId ? coder : researcher);
      }

      await page.reload();
      await chatReady(page)();
      expect(await captureSend(page, "Synthetic refused turn")).toEqual(
        researcher,
      );
      await page.reload();
      await chatReady(page)();
      expect(await captureSend(page, "Synthetic follow-up")).toEqual(
        researcher,
      );

      const legacyId = await seedThread(account, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Synthetic legacy selection",
      });
      const parentId = crypto.randomUUID();
      await db.insert(chatMessages).values([
        {
          id: parentId,
          threadId: legacyId,
          role: ChatMessageRole.USER,
          content: "Synthetic legacy prompt",
          authorId: account.user.id,
        },
        {
          threadId: legacyId,
          parentId,
          role: ChatMessageRole.ASSISTANT,
          content: "Synthetic legacy answer",
          model: researcher.model,
          skill: researcher.skill,
          isAI: true,
        },
      ]);
      await gotoReady(`/threads/private/${legacyId}`, chatReady(page));
      expect(await captureSend(page, "Synthetic legacy follow-up")).toEqual(
        researcher,
      );

      const localThreadId = crypto.randomUUID();
      const localThread = {
        id: localThreadId,
        userId: "incognito",
        rootFolderId: DefaultFolderId.INCOGNITO,
        folderId: null,
        title: "Synthetic incognito selection",
        status: ThreadStatus.ACTIVE,
        moderationStatus: ThreadModerationStatus.VISIBLE,
        streamingState: ThreadStreamingState.IDLE,
        defaultModel: null,
        defaultSkill: null,
        canPost: true,
        canEdit: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await page.addInitScript((thread) => {
        // eslint-disable-next-line restricted/no-browser-globals -- runs in the isolated browser
        if (
          !location.pathname.endsWith(thread.id) ||
          sessionStorage.getItem(thread.id)
        ) {
          return;
        }
        // eslint-disable-next-line restricted/no-browser-globals -- runs in the isolated browser
        sessionStorage.setItem(thread.id, "seeded");
        // eslint-disable-next-line restricted/no-browser-globals -- runs in the isolated browser
        localStorage.setItem(
          "incognito_threads",
          JSON.stringify({ [thread.id]: thread }),
        );
      }, localThread);
      await gotoReady(`/threads/incognito/${localThreadId}`, chatReady(page));
      await page.locator(modelSelector).first().click();
      await page
        .locator('[data-favorite-row="researcher"] button')
        .first()
        .click();
      await page
        .locator(`${modelSelector}:enabled`)
        .filter({ hasText: "Researcher" })
        .first()
        .waitFor();
      // Browser-local PATCH has no HTTP response to await. Start a new page in
      // the same context to read the stored incognito row through its GET.
      const reopenedIncognito = await context.newPage();
      await reopenedIncognito.goto(
        `/${defaultLocale}/threads/incognito/${localThreadId}`,
      );
      await chatReady(reopenedIncognito)();
      expect(
        await captureSend(reopenedIncognito, "Synthetic incognito follow-up"),
      ).toEqual(researcher);

      expect(await captureSend(newChat, "Synthetic new chat")).toEqual(coder);
      const [settings] = await db
        .select({
          model: chatSettings.selectedModel,
          skill: chatSettings.selectedSkill,
        })
        .from(chatSettings)
        .where(eq(chatSettings.userId, account.user.id));
      expect(settings).toEqual(coder);
    },
    180_000,
  );

  e2e.it(
    "holds a message typed before the chat's own model is read, and Stop gives it back",
    async ({ page, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
      const account = await createE2EUser(uniqueEmail("early-send"));
      cleanup(() => deleteE2EUser(account));
      await signInAs({ context, baseUrl, loginAs }, account);
      await suppressOnboarding(context);
      const threadId = await seedThread(account, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Synthetic slow chat",
      });
      const own = { skill: "researcher", model: ChatModelId.KIMI_K3 };
      await db
        .update(chatThreads)
        .set({ defaultSkill: own.skill, defaultModel: own.model })
        .where(eq(chatThreads.id, threadId));

      let streams = 0;
      await context.route(
        (url) => url.pathname.endsWith(STREAM_PATH),
        (route) => {
          streams += 1;
          return route.abort();
        },
      );
      const asked = Promise.withResolvers<void>();
      const release = Promise.withResolvers<void>();
      await context.route(
        (url) => url.pathname.endsWith(`/chat/threads/${threadId}`),
        async (route) => {
          asked.resolve();
          await release.promise;
          await route.continue();
        },
      );
      await page.goto(
        `${baseUrl}/${defaultLocale}/threads/private/${threadId}`,
      );
      await asked.promise;

      const sent = page.waitForEvent("requestfailed", {
        predicate: (request) =>
          new URL(request.url()).pathname.endsWith(STREAM_PATH) &&
          request.method() === "POST",
      });
      const input = page
        .locator(`${getTourSelector(TOUR_DATA_ATTRS.CHAT_INPUT)} textarea`)
        .first();
      await input.fill("Synthetic early message");
      await input.press("Enter");
      await page.waitForTimeout(1_500);
      await page.screenshot({ path: ".tmp/e2e/early-send.png" });
      expect(await page.getByText("No model selected").count()).toBe(0);
      expect(streams).toBe(0);

      // Stop answers at once, holds it back and gives the text back.
      await page.getByRole("button", { name: "Stop" }).first().click();
      await page.waitForFunction(
        (selector) =>
          document.querySelector<HTMLTextAreaElement>(selector)?.value ===
          "Synthetic early message",
        `${getTourSelector(TOUR_DATA_ATTRS.CHAT_INPUT)} textarea`,
      );
      expect(streams).toBe(0);

      // Sent again, still too early: it goes out once the model is known.
      await input.press("Enter");
      await page.waitForTimeout(500);
      expect(streams).toBe(0);
      release.resolve();
      expect(streamSelection.parse((await sent).postDataJSON())).toEqual(own);
    },
  );
});
