import { worstCaseInputCredits, worstCaseOutputCredits } from "../billing/step-price";
import type {
  LanguageModelV4StreamPart,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";
import { APICallError, type ModelMessage, StreamProviderError } from "ai";
import { MockLanguageModelV4, simulateReadableStream } from "ai/test";
import { afterAll, beforeEach, expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { ceilLedgerCredits } from "@/credits/precision";
import { CreditRepository } from "@/credits/repository";

import { ApiProvider } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { createOpenUncensored } from "../../providers/openuncensored/openuncensored";
import {
  isProviderFailureLogged,
  markProviderRequestFailureLogged,
} from "../../providers/wire/provider-failure-receipt";
import { RESPONSE_SHAPE_METADATA_KEY } from "../../providers/wire/streaming-tool-call-processor";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import { ProviderFactory } from "../model-choice/infra";
import { estimateRequestMessageTokens } from "../context/request-input";
import * as routeFailover from "../model-choice/route-refusal-failover";
import { ToolExecutionContextImpl } from "../run-state/stream";
import { estimateInputTokens } from "../billing/token-estimator";
import { TurnTiming } from "../timing/turn-timing";
import {
  runCompactingLLM,
  SUMMARY_BUDGET_FLOOR_TOKENS,
  summaryOutputBudget,
  summaryOutputRoom,
  threadMediaListCallable,
  withSummaryLengthLimit,
} from "./core";
import { compactedSummaryWithMedia } from "./media-recovery";

const successfulWrite: ModelMessage[] = [
  {
    role: "assistant",
    content: [
      {
        type: "tool-call",
        toolCallId: "chapter",
        toolName: "cortex-write",
        input: { path: "chapter.md", content: "Chapter one" },
      },
    ],
  },
  {
    role: "tool",
    content: [
      {
        type: "tool-result",
        toolCallId: "chapter",
        toolName: "cortex-write",
        output: {
          type: "json",
          value: { responsePath: "/documents/book/chapter.md", size: 11 },
        },
      },
    ],
  },
];

/** Compaction reserves a pool-wide credit hold; the fixtures' leads have no wallet row. */
const reserveHold = spyOn(CreditRepository, "reserveModelRequest");
const releaseHolds = spyOn(CreditRepository, "releaseCreditHolds");
beforeEach(() => {
  reserveHold.mockImplementation(async (params) =>
    success({
      holdId: "compaction-hold-fixture",
      granted: params.desired,
      available: params.desired,
      spendable: params.desired,
      reserved: 0,
    }),
  );
  releaseHolds.mockResolvedValue(undefined);
});
afterAll(() => {
  reserveHold.mockRestore();
  releaseHolds.mockRestore();
});

it.each([
  { outcome: "outer-stream" },
  { outcome: "length-finish" },
  { outcome: "flagship-summary" },
  { outcome: "kimi-summary" },
  { outcome: "nano-gpt-qwen-summary" },
  { outcome: "minimax-summary" },
  { outcome: "input-unaffordable" },
  { outcome: "input-context-exceeded" },
  { outcome: "near-parasail-window" },
  { outcome: "response-reset" },
  { outcome: "nano-gpt-terminal-failure" },
  { outcome: "nano-gpt-failure-after-replacement" },
])(
  "attributes an empty compaction stream with $outcome",
  async ({ outcome }) => {
    const nearParasailWindow = outcome === "near-parasail-window";
    const minimaxSummary = outcome === "minimax-summary";
    const nanoGptSummary = outcome === "nano-gpt-qwen-summary";
    const replacedNanoGptAttempt =
      outcome === "nano-gpt-failure-after-replacement";
    const nanoGptFailure =
      outcome === "nano-gpt-terminal-failure" || replacedNanoGptAttempt;
    const kimiSummary = outcome === "kimi-summary";
    const completedSummary =
      outcome === "flagship-summary" ||
      minimaxSummary ||
      nanoGptSummary ||
      kimiSummary;
    const outer = new AbortController();
    // The summarizer has no wall-clock cap (prod 2026-12-18
    // YnImNMAQ-tHi9myL: a 600 s timer cut a live GLM summary).
    const timeout = spyOn(AbortSignal, "timeout");
    const locale = "en-US";
    const logger = createEndpointLogger(false, locale);
    const infoSpy = spyOn(logger, "info");
    const warnSpy = spyOn(logger, "warn");
    const ctx = new ToolExecutionContextImpl({
      sequenceId: crypto.randomUUID(),
      initialParentId: null,
      initialAssistantMessageId: crypto.randomUUID(),
      isIncognito: true,
      logger,
      creditsT: creditsScopedTranslation.scopedT(locale).t,
      locale,
      wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
        delivered: false,
        relayed: false,
        dropped: true,
      }),
      emitTitle: (): void => undefined,
      streamRunId: undefined,
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    const turnTiming = new TurnTiming(performance.now());
    const recordCompaction = spyOn(turnTiming, "recordCompactionProvider");
    ctx.turnTiming = turnTiming;
    const emitDone = spyOn(
      ctx.dbWriter,
      "emitCompactingDone",
    ).mockResolvedValue(undefined);
    const providerModel = new MockLanguageModelV4({
      doStream: async (): Promise<LanguageModelV4StreamResult> => ({
        response: {
          headers: {
            "cf-ray": "fixture-compaction-edge",
            date: "Wed, 01 Jan 2025 12:00:00 GMT",
          },
        },
        stream: new ReadableStream<LanguageModelV4StreamPart>({
          start(controller): void {
            controller.enqueue({ type: "stream-start", warnings: [] });
            if (nanoGptFailure) {
              const attempt = "compaction-terminal-fixture";
              markProviderRequestFailureLogged(attempt);
              controller.enqueue({
                type: "raw",
                rawValue: { nano_gpt_receipt_id: attempt },
              });
              if (replacedNanoGptAttempt) {
                controller.enqueue({
                  type: "raw",
                  rawValue: {
                    unbottled_attempt_replaced: {
                      rule: "upstream-body-read",
                      host: "nano-gpt",
                    },
                  },
                });
                controller.enqueue({
                  type: "raw",
                  rawValue: {
                    nano_gpt_receipt_id: "compaction-unlogged-replacement",
                  },
                });
              }
              controller.enqueue({
                type: "error",
                error: new StreamProviderError({
                  message:
                    "Service temporarily unavailable. Please try again later.",
                }),
              });
              controller.close();
              return;
            }
            if (outcome === "response-reset") {
              controller.enqueue({
                type: "error",
                error: new APICallError({
                  message: "Failed to process successful response",
                  url: "https://example.test/completions",
                  requestBodyValues: {},
                  statusCode: 200,
                  responseHeaders: { "x-request-id": "summary-fixture" },
                  cause: Object.assign(new Error("Socket connection closed"), {
                    code: "ECONNRESET",
                  }),
                }),
              });
              controller.close();
              return;
            }
            if (
              outcome !== "length-finish" &&
              !completedSummary &&
              !nearParasailWindow
            ) {
              return;
            }
            controller.enqueue({ type: "reasoning-start", id: "fixture" });
            controller.enqueue({
              type: "reasoning-delta",
              id: "fixture",
              delta: "Fixture reasoning",
            });
            controller.enqueue({ type: "reasoning-end", id: "fixture" });
            if (outcome === "length-finish") {
              controller.enqueue({
                type: "response-metadata",
                id: "fixture-empty-summary-receipt",
              });
            }
            if (completedSummary) {
              controller.enqueue({
                type: "response-metadata",
                id: "fixture-compaction-receipt",
              });
              controller.enqueue({ type: "text-start", id: "summary" });
              controller.enqueue({
                type: "text-delta",
                id: "summary",
                delta: "Preserved answer and the next step.",
              });
              controller.enqueue({
                type: "text-delta",
                id: "summary",
                delta: " Follow-up remains open.",
              });
              controller.enqueue({ type: "text-end", id: "summary" });
            }
            controller.enqueue({
              type: "finish",
              finishReason: completedSummary
                ? { unified: "stop", raw: "stop" }
                : { unified: "length", raw: "length" },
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
            });
            controller.close();
          },
          pull(controller): void {
            outer.abort(new StreamAbortError(AbortReason.USER_CANCELLED));
            controller.close();
          },
        }),
      }),
    });

    try {
      const model = minimaxSummary
        ? ChatModelId.MINIMAX_M3_1_FLASH
        : nanoGptSummary || nanoGptFailure
          ? ChatModelId.QWEN4_UNCENSORED_TEE
          : kimiSummary
            ? ChatModelId.KIMI_K3_1_PRO_UNCENSORED
            : outcome === "input-context-exceeded" || nearParasailWindow
              ? ChatModelId.UNCENSORED_LM_V1_2
              : outcome === "length-finish"
                ? ChatModelId.GLM_5_3_FLASH_UNCENSORED
                : ChatModelId.GLM_5_3_UNCENSORED;
      const apiProvider = minimaxSummary
        ? ApiProvider.OPENROUTER
        : nanoGptSummary || nanoGptFailure
          ? ApiProvider.NANO_GPT
          : outcome === "input-context-exceeded" || nearParasailWindow
            ? ApiProvider.UNCENSORED_AI
            : outcome === "length-finish"
              ? ApiProvider.VENICE_AI
              : ApiProvider.OPENUNCENSORED;
      const modelConfig = chatModelOptionsPool.find(
        (option) => option.id === model && option.apiProvider === apiProvider,
      );
      if (!modelConfig) {
        expect.unreachable("The compaction fixture provider route is missing");
      }
      const result = await runCompactingLLM({
        compactingMessages: [
          // Many texts that are each under the per-text cap: cutting the
          // largest ones cannot bring this input under the window, and even
          // staged summaries (staged-summary.ts) would need more than
          // MAX_COMPACTING_STAGES stages.
          ...(outcome === "input-context-exceeded"
            ? Array.from({ length: 80 }, (): ModelMessage => ({
                role: "user",
                content: "fixture ".repeat(5_000),
              }))
            : []),
          ...(nearParasailWindow
            ? Array.from({ length: 10 }, (): ModelMessage => ({
                role: "user",
                content: "fixture ".repeat(2_300),
              }))
            : []),
          ...(completedSummary ? successfulWrite : []),
          {
            role: "user",
            content:
              outcome === "input-unaffordable"
                ? "fixture ".repeat(140_000)
                : "Summarize the fixture.",
          },
          {
            role: "assistant",
            content: [
              { type: "reasoning", text: "Omitted internal reasoning." },
            ],
          },
          {
            role: "assistant",
            content: [
              { type: "reasoning", text: "Omitted internal reasoning." },
              { type: "text", text: "Preserved answer." },
            ],
          },
        ],
        providerModel,
        modelConfig,
        remainingCredits: outcome === "input-context-exceeded" ? 1_000 : 15,
        model,
        compactingMessageId: crypto.randomUUID(),
        threadId: crypto.randomUUID(),
        isIncognito: !completedSummary,
        messagesToCompact: [],
        user: {
          isPublic: true,
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.PUBLIC],
        },
        abortSignal: outer.signal,
        ctx,
        logger,
        midStreamPartition: {
          triggerTokens: 32_000,
          fixedContextTokens: 2_500,
          priorSummaryTokens: 1_500,
          middleTokens: 22_000,
          recentTokens: 8_000,
        },
      });

      if (outcome === "input-context-exceeded") {
        expect(result).toMatchObject({
          status: "input-context-exceeded",
          inputTokens: expect.any(Number),
        });
        expect(providerModel.doStreamCalls).toHaveLength(0);
        expect(emitDone).not.toHaveBeenCalled();
        expect(recordCompaction).not.toHaveBeenCalled();
        return;
      }

      if (outcome === "input-unaffordable") {
        expect(result).toEqual({ status: "input-unaffordable" });
        expect(providerModel.doStreamCalls).toHaveLength(0);
        expect(emitDone).not.toHaveBeenCalled();
        expect(recordCompaction).not.toHaveBeenCalled();
        expect(infoSpy).toHaveBeenCalledWith(
          OperationalOutcome.COMPACTING_INPUT_UNAFFORDABLE,
          expect.objectContaining({
            model,
            streamFailureEvidence: expect.objectContaining({
              providerDispatched: false,
            }),
          }),
        );
        expect(warnSpy).not.toHaveBeenCalled();
        return;
      }

      if (nearParasailWindow) {
        expect(result).toMatchObject({
          status: "empty",
          finishReason: "length",
        });
        expect(providerModel.doStreamCalls).toHaveLength(1);
        // Roughly 56k estimated input tokens. After the same safety allowance
        // as a chat step, the summary fits only below the route's 4096 floor.
        const requestedOutput = providerModel.doStreamCalls[0]?.maxOutputTokens;
        expect(requestedOutput).toBeGreaterThan(1024);
        expect(requestedOutput).toBeLessThan(4096);
        return;
      }

      if (nanoGptFailure) {
        expect(result.status).toBe("stream-error");
        if (result.status === "stream-error") {
          expect(result.evidence.providerRequestId).toBe(
            replacedNanoGptAttempt
              ? "compaction-unlogged-replacement"
              : "compaction-terminal-fixture",
          );
          expect(isProviderFailureLogged(result.error)).toBe(
            !replacedNanoGptAttempt,
          );
        }
        expect(emitDone).not.toHaveBeenCalled();
        return;
      }

      if (outcome === "response-reset") {
        // Shape only once text streamed, never the summary text itself.
        if (result.status === "stream-error") {
          expect(typeof result.evidence.summaryChars).toBe("number");
          expect(result.evidence.summaryRetries).toBe(0);
          expect(result.evidence.summaryShape === null).toBe(
            result.evidence.summaryChars === 0,
          );
          expect(JSON.stringify(result.evidence)).not.toContain("Fixture");
        }
        expect(result).toMatchObject({
          status: "stream-error",
          evidence: {
            apiProvider,
            providerModel: modelConfig.providerModel,
            upstreamStatus: 200,
            providerRequestId: "summary-fixture",
            upstreamConnectionCodes: ["ECONNRESET"],
            upstreamDisconnectCode: "ECONNRESET",
          },
        });
        expect(providerModel.doStreamCalls).toHaveLength(1);
        expect(emitDone).not.toHaveBeenCalled();
        return;
      }

      if (outcome === "length-finish") {
        expect(result).toMatchObject({
          status: "empty",
          finishReason: "length",
          outputTokens: 5,
          reasoningTokens: null,
          reasoningChars: "Fixture reasoning".length,
          apiProvider: modelConfig.apiProvider,
          providerModel: modelConfig.providerModel,
          providerRequestId: "fixture-empty-summary-receipt",
          toolCallCount: 0,
          textDeltaChars: 0,
          summaryRetries: 0,
        });
        expect(recordCompaction).toHaveBeenCalledWith(
          expect.objectContaining({
            providerModel: modelConfig.providerModel,
            estimatedInputTokens: expect.any(Number),
            inputMessageCount: 2,
            requestedReasoningEffort: "high",
            finishReason: "length",
            firstReasoningMs: expect.any(Number),
            sdkProviderMs: expect.any(Number),
            sdkRequestCount: 1,
            lastSdkRequestStartMs: expect.any(Number),
            sdkStepEndMs: expect.any(Number),
            finishPartMs: expect.any(Number),
            inputTokens: 15,
            outputTokens: 5,
            summaryChars: 0,
          }),
        );
      } else if (completedSummary) {
        expect(result).toEqual({
          status: "done",
          compactedSummary: expect.stringContaining(
            "thread-media-list → items[].url",
          ),
        });
        expect(emitDone).toHaveBeenCalledWith(
          expect.objectContaining({
            content: expect.stringContaining(
              '- Saved "/documents/book/chapter.md"',
            ),
            providerJob: {
              providerJobId: "fixture-compaction-receipt",
            },
          }),
        );
        expect(recordCompaction).toHaveBeenCalledWith(
          expect.objectContaining({
            providerModel: modelConfig.providerModel,
            requestedReasoningEffort: minimaxSummary
              ? null
              : nanoGptSummary
                ? "none"
                : "low",
            firstSummaryMs: expect.any(Number),
            midStreamPartition: {
              triggerTokens: 32_000,
              fixedContextTokens: 2_500,
              priorSummaryTokens: 1_500,
              middleTokens: 22_000,
              recentTokens: 8_000,
            },
            summaryDeltaCount: 2,
            preparationMs: expect.any(Number),
            settlementMs: expect.any(Number),
            persistenceMs: expect.any(Number),
            releaseHoldMs: expect.any(Number),
            providerRequestId: "fixture-compaction-receipt",
            requestStartedAt: expect.any(String),
            providerResponseDate: "2025-01-01T12:00:00.000Z",
            edgeRequestId: "fixture-compaction-edge",
          }),
        );
        expect(recordCompaction.mock.calls.at(-1)?.[0].lastSummaryMs).toEqual(
          expect.any(Number),
        );
        expect(
          recordCompaction.mock.calls.at(-1)?.[0].longestSummaryGapMs,
        ).toEqual(expect.any(Number));
      } else {
        expect(result).toMatchObject({
          status: "no-finish",
          interruption: outcome,
          compactedSummary: "",
          diagnostics: {
            model: ChatModelId.GLM_5_3_UNCENSORED,
            streamFailureEvidence: {
              summaryChars: 0,
              reasoningChars: 0,
            },
          },
        });
        expect(recordCompaction).toHaveBeenCalledWith(
          expect.objectContaining({
            requestedReasoningEffort: "low",
            summaryChars: 0,
            interruption: "outer-stream",
            outerAbortReason: AbortReason.USER_CANCELLED,
          }),
        );
      }
      expect(providerModel.doStreamCalls).toHaveLength(1);
      expect(
        providerModel.doStreamCalls[0]?.providerOptions?.["openaiCompatible"],
      ).toEqual(
        minimaxSummary
          ? undefined
          : {
              reasoningEffort: nanoGptSummary
                ? "none"
                : outcome === "length-finish"
                  ? "high"
                  : "low",
            },
      );
      const requestPrompt = JSON.stringify(
        providerModel.doStreamCalls[0]?.prompt,
      );
      expect(requestPrompt).toContain("Preserved answer.");
      if (minimaxSummary) {
        const messages = providerModel.doStreamCalls[0]?.prompt;
        expect(messages?.some((message) => message.role === "tool")).toBe(
          false,
        );
        expect(
          messages?.some(
            (message) =>
              message.role === "assistant" &&
              message.content.some(
                (part) =>
                  part.type === "tool-call" || part.type === "tool-result",
              ),
          ),
        ).toBe(false);
        expect(requestPrompt).toContain("Recorded tool activity");
        expect(requestPrompt).toContain("Recorded tool response");
        expect(requestPrompt).toContain("/documents/book/chapter.md");
      } else if (completedSummary) {
        expect(
          providerModel.doStreamCalls[0]?.prompt.some(
            (message) => message.role === "tool",
          ),
        ).toBe(true);
      }
      expect(requestPrompt).not.toContain("Omitted internal reasoning.");
      if (completedSummary) {
        expect(requestPrompt).toContain(
          "File changes reported by Cortex tools",
        );
      } else {
        expect(emitDone).not.toHaveBeenCalled();
      }
      expect(outer.signal.aborted).toBe(outcome === "outer-stream");
      expect(timeout).not.toHaveBeenCalled();
    } finally {
      recordCompaction.mockRestore();
      emitDone.mockRestore();
      timeout.mockRestore();
    }
  },
);

it("records apiProvider and upstreamCost when billing a completed compaction stream", async () => {
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const deductSpy = spyOn(
    CreditRepository,
    "deductCreditsForModelUsage",
  ).mockResolvedValue(success({ deducted: 1.5, charged: 1.5 }));
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.KIMI_K3 &&
      option.apiProvider === ApiProvider.OPENROUTER,
  );
  if (!modelConfig) {
    expect.unreachable("OpenRouter Kimi K3 route is required by the fixture");
  }
  const providerModel = new MockLanguageModelV4({
    doStream: async (): Promise<LanguageModelV4StreamResult> => ({
      stream: new ReadableStream<LanguageModelV4StreamPart>({
        start(controller): void {
          controller.enqueue({ type: "stream-start", warnings: [] });
          controller.enqueue({ type: "text-start", id: "t1" });
          controller.enqueue({
            type: "text-delta",
            id: "t1",
            delta: "Compacted thread summary.",
          });
          controller.enqueue({ type: "text-end", id: "t1" });
          controller.enqueue({
            type: "finish",
            finishReason: { unified: "stop", raw: "stop" },
            usage: {
              inputTokens: {
                total: 1000,
                noCache: 1000,
                cacheRead: 0,
                cacheWrite: 0,
              },
              outputTokens: { total: 50, text: 50, reasoning: 0 },
            },
            providerMetadata: {
              openrouter: {
                provider: "Relace",
                usage: { cost: 0.008 },
              },
            },
          });
          controller.close();
        },
      }),
    }),
  });

  try {
    const result = await runCompactingLLM({
      compactingMessages: [{ role: "user", content: "Summarize this thread." }],
      providerModel,
      modelConfig,
      remainingCredits: 100,
      model: modelConfig.id,
      compactingMessageId: crypto.randomUUID(),
      threadId: crypto.randomUUID(),
      isIncognito: true,
      messagesToCompact: [],
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      abortSignal: new AbortController().signal,
      ctx,
      logger,
    });

    expect(result).toEqual({
      status: "done",
      compactedSummary: "Compacted thread summary.",
    });
    expect(deductSpy).toHaveBeenCalledTimes(1);
    const call = deductSpy.mock.calls[0];
    expect(call?.[2]).toBe(modelConfig.id);
    expect(call?.[6]).toEqual({
      upstreamCostUsd: 0.008,
      fallbackCostUsd: 0,
      upstreamProvider: "Relace",
      billingBasis: "upstream_cost",
      // Far above the listed price: the person pays that price only.
      shownPriceCarriedUsd: expect.any(Number),
    });
    expect(call?.[7]).toBe(ApiProvider.OPENROUTER);
    // The summary's debit deletes its own hold in the same transaction.
    expect(call?.[10]).toEqual(["compaction-hold-fixture"]);
  } finally {
    deductSpy.mockRestore();
  }
});

