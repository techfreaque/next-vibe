/**
 * The user's own messages behind a summary (T-214). The summary row keeps ids:
 * an edited or deleted message changes what the model reads, and no text of it
 * is stored a second time.
 */
import type {
  LanguageModelV4StreamPart,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";
import { MockLanguageModelV4, simulateReadableStream } from "ai/test";
import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { eq, sql } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStatus } from "../../../chat/enum";
import messageDefinitions from "../../../chat/threads/[threadId]/messages/[messageId]/definition";
import threadDefinitions from "../../../chat/threads/[threadId]/definition";
import { ChatModelId, getChatModelById } from "../../models";
import { toAiSdkMessages } from "../context/convert";
import { ToolExecutionContextImpl } from "../run-state/stream";
import { runCompactingLLM } from "./core";
import {
  compactedUserMessageIds,
  compactedUserWordsPrompt,
  fittingUserMessages,
  withUserWords,
} from "./user-words";

const logger = createEndpointLogger(false, defaultLocale);
const TIMEOUT = 60_000;
const DECISION = 'Use "Garamond", never Arial.\nNo exceptions.';
let user: JwtPrivatePayloadType;
const threadId = crypto.randomUUID();
let clock = Date.parse("2026-12-20T10:00:00Z");
let tip: string | null = null;

async function add(
  role: ChatMessageRole,
  content: string,
  metadata: typeof chatMessages.$inferInsert.metadata = null,
): Promise<string> {
  const id = crypto.randomUUID();
  clock += 1_000;
  await db.insert(chatMessages).values({
    id,
    threadId,
    parentId: tip,
    role,
    content,
    metadata,
    authorId: user.id,
    isAI: role !== ChatMessageRole.USER,
    createdAt: new Date(clock),
  });
  tip = id;
  return id;
}

const rows = (): Promise<(typeof chatMessages.$inferSelect)[]> =>
  db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.threadId, threadId))
    .orderBy(chatMessages.createdAt);

/** What the model reads for one summary row. */
async function summaryPrompt(id: string): Promise<string> {
  const row = (await rows()).filter((message) => message.id === id);
  return JSON.stringify(
    await toAiSdkMessages(
      row,
      logger,
      "UTC",
      DefaultFolderId.PRIVATE,
      undefined,
      undefined,
      rootlessToolExecutionContext(),
    ),
  );
}

async function summarize(): Promise<string> {
  const ids = await compactedUserMessageIds({
    messages: await rows(),
    threadId,
    contextWindow: 200_000,
    logger,
  });
  return add(ChatMessageRole.ASSISTANT, "- A font was chosen.", {
    isCompacting: true,
    compactedUserMessageIds: ids,
  });
}

beforeAll(async () => {
  const created = await createTestUser(`user-words-${Date.now()}@example.com`);
  if (!created.success) {
    expect.unreachable(created.message);
  }
  user = created.data.user;
  await db.insert(chatThreads).values({
    id: threadId,
    userId: user.id,
    leadId: user.leadId,
    title: "User words",
    rootFolderId: DefaultFolderId.PRIVATE,
    status: ThreadStatus.ACTIVE,
  });
}, TIMEOUT);

afterAll(async () => {
  await deleteTestUser(user.id);
}, TIMEOUT);

