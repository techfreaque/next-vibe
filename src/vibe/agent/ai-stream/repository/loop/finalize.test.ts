import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { type GenerateTextEndEvent, streamText } from "ai";
import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId, rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ThreadStreamingState } from "../../../chat/enum";
import { ChatModelId, getChatModelById } from "../../models";
import { ApiProvider } from "../../../models/models";
import { createNanoGPT } from "../../providers/nano-gpt/nano-gpt";
import { OpenRouterGenerationAttempts } from "../../providers/openrouter/generation-attempts";
import { type AiStreamTranslationKey, scopedTranslation } from "../../stream/i18n";
import { StreamErrorType } from "../run-state/constants";
import * as stream from "../run-state/stream";
import { complete } from "./finalize";
import { bookReplayedStep } from "./finished-step.fixture";
import { StreamLoop } from "./loop";

afterEach(() => mock.restore());

const HOST_REFUSAL = "refused this request under its content policy.";

const completionCases: {
  scenario: string;
  finishReason: "content_filter" | "stop" | "length";
  providerError?: string;
  messageKey?: AiStreamTranslationKey;
  hasAnswer?: boolean;
  completedAnswer?: boolean;
  headless?: boolean;
  relayReceiver?: boolean;
  unmetered?: boolean;
  viaNanoGpt?: boolean;
  previousDebit?: number;
  /** The SDK ended the stream with finishReason "error" (an error part). */
  errorFinish?: boolean;
}[] = [
  {
    scenario: "content filter",
    finishReason: "content_filter",
    messageKey: "errors.contentFiltered",
  },
  {
    scenario: "unmetered content filter before any output",
    finishReason: "content_filter",
    messageKey: "errors.contentFiltered",
    unmetered: true,
  },
  {
    scenario: "content filter reported in an error part",
    finishReason: "stop",
    providerError: "Your prompt was blocked by safety filters",
    messageKey: "errors.contentFiltered",
    errorFinish: true,
  },
  {
    scenario: "content filter after an earlier debit",
    finishReason: "content_filter",
    messageKey: "errors.contentFiltered",
    previousDebit: 1,
  },
  {
    scenario: "Claude Opus content filter before any output on NanoGPT",
    finishReason: "content_filter",
    messageKey: "errors.contentFiltered",
    unmetered: true,
    viaNanoGpt: true,
  },
  {
    scenario: "provider failure",
    finishReason: "stop",
    providerError: "Failed to process successful response 200",
    messageKey: "errors.streamError",
  },
  {
    // Prod 2026-12-17 12:11 (Z5ov): a NanoGPT 503 on Gemini 4 Neon was the
    // receipt, the error part and an empty-stream warning.
    scenario: "provider error part that ended the stream",
    finishReason: "stop",
    providerError: "The requested service is temporarily unavailable. Please try again later.",
    messageKey: "errors.providerBusy",
    errorFinish: true,
  },
  {
    scenario: "upstream interruption before the first answer",
    finishReason: "stop",
    providerError: "Stream interrupted: peer closed connection",
    messageKey: "errors.upstreamConnectionClosed",
    errorFinish: true,
  },
  {
    scenario: "upstream interruption after partial answer text",
    finishReason: "stop",
    providerError: "Stream interrupted: peer closed connection",
    messageKey: "errors.upstreamConnectionClosed",
    hasAnswer: true,
    errorFinish: true,
  },
  {
    scenario: "upstream interruption after an already delivered answer",
    finishReason: "stop",
    completedAnswer: true,
    errorFinish: true,
  },
  {
    scenario: "Venice duration limit after partial answer text",
    finishReason: "stop",
    providerError: "The request exceeded the 900 second maximum runtime. Please try again.",
    messageKey: "errors.providerDurationLimit",
    hasAnswer: true,
    errorFinish: true,
  },
  {
    scenario: "Antigravity tool permission denial",
    finishReason: "stop",
    providerError: "antigravity_tool_permission_denied",
    messageKey: "errors.antigravityToolPermissionDenied",
  },
  {
    scenario: "provider API credit refusal",
    finishReason: "stop",
    providerError: "Insufficient API credits. Please purchase more credits.",
    messageKey: "errors.providerCreditsUnavailable",
  },
  {
    scenario: "provider request byte limit",
    finishReason: "stop",
    providerError: 'HTTP 413 {"error":{"code":"upstream_rejected_request"}}',
    messageKey: "errors.providerRequestTooLarge",
  },
  {
    scenario: "provider rejection of an image in chat history",
    finishReason: "stop",
    providerError: "HTTP 400 The image data could not be decoded. Send a complete base64 encoded image.",
    messageKey: "errors.providerInvalidImage",
  },
  {
    scenario: "model output limit without an answer",
    finishReason: "length",
    messageKey: "errors.outputLimitBeforeAnswerFree",
  },
  {
    scenario: "visible partial answer at the model output limit",
    finishReason: "length",
    hasAnswer: true,
    messageKey: "info.turnOutputLimit",
  },
  {
    scenario: "complete answer in headless mode",
    finishReason: "stop",
    hasAnswer: true,
    headless: true,
  },
  {
    scenario: "visible partial answer in headless mode",
    finishReason: "length",
    hasAnswer: true,
    headless: true,
  },
  {
    scenario: "visible partial answer in a relayed chat",
    finishReason: "length",
    hasAnswer: true,
    headless: true,
    relayReceiver: true,
    messageKey: "info.turnOutputLimit",
  },
];