it("restarts the summary when the provider wrapper replaces a reset attempt", async () => {
  // Prod 2026-12-18 LcN3GFJrMkHohPcD: NanoGPT reset the socket 3,862 summary
  // chars in; the wrapper's retry needs the replace marker to take over.
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const replaced = spyOn(ctx.dbWriter, "emitContentReplaced");
  const deductSpy = spyOn(
    CreditRepository,
    "deductCreditsForModelUsage",
  ).mockResolvedValue(success({ deducted: 1.5, charged: 1.5 }));
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.KIMI_K3 &&
      option.apiProvider === ApiProvider.OPENROUTER,
  );
  if (!modelConfig) {
    expect.unreachable("OpenRouter Kimi K3 route is required by the fixture");
  }
  let requestHeaders: Record<string, string | undefined> | undefined;
  const providerModel = new MockLanguageModelV4({
    doStream: async (options): Promise<LanguageModelV4StreamResult> => {
      requestHeaders = options.headers;
      return {
        stream: new ReadableStream<LanguageModelV4StreamPart>({
          start(controller): void {
            controller.enqueue({ type: "stream-start", warnings: [] });
            controller.enqueue({ type: "text-start", id: "t1" });
            controller.enqueue({
              type: "text-delta",
              id: "t1",
              delta: "Half of the first attempt",
            });
            controller.enqueue({
              type: "raw",
              rawValue: {
                unbottled_attempt_replaced: {
                  rule: "upstream-body-read",
                  host: "nano-gpt",
                },
              },
            });
            controller.enqueue({
              type: "text-delta",
              id: "t1",
              delta: "Retry summary.",
            });
            controller.enqueue({ type: "text-end", id: "t1" });
            controller.enqueue({
              type: "finish",
              finishReason: { unified: "stop", raw: "stop" },
              usage: {
                inputTokens: {
                  total: 1000,
                  noCache: 1000,
                  cacheRead: 0,
                  cacheWrite: 0,
                },
                outputTokens: { total: 50, text: 50, reasoning: 0 },
              },
              providerMetadata: {
                openrouter: { provider: "Relace", usage: { cost: 0.008 } },
              },
            });
            controller.close();
          },
        }),
      };
    },
  });

  try {
    const compactingMessageId = crypto.randomUUID();
    const result = await runCompactingLLM({
      compactingMessages: [{ role: "user", content: "Summarize this thread." }],
      providerModel,
      modelConfig,
      remainingCredits: 100,
      model: modelConfig.id,
      compactingMessageId,
      threadId: crypto.randomUUID(),
      isIncognito: true,
      messagesToCompact: [],
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      abortSignal: new AbortController().signal,
      ctx,
      logger,
    });

    expect(requestHeaders?.["x-unbottled-attempt-replace"]).toBe("1");
    expect(result).toEqual({
      status: "done",
      compactedSummary: "Retry summary.",
    });
    expect(replaced).toHaveBeenCalledWith(compactingMessageId, "");
  } finally {
    deductSpy.mockRestore();
    replaced.mockRestore();
  }
});