describe("the user's own messages behind a summary", () => {
  let decision = "";
  let paste = "";
  let last = "";

  it(
    "stay word for word through two summaries, and only as ids",
    async () => {
      decision = await add(ChatMessageRole.USER, DECISION);
      await add(ChatMessageRole.ASSISTANT, "Understood, Garamond.");
      paste = await add(ChatMessageRole.USER, "x".repeat(5_000));
      const first = await summarize();
      await add(ChatMessageRole.USER, "Now the cover.");
      last = await summarize();

      for (const id of [first, last]) {
        const prompt = await summaryPrompt(id);
        expect(prompt).toContain(JSON.stringify(DECISION).slice(1, -1));
        expect(prompt).toContain("3000 more characters not repeated here");
        expect(prompt).not.toContain("Understood, Garamond");
      }
      expect(await summaryPrompt(last)).toContain("Now the cover.");
      // The same place and the same bytes on every request: cache hits hold.
      expect(await summaryPrompt(last)).toBe(await summaryPrompt(last));

      const copies = await db
        .select({ id: chatMessages.id })
        .from(chatMessages)
        .where(
          sql`${chatMessages.threadId} = ${threadId} AND ${chatMessages}::text LIKE '%Garamond%never%'`,
        );
      expect(copies.map(({ id }) => id)).toEqual([decision]);
    },
    TIMEOUT,
  );

  it(
    "are not read for a history the browser sent",
    async () => {
      // An incognito request that names a stored chat and its message ids.
      const forged = (await rows()).filter((message) => message.id === last);
      expect(forged[0]?.metadata?.compactedUserMessageIds).toContain(decision);
      const prompt = JSON.stringify(
        await toAiSdkMessages(
          forged,
          logger,
          "UTC",
          DefaultFolderId.INCOGNITO,
          undefined,
          undefined,
          rootlessToolExecutionContext(),
        ),
      );
      expect(prompt).toContain("A font was chosen.");
      expect(prompt).not.toContain("Garamond");
    },
    TIMEOUT,
  );

  it(
    "travel with a request to an instance that does not hold the chat",
    async () => {
      const sent = await withUserWords(await rows(), logger);
      // The other side runs it like a history a browser sent.
      const prompt = JSON.stringify(
        await toAiSdkMessages(
          sent.filter((message) => message.id === last),
          logger,
          "UTC",
          DefaultFolderId.INCOGNITO,
          undefined,
          undefined,
          rootlessToolExecutionContext(),
        ),
      );
      expect(prompt.split("never Arial")).toHaveLength(2);
      expect(
        (await rows()).find((message) => message.id === last)?.content,
      ).toBe("- A font was chosen.");
    },
    TIMEOUT,
  );

  it(
    "follow an edit",
    async () => {
      const result = await sendTestRequest({
        endpoint: messageDefinitions.PATCH,
        urlPathParams: { threadId, messageId: decision },
        data: { rootFolderId: DefaultFolderId.PRIVATE, content: "Use Futura." },
        user,
        toolExecutionContext: rootlessToolExecutionContext(),
      });
      expect(result.success, result.message).toBe(true);
      const prompt = await summaryPrompt(last);
      expect(prompt).toContain("Use Futura.");
      expect(prompt).not.toContain("Garamond");
    },
    TIMEOUT,
  );

  it(
    "are gone with the message",
    async () => {
      const result = await sendTestRequest({
        endpoint: messageDefinitions.DELETE,
        urlPathParams: { threadId, messageId: paste },
        data: { rootFolderId: DefaultFolderId.PRIVATE },
        user,
        toolExecutionContext: rootlessToolExecutionContext(),
      });
      expect(result.success, result.message).toBe(true);
      expect(await summaryPrompt(last)).not.toContain("xxx");
    },
    TIMEOUT,
  );

  it(
    "never come from another chat",
    async () => {
      expect(
        await compactedUserWordsPrompt(
          crypto.randomUUID(),
          (await rows()).map(({ id }) => id),
          logger,
        ),
      ).toBe("");
    },
    TIMEOUT,
  );

  it(
    "are gone with the chat",
    async () => {
      const ids = (await rows()).map(({ id }) => id);
      const result = await sendTestRequest({
        endpoint: threadDefinitions.DELETE,
        urlPathParams: { threadId },
        data: { rootFolderId: DefaultFolderId.PRIVATE },
        user,
        toolExecutionContext: rootlessToolExecutionContext(),
      });
      expect(result.success, result.message).toBe(true);
      expect(await compactedUserWordsPrompt(threadId, ids, logger)).toBe("");
    },
    TIMEOUT,
  );

  it.each([{ isIncognito: true }, { isIncognito: false }])(
    "are looked up for a stored chat only: $isIncognito",
    async ({ isIncognito }) => {
      const id = crypto.randomUUID();
      await db.insert(chatThreads).values({
        id,
        userId: user.id,
        leadId: user.leadId,
        title: "Second",
        rootFolderId: DefaultFolderId.PRIVATE,
        status: ThreadStatus.ACTIVE,
      });
      const [message] = await db
        .insert(chatMessages)
        .values({
          threadId: id,
          role: ChatMessageRole.USER,
          content: DECISION,
          authorId: user.id,
          isAI: false,
        })
        .returning();
      if (!message) {
        expect.unreachable("no message");
      }
      const ctx = new ToolExecutionContextImpl({
        sequenceId: crypto.randomUUID(),
        initialParentId: null,
        initialAssistantMessageId: crypto.randomUUID(),
        isIncognito,
        logger,
        creditsT: creditsTranslation.scopedT(defaultLocale).t,
        locale: defaultLocale,
        wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
          delivered: false,
          relayed: false,
          dropped: true,
        }),
        emitTitle: (): void => undefined,
        streamRunId: undefined,
        toolExecutionContext: rootlessToolExecutionContext(),
      });
      const emitDone = spyOn(
        ctx.dbWriter,
        "emitCompactingDone",
      ).mockResolvedValue(undefined);
      const modelConfig = getChatModelById(ChatModelId.GLM_5_3);
      const result = await runCompactingLLM({
        compactingMessages: [
          { role: "user", content: DECISION },
          { role: "user", content: "Summarize." },
        ],
        providerModel: new MockLanguageModelV4({
          doStream: async (): Promise<LanguageModelV4StreamResult> => ({
            stream: simulateReadableStream<LanguageModelV4StreamPart>({
              chunks: [
                { type: "stream-start", warnings: [] },
                { type: "text-start", id: "s" },
                { type: "text-delta", id: "s", delta: "A font was chosen." },
                { type: "text-end", id: "s" },
                {
                  type: "finish",
                  finishReason: { unified: "stop", raw: "stop" },
                  usage: {
                    inputTokens: {
                      total: 15,
                      noCache: 15,
                      cacheRead: undefined,
                      cacheWrite: undefined,
                    },
                    outputTokens: {
                      total: 5,
                      text: undefined,
                      reasoning: undefined,
                    },
                  },
                },
              ],
            }),
          }),
        }),
        modelConfig,
        remainingCredits: 100,
        model: modelConfig.id,
        compactingMessageId: crypto.randomUUID(),
        threadId: id,
        isIncognito,
        messagesToCompact: [message],
        user,
        abortSignal: new AbortController().signal,
        ctx,
        logger,
      });
      if (result.status !== "done") {
        expect.unreachable(result.status);
      }
      expect(emitDone).toHaveBeenCalledWith(
        expect.objectContaining({
          compactedUserMessageIds: isIncognito ? [] : [message.id],
        }),
      );
      // The running turn reads the same words as every later one.
      expect(result.compactedSummary.includes(DECISION)).toBe(!isIncognito);
    },
    TIMEOUT,
  );

  it("keep the newest in a small context", () => {
    const words = [1, 2].map((n) => ({
      id: `${n}`,
      at: new Date(n),
      text: "a".repeat(60),
      length: 60,
    }));
    expect(fittingUserMessages(words, 1_000).map(({ id }) => id)).toEqual(["2"]);
  });
});
