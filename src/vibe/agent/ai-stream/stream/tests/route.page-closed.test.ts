/**
 * Owner rule (2026-12-27): a person who leaves or closes the page keeps the
 * answer running. Only an explicit Stop, retry or edit ends it. Incognito is
 * the exception, because its chat lives in the page.
 */

import type { LanguageModelV4StreamPart } from "@ai-sdk/provider";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { NextRequest } from "next-vibe/ui/lib/request";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { DefaultFolderId } from "../../../../core/execution-context";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { agentEnv } from "../../../env";
import * as envAvailability from "../../../availability/env-availability";
import { NO_SKILL_ID } from "../../../skills/constants";
import { scopedTranslation as cancelTranslation } from "../../cancel/i18n";
import { cancelRepository } from "../../cancel/repository";
import { ChatModelId } from "../../models";
import { AiStreamRepository } from "../../repository";
import { ProviderFactory } from "../../repository/model-choice/infra";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { scopedTranslation } from "../i18n";

const WORDS = Array.from({ length: 40 }, (_, index) => `word${index} `);
const FULL_ANSWER = WORDS.join("").trim();

const cleanups: Array<() => Promise<void> | void> = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) {
    await cleanup();
  }
});

/** Sends one message whose answer takes about two seconds to write. */
async function send(closed: "before" | "later"): Promise<{
  closePage: () => void;
  stop: () => Promise<void>;
  started: Promise<void>;
  sent: ReturnType<typeof AiStreamRepository.createAiStream>;
  ended: () => Promise<{ answer: string; state: string | undefined }>;
}> {
  const logger = createEndpointLogger(false, defaultLocale);
  const buyer = await createE2ECreditUser("page-closed", 0);
  cleanups.push(buyer.remove);
  const funded = await CreditRepository.addUserCredits(
    buyer.user.id,
    100,
    "permanent",
    logger,
    creditsTranslation.scopedT(defaultLocale).t,
  );
  expect(funded.success).toBe(true);

  let markStarted = (): void => undefined;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const model = new MockLanguageModelV4({
    doStream: async ({ abortSignal }) => {
      markStarted();
      const source = simulateReadableStream<LanguageModelV4StreamPart>({
        chunkDelayInMs: 50,
        chunks: [
          { type: "stream-start", warnings: [] },
          { type: "text-start", id: "answer" },
          ...WORDS.map((delta): LanguageModelV4StreamPart => ({
            type: "text-delta",
            id: "answer",
            delta,
          })),
          { type: "text-end", id: "answer" },
          {
            type: "finish",
            finishReason: { unified: "stop", raw: "stop" },
            usage: {
              inputTokens: {
                total: 100,
                noCache: 100,
                cacheRead: undefined,
                cacheWrite: undefined,
              },
              outputTokens: { total: 80, text: 80, reasoning: undefined },
            },
          },
        ],
      });
      return {
        stream: source.pipeThrough(new TransformStream(), {
          signal: abortSignal,
        }),
      };
    },
  });
  // The answer comes from the script above. A clean checkout has no provider
  // key, and a send without one is refused before any run starts.
  const originalKey = agentEnv.OPENROUTER_API_KEY;
  agentEnv.OPENROUTER_API_KEY = "fixture-only";
  const available = spyOn(
    envAvailability,
    "getEnvAvailability",
  ).mockResolvedValue({
    ...(await envAvailability.getEnvAvailability()),
    openRouter: true,
  });
  cleanups.push(() => {
    agentEnv.OPENROUTER_API_KEY = originalKey;
    available.mockRestore();
  });
  const provider = spyOn(
    ProviderFactory,
    "getProviderForModel",
  ).mockReturnValue({ chat: () => model });
  cleanups.push(() => provider.mockRestore());

  const page = new AbortController();
  if (closed === "before") {
    page.abort();
  }
  const threadId = crypto.randomUUID();
  const userMessageId = crypto.randomUUID();
  const sent = AiStreamRepository.createAiStream({
    locale: defaultLocale,
    logger,
    user: buyer.user,
    request: new NextRequest("http://localhost/api/en-US/ai-stream", {
      method: "POST",
      signal: page.signal,
    }),
    t: scopedTranslation.scopedT(defaultLocale).t,
    subAgentDepth: 0,
    excludeMemories: true,
    skipUncensoredConsentGate: true,
    data: {
      operation: "send",
      rootFolderId: DefaultFolderId.PRIVATE,
      threadId,
      userMessageId,
      parentMessageId: null,
      content: "Write forty words.",
      role: ChatMessageRole.USER,
      model: ChatModelId.KIMI_K3,
      skill: NO_SKILL_ID,
      favoriteConfig: null,
      toolConfirmations: null,
      messageHistory: [],
      voiceMode: { enabled: false },
      audioInput: { file: null },
      resumeToken: null,
      timezone: "UTC",
      attachments: null,
      executionContext: { mode: "local" },
    },
  });
  return {
    closePage: () => page.abort(),
    stop: async () => {
      const stopped = await cancelRepository.cancelStream(
        { threadId, messageId: userMessageId },
        buyer.user,
        cancelTranslation.scopedT(defaultLocale).t,
        logger,
        defaultLocale,
      );
      expect(stopped.success).toBe(true);
    },
    started,
    sent,
    ended: async () => {
      // A refused send has no thread to wait for.
      const accepted = await sent;
      expect(accepted.success ? null : accepted.message).toBeNull();
      for (;;) {
        const [thread] = await db
          .select({ state: chatThreads.streamingState })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId));
        if (thread?.state === ThreadStreamingState.IDLE) {
          const messages = await db
            .select({ role: chatMessages.role, content: chatMessages.content })
            .from(chatMessages)
            .where(eq(chatMessages.threadId, threadId));
          return {
            answer: messages
              .filter(({ role }) => role === ChatMessageRole.ASSISTANT)
              .map(({ content }) => content ?? "")
              .join("")
              .trim(),
            state: thread.state,
          };
        }
        await Bun.sleep(100);
      }
    },
  };
}

describe("a page closed without a Stop", () => {
  it("before the run listens: the answer is written and stored", async () => {
    const turn = await send("before");
    expect((await turn.ended()).answer).toBe(FULL_ANSWER);
  }, 60_000);

  it("in the middle of the answer: it is written to the end", async () => {
    const turn = await send("later");
    await turn.started;
    await Bun.sleep(500);
    turn.closePage();
    expect((await turn.ended()).answer).toBe(FULL_ANSWER);
  }, 60_000);
});

describe("a page closed after a Stop", () => {
  it("right after sending: no answer is written", async () => {
    const turn = await send("later");
    await turn.stop();
    turn.closePage();
    expect((await turn.ended()).answer).toBe("");
  }, 60_000);

  it("in the middle of the answer: it ends there", async () => {
    const turn = await send("later");
    await turn.started;
    await Bun.sleep(500);
    await turn.stop();
    turn.closePage();
    const { answer } = await turn.ended();
    expect(answer.length).toBeLessThan(FULL_ANSWER.length);
    expect(FULL_ANSWER.startsWith(answer)).toBe(true);
  }, 60_000);
});