it("keeps and bills a summary that repeats itself as the model wrote it", async () => {
  const { logger, ctx, modelConfig } = budgetTestSetup();
  const warnSpy = spyOn(logger, "warn");
  const deductSpy = spyOn(
    CreditRepository,
    "deductCreditsForModelUsage",
  ).mockResolvedValue(success({ deducted: 1, charged: 1 }));
  const queued = spyOn(ctx.dbWriter, "emitCompactingDone");
  const summary = `The user asked for a trip plan. ${"Done again. ".repeat(200)}`;
  const providerModel = new MockLanguageModelV4({
    doStream: async (): Promise<LanguageModelV4StreamResult> => ({
      stream: simulateReadableStream({
        chunks: [
          { type: "stream-start", warnings: [] },
          { type: "text-start", id: "t1" },
          { type: "text-delta", id: "t1", delta: summary },
          { type: "text-end", id: "t1" },
          {
            type: "finish",
            finishReason: { unified: "stop", raw: "stop" },
            usage: {
              inputTokens: {
                total: 100,
                noCache: 100,
                cacheRead: 0,
                cacheWrite: 0,
              },
              outputTokens: { total: 600, text: 600, reasoning: 0 },
            },
          },
        ],
      }),
    }),
  });

  try {
    const result = await runCompactingLLM({
      compactingMessages: [{ role: "user", content: "Summarize this thread." }],
      providerModel,
      modelConfig,
      remainingCredits: 1000,
      model: modelConfig.id,
      compactingMessageId: crypto.randomUUID(),
      threadId: crypto.randomUUID(),
      isIncognito: true,
      messagesToCompact: [],
      saveCompactingState: async (_id, content) => {
        expect(queued).not.toHaveBeenCalled();
        expect(content).toBe(summary);
        const reportedSnapshot = (): boolean =>
          warnSpy.mock.calls.some(
            ([message, details]) =>
              message === "[Compacting] Summarizer still running" &&
              JSON.stringify(details).includes('"progressPhase":"save-snapshot"'),
          );
        for (let i = 0; i < 100 && !reportedSnapshot(); i++) {
          await new Promise((resolve) => setTimeout(resolve, 10));
        }
        return true;
      },
      user: budgetRunUser,
      abortSignal: new AbortController().signal,
      ctx,
      logger,
      progressLogMs: 20,
    });
    expect(result).toEqual({ status: "done", compactedSummary: summary });
    expect(deductSpy).toHaveBeenCalledTimes(1);
    expect(queued).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      "[Compacting] Summarizer still running",
      expect.objectContaining({
        progressPhase: "save-snapshot",
        phaseElapsedMs: expect.any(Number),
        finishPartMs: expect.any(Number),
        lastPartType: "finish",
      }),
    );
  } finally {
    warnSpy.mockRestore();
    deductSpy.mockRestore();
    queued.mockRestore();
  }
});

