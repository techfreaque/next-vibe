/**
 * Two paid calls in one answer. The balance behind the history is from the
 * start of the answer, so the second call is only decided on the right figure
 * when the result of the first one names what is left (T-287).
 */

import type {
  LanguageModelV4Prompt,
  LanguageModelV4StreamPart,
} from "@ai-sdk/provider";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { DefaultFolderId } from "../../../../core/execution-context";
import * as envAvailability from "../../../availability/env-availability";
import { chatMessages } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { agentEnv } from "../../../env";
import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
import { ImageGenModelId } from "../../../media/image-generation/models";
import { ImageGenerationRepository } from "../../../media/image-generation/repository";
import { NO_SKILL_ID } from "../../../skills/constants";
import { ChatModelId } from "../../models";
import { AiStreamRepository } from "../../repository";
import { shownBalance } from "../../repository/context/media-models-note";
import { ProviderFactory } from "../../repository/model-choice/infra";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { scopedTranslation } from "../i18n";

const PICTURE_CREDITS = 120;
const LEFT = /\\?"creditsLeft\\?":([\d.]+)/g;

const cleanups: Array<() => Promise<void> | void> = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).toReversed()) {
    await cleanup();
  }
});

/** Two pictures, one after the other, then the answer. */
function step(number: number): LanguageModelV4StreamPart[] {
  const last = number === 3;
  return [
    { type: "stream-start", warnings: [] },
    ...(last
      ? ([
          { type: "text-start", id: "answer" },
          { type: "text-delta", id: "answer", delta: "Both are done." },
          { type: "text-end", id: "answer" },
        ] satisfies LanguageModelV4StreamPart[])
      : ([
          {
            type: "tool-call",
            toolCallId: `picture-${number}`,
            toolName: EXECUTE_TOOL_ALIAS,
            input: JSON.stringify({
              toolName: IMAGE_GEN_ALIAS,
              input: { prompt: `Boat number ${number}` },
            }),
          },
        ] satisfies LanguageModelV4StreamPart[])),
    {
      type: "finish",
      finishReason: last
        ? { unified: "stop", raw: "stop" }
        : { unified: "tool-calls", raw: "tool_calls" },
      usage: {
        inputTokens: {
          total: 100,
          noCache: 100,
          cacheRead: undefined,
          cacheWrite: undefined,
        },
        outputTokens: { total: 20, text: 20, reasoning: undefined },
      },
    },
  ];
}

it("decides the second paid call on the balance after the first", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t: creditsT } = creditsScopedTranslation.scopedT(defaultLocale);
  const buyer = await createE2ECreditUser("balance-after-call", 500);
  cleanups.push(buyer.remove);

  // The pictures are not made, but the wallet really pays for them.
  const walletAfter: number[] = [];
  const pictures = spyOn(ImageGenerationRepository, "submit").mockImplementation(
    async () => {
      const paid = await CreditRepository.deductCreditsForFeature(
        buyer.user,
        PICTURE_CREDITS,
        IMAGE_GEN_ALIAS,
        logger,
        creditsT,
        defaultLocale,
      );
      const balance = await CreditRepository.getCreditBalanceForUser(
        buyer.user,
        defaultLocale,
        logger,
        creditsT,
      );
      if (!paid.success || !balance.success) {
        return expect.unreachable("the wallet pays for the picture");
      }
      walletAfter.push(balance.data.total);
      return success({
        imageUrl: "https://example.com/boat.png",
        creditCost: paid.data.charged,
        modelUsed: ImageGenModelId.CHROMA,
      });
    },
  );
  cleanups.push(() => pictures.mockRestore());

  const prompts: LanguageModelV4Prompt[] = [];
  const model = new MockLanguageModelV4({
    doStream: async ({ prompt }) => {
      prompts.push(structuredClone(prompt));
      return {
        stream: simulateReadableStream({ chunks: step(prompts.length) }),
      };
    },
  });
  const originalKey = agentEnv.OPENROUTER_API_KEY;
  agentEnv.OPENROUTER_API_KEY = "never-called";
  const available = spyOn(
    envAvailability,
    "getEnvAvailability",
  ).mockResolvedValue({
    ...(await envAvailability.getEnvAvailability()),
    openRouter: true,
    // The balance stands next to the media models, and Chroma draws the boats.
    veniceAI: true,
  });
  const provider = spyOn(
    ProviderFactory,
    "getProviderForModel",
  ).mockReturnValue({ chat: () => model });
  cleanups.push(() => {
    agentEnv.OPENROUTER_API_KEY = originalKey;
    available.mockRestore();
    provider.mockRestore();
  });

  const threadId = crypto.randomUUID();
  const sent = await AiStreamRepository.createAiStream({
    awaitResult: true,
    locale: defaultLocale,
    logger,
    user: buyer.user,
    request: undefined,
    t: scopedTranslation.scopedT(defaultLocale).t,
    subAgentDepth: 0,
    excludeMemories: true,
    skipUncensoredConsentGate: true,
    data: {
      operation: "send",
      rootFolderId: DefaultFolderId.PRIVATE,
      threadId,
      userMessageId: crypto.randomUUID(),
      parentMessageId: null,
      content: "Draw two boats, one after the other.",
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
  expect(sent.success ? null : sent.message).toBeNull();
  expect(await drainBackgroundWork(60_000)).toBe(true);
  expect(pictures).toHaveBeenCalledTimes(2);
  expect(prompts.length).toBeGreaterThanOrEqual(3);

  const [first, second, third] = prompts.map((prompt) =>
    JSON.stringify(prompt),
  );
  const left = (text: string | undefined): number[] =>
    [...(text ?? "").matchAll(LEFT)].map(([, credits]) => Number(credits));

  expect(first).toContain("credits when this answer started");
  expect(left(first)).toEqual([]);
  // What each decision reads is what the wallet holds. The answer's own steps
  // may have been charged in between, never more than a few credits.
  const [afterFirst, afterSecond] = left(third);
  expect(left(second)).toEqual([afterFirst ?? Number.NaN]);
  expect(afterFirst).toBeLessThanOrEqual(shownBalance(walletAfter[0] ?? 0));
  expect(afterFirst).toBeGreaterThan((walletAfter[0] ?? 0) - 10);
  expect(afterSecond).toBeLessThanOrEqual(shownBalance(walletAfter[1] ?? 0));
  expect(afterSecond).toBeLessThan((afterFirst ?? 0) - 50);
  expect(second).toMatch(/creditCost/);

  // The figure is appended: each request repeats the one before it in full. The
  // system block behind the question refreshes its file list, so it is left out.
  const [chat1, chat2, chat3] = prompts.map((prompt) =>
    prompt.filter(({ role }, index) => index === 0 || role !== "system"),
  );
  expect(chat2?.slice(0, chat1?.length)).toEqual(chat1);
  expect(chat3?.slice(0, chat2?.length)).toEqual(chat2);

  // The stored result, which the person's screen shows, does not have it.
  const rows = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(eq(chatMessages.threadId, threadId));
  const stored = JSON.stringify(rows);
  expect(stored).toContain("creditCost");
  expect(stored).not.toContain("creditsLeft");
}, 120_000);
