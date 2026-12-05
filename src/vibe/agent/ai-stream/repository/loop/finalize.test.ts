import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { type GenerateTextEndEvent, streamText } from "ai";
import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId, rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ThreadStreamingState } from "../../../chat/enum";
import { ChatModelId, getChatModelById } from "../../models";
import { createNanoGPT } from "../../providers/nano-gpt";
import { scopedTranslation } from "../../stream/i18n";
import * as stream from "../core/stream";
import { complete } from "./finalize";
import { StreamLoop } from "./loop";

afterEach(() => mock.restore());

it.each([
  ["content filter", "content_filter", false, null, "errors.contentFiltered"],
  [
    "provider failure with a balance cap",
    "stop",
    true,
    "Failed to process successful response 200",
    "errors.streamError",
  ],
  [
    "provider API credit refusal with a balance cap",
    "stop",
    true,
    "Insufficient API credits. Please purchase more credits.",
    "errors.providerCreditsUnavailable",
  ],
  [
    "provider request byte limit with a balance cap",
    "stop",
    true,
    'HTTP 413 {"error":{"code":"upstream_rejected_request"}}',
    "errors.providerRequestTooLarge",
  ],
  [
    "provider rejection of an image in chat history",
    "stop",
    false,
    "HTTP 400 The image data could not be decoded. Send a complete base64 encoded image.",
    "errors.providerInvalidImage",
  ],
  ["balance cap exhaustion", "length", true, null, "errors.creditBudgetReached"],
  [
    "model output limit",
    "length",
    false,
    null,
    // Nothing was delivered, so nothing was billed.
    "errors.outputLimitBeforeAnswerFree",
  ],
] as const)(
  "shows one error for %s with no text",
  async (...[, finishReason, creditBudgetCapped, providerError, errorKey]) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const threadId = crypto.randomUUID();
    const filtered = finishReason === "content_filter";
    const model = filtered ? ChatModelId.GPT_6_1_TERRA : ChatModelId.GROK_4_7;
    const user: JWTPublicPayloadType = {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    };
    const toolExecutionContext = rootlessToolExecutionContext();
    toolExecutionContext.threadId = threadId;
    toolExecutionContext.rootFolderId = DefaultFolderId.INCOGNITO;
    const ctx = new stream.ToolExecutionContextImpl({
      sequenceId: crypto.randomUUID(),
      initialParentId: null,
      initialAssistantMessageId: crypto.randomUUID(),
      isIncognito: true,
      logger,
      creditsT: creditsScopedTranslation.scopedT(defaultLocale).t,
      locale: defaultLocale,
      wsEmit: (): EmitResult => ({
        delivered: false,
        relayed: false,
        dropped: true,
      }),
      emitTitle: (): void => undefined,
      streamRunId: undefined,
      toolExecutionContext,
    });
    ctx.creditBudgetCapped = creditBudgetCapped;
    ctx.lastProviderErrorText = providerError;
    ctx.activeProviderRequestId = "fixture-terminal-attempt";
    spyOn(stream, "clearStreamingState").mockResolvedValue({
      state: ThreadStreamingState.IDLE,
      updatedAt: new Date(),
    });
    const reportedError = spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
    const done = spyOn(ctx.dbWriter, "emitContentDoneRaw");
    spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);
    const chunk = {
      id: "filter-fixture",
      provider: "OpenAI",
      choices: [{ index: 0, delta: {}, finish_reason: finishReason }],
      usage: { prompt_tokens: 10, completion_tokens: 3, total_tokens: 13 },
    };
    const replay = Object.assign(
      async (): Promise<Response> =>
        new Response(`data: ${JSON.stringify(chunk)}\n\ndata: [DONE]\n\n`),
      { preconnect: fetch.preconnect },
    );
    const provider = filtered
      ? createOpenRouter({ apiKey: "test", fetch: replay })
      : createNanoGPT(logger, replay);
    const providerModel = provider.chat("fixture");
    const loop = new StreamLoop({
      provider,
      modelConfig: getChatModelById(model),
      messages: [],
      streamAbortController: new AbortController(),
      systemPrompt: "",
      tools: undefined,
      toolsConfig: new Map(),
      activeToolNames: null,
      ctx,
      threadId,
      model,
      skill: "fixture",
      isIncognito: true,
      userId: undefined,
      emittedToolResultIds: undefined,
      ttsHandler: null,
      user,
      locale: defaultLocale,
      logger,
      t,
      toolExecutionContext,
      creditBalance: 100,
      modelCost: 1,
      midStreamCompactingThreshold: 1,
      midStreamCompactingParams: {
        model,
        skill: "fixture",
        threadId,
        isIncognito: true,
        userId: undefined,
        user,
        providerModel,
        t,
      },
    });

    let completion: GenerateTextEndEvent | undefined;
    const result = streamText({
      model: providerModel,
      prompt: "fixture",
      onEnd: (event): void => {
        completion = event;
      },
    });
    for await (const part of result.fullStream) {
      expect(part.type).not.toBe("error");
    }
    expect(completion).toBeDefined();
    const replayStream = spyOn(result, "consumeStream");
    await complete(loop, result, completion);
    expect(replayStream).not.toHaveBeenCalled();

    expect(reportedError).toHaveBeenCalledTimes(1);
    expect(reportedError).toHaveBeenCalledWith(expect.objectContaining({ content: t(errorKey) }));
    expect(done).toHaveBeenCalledTimes(1);
    expect(ctx.providerFinishReason).toBe(
      finishReason === "content_filter" ? "content-filter" : finishReason,
    );
    if (finishReason === "content_filter") {
      expect(ctx.providerFailureFinishReason).toBe("content-filter");
      expect(warn).toHaveBeenCalledWith(
        "[AI Stream] Provider content filter triggered",
        expect.objectContaining({
          terminalFilterEvidence: expect.objectContaining({
            upstreamProvider: "OpenAI",
            inputTokens: 10,
            outputTokens: 3,
          }),
          providerStepEvidence: expect.objectContaining({
            terminalStep: {
              requestId: "fixture-terminal-attempt",
              answerTextStreamed: false,
              outputChars: 0,
            },
          }),
        }),
      );
    } else {
      expect(error).toHaveBeenCalledWith(
        "[AI Stream] Provider returned empty stream - no assistant message created",
        expect.objectContaining({
          streamFailureEvidence: expect.objectContaining({
            errorMessageId: reportedError.mock.calls[0]?.[0].messageId,
            presentedErrorKey: errorKey,
            writerSawAssistant: false,
            turnHadAnswerText: false,
          }),
        }),
      );
    }
  },
);