it("keeps a slow NanoGPT summary streaming until the caller stops and does not debit it", async () => {
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const warnSpy = spyOn(logger, "warn");
  const infoSpy = spyOn(logger, "info");
  const debit = spyOn(CreditRepository, "deductCreditsForModelUsage");
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED &&
      option.apiProvider === ApiProvider.NANO_GPT,
  );
  if (!modelConfig) {
    expect.unreachable(
      "NanoGPT DeepSeek Flash route is required by the fixture",
    );
  }
  const run = new AbortController();
  let requestAborted = false;
  const chunks = [
    "This thread started with a question. ",
    "It continued with an example.",
  ];
  const providerModel = new MockLanguageModelV4({
    doStream: async (options): Promise<LanguageModelV4StreamResult> => ({
      response: { headers: { "x-request-id": "nano-slow-summary-fixture" } },
      stream: new ReadableStream<LanguageModelV4StreamPart>({
        start(controller): void {
          controller.enqueue({ type: "stream-start", warnings: [] });
          controller.enqueue({ type: "text-start", id: "summary" });
          controller.enqueue({
            type: "text-delta",
            id: "summary",
            delta: chunks[0] ?? "",
          });
          const next = setTimeout(() => {
            controller.enqueue({
              type: "text-delta",
              id: "summary",
              delta: chunks[1] ?? "",
            });
          }, 10);
          options.abortSignal?.addEventListener("abort", () => {
            clearTimeout(next);
            requestAborted = true;
            controller.error(options.abortSignal?.reason);
          });
        },
      }),
    }),
  });

  try {
    const pending = runCompactingLLM({
      compactingMessages: [{ role: "user", content: "Summarize this thread." }],
      providerModel,
      modelConfig,
      remainingCredits: 100,
      model: modelConfig.id,
      compactingMessageId: crypto.randomUUID(),
      threadId: crypto.randomUUID(),
      isIncognito: true,
      messagesToCompact: [],
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      abortSignal: run.signal,
      ctx,
      logger,
      progressLogMs: 20,
    });
    // The log repeats: on a busy machine the first one can precede the second chunk.
    const loggedWholeText = (): boolean =>
      warnSpy.mock.calls.some(
        ([message, details]) =>
          message === "[Compacting] Summarizer still running" &&
          JSON.stringify(details).includes(
            `"summaryChars":${chunks.join("").length},`,
          ),
      );
    for (let i = 0; i < 100 && !loggedWholeText(); i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    expect(warnSpy).toHaveBeenCalledWith(
      "[Compacting] Summarizer still running",
      expect.objectContaining({
        summaryKind: "turn",
        isIncognito: true,
        stage: null,
        apiProvider: ApiProvider.NANO_GPT,
        providerRequestId: "nano-slow-summary-fixture",
        summaryCharsPerSecond: expect.any(Number),
        sdkRequestCount: 1,
        summaryChars: chunks.join("").length,
        summaryRetries: 0,
        progressPhase: "stream",
        finishPartMs: null,
      }),
    );
    expect(requestAborted).toBe(false);

    run.abort(new Error("user stopped"));
    const result = await pending;
    expect(result.status).toBe("no-finish");
    expect(requestAborted).toBe(true);
    expect(debit).not.toHaveBeenCalled();
    // The slow row gets its ending: how long it ran and why it stopped.
    expect(infoSpy).toHaveBeenCalledWith(
      "[Compacting] Slow summary ended",
      expect.objectContaining({
        summaryKind: "turn",
        isIncognito: true,
        finishReason: null,
        aborted: true,
        summaryFinishMs: null,
        summaryChars: chunks.join("").length,
      }),
    );
  } finally {
    run.abort();
    debit.mockRestore();
    warnSpy.mockRestore();
    infoSpy.mockRestore();
  }
});

