import { expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createCliBypassUser } from "next-vibe/platforms/cli/auth/cli-bypass-user";

import { ChatModelId } from "../ai-stream/models";
import { AiStreamRepository } from "../ai-stream/repository";
import type { HeadlessAiStreamResult } from "../ai-stream/repository/setup/setup";
import { askModel } from "./ask";

it.each([
  {
    name: "provider overload with a partial answer",
    result: {
      lastAiMessageContent: "Partial answer",
      providerFailureFinishReason: "error",
      providerErrorText: "Model is temporarily overloaded. Please retry.",
    },
    expected: { outcome: "error", text: null, reason: "errors.streamError" },
  },
  {
    name: "uncertain provider billing with no output",
    result: {
      lastAiMessageContent: null,
      providerErrorText:
        "Billing status is uncertain. Check the request status.",
    },
    expected: { outcome: "error", text: null, reason: "errors.streamError" },
  },
  {
    name: "a moderation service outage",
    result: {
      lastAiMessageContent: null,
      providerFailureFinishReason: "error",
      providerErrorText: "Moderation service is temporarily unavailable.",
    },
    expected: { outcome: "error", text: null, reason: "errors.streamError" },
  },
  {
    name: "empty answer",
    result: { lastAiMessageContent: null },
    expected: { outcome: "error", text: null, reason: "errors.noResponse" },
  },
  {
    name: "reasoning-only output without a final answer",
    result: { lastAiMessageContent: "<think>still thinking</think>" },
    expected: { outcome: "error", text: null, reason: "errors.noResponse" },
  },
  {
    name: "explicit provider content filter",
    result: {
      lastAiMessageContent: null,
      providerFailureFinishReason: "content-filter",
    },
    expected: { outcome: "content-filter", text: null },
  },
  {
    name: "complete answer",
    result: { lastAiMessageContent: "A complete answer." },
    expected: { outcome: "answer", text: "A complete answer." },
  },
] satisfies Array<{
  name: string;
  result: Pick<
    HeadlessAiStreamResult,
    "lastAiMessageContent" | "providerErrorText" | "providerFailureFinishReason"
  >;
  expected: { outcome: string; text: string | null; reason?: string };
}>)(
  "classifies $name before recording a benchmark result",
  async ({ result, expected }) => {
    const cost = 0.2;
    const spend: number[] = [];
    const messageId = crypto.randomUUID();
    const stream = spyOn(
      AiStreamRepository,
      "createAiStream",
    ).mockImplementation(async (params) => {
      await params.onBudgetSettled?.(cost);
      return success({
        success: true,
        messageId,
        lastAiMessageId: messageId,
        pinnedToolCount: 0,
        totalCreditsDeducted: 0,
        budgetCreditsUsed: cost,
        ...result,
      });
    });
    try {
      expect(
        await askModel({
          modelId: ChatModelId.GEMINI_3_PRO_IMAGE_PREVIEW,
          content: "Offline benchmark fixture",
          instruction: "Answer in one sentence.",
          user: createCliBypassUser(),
          locale: defaultLocale,
          logger: createEndpointLogger(false, defaultLocale),
          abortSignal: new AbortController().signal,
          fixtureScopeId: undefined,
          onSpend: async (credits) => {
            spend.push(credits);
          },
        }),
      ).toMatchObject({ success: true, data: { ...expected, cost } });
      expect(spend).toEqual([cost]);
    } finally {
      stream.mockRestore();
    }
  },
);