it.each(completionCases)(
  "reports the correct completion for $scenario",
  async ({
    finishReason,
    providerError,
    messageKey,
    hasAnswer = false,
    completedAnswer = false,
    headless = false,
    relayReceiver = false,
    unmetered = false,
    viaNanoGpt = false,
    previousDebit = 0,
    errorFinish = false,
  }) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const threadId = crypto.randomUUID();
    const filtered = finishReason === "content_filter";
    const model = viaNanoGpt
      ? ChatModelId.CLAUDE_OPUS_5_5
      : filtered
        ? ChatModelId.GPT_6_1_TERRA
        : ChatModelId.GROK_4_7;
    const user: JWTPublicPayloadType = {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    };
    const toolExecutionContext = rootlessToolExecutionContext();
    toolExecutionContext.threadId = threadId;
    toolExecutionContext.headless = headless;
    toolExecutionContext.relayReceiver = relayReceiver;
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
    ctx.dbWriter.totalCreditsCharged = previousDebit;
    ctx.lastProviderErrorText = providerError ?? null;
    ctx.activeProviderRequestId = "fixture-terminal-attempt";
    if (completedAnswer) {
      ctx.turnHasAnswerText = true;
      ctx.sdkEndLoop.recordText(true);
      ctx.sdkEndLoop.recordCall("rename", "rename-thread", undefined);
      ctx.sdkEndLoop.finishStep();
    }
    const partialAnswer = "The answer starts here.";
    const partialMessageId = crypto.randomUUID();
    if (hasAnswer) {
      ctx.turnHasAnswerText = true;
      ctx.currentAssistantContent = partialAnswer;
      ctx.currentAssistantMessageId = partialMessageId;
      ctx.lastAssistantMessageId = partialMessageId;
    }
    spyOn(stream, "clearStreamingState").mockResolvedValue({
      state: ThreadStreamingState.IDLE,
      updatedAt: new Date(),
    });
    const reportedError = spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
    const done = spyOn(ctx.dbWriter, "emitContentDoneRaw");
    const finalizeText = spyOn(ctx.dbWriter, "emitContentDone").mockResolvedValue(undefined);
    spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);
    const chunk = {
      id: "filter-fixture",
      provider: "OpenAI",
      choices: [{ index: 0, delta: hasAnswer ? { content: partialAnswer } : {}, finish_reason: finishReason }],
      usage: unmetered
        ? { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }
        : { prompt_tokens: 10, completion_tokens: 3, total_tokens: 13 },
    };
    const replay = Object.assign(
      async (): Promise<Response> =>
        new Response(`data: ${JSON.stringify(chunk)}\n\ndata: [DONE]\n\n`),
      { preconnect: fetch.preconnect },
    );
    // OpenRouter reports the serving provider, while NanoGPT may omit it.
    const router = createOpenRouter({ apiKey: "test", fetch: replay });
    const provider = filtered && !viaNanoGpt
      ? {
          chat: (modelId: string): ReturnType<typeof router.chat> => router.chat(modelId),
          generationAttempts: new OpenRouterGenerationAttempts({
            recorder: {
              started: (): Promise<void> => Promise.resolve(),
              ended: (): Promise<void> => Promise.resolve(),
            },
            modelId: model,
          }),
        }
      : createNanoGPT(logger, replay);
    const providerModel = provider.chat("fixture");
    const loop = new StreamLoop({
      provider,
      modelConfig: filtered
        ? {
            ...getChatModelById(model),
            apiProvider: viaNanoGpt
              ? ApiProvider.NANO_GPT
              : ApiProvider.OPENROUTER,
            providerModel: viaNanoGpt
              ? "anthropic/claude-opus-5.5"
              : "openai/gpt-6.1-terra",
          }
        : getChatModelById(model),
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
      onStepEnd: (step): Promise<void> =>
        bookReplayedStep(loop, step, errorFinish ? "error" : undefined),
      onEnd: (event): void => {
        completion = event;
      },
    });
    for await (const part of result.fullStream) {
      expect(part.type).not.toBe("error");
    }
    expect(completion).toBeDefined();
    const replayStream = spyOn(result, "consumeStream");
    await complete(
      loop,
      result,
      errorFinish && completion ? { ...completion, finishReason: "error" } : completion,
    );
    expect(replayStream).not.toHaveBeenCalled();
    // Only a last step that stopped by itself after text is an answer.
    expect(ctx.answerOutcome).toBe(
      finishReason === "stop" && hasAnswer && !providerError && !errorFinish
        ? "answered"
        : "noFinalAnswer",
    );

    expect(ctx.providerFinishReason).toBe(
      errorFinish ? "error" : finishReason === "content_filter" ? "content-filter" : finishReason,
    );
    if (messageKey) {
      expect(reportedError).toHaveBeenCalledTimes(1);
      expect(reportedError).toHaveBeenCalledWith(
        expect.objectContaining({
          // A content refusal names the serving model and its provider.
          content:
            messageKey === "errors.contentFiltered"
              ? expect.stringContaining(HOST_REFUSAL)
              : t(messageKey),
          // A refusal inside a 200 answer keeps the provider's finish reason.
          ...(messageKey === "errors.contentFiltered" &&
          finishReason === "content_filter"
            ? { refusal: expect.objectContaining({ type: "content_filter" }) }
            : {}),
        }),
      );
      if (messageKey === "errors.contentFiltered") {
        const content = reportedError.mock.calls[0]?.[0].content;
        expect(content?.includes("You weren’t charged for this turn.")).toBe(
          previousDebit === 0,
        );
      }
    } else {
      expect(reportedError).not.toHaveBeenCalled();
    }
    if (completedAnswer) {
      expect(error).toHaveBeenCalledWith(
        "[AI Stream] Provider returned finishReason=error",
        expect.objectContaining({
          occurrenceEvidence: expect.objectContaining({
            completedAnswerPreserved: true,
          }),
        }),
      );
      return;
    }
    if (hasAnswer) {
      expect(finalizeText).toHaveBeenCalledWith(
        expect.objectContaining({
          messageId: partialMessageId,
          content: partialAnswer,
          finishReason: errorFinish ? "error" : finishReason,
        }),
      );
      expect(done).not.toHaveBeenCalled();
      if (messageKey === "info.turnOutputLimit") {
        expect(reportedError).toHaveBeenCalledWith(
          expect.objectContaining({
            errorType: StreamErrorType.TURN_OUTPUT_LIMIT,
            parentId: partialMessageId,
          }),
        );
      }
      return;
    }
    expect(done).toHaveBeenCalledTimes(1);
    if (finishReason === "content_filter" && unmetered) {
      // Zero tokens, no output: the user still gets the localized bubble, the
      // refusal is counted instead of warned.
      expect(ctx.providerFailureFinishReason).toBe("content-filter");
      expect(warn).not.toHaveBeenCalledWith(
        "[AI Stream] Provider content filter triggered",
        expect.anything(),
      );
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.UNBILLED_CONTENT_FILTER_REFUSAL,
        expect.objectContaining({
          emptyStream: true,
          steps: 0,
          inputTokens: 0,
          outputTokens: 0,
          terminalFilterEvidence: expect.objectContaining({
            upstreamProvider: viaNanoGpt ? null : "OpenAI",
          }),
        }),
      );
    } else if (finishReason === "content_filter") {
      expect(ctx.providerFailureFinishReason).toBe("content-filter");
      expect(info).not.toHaveBeenCalledWith(
        OperationalOutcome.UNBILLED_CONTENT_FILTER_REFUSAL,
        expect.anything(),
      );
      expect(warn).toHaveBeenCalledWith(
        "[AI Stream] Provider content filter triggered",
        expect.objectContaining({
          terminalFilterEvidence: expect.objectContaining({
            upstreamProvider: "OpenAI",
            inputTokens: 10,
            outputTokens: 3,
          }),
          providerStepEvidence: expect.objectContaining({
            // The response id of the step names the terminal request
            // (e27a7e9bfa); the in-flight id is only the fallback.
            terminalStep: {
              requestId: "filter-fixture",
              answerTextStreamed: false,
              outputChars: 0,
            },
          }),
        }),
      );
    } else if (errorFinish) {
      // The error part's row is the event's record: no second warning.
      const rows = [...warn.mock.calls, ...error.mock.calls].map(([line]) => line);
      expect(rows).not.toContain(
        "[AI Stream] Provider returned empty stream - no assistant message created",
      );
      expect(info).toHaveBeenCalledWith(
        "[AI Stream] Empty stream after the provider error part (reported above)",
        expect.objectContaining({ finishReason: "error" }),
      );
    } else {
      expect(error).toHaveBeenCalledWith(
        "[AI Stream] Provider returned empty stream - no assistant message created",
        expect.objectContaining({
          streamFailureEvidence: expect.objectContaining({
            errorMessageId: reportedError.mock.calls[0]?.[0].messageId,
            presentedErrorKey: messageKey,
            writerSawAssistant: false,
            turnHadAnswerText: false,
          }),
        }),
      );
    }
  },
);