function budgetTestSetup(): {
  logger: ReturnType<typeof createEndpointLogger>;
  ctx: ToolExecutionContextImpl;
  modelConfig: NonNullable<(typeof chatModelOptionsPool)[number]>;
} {
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED &&
      option.apiProvider === ApiProvider.COMPUTE_CHEAP,
  );
  if (!modelConfig) {
    expect.unreachable("compute-cheap DeepSeek route is required");
  }
  return { logger, ctx, modelConfig };
}

const budgetRunUser: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};

it("sizes the summary budget from the input it replaces, with a floor", () => {
  expect(summaryOutputBudget(30_000)).toBe(SUMMARY_BUDGET_FLOOR_TOKENS);
  expect(summaryOutputBudget(68_000)).toBe(SUMMARY_BUDGET_FLOOR_TOKENS);
  expect(summaryOutputBudget(200_000)).toBe(40_000);
});

it("gives a summary half of the room that is free under the trigger", () => {
  const room = { triggerTokens: 90_000, promptTokens: 95_000 };
  // 15K of system prompt, tools and kept messages stay: 75K are free.
  expect(
    summaryOutputRoom({ ...room, historyTokens: 80_000, reasoning: false }),
  ).toBe(37_500);
  // Thinking is not part of the next prompt.
  expect(
    summaryOutputRoom({ ...room, historyTokens: 80_000, reasoning: true }),
  ).toBe(45_692);
  // Never below what a summary needs, however little is free.
  expect(
    summaryOutputRoom({ ...room, historyTokens: 10_000, reasoning: false }),
  ).toBe(SUMMARY_BUDGET_FLOOR_TOKENS);
});

it.each([
  { promptTokens: 95_000, bounded: true },
  { promptTokens: undefined, bounded: false },
])(
  "asks for no more output than fits (prompt $promptTokens)",
  async ({ promptTokens, bounded }) => {
    const { logger, ctx, modelConfig } = budgetTestSetup();
    const deductSpy = spyOn(
      CreditRepository,
      "deductCreditsForModelUsage",
    ).mockResolvedValue(success({ deducted: 1, charged: 1 }));
    const providerModel = new MockLanguageModelV4({
      doStream: (): Promise<LanguageModelV4StreamResult> =>
        Promise.reject(new Error("not asked for text")),
    });
    try {
      await runCompactingLLM({
        compactingMessages: [
          { role: "user", content: "history word ".repeat(20_000) },
          { role: "user", content: "Summarize this thread." },
        ],
        providerModel,
        modelConfig,
        remainingCredits: 1000,
        model: modelConfig.id,
        triggerTokens: 60_000,
        promptTokens,
        compactingMessageId: crypto.randomUUID(),
        threadId: crypto.randomUUID(),
        isIncognito: true,
        messagesToCompact: [],
        user: budgetRunUser,
        abortSignal: new AbortController().signal,
        ctx,
        logger,
      });
      const asked = providerModel.doStreamCalls[0]?.maxOutputTokens ?? 0;
      expect(asked).toBeGreaterThanOrEqual(SUMMARY_BUDGET_FLOOR_TOKENS);
      expect(asked <= 60_000).toBe(bounded);
    } finally {
      deductSpy.mockRestore();
    }
  },
);

it("sends the route's own output maximum, never the expected summary size, and logs a summary that reaches it", async () => {
  // Prod 2026-12-19..23: 39 summaries stopped at their budget in mid-text.
  const { logger, ctx, modelConfig } = budgetTestSetup();
  expect(modelConfig.maxOutputTokens ?? 0).toBeGreaterThan(
    SUMMARY_BUDGET_FLOOR_TOKENS,
  );
  const warnSpy = spyOn(logger, "warn");
  const done = spyOn(ctx.dbWriter, "emitCompactingDone");
  const deductSpy = spyOn(
    CreditRepository,
    "deductCreditsForModelUsage",
  ).mockResolvedValue(success({ deducted: 1, charged: 1 }));
  const responseShape = {
    requestedMaxOutputTokens: modelConfig.maxOutputTokens ?? null,
    reportedOutputTokens: SUMMARY_BUDGET_FLOOR_TOKENS,
    wireFinishReason: "length",
  };
  const providerModel = new MockLanguageModelV4({
    doStream: async (): Promise<LanguageModelV4StreamResult> => ({
      stream: new ReadableStream<LanguageModelV4StreamPart>({
        start(controller): void {
          controller.enqueue({ type: "stream-start", warnings: [] });
          controller.enqueue({ type: "text-start", id: "t1" });
          controller.enqueue({
            type: "text-delta",
            id: "t1",
            delta: "The user is building firmware for a sensor board",
          });
          controller.enqueue({ type: "text-end", id: "t1" });
          controller.enqueue({
            type: "finish",
            finishReason: { unified: "length", raw: "length" },
            providerMetadata: { [RESPONSE_SHAPE_METADATA_KEY]: responseShape },
            usage: {
              inputTokens: {
                total: 1000,
                noCache: 1000,
                cacheRead: 0,
                cacheWrite: 0,
              },
              outputTokens: {
                total: SUMMARY_BUDGET_FLOOR_TOKENS,
                text: 2000,
                reasoning: SUMMARY_BUDGET_FLOOR_TOKENS - 2000,
              },
            },
          });
          controller.close();
        },
      }),
    }),
  });

  try {
    const result = await runCompactingLLM({
      compactingMessages: [{ role: "user", content: "Summarize this thread." }],
      providerModel,
      modelConfig,
      remainingCredits: 1000,
      model: modelConfig.id,
      compactingMessageId: crypto.randomUUID(),
      threadId: crypto.randomUUID(),
      isIncognito: true,
      messagesToCompact: [],
      user: budgetRunUser,
      abortSignal: new AbortController().signal,
      ctx,
      logger,
    });
    expect(providerModel.doStreamCalls[0]?.maxOutputTokens).toBe(
      modelConfig.maxOutputTokens,
    );
    // Kept as written, never a silent cut.
    expect(result).toEqual({
      status: "done",
      compactedSummary: "The user is building firmware for a sensor board",
    });
    expect(done).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      "[Compacting] Summary reached its output budget",
      expect.objectContaining({
        outputLimit: modelConfig.maxOutputTokens,
        responseShape,
        summaryChars: "The user is building firmware for a sensor board".length,
      }),
    );
  } finally {
    deductSpy.mockRestore();
    done.mockRestore();
    warnSpy.mockRestore();
  }
});

const bigCall = { toolCallId: "big-call", toolName: "crop_image" };
const OVERSIZED_PLACES: [string, (big: string) => ModelMessage[]][] = [
  [
    "attachment",
    (big) => [
      {
        role: "user",
        content: [
          { type: "text", text: "Analyse this file." },
          { type: "text", text: big },
        ],
      },
      { role: "assistant", content: "The request was too large." },
    ],
  ],
  [
    // Prod 2026-12-28 yg_GvIFB: an incognito picture inside the arguments.
    "tool call argument",
    (big) => [
      { role: "user", content: "Analyse this file." },
      {
        role: "assistant",
        content: [
          { type: "tool-call", ...bigCall, input: { inputMediaUrl: big } },
        ],
      },
      {
        role: "tool",
        content: [
          {
            type: "tool-result",
            ...bigCall,
            output: { type: "json", value: { ok: true } },
          },
        ],
      },
    ],
  ],
  [
    "tool result",
    (big) => [
      { role: "user", content: "Analyse this file." },
      {
        role: "assistant",
        content: [{ type: "tool-call", ...bigCall, input: {} }],
      },
      {
        role: "tool",
        content: [
          {
            type: "tool-result",
            ...bigCall,
            output: { type: "json", value: { page: big } },
          },
        ],
      },
    ],
  ],
];

it.each(OVERSIZED_PLACES)("summarizes a thread whose single %s is larger than the summarizer window", async (...[, historyWith]) => {
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const infoSpy = spyOn(logger, "info");
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const deductSpy = spyOn(
    CreditRepository,
    "deductCreditsForModelUsage",
  ).mockResolvedValue(success({ deducted: 0.5, charged: 0.5 }));
  const emitDone = spyOn(ctx.dbWriter, "emitCompactingDone").mockResolvedValue(
    undefined,
  );
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.KIMI_K3 &&
      option.apiProvider === ApiProvider.OPENROUTER,
  );
  if (!modelConfig) {
    expect.unreachable("OpenRouter Kimi K3 route is required by the fixture");
  }
  const providerModel = new MockLanguageModelV4({
    doStream: async (): Promise<LanguageModelV4StreamResult> => ({
      stream: new ReadableStream<LanguageModelV4StreamPart>({
        start(controller): void {
          controller.enqueue({ type: "stream-start", warnings: [] });
          controller.enqueue({ type: "text-start", id: "t1" });
          controller.enqueue({
            type: "text-delta",
            id: "t1",
            delta: "The user attached a very large document.",
          });
          controller.enqueue({ type: "text-end", id: "t1" });
          controller.enqueue({
            type: "finish",
            finishReason: { unified: "stop", raw: "stop" },
            usage: {
              inputTokens: {
                total: 40_000,
                noCache: 40_000,
                cacheRead: 0,
                cacheWrite: 0,
              },
              outputTokens: { total: 20, text: 20, reasoning: 0 },
            },
          });
          controller.close();
        },
      }),
    }),
  });
  // Prod 2026-12-08 (D16LfF): the attachment alone was ~3x the 1M window.
  const attachment = `HEAD-MARKER ${"x".repeat(modelConfig.contextWindow * 4)} TAIL-MARKER`;

  try {
    const result = await runCompactingLLM({
      compactingMessages: [
        ...historyWith(attachment),
        { role: "user", content: "Summarize this thread." },
      ],
      providerModel,
      modelConfig,
      remainingCredits: 10_000,
      model: modelConfig.id,
      compactingMessageId: crypto.randomUUID(),
      threadId: crypto.randomUUID(),
      isIncognito: true,
      messagesToCompact: [],
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      abortSignal: new AbortController().signal,
      ctx,
      logger,
    });

    expect(result).toEqual({
      status: "done",
      compactedSummary: "The user attached a very large document.",
    });
    expect(providerModel.doStreamCalls).toHaveLength(1);
    const requestPrompt = JSON.stringify(
      providerModel.doStreamCalls[0]?.prompt,
    );
    expect(requestPrompt).toContain("HEAD-MARKER");
    expect(requestPrompt).toContain("TAIL-MARKER");
    expect(requestPrompt).toContain("Analyse this file.");
    expect(requestPrompt).toContain("too large to summarize in full");
    expect(requestPrompt.length).toBeLessThan(100_000);
    expect(infoSpy).toHaveBeenCalledWith(
      OperationalOutcome.COMPACTING_OVERSIZED_TEXT_CAPPED,
      expect.objectContaining({
        cappedTexts: 1,
        omittedChars: attachment.length - 80_000,
      }),
    );
  } finally {
    emitDone.mockRestore();
    deductSpy.mockRestore();
  }
});

it("names thread-media-list only where the tool cascade lets the model call it", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const user: JwtPayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.CUSTOMER],
  };
  const withTools = (toolIds: string[] | null): ToolExecutionContext => ({
    ...rootlessToolExecutionContext(),
    rootFolderId: DefaultFolderId.PRIVATE,
    availableToolsOverride:
      toolIds?.map((toolId) => ({ toolId, requiresConfirmation: false })) ??
      null,
  });

  // A skill whitelist without the tool: the summary must not point there
  // (prod 2026-12-15, "execute-tool denied by permission cascade").
  expect(
    await threadMediaListCallable({
      isIncognito: false,
      toolExecutionContext: withTools(["generate_image", "tool-help"]),
      user,
      logger,
    }),
  ).toBe(false);
  expect(
    await threadMediaListCallable({
      isIncognito: false,
      toolExecutionContext: withTools(["generate_image", "thread-media-list"]),
      user,
      logger,
    }),
  ).toBe(true);
  expect(
    await threadMediaListCallable({
      isIncognito: true,
      toolExecutionContext: withTools(["thread-media-list"]),
      user,
      logger,
    }),
  ).toBe(false);

  const url = "https://example.com/media/amber-lighthouse.png";
  const modelMessages: ModelMessage[] = [
    {
      role: "tool",
      content: [
        {
          type: "tool-result",
          toolCallId: "image",
          toolName: "generate_image",
          output: { type: "json", value: { imageUrl: url } },
        },
      ],
    },
  ];
  const denied = compactedSummaryWithMedia({
    summary: "The image was generated.",
    mediaListCallable: false,
    storedMessages: [],
    modelMessages,
  });
  expect(denied).not.toContain("thread-media-list");
  expect(denied).toContain(`generate_image: ${url}`);
  expect(
    compactedSummaryWithMedia({
      summary: "The image was generated.",
      mediaListCallable: true,
      storedMessages: [],
      modelMessages,
    }),
  ).toContain("thread-media-list → items[].url");
});

it("keeps a short exact media link in an incognito summary", () => {
  const url = "https://example.com/media/amber-lighthouse.png";
  const result = compactedSummaryWithMedia({
    summary: "The image was generated.",
    mediaListCallable: false,
    storedMessages: [],
    modelMessages: [
      {
        role: "tool",
        content: [
          {
            type: "tool-result",
            toolCallId: "image",
            toolName: "generate_image",
            output: { type: "json", value: { imageUrl: url } },
          },
        ],
      },
    ],
  });
  expect(result).toContain(`generate_image: ${url}`);
});

it("refuses a summary whose input the pinned OpenUncensored host prices above the wallet", async () => {
  // Prod 2026-12-07 (dHV_OwP9TesU-Fdp): GLM 5.3 listed at $0.39/M input was
  // pinned to a $1/M host; the summary's input alone exceeded the balance.
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const infoSpy = spyOn(logger, "info");
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.GLM_5_3_UNCENSORED &&
      option.apiProvider === ApiProvider.OPENUNCENSORED,
  );
  if (!modelConfig) {
    expect.unreachable("missing OpenUncensored GLM 5.3 route");
  }
  const chat = Object.assign(
    async (): Promise<Response> => {
      expect.unreachable("an unaffordable summary must not be dispatched");
    },
    { preconnect: fetch.preconnect },
  );
  const catalog = Object.assign(
    async (): Promise<Response> =>
      Response.json({
        id: modelConfig.providerModel,
        providers: [
          {
            name: "pinned-fixture",
            status: "online",
            pricing: {
              input_per_mtok: 10,
              output_per_mtok: 20,
              cache_read_per_mtok: 2.5,
            },
          },
        ],
      }),
    { preconnect: fetch.preconnect },
  );
  const providerModel = createOpenUncensored(
    logger,
    chat,
    undefined,
    modelConfig,
    catalog,
  ).chat(modelConfig.providerModel);
  const compactingMessages: ModelMessage[] = [
    { role: "user", content: "fixture ".repeat(20_000) },
  ];
  const tokens = estimateInputTokens(compactingMessages, "", undefined);
  const remainingCredits = 20;
  // Affordable at the listed route price, not at the pinned host's tariff.
  expect(worstCaseInputCredits(modelConfig, tokens)).toBeLessThan(
    remainingCredits,
  );

  const result = await runCompactingLLM({
    compactingMessages,
    providerModel,
    modelConfig,
    remainingCredits,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    compactingMessageId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    isIncognito: true,
    messagesToCompact: [],
    user: {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    abortSignal: new AbortController().signal,
    ctx,
    logger,
  });

  expect(result).toEqual({ status: "input-unaffordable" });
  expect(infoSpy).toHaveBeenCalledWith(
    OperationalOutcome.COMPACTING_INPUT_UNAFFORDABLE,
    expect.objectContaining({ remainingCredits }),
  );
});

it("refuses a summary whose input fits the wallet but whose minimum output does not", async () => {
  // Prod 2026-12-09 (U72o8f8E): a mid-turn GLM 5.3 summary was admitted on
  // its input alone and cost 3.5 credits with 3.29 left; the turn's own model
  // charge then came up short.
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const infoSpy = spyOn(logger, "info");
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.GLM_5_3_UNCENSORED &&
      option.apiProvider === ApiProvider.OPENUNCENSORED,
  );
  if (!modelConfig) {
    expect.unreachable("missing OpenUncensored GLM 5.3 route");
  }
  const chat = Object.assign(
    async (): Promise<Response> => {
      expect.unreachable("an unaffordable summary must not be dispatched");
    },
    { preconnect: fetch.preconnect },
  );
  const catalog = Object.assign(
    async (): Promise<Response> =>
      Response.json({
        id: modelConfig.providerModel,
        providers: [
          {
            name: "pinned-fixture",
            status: "online",
            pricing: {
              input_per_mtok: 0.39,
              output_per_mtok: 1.32,
              cache_read_per_mtok: 0.15,
            },
          },
        ],
      }),
    { preconnect: fetch.preconnect },
  );
  const providerModel = createOpenUncensored(
    logger,
    chat,
    undefined,
    modelConfig,
    catalog,
  ).chat(modelConfig.providerModel);
  const compactingMessages: ModelMessage[] = [
    { role: "user", content: "fixture ".repeat(2_000) },
  ];
  const tokens = estimateInputTokens(compactingMessages, "", undefined);
  const inputCredits = worstCaseInputCredits(modelConfig, tokens);
  const remainingCredits = inputCredits + 0.1;

  const result = await runCompactingLLM({
    compactingMessages,
    providerModel,
    modelConfig,
    remainingCredits,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    compactingMessageId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    isIncognito: true,
    messagesToCompact: [],
    user: {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    abortSignal: new AbortController().signal,
    ctx,
    logger,
  });

  expect(result).toEqual({ status: "input-unaffordable" });
  expect(infoSpy).toHaveBeenCalledWith(
    OperationalOutcome.COMPACTING_INPUT_UNAFFORDABLE,
    expect.objectContaining({
      remainingCredits,
      minimumSummaryTokens: 8192,
    }),
  );
});

function holdTestContext(): {
  ctx: ToolExecutionContextImpl;
  logger: ReturnType<typeof createEndpointLogger>;
} {
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  return { ctx, logger };
}

function kimiRoute(): (typeof chatModelOptionsPool)[number] {
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.KIMI_K3 &&
      option.apiProvider === ApiProvider.OPENROUTER,
  );
  if (!modelConfig) {
    return expect.unreachable("OpenRouter Kimi K3 route is required");
  }
  return modelConfig;
}

it("prices and holds the finalized summary input, including a bounded code marker", async () => {
  const { ctx, logger } = holdTestContext();
  const modelConfig = kimiRoute();
  const closing = "Summarize this thread.";
  const code = `\`\`\`ts\n${"// large source\n".repeat(1_000)}\`\`\``;
  const providerModel = new MockLanguageModelV4({
    doStream: async (): Promise<LanguageModelV4StreamResult> =>
      expect.unreachable("a refused hold must prevent stream dispatch"),
  });

  reserveHold.mockResolvedValue(
    success({
      holdId: null,
      granted: 0,
      available: 0,
      spendable: 0,
      reserved: 0,
    }),
  );
  const outcome = await runCompactingLLM({
    compactingMessages: [
      { role: "assistant", content: code },
      { role: "user", content: closing },
    ],
    providerModel,
    modelConfig,
    remainingCredits: 1_000,
    model: modelConfig.id,
    compactingMessageId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    isIncognito: true,
    messagesToCompact: [],
    user: budgetRunUser,
    abortSignal: new AbortController().signal,
    ctx,
    logger,
  });

  const base: ModelMessage[] = [
    {
      role: "assistant",
      content:
        '[Source code block "```ts" in the original message. Summarize the surrounding context.]',
    },
    { role: "user", content: closing },
  ];
  const tokens = estimateRequestMessageTokens(
    withSummaryLengthLimit(
      base,
      SUMMARY_BUDGET_FLOOR_TOKENS,
      estimateRequestMessageTokens(base, modelConfig),
    ),
    modelConfig,
  );
  expect(outcome).toEqual({ status: "input-unaffordable" });
  expect(reserveHold).toHaveBeenLastCalledWith(
    expect.objectContaining({
      desired: ceilLedgerCredits(
        worstCaseInputCredits(modelConfig, tokens) +
          worstCaseOutputCredits(
            modelConfig,
            SUMMARY_BUDGET_FLOOR_TOKENS,
            tokens,
          ),
      ),
    }),
    expect.anything(),
    expect.anything(),
    expect.anything(),
  );
});

it("refuses a summary when other requests of the pool hold the credits it needs", async () => {
  // U72o8f8E: compaction held nothing, so a parallel request of the same
  // pool could spend the credits the summary was admitted on.
  const { ctx, logger } = holdTestContext();
  const infoSpy = spyOn(logger, "info");
  reserveHold.mockImplementation(async () =>
    success({
      holdId: null,
      granted: 0,
      available: 0.2,
      spendable: 50,
      reserved: 49.8,
      activeHolderCount: 2,
    }),
  );
  const modelConfig = kimiRoute();
  const providerModel = new MockLanguageModelV4({
    doStream: async (): Promise<LanguageModelV4StreamResult> =>
      expect.unreachable("a refused summary must not be dispatched"),
  });

  const result = await runCompactingLLM({
    compactingMessages: [{ role: "user", content: "Summarize this thread." }],
    providerModel,
    modelConfig,
    remainingCredits: 50,
    model: modelConfig.id,
    compactingMessageId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    isIncognito: true,
    messagesToCompact: [],
    user: {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    abortSignal: new AbortController().signal,
    ctx,
    logger,
  });

  expect(result).toEqual({ status: "input-unaffordable" });
  expect(providerModel.doStreamCalls).toHaveLength(0);
  expect(infoSpy).toHaveBeenCalledWith(
    OperationalOutcome.COMPACTING_INPUT_UNAFFORDABLE,
    expect.objectContaining({
      poolRefusal: expect.objectContaining({
        poolAvailableCredits: 0.2,
        poolReservedCredits: 49.8,
      }),
    }),
  );
});

it("never cuts a summary at a partial hold and frees the hold when it fails", async () => {
  const { ctx, logger } = holdTestContext();
  const modelConfig = kimiRoute();
  let desired = 0;
  let minimum = 0;
  reserveHold.mockImplementation(async (params) => {
    desired = params.desired;
    minimum = params.minimum;
    return success({
      holdId: "partial-hold",
      granted: params.minimum,
      available: params.minimum,
      spendable: 50,
      reserved: 50 - params.minimum,
    });
  });
  const providerModel = new MockLanguageModelV4({
    doStream: async (): Promise<LanguageModelV4StreamResult> => ({
      stream: new ReadableStream<LanguageModelV4StreamPart>({
        start(controller): void {
          controller.enqueue({ type: "stream-start", warnings: [] });
          controller.enqueue({ type: "error", error: new Error("upstream") });
          controller.close();
        },
      }),
    }),
  });

  const result = await runCompactingLLM({
    compactingMessages: [{ role: "user", content: "Summarize this thread." }],
    providerModel,
    modelConfig,
    remainingCredits: 50,
    model: modelConfig.id,
    compactingMessageId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    isIncognito: true,
    messagesToCompact: [],
    user: {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    abortSignal: new AbortController().signal,
    ctx,
    logger,
  });

  expect(result.status).toBe("stream-error");
  expect(minimum).toBeLessThan(desired);
  const maxOutputTokens = providerModel.doStreamCalls[0]?.maxOutputTokens;
  // The grant buys ~8192 tokens; the request still carries the route's own
  // maximum within the context room.
  expect(maxOutputTokens).toBeGreaterThan(SUMMARY_BUDGET_FLOOR_TOKENS);
  expect(releaseHolds).toHaveBeenCalledWith(["partial-hold"], logger);
});

// Prod 2026-12-27 0yuxcuqX48zRuLSr: "Billing status is uncertain" ended the
// summary, and the person's turn with it, although another host could write it.
it.each([true, false])(
  "asks the model's next host after a failed one, which serves: %s",
  async (nextServes) => {
    const user: JwtPayloadType = {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    };
    const { ctx, logger } = holdTestContext();
    const { toolExecutionContext } = ctx.dbWriter;
    const modelConfig = chatModelOptionsPool.find(
      (option) => option.apiProvider === ApiProvider.NANO_GPT,
    );
    const otherHost = chatModelOptionsPool.find(
      (option) => option.apiProvider === ApiProvider.OPENROUTER,
    );
    if (!modelConfig || !otherHost) {
      expect.unreachable("Expected two providers in the catalog");
      return;
    }
    // The next route is another host of the same model.
    const next = { ...otherHost, id: modelConfig.id };
    const failed = (message: string): LanguageModelV4StreamResult => ({
      stream: simulateReadableStream<LanguageModelV4StreamPart>({
        chunks: [
          { type: "stream-start", warnings: [] },
          { type: "error", error: new Error(message) },
        ],
      }),
    });
    const usage = {
      inputTokens: {
        total: 100,
        noCache: 100,
        cacheRead: undefined,
        cacheWrite: undefined,
      },
      outputTokens: { total: 10, text: 10, reasoning: undefined },
    };
    const nextModel = new MockLanguageModelV4({
      doStream: async () =>
        nextServes
          ? {
              stream: simulateReadableStream<LanguageModelV4StreamPart>({
                chunks: [
                  { type: "stream-start", warnings: [] },
                  { type: "text-start", id: "s" },
                  {
                    type: "text-delta",
                    id: "s",
                    delta: "Second host summary.",
                  },
                  { type: "text-end", id: "s" },
                  {
                    type: "finish",
                    finishReason: { unified: "stop", raw: "stop" },
                    usage,
                  },
                ],
              }),
            }
          : failed("Second host failed."),
    });
    const route = spyOn(routeFailover, "nextRouteAfter").mockImplementation(
      // Two hosts in all: none is left once the first has failed the request.
      async (...[, , , , , , { tried = [] } = {}]) =>
        tried.length > 0 ? undefined : next,
    );
    const provider = spyOn(
      ProviderFactory,
      "getProviderForModel",
    ).mockReturnValue({ chat: () => nextModel });
    const deduct = spyOn(
      CreditRepository,
      "deductCreditsForModelUsage",
    ).mockResolvedValue(success({ deducted: 1.5, charged: 1.5 }));
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const result = await runCompactingLLM({
        compactingMessages: [
          { role: "user", content: "Summarize this thread." },
        ],
        providerModel: new MockLanguageModelV4({
          doStream: async () =>
            failed("Billing status is uncertain. Check the request status."),
        }),
        modelConfig,
        remainingCredits: 1_000,
        model: modelConfig.id,
        compactingMessageId: crypto.randomUUID(),
        threadId: crypto.randomUUID(),
        isIncognito: true,
        messagesToCompact: [],
        user,
        abortSignal: new AbortController().signal,
        ctx,
        logger,
        toolExecutionContext,
      });

      expect(nextModel.doStreamCalls).toHaveLength(1);
      expect(result.status).toBe(nextServes ? "done" : "stream-error");
      // Only the delivered summary is charged, once and at its own host.
      expect(deduct).toHaveBeenCalledTimes(nextServes ? 1 : 0);
      if (nextServes) {
        expect(deduct.mock.calls[0]).toContain(ApiProvider.OPENROUTER);
        expect(deduct.mock.calls[0]).not.toContain(ApiProvider.NANO_GPT);
      }
      // The first host's failure keeps its error row, recovered or not.
      expect(error).toHaveBeenCalledWith(
        expect.stringContaining(
          "[Route failover] Provider broke off an answer",
        ),
        expect.objectContaining({
          apiProvider: ApiProvider.NANO_GPT,
          recovered: nextServes,
          source: "compaction",
        }),
      );
    } finally {
      route.mockRestore();
      provider.mockRestore();
      deduct.mockRestore();
      error.mockRestore();
    }
  },
);
