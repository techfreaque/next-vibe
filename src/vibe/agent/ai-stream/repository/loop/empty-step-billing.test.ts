/**
 * No output, no charge (2026-11-30: a reviewer was billed for an empty
 * reply). A provider request that delivered nothing (empty stream,
 * reasoning-only, provider error, cut before the first token) is free on its
 * own, including an empty continuation after a completed tool call.
 * Synthetic provider shapes, no network.
 */

import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { APICallError, streamText } from "ai";
import {
  afterEach,
  describe,
  expect,
  it,
  type Mock,
  mock,
  spyOn,
} from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditUsageChannel } from "@/credits/usage-channel";
import { runWithCreditUsageChannel } from "@/credits/usage-channel-context";

import { ThreadStreamingState } from "../../../chat/enum";
import {
  ApiProvider,
  calculateCreditCost,
  calculateTokenCostUsd,
  listedCostToCredits,
  upstreamCostToCredits,
} from "../../../models/models";
import {
  type ChatModelOption,
  ChatModelId,
  chatModelOptionsPool,
  getChatModelById,
} from "../../models";
import { chatModelDefinitions } from "../../models-definitions";
import * as recorder from "../../provider-costs/recorder";
import { createAimlApi } from "../../providers/aiml-api";
import { createNanoGPT } from "../../providers/nano-gpt/nano-gpt";
import {
  type GenerationAttemptRecord,
  OpenRouterGenerationAttempts,
} from "../../providers/openrouter/generation-attempts";
import { OPENROUTER_TOKEN_FALLBACK_MULTIPLIER } from "../../providers/openrouter/pricing";
import { markProviderRequestFailureLogged } from "../../providers/wire/provider-failure-receipt";
import { withBufferedToolCalls } from "../../providers/wire/tool-call-delta-buffer";
import { createVeniceAI } from "../../providers/venice-ai";
import { scopedTranslation } from "../../stream/i18n";
import { WEB_SEARCH_ALIAS } from "../../../tools/web-search/constants";
import {
  AbortReason,
  StreamAbortError,
  StreamErrorType,
} from "../run-state/constants";
import type { DeductAndEmitCreditsParams } from "../messages/db-writer/credits";
import { NativeRunMeter } from "../../providers/native-agent/billing/native-run-meter";
import { subscriptionRunMeter } from "../../providers/native-agent/billing/subscription-run-meter";
import * as stream from "../run-state/stream";
import {
  readOpenRouterGenerationId,
  type reconcileCutOffStepCost,
} from "../errors/cut-off-cost";
import { AbortErrorHandler } from "../errors/errors";
import { billCompletedSteps } from "../billing/early-end-charge";
import { complete } from "./finalize";
import { runAbortHandler } from "./abort-turn";
import { bookReplayedStep } from "./finished-step.fixture";
import { stepProducedOutput } from "./helpers";
import { StreamLoop } from "./loop";
import type { StreamLoopParams } from "./state";
import { onStepFinish } from "./record-model-step";

afterEach(() => mock.restore());

const EMPTY_STEP = {
  usage: { inputTokens: 500, outputTokens: 200, totalTokens: 700 },
  finishReason: "stop",
  text: "",
  toolCallCount: 0,
  files: [],
  onlyRenameCalls: false,
  onlyHousekeepingCalls: false,
};

function chunkStream(
  ...chunks: ReadonlyArray<{
    content?: string;
    reasoning?: string;
    finishReason?: string;
    usage?: {
      prompt_tokens: number;
      completion_tokens: number;
      total_tokens?: number;
      cost?: number;
    };
  }>
): string {
  return `${chunks
    .map(
      (chunk) =>
        `data: ${JSON.stringify({
          id: "billing-fixture",
          choices: [
            {
              index: 0,
              delta: { content: chunk.content, reasoning: chunk.reasoning },
              finish_reason: chunk.finishReason ?? null,
            },
          ],
          ...(chunk.usage ? { usage: chunk.usage } : {}),
        })}`,
    )
    .join("\n\n")}\n\ndata: [DONE]\n\n`;
}

interface Harness {
  loop: StreamLoop;
  ctx: stream.ToolExecutionContextImpl;
  /** Replays the body and books its step; `false` leaves booking to the test. */
  run: (bookStep?: boolean) => ReturnType<typeof streamText>;
  /** Number of model charges attempted. */
  charges: () => number;
  /** What the first model charge costs the person, undefined when none. */
  billed: () => number | undefined;
  /** Its price before a turn without a result is made free. */
  priced: () => number | undefined;
  /** Contents of the error bubbles shown. */
  errorContents: () => string[];
  interruptionTypes: () => string[];
  interruptionId: () => string | undefined;
  warningCalls: () => Parameters<EndpointLogger["warn"]>[];
  /** Absorbed provider charges recorded (provider-cut steps). */
  absorbedCharges: () => Parameters<
    typeof recorder.recordAbsorbedProviderCharge
  >[0][];
}

/** The catalog option, or the model's route on one provider when named. */
function routeModelConfig(
  model: ChatModelId,
  routeProvider: ApiProvider | undefined,
): ChatModelOption {
  const option = getChatModelById(model);
  const route = chatModelDefinitions[model]?.providers.find(
    (p) => p.apiProvider === routeProvider,
  );
  return route
    ? { ...option, apiProvider: route.apiProvider, providerModel: route.providerModel }
    : option;
}

/** What the person pays for a charge: nothing for a turn without a result. */
function debitOf(params: DeductAndEmitCreditsParams): number {
  return params.type === "model" && params.waived ? 0 : params.amount;
}

function setup(
  model: ChatModelId,
  body: string,
  providerOverride?: StreamLoopParams["provider"],
  routeProvider?: ApiProvider,
  createMeter?: StreamLoopParams["createMeter"],
): Harness {
  const logger = createEndpointLogger(false, defaultLocale);
  const warning = spyOn(logger, "warn");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const threadId = crypto.randomUUID();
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
  spyOn(stream, "clearStreamingState").mockResolvedValue({
    state: ThreadStreamingState.IDLE,
    updatedAt: new Date(),
  });
  const reportedError = spyOn(
    ctx.dbWriter,
    "emitErrorMessage",
  ).mockResolvedValue(undefined);
  spyOn(ctx.dbWriter, "writeTokenMetadataOnly").mockResolvedValue(undefined);
  spyOn(ctx.dbWriter, "emitContentDone").mockResolvedValue(undefined);
  const deduct = spyOn(ctx.dbWriter, "deductAndEmitCredits").mockImplementation(
    async (params) => {
      params.onSettled?.(debitOf(params));
    },
  );
  const absorbed = spyOn(
    recorder,
    "recordAbsorbedProviderCharge",
  ).mockResolvedValue(undefined);
  const provider =
    providerOverride ??
    createNanoGPT(
      logger,
      Object.assign(async () => new Response(body), {
        preconnect: fetch.preconnect,
      }),
    );
  const providerModel = provider.chat("fixture");
  const loop = new StreamLoop({
    provider,
    modelConfig: routeModelConfig(model, routeProvider),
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
    createMeter,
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
  return {
    loop,
    ctx,
    run: (bookStep = true) =>
      streamText({
        model: providerModel,
        prompt: "fixture",
        onStepEnd: async (step): Promise<void> => {
          if (bookStep) {
            await bookReplayedStep(loop, step);
          }
        },
      }),
    charges: () => deduct.mock.calls.length,
    billed: () => {
      const params = deduct.mock.calls[0]?.[0];
      return params && debitOf(params);
    },
    priced: () => deduct.mock.calls[0]?.[0].amount,
    errorContents: () =>
      reportedError.mock.calls.flatMap(([event]) => event.content ?? []),
    interruptionTypes: () =>
      reportedError.mock.calls.map(([event]) => event.errorType),
    interruptionId: () => reportedError.mock.calls[0]?.[0].messageId,
    warningCalls: () => warning.mock.calls,
    absorbedCharges: () => absorbed.mock.calls.map(([charge]) => charge),
  };
}

describe("stepProducedOutput", () => {
  it("counts visible text, tool calls and files only", () => {
    const none = { text: "", toolCallCount: 0, fileCount: 0 };
    expect(stepProducedOutput(none)).toBe(false);
    expect(stepProducedOutput({ ...none, text: "  \n" })).toBe(false);
    expect(stepProducedOutput({ ...none, text: "<think>plan</think>" })).toBe(
      false,
    );
    expect(stepProducedOutput({ ...none, text: "<think>unclosed" })).toBe(
      false,
    );
    expect(stepProducedOutput({ ...none, text: "Hi" })).toBe(true);
    expect(
      stepProducedOutput({ ...none, text: "<think>plan</think>Answer" }),
    ).toBe(true);
    expect(stepProducedOutput({ ...none, toolCallCount: 1 })).toBe(true);
    expect(stepProducedOutput({ ...none, fileCount: 1 })).toBe(true);
  });
});

describe("turn completion (models without tools)", () => {
  it.each([false, true])(
    "absorbs a Venice reasoning-only stop (continuation: %s)",
    async (tracked) => {
      const requestId = "venice-empty-fixture";
      const cost = 0.012;
      const events = [
        {
          id: requestId,
          choices: [
            {
              index: 0,
              delta: { reasoning_content: "Reasoning only" },
              finish_reason: null,
            },
          ],
        },
        {
          id: requestId,
          choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
        },
        {
          id: requestId,
          choices: [],
          usage: {
            prompt_tokens: 500,
            completion_tokens: 20,
            total_tokens: 520,
          },
          cost: { usd: cost, diem: 0 },
        },
      ];
      const body =
        events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("") +
        "data: [DONE]\n\n";
      const provider = createVeniceAI(
        createEndpointLogger(false, defaultLocale),
        Object.assign(
          async () =>
            new Response(body, {
              headers: { "content-type": "text/event-stream" },
            }),
          { preconnect: fetch.preconnect },
        ),
      );
      const { loop, ctx, run, billed, priced, absorbedCharges } = setup(
        ChatModelId.KIMI_K3_1_PRO_OBLITERATUS,
        body,
        provider,
        // The model's NanoGPT route sorts first at the same price.
        ApiProvider.VENICE_AI,
      );
      const result = run();
      if (tracked) {
        onStepFinish(loop, {
          ...EMPTY_STEP,
          toolCallCount: 1,
          finishReason: "tool-calls",
          response: { id: "venice-completed-tool-fixture" },
          providerMetadata: {
            [ApiProvider.VENICE_AI]: { usage: { cost: 0.01 } },
          },
        });
        onStepFinish(loop, {
          ...EMPTY_STEP,
          response: { id: requestId },
          providerMetadata: await result.providerMetadata,
        });
      }

      await complete(loop, result);

      expect(await result.reasoningText).toBe("Reasoning only");
      expect(billed()).toBe(0);
      expect(priced()).toBe(
        tracked ? listedCostToCredits(0.01, loop.p.modelConfig) : 0,
      );
      expect(ctx.providerJobIds).toEqual(
        tracked ? ["venice-completed-tool-fixture"] : [],
      );
      expect(absorbedCharges()).toEqual([
        expect.objectContaining({
          apiProvider: ApiProvider.VENICE_AI,
          providerJobId: requestId,
          ...(tracked && { absorptionReason: "empty-after-tools" }),
          endedBy: "body",
          finishReason: "stop",
          costUsd: cost,
          costSource: "provider-reported",
        }),
      ]);
    },
  );

  it("absorbs the exact receipt for an AI/ML API refusal without an answer", async () => {
    const body = [
      {
        id: "aiml_refused_fixture",
        choices: [{ index: 0, delta: {}, finish_reason: "content_filter" }],
        usage: { prompt_tokens: 500, completion_tokens: 0, total_tokens: 500 },
        meta: { usage: { usd_spent: 0.012 } },
      },
    ].map((event) => `data: ${JSON.stringify(event)}\n\n`).join("") + "data: [DONE]\n\n";
    const provider = createAimlApi(
      createEndpointLogger(false, defaultLocale),
      Object.assign(async () => new Response(body, {
        headers: { "content-type": "text/event-stream" },
      }), { preconnect: fetch.preconnect }),
    );
    const { loop, run, billed, errorContents, absorbedCharges } = setup(
      ChatModelId.GPT_5_4_PRO,
      body,
      provider,
    );

    await complete(loop, run());

    expect(billed()).toBe(0);
    expect(errorContents()).toEqual([
      expect.stringContaining("refused this request under its content policy."),
    ]);
    expect(absorbedCharges()).toEqual([
      expect.objectContaining({
        apiProvider: ApiProvider.AIMLAPI,
        providerJobId: "aiml_refused_fixture",
        finishReason: "content_filter",
        costUsd: 0.012,
        costSource: "provider-reported",
      }),
    ]);
  });

  it.each([
    ["uncensored-ai", ChatModelId.UNCENSORED_LM_V1_2, ApiProvider.UNCENSORED_AI],
    ["AI/ML API", ChatModelId.GPT_5_4_PRO, ApiProvider.AIMLAPI],
  ] as const)(
    "absorbs a metered %s refusal: the provider records no attempt rows of its own",
    async (_name, model, apiProvider) => {
      const { loop, run, billed, absorbedCharges } = setup(
        model,
        chunkStream({
          finishReason: "content_filter",
          usage: { prompt_tokens: 400, completion_tokens: 0, total_tokens: 400 },
        }),
        undefined,
        apiProvider,
      );
      expect(loop.p.modelConfig.apiProvider).toBe(apiProvider);
      onStepFinish(loop, {
        ...EMPTY_STEP,
        finishReason: "content-filter",
        usage: { inputTokens: 400, outputTokens: 0, totalTokens: 400 },
        response: { id: "unrecorded_refusal_fixture" },
      });
      await complete(loop, run());

      expect(billed()).toBe(0);
      expect(absorbedCharges()).toEqual([
        expect.objectContaining({
          apiProvider,
          providerJobId: "unrecorded_refusal_fixture",
          finishReason: "content_filter",
        }),
      ]);
    },
  );

  it.each([
    ["with a price", { cost: 0.002 }, [0.002]],
    ["without a price", {}, []],
  ])(
    "charges the person nothing for a Gab refusal %s, even with refusal text",
    async (_name, raw, costs) => {
      const { loop, run, billed, absorbedCharges } = setup(
        ChatModelId.GAB_AI_ARYA,
        chunkStream({
          content: "I cannot help with that.",
          finishReason: "content_filter",
          usage: { prompt_tokens: 400, completion_tokens: 20, total_tokens: 420 },
        }),
        undefined,
        ApiProvider.GAB_AI,
      );
      onStepFinish(loop, {
        ...EMPTY_STEP,
        text: "I cannot help with that.",
        finishReason: "content-filter",
        usage: { inputTokens: 400, outputTokens: 20, totalTokens: 420, raw },
        response: { id: "gab_refusal_fixture" },
      });
      await complete(loop, run(false));

      expect(billed()).toBe(0);
      expect(absorbedCharges().map((charge) => charge.costUsd)).toEqual(costs);
    },
  );

  it("leaves a metered OpenRouter refusal to its own attempt row (prod 12-19 HE20)", async () => {
    const { loop, run, billed, absorbedCharges } = setup(
      ChatModelId.GROK_4_7,
      chunkStream({
        finishReason: "content_filter",
        usage: { prompt_tokens: 10772, completion_tokens: 0, total_tokens: 10772 },
      }),
      undefined,
      ApiProvider.OPENROUTER,
    );
    expect(loop.p.modelConfig.apiProvider).toBe(ApiProvider.OPENROUTER);
    await complete(loop, run());

    expect(billed()).toBe(0);
    // The provider-costs task settles OpenRouter's own row unledgered.
    expect(absorbedCharges()).toEqual([]);
  });

  it("prices a metered AI/ML refusal once when step accounting already ran", async () => {
    const { loop, run, billed, absorbedCharges } = setup(
      ChatModelId.GPT_5_4_PRO,
      chunkStream({
        finishReason: "content_filter",
        usage: { prompt_tokens: 500, completion_tokens: 0, total_tokens: 500 },
      }),
    );
    onStepFinish(loop, {
      ...EMPTY_STEP,
      finishReason: "content-filter",
      usage: { inputTokens: 500, outputTokens: 0, totalTokens: 500 },
      response: { id: "aiml_step_fixture" },
    });
    await complete(loop, run());

    expect(billed()).toBe(0);
    expect(absorbedCharges()).toEqual([
      expect.objectContaining({
        apiProvider: ApiProvider.AIMLAPI,
        providerJobId: "aiml_step_fixture",
        finishReason: "content_filter",
        costUsd: calculateTokenCostUsd(loop.p.modelConfig, 500, 0),
        costSource: "catalog-price",
      }),
    ]);
  });

  it.each([
    ["stop", 0, "errors.emptyAnswerFree"],
    // The output limit is no fault: the price stays.
    ["length", 1.3, "errors.outputLimitBeforeAnswerBilled"],
  ] as const)(
    "settles and explains an OpenUncensored request ending with %s and no answer",
    async (finishReason, price, errorKey) => {
      const { loop, run, charges, billed, errorContents } = setup(
        ChatModelId.GLM_5_3_UNCENSORED,
        chunkStream({ finishReason }),
      );
      spyOn(loop, "takeWireCharge").mockResolvedValue({
        credits: 1.3,
        upstreamCost: {
          upstreamCostUsd: 0,
          fallbackCostUsd: 0.01,
          billingBasis: "token_price",
          upstreamProvider: "uncensuredai",
        },
        providerJob: { providerJobId: "req_empty_fixture" },
        tokenUsage: { cachedInputTokens: 0, cacheWriteTokens: 0 },
        requestCount: 1,
      });

      await complete(loop, run());
      await billCompletedSteps(loop);
      expect(charges()).toBe(1);
      expect(billed()).toBe(price);
      const { t } = scopedTranslation.scopedT(defaultLocale);
      expect(errorContents()).toEqual([t(errorKey)]);
    },
  );

  it("bills a mid-stream route failover as its own charge row after the turn's own", async () => {
    const { loop, run, ctx } = setup(
      ChatModelId.GLM_5_3_UNCENSORED,
      chunkStream({ content: "Answer", finishReason: "stop" }),
    );
    const deduct = spyOn(
      ctx.dbWriter,
      "deductAndEmitCredits",
    ).mockResolvedValue(undefined);
    const failoverCost = {
      upstreamCostUsd: 0.0021,
      fallbackCostUsd: 0,
      billingBasis: "upstream_cost" as const,
      upstreamProvider: ApiProvider.NANO_GPT,
      requestType: "chat-turn" as const,
    };
    spyOn(loop, "takeWireCharge").mockResolvedValue({
      credits: 0.2,
      upstreamCost: {
        upstreamCostUsd: 0,
        fallbackCostUsd: 0.001,
        billingBasis: "token_price",
        upstreamProvider: "served-host",
      },
      providerJob: { providerJobId: "ou_dropped_fixture" },
      tokenUsage: { cachedInputTokens: 0, cacheWriteTokens: 0 },
      requestCount: 1,
      failoverCharges: [
        {
          apiProvider: ApiProvider.NANO_GPT,
          providerModel: "z-ai/glm-5.3-uncensored",
          credits: 0.4,
          upstreamCost: failoverCost,
          tokenUsage: { cachedInputTokens: 0, cacheWriteTokens: 0 },
          tokens: { inputTokens: 40, outputTokens: 12 },
          providerJob: { providerJobId: "nano_failover_fixture" },
          requestCount: 1,
        },
      ],
    });

    await complete(loop, run());
    await billCompletedSteps(loop);

    const rows = deduct.mock.calls.map(([params]) => params);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      amount: 0.2,
      settlesTurnHolds: true,
      providerJob: { providerJobId: "ou_dropped_fixture" },
    });
    expect(rows[1]).toMatchObject({
      amount: 0.4,
      apiProvider: ApiProvider.NANO_GPT,
      upstreamCost: failoverCost,
      providerJob: { providerJobId: "nano_failover_fixture" },
    });
    expect(rows[1]?.type === "model" && rows[1].settlesTurnHolds).toBeFalsy();
  });

  it("bills a NanoGPT step's route failover as its own row after the turn's own", async () => {
    // NanoGPT is step-billed (no wire charge): the failover request comes
    // from the model's own route-failover attempts.
    const { loop, run, ctx } = setup(
      ChatModelId.GLM_5_3_UNCENSORED,
      chunkStream({
        content: "Answer",
        finishReason: "stop",
        usage: { prompt_tokens: 40, completion_tokens: 12, cost: 0.0004 },
      }),
    );
    const deduct = spyOn(
      ctx.dbWriter,
      "deductAndEmitCredits",
    ).mockResolvedValue(undefined);
    const failoverCost = {
      upstreamCostUsd: 0.0017,
      fallbackCostUsd: 0,
      billingBasis: "upstream_cost" as const,
      upstreamProvider: ApiProvider.OPENUNCENSORED,
      requestType: "chat-turn" as const,
    };
    const takeFailover = spyOn(loop, "takeRouteFailoverCharges").mockResolvedValue([
      {
        apiProvider: ApiProvider.OPENUNCENSORED,
        providerModel: "glm-5.3-uncensored",
        credits: 0.4,
        upstreamCost: failoverCost,
        tokenUsage: { cachedInputTokens: 0, cacheWriteTokens: 0 },
        tokens: { inputTokens: 40, outputTokens: 12 },
        providerJob: { providerJobId: "ou_failover_fixture" },
        requestCount: 1,
      },
    ]);
    // The failover route served the answer.
    ctx.turnHasAnswerText = true;

    await complete(loop, run());
    await billCompletedSteps(loop);

    expect(takeFailover).toHaveBeenCalled();
    const rows = deduct.mock.calls.map(([params]) => params);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      apiProvider: loop.p.modelConfig.apiProvider,
      settlesTurnHolds: true,
    });
    expect(rows[1]).toMatchObject({
      amount: 0.4,
      apiProvider: ApiProvider.OPENUNCENSORED,
      upstreamCost: failoverCost,
      providerJob: { providerJobId: "ou_failover_fixture" },
      meterChargeKey: "failover:0",
    });
    expect(rows[1]?.type === "model" && rows[1].settlesTurnHolds).toBeFalsy();
  });

  it("charges nothing for a served failover row when the turn never answered", async () => {
    const { loop, run, ctx } = setup(
      ChatModelId.GLM_5_3_UNCENSORED,
      chunkStream({ finishReason: "stop" }),
    );
    const deduct = spyOn(
      ctx.dbWriter,
      "deductAndEmitCredits",
    ).mockResolvedValue(undefined);
    spyOn(loop, "takeRouteFailoverCharges").mockResolvedValue([
      {
        apiProvider: ApiProvider.AIMLAPI,
        providerModel: "google/gemini-4-argon",
        credits: 4,
        upstreamCost: {
          upstreamCostUsd: 0.025,
          fallbackCostUsd: 0,
          billingBasis: "upstream_cost" as const,
          upstreamProvider: ApiProvider.AIMLAPI,
          requestType: "chat-turn" as const,
        },
        tokenUsage: { cachedInputTokens: 0, cacheWriteTokens: 0 },
        tokens: { inputTokens: 5_886, outputTokens: 1 },
        providerJob: { providerJobId: "aiml_empty_fixture" },
        requestCount: 1,
      },
    ]);

    await complete(loop, run());

    const failoverRow = deduct.mock.calls
      .map(([params]) => params)
      .find((params) => params.meterChargeKey === "failover:0");
    expect(failoverRow).toMatchObject({
      amount: 4,
      waived: "nothing-delivered",
      apiProvider: ApiProvider.AIMLAPI,
    });
  });

  // Prod 2026-12-28 Fj49NVqi: two tool steps, then the answer step came back
  // empty; the two tool steps cost 4.65 credits.
  describe("a turn that gave the person nothing", () => {
    const toolStep = {
      ...EMPTY_STEP,
      toolCallCount: 1,
      finishReason: "tool-calls",
      response: { id: "gen-tool-step" },
    } as const;

    it("charges nothing for its finished tool steps and says so", async () => {
      const { loop, run, billed, errorContents } = setup(
        ChatModelId.GROK_4_7,
        chunkStream({ finishReason: "stop" }),
      );
      onStepFinish(loop, toolStep);
      await complete(loop, run());

      expect(billed()).toBe(0);
      const { t } = scopedTranslation.scopedT(defaultLocale);
      expect(errorContents()).toEqual([t("errors.emptyAnswerFree")]);
    });

    it("keeps the price of tool steps next to answer text, media or a queued message's earlier answer", async () => {
      for (const delivered of ["text", "media", "earlier-turn"] as const) {
        const { loop, ctx, run, billed } = setup(
          ChatModelId.GROK_4_7,
          chunkStream({ finishReason: "stop" }),
        );
        onStepFinish(loop, toolStep);
        if (delivered === "text") {
          ctx.turnHasAnswerText = true;
        } else if (delivered === "media") {
          ctx.dbWriter.lastGeneratedMediaUrl = "/files/fixture.png";
        } else {
          ctx.turnCreditOffset = 0.5;
        }
        await complete(loop, run());
        expect(billed()).toBeGreaterThan(0);
      }
    });

    // Who pays is read from the recorded calls, never from a text.
    it.each([
      ["a file was read", "cortex-read", undefined, true, true],
      ["the tool catalog was read", "tool-help", undefined, true, true],
      ["a file was saved", "cortex-write", undefined, true, false],
      [
        "a file was saved through execute-tool",
        EXECUTE_TOOL_ALIAS,
        "cortex-write",
        true,
        false,
      ],
      ["saving a file failed", "cortex-write", undefined, false, true],
      ["the web was searched", WEB_SEARCH_ALIAS, undefined, true, false],
    ])(
      "after %s",
      async (_label, toolName, targetToolName, succeeded, free) => {
        const { loop, ctx, run, billed, priced } = setup(
          ChatModelId.GROK_4_7,
          chunkStream({ finishReason: "stop" }),
        );
        onStepFinish(loop, toolStep);
        ctx.dbWriter.finishedCalls.push({
          toolName,
          targetToolName,
          succeeded,
        });
        await complete(loop, run());
        expect(priced()).toBeGreaterThan(0);
        expect(billed()).toBe(free ? 0 : priced());
      },
    );

    it.each([
      ["failed", { finishReason: "error" }, "nothing-delivered"],
      ["refused", { finishReason: "content_filter" }, "provider-refusal"],
      // Nothing to report is a result.
      ["ended without prose", { finishReason: "stop" }, undefined],
    ] as const)(
      "a scheduled run the provider %s is waived as %#",
      async (_label, chunk, waived) => {
        const { loop, ctx, run } = setup(
          ChatModelId.GROK_4_7,
          chunkStream(chunk),
        );
        loop.p.toolExecutionContext.cronTaskId = "task-fixture";
        onStepFinish(loop, toolStep);
        await complete(loop, run());
        const [params] =
          spyOn(ctx.dbWriter, "deductAndEmitCredits").mock.calls[0] ?? [];
        expect(params?.type === "model" ? params.waived : null).toBe(waived);
      },
    );

    it("keeps the price of an API call", async () => {
      const { loop, run, billed } = setup(
        ChatModelId.GROK_4_7,
        chunkStream({ finishReason: "stop" }),
      );
      onStepFinish(loop, toolStep);
      await runWithCreditUsageChannel(
        { channel: CreditUsageChannel.API, apiKeyId: "key-fixture" },
        () => complete(loop, run()),
      );
      expect(billed()).toBeGreaterThan(0);
    });

    it("keeps the price when the balance stopped the turn", async () => {
      const { loop, ctx, run, billed } = setup(
        ChatModelId.GROK_4_7,
        chunkStream({ finishReason: "stop" }),
      );
      onStepFinish(loop, toolStep);
      ctx.creditBudgetStopped = true;
      await complete(loop, run());
      expect(billed()).toBeGreaterThan(0);
    });

    it.each([
      ["a failed request", new Error("upstream closed"), true],
      [
        "a provider timeout",
        new StreamAbortError(AbortReason.PROVIDER_STALL_TIMEOUT),
        true,
      ],
      ["a user stop", new StreamAbortError(AbortReason.USER_CANCELLED), false],
      [
        "a wait for approval",
        new StreamAbortError(AbortReason.TOOL_CONFIRMATION),
        false,
      ],
    ])("ended by %s: free is %s", async (_label, error, free) => {
      const { loop, billed } = setup(ChatModelId.GROK_4_7, "");
      onStepFinish(loop, toolStep);
      await billCompletedSteps(loop, error);
      if (free) {
        expect(billed()).toBe(0);
      } else {
        expect(billed()).toBeGreaterThan(0);
      }
    });
  });

  it("keeps a failed-over NanoGPT step's usage and receipt off the NanoGPT debit", async () => {
    const { loop, ctx, run } = setup(
      ChatModelId.GLM_5_3_UNCENSORED,
      chunkStream({ content: "Answer", finishReason: "stop" }),
    );
    const deduct = spyOn(
      ctx.dbWriter,
      "deductAndEmitCredits",
    ).mockResolvedValue(undefined);
    // Step 1: served by NanoGPT itself.
    onStepFinish(loop, {
      ...EMPTY_STEP,
      text: "Looked it up.",
      toolCallCount: 1,
      finishReason: "tool-calls",
      providerMetadata: {
        [ApiProvider.NANO_GPT]: {
          requestId: "req_nano_delivered",
          usage: { cost: 0.001 },
        },
      },
    });
    // Step 2: failed over; the usage is the next route's.
    onStepFinish(loop, {
      ...EMPTY_STEP,
      text: "Answer",
      usage: { inputTokens: 4000, outputTokens: 900, totalTokens: 4900 },
      providerMetadata: {
        [ApiProvider.NANO_GPT]: {
          requestId: "req_nano_cut",
          routeFailover: "openuncensored:glm-5.3-uncensored",
          usage: { cost: 0.0004 },
        },
      },
    });
    expect(ctx.tokenStepCount).toBe(2);
    expect(ctx.tokenOutput).toBe(200);
    expect(ctx.tokenUncachedInput).toBe(500);
    expect(ctx.providerJobIds).toEqual(["req_nano_delivered"]);

    await complete(loop, run());

    expect(deduct.mock.calls[0]?.[0]).toMatchObject({
      apiProvider: loop.p.modelConfig.apiProvider,
      turnBudget: { totalInputTokens: 500, totalOutputTokens: 200 },
      upstreamCost: { upstreamCostUsd: 0.001 },
      providerJob: { providerJobId: "req_nano_delivered" },
    });
  });

  it("keeps the failed NanoGPT attempt off a single-step turn debit", async () => {
    const partial = chunkStream({
      usage: { prompt_tokens: 40, completion_tokens: 12, cost: 0.0004 },
    }).replace("data: [DONE]\n\n", "");
    const handoff = {
      choices: [],
      nano_gpt_route_failover: "openuncensored:glm-5.3-uncensored",
    };
    const answer = chunkStream({
      content: "Answer from the next route",
      finishReason: "stop",
    });
    const { loop, ctx, run, billed } = setup(
      ChatModelId.GLM_5_3_UNCENSORED,
      `${partial}data: ${JSON.stringify(handoff)}\n\n${answer}`,
    );
    ctx.turnHasAnswerText = true;
    const streamResult = run();
    expect(await streamResult.providerMetadata).toMatchObject({
      [ApiProvider.NANO_GPT]: {
        routeFailover: "openuncensored:glm-5.3-uncensored",
        usage: { cost: 0.0004 },
      },
    });

    await complete(loop, streamResult);

    expect(ctx.providerJobIds).toEqual([]);
    expect(billed() ?? 0).toBe(0);
  });

  it("bills nothing for an empty stream that still reported usage", async () => {
    const { loop, run, billed, errorContents } = setup(
      ChatModelId.GROK_4_7,
      chunkStream({
        finishReason: "stop",
        usage: { prompt_tokens: 900, completion_tokens: 300 },
      }),
    );
    await complete(loop, run());
    expect(billed()).toBe(0);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    expect(errorContents()).toEqual([t("errors.emptyAnswerFree")]);
  });

  it("records the SDK stop reason when a tool step ends without an answer", async () => {
    const { loop, ctx, run, warningCalls } = setup(
      ChatModelId.GLM_5_3_UNCENSORED,
      chunkStream({ finishReason: "tool_calls" }),
    );
    ctx.lastAssistantMessageId = crypto.randomUUID();
    ctx.sdkStopReason = "max-tool-calls";
    onStepFinish(loop, {
      ...EMPTY_STEP,
      toolCallCount: 1,
      finishReason: "tool-calls",
    });

    await complete(loop, run());

    const warning = warningCalls().find(
      ([message]) => message === "[AI Stream] Turn ended without answer text",
    );
    expect(warning?.[1]).toMatchObject({
      streamFailureEvidence: {
        sdkStopReason: "max-tool-calls",
        sdkLastStepOwesToolAnswer: true,
        endLoopStopped: false,
        turnOwesAnswer: true,
      },
    });
  });

  it("bills nothing when the provider failed without output", async () => {
    const { loop, ctx, run, billed } = setup(
      ChatModelId.GROK_4_7,
      chunkStream({
        finishReason: "stop",
        usage: { prompt_tokens: 900, completion_tokens: 0 },
      }),
    );
    ctx.lastProviderErrorText = "HTTP 500 upstream exploded";
    await complete(loop, run());
    expect(billed()).toBe(0);
  });

  it("absorbs the tariff of a flat-priced request that returned nothing", async () => {
    const { loop, run, billed, absorbedCharges } = setup(
      ChatModelId.UNCENSORED_LM_V1_2,
      chunkStream({
        finishReason: "stop",
        usage: { prompt_tokens: 1200, completion_tokens: 18, total_tokens: 1218 },
      }),
    );
    await complete(loop, run());
    expect(billed()).toBe(0);
    expect(absorbedCharges()).toEqual([
      expect.objectContaining({
        apiProvider: ApiProvider.UNCENSORED_AI,
        endedBy: "body",
        finishReason: "stop",
        costUsd: 0.05,
        costSource: "catalog-price",
      }),
    ]);
  });

  it("bills a delivered answer", async () => {
    const { loop, ctx, run, billed } = setup(
      ChatModelId.GROK_4_7,
      chunkStream(
        { content: "Hello there." },
        {
          finishReason: "stop",
          usage: { prompt_tokens: 900, completion_tokens: 300 },
        },
      ),
    );
    // The part pump sets this from the visible text delta.
    ctx.turnHasAnswerText = true;
    await complete(loop, run());
    expect(billed()).toBeGreaterThan(0);
  });
});

describe("step-tracked turns (models with tools)", () => {
  it("bills only the OpenRouter tool step before an empty continuation", async () => {
    const paidId = "gen-paid-tool";
    const emptyId = "gen-paid-continuation";
    const responses = [
      {
        id: paidId,
        body: chunkStream({
          finishReason: "tool_calls",
          usage: {
            prompt_tokens: 1000,
            completion_tokens: 200,
            total_tokens: 1200,
          },
        }),
      },
      {
        id: emptyId,
        body: chunkStream(
          { reasoning: "Still thinking" },
          {
            finishReason: "stop",
            usage: {
              prompt_tokens: 1200,
              completion_tokens: 100,
              total_tokens: 1300,
              cost: 0.02,
            },
          },
        ),
      },
    ].values();
    const attempts = new OpenRouterGenerationAttempts({
      modelId: ChatModelId.GROK_4_7,
      recorder: {
        started: () => Promise.resolve(),
        ended: () => Promise.resolve(),
      },
      now: () => 1,
    });
    const upstream = Object.assign(
      (): Promise<Response> => {
        const next = responses.next();
        return Promise.resolve(
          next.done
            ? new Response(null, { status: 500 })
            : new Response(next.value.body, {
                headers: {
                  "content-type": "text/event-stream",
                  "x-generation-id": next.value.id,
                },
              }),
        );
      },
      { preconnect: fetch.preconnect },
    );
    const sdk = createOpenRouter({
      apiKey: "fixture",
      fetch: Object.assign(
        (input: RequestInfo | URL, init?: RequestInit): Promise<Response> =>
          attempts.scope(upstream)(input, init),
        { preconnect: upstream.preconnect },
      ),
    });
    const { loop, ctx, run } = setup(ChatModelId.GROK_4_7, "", {
      chat: sdk.chat,
      generationAttempts: attempts,
    });
    const deduct = spyOn(
      ctx.dbWriter,
      "deductAndEmitCredits",
    ).mockResolvedValue(undefined);
    const finishedTool = run(false);
    onStepFinish(loop, {
      ...EMPTY_STEP,
      toolCallCount: 1,
      finishReason: "tool-calls",
      usage: await finishedTool.usage,
      response: await finishedTool.response,
      providerMetadata: await finishedTool.providerMetadata,
    });
    const empty = run(false);
    onStepFinish(loop, {
      ...EMPTY_STEP,
      text: await empty.text,
      usage: await empty.usage,
      response: await empty.response,
      providerMetadata: await empty.providerMetadata,
    });
    expect(await empty.reasoningText).toBe("Still thinking");
    await complete(loop, empty);
    expect(await billCompletedSteps(loop)).toBeNull();

    expect(ctx.tokenStepCount).toBe(1);
    expect(ctx.emptyModelSteps).toBe(1);
    expect(ctx.providerJobIds).toEqual([paidId]);
    expect(ctx.emptyStepAfterTools?.providerRequestId).toBe(emptyId);
    expect(deduct.mock.calls).toHaveLength(1);
    expect(deduct.mock.calls[0]?.[0]).toMatchObject({
      providerJob: { providerJobId: paidId },
      turnBudget: { totalInputTokens: 1000, totalOutputTokens: 200 },
    });
    expect(deduct.mock.calls[0]?.[0].amount).toBe(
      listedCostToCredits(
        calculateTokenCostUsd(loop.p.modelConfig, 1000, 200) *
          OPENROUTER_TOKEN_FALLBACK_MULTIPLIER,
        loop.p.modelConfig,
      ),
    );
    expect(attempts.latestGenerationIdSince(1)).toBeNull();
  });

  it("keeps the unanswered step's request id out of the paid tool turn", async () => {
    const { loop, ctx, run } = setup(
      ChatModelId.GROK_4_7,
      chunkStream({ finishReason: "stop" }),
    );
    const deduct = spyOn(
      ctx.dbWriter,
      "deductAndEmitCredits",
    ).mockResolvedValue(undefined);
    onStepFinish(loop, {
      ...EMPTY_STEP,
      toolCallCount: 1,
      response: { id: "gen-paid-tool" },
    });
    onStepFinish(loop, {
      ...EMPTY_STEP,
      finishReason: "error",
      response: { id: "gen-absorbed-empty" },
    });
    await complete(loop, run());

    expect(deduct.mock.calls[0]?.[0]).toMatchObject({
      providerJob: { providerJobId: "gen-paid-tool" },
    });
    expect(ctx.providerJobIds).toEqual(["gen-paid-tool"]);
  });

  it("bills only the request that delivered output (flat price per request)", async () => {
    const model = ChatModelId.UNCENSORED_LM_V1_2;
    const { loop, ctx, run, billed } = setup(
      model,
      chunkStream({ content: "Answer", finishReason: "stop" }),
    );
    // An attempt that errored upstream, then the answer.
    onStepFinish(loop, {
      ...EMPTY_STEP,
      usage: {},
      finishReason: "error",
    });
    expect(ctx.tokenStepCount).toBe(0);
    expect(ctx.lastStep?.outcome.kind).toBe("absorbed");
    onStepFinish(loop, { ...EMPTY_STEP, usage: {}, text: "Answer" });
    expect(ctx.tokenStepCount).toBe(1);
    expect(ctx.lastStep?.outcome.kind).toBe("billed");
    ctx.turnHasAnswerText = true;
    await complete(loop, run());
    expect(billed()).toBe(calculateCreditCost(getChatModelById(model), 0, 0));
  });

  it("waives a flat-priced rejected tool step and bills the next answer", async () => {
    const model = ChatModelId.UNCENSORED_LM_V1_2;
    const { loop, ctx, run } = setup(
      model,
      chunkStream({ content: "Answer", finishReason: "stop" }),
    );
    const debit = spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);
    await onStepFinish(loop, {
      ...EMPTY_STEP,
      finishReason: "tool-calls",
      toolCallCount: 1,
      finishedCalls: [{ succeeded: false }],
    });
    expect(ctx.tokenStepCount).toBe(0);
    expect(ctx.lastStep?.outcome).toEqual({ kind: "waived", reason: "nothing-delivered" });
    expect(debit.mock.calls[0]?.[0]).toMatchObject({
      waived: "nothing-delivered",
      amount: calculateCreditCost(getChatModelById(model), 0, 0),
      upstreamCost: { fallbackCostUsd: 0.05, billingBasis: "token_price" },
    });

    onStepFinish(loop, { ...EMPTY_STEP, text: "Answer" });
    ctx.turnHasAnswerText = true;
    await complete(loop, run());
    expect(debit.mock.calls[1]?.[0]).toMatchObject({
      amount: calculateCreditCost(getChatModelById(model), 0, 0),
    });
    expect(debit.mock.calls[1]?.[0]).not.toHaveProperty("waived", "nothing-delivered");
  });

  it("an empty close after a rename that rode the answer is no missing answer", () => {
    const { loop, ctx } = setup(ChatModelId.GROK_4_7, chunkStream({}));
    // Prod 2026-12-15: text + rename-thread (no endLoop), then 1 token, no text.
    onStepFinish(loop, {
      ...EMPTY_STEP,
      text: "The answer.",
      toolCallCount: 1,
      onlyRenameCalls: true,
      onlyHousekeepingCalls: true,
    });
    onStepFinish(loop, {
      ...EMPTY_STEP,
      usage: { inputTokens: 1_000, outputTokens: 1, totalTokens: 1_001 },
    });
    expect(ctx.emptyStepAfterTools).toBeNull();
  });

  it("an empty close after tool-help and rename that rode the answer completes the turn at info", () => {
    // Prod 2026-12-18 14:50 ptDY3XYRJ_OQMmjF: GPT-6.1 Terra wrote the answer
    // and called tool-help + rename-thread; the next step closed with 4
    // tokens and no text, and the user got an error bubble under the answer.
    const { loop, ctx } = setup(ChatModelId.GROK_4_7, chunkStream({}));
    const info = spyOn(loop.p.logger, "info");
    onStepFinish(loop, {
      ...EMPTY_STEP,
      text: "The answer.",
      toolCallCount: 2,
      toolNames: ["tool-help", "rename-thread"],
      onlyHousekeepingCalls: true,
    });
    onStepFinish(loop, {
      ...EMPTY_STEP,
      usage: { inputTokens: 1_000, outputTokens: 4, totalTokens: 1_004 },
    });
    expect(ctx.emptyStepAfterTools).toBeNull();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.EMPTY_CLOSE_AFTER_HOUSEKEEPING,
      expect.objectContaining({
        stepIndex: 1,
        answeredToolNames: "tool-help,rename-thread",
        outputTokens: 4,
      }),
    );

    // A tool that acts keeps the obligation.
    const acting = setup(ChatModelId.GROK_4_7, chunkStream({}));
    onStepFinish(acting.loop, {
      ...EMPTY_STEP,
      text: "The answer.",
      toolCallCount: 2,
      toolNames: ["tool-help", "fetch-url-content"],
    });
    onStepFinish(acting.loop, {
      ...EMPTY_STEP,
      usage: { inputTokens: 1_000, outputTokens: 4, totalTokens: 1_004 },
    });
    expect(acting.ctx.emptyStepAfterTools).toMatchObject({
      stepIndex: 1,
      answeredToolNames: ["tool-help", "fetch-url-content"],
    });
  });

  it("a textless rename step after the answer keeps what the step before owed", () => {
    // Prod 2026-12-18 11:02 RdePwvHHfgJ2CC3C: answer + rename, a second
    // rename-only step without text, then 4 tokens and no text.
    const answered = setup(ChatModelId.GROK_4_7, chunkStream({}));
    const renameOnly = {
      ...EMPTY_STEP,
      toolCallCount: 1,
      toolNames: ["rename-thread"],
      onlyRenameCalls: true,
      onlyHousekeepingCalls: true,
    };
    const emptyClose = {
      ...EMPTY_STEP,
      usage: { inputTokens: 1_000, outputTokens: 4, totalTokens: 1_004 },
    };
    onStepFinish(answered.loop, { ...renameOnly, text: "The answer." });
    onStepFinish(answered.loop, renameOnly);
    onStepFinish(answered.loop, emptyClose);
    expect(answered.ctx.emptyStepAfterTools).toBeNull();

    // A lookup the rename step skipped still owes its answer.
    const lookup = setup(ChatModelId.GROK_4_7, chunkStream({}));
    onStepFinish(lookup.loop, {
      ...EMPTY_STEP,
      text: "Let me look that up.",
      toolCallCount: 1,
      toolNames: ["web-search"],
    });
    onStepFinish(lookup.loop, renameOnly);
    onStepFinish(lookup.loop, emptyClose);
    expect(lookup.ctx.emptyStepAfterTools).toMatchObject({
      stepIndex: 2,
      answeredToolNames: ["web-search", "rename-thread"],
    });
  });

  it("an empty step after a real tool call is still a missing answer", () => {
    const { loop, ctx } = setup(ChatModelId.GROK_4_7, chunkStream({}));
    onStepFinish(loop, {
      ...EMPTY_STEP,
      text: "Let me look that up.",
      toolCallCount: 2,
    });
    onStepFinish(loop, {
      ...EMPTY_STEP,
      usage: { inputTokens: 1_000, outputTokens: 1, totalTokens: 1_001 },
    });
    expect(ctx.emptyStepAfterTools).toMatchObject({
      stepIndex: 1,
      outputTokens: 1,
    });
  });

  it("charges for the answer and absorbs a separate rename request at its reported cost", async () => {
    const { loop, ctx, billed, absorbedCharges } = setup(
      ChatModelId.GPT_5_4_PRO,
      "",
      undefined,
      ApiProvider.AIMLAPI,
    );
    await onStepFinish(loop, {
      ...EMPTY_STEP,
      text: "The answer.",
      response: { id: "answer-request" },
    });
    await onStepFinish(loop, {
      ...EMPTY_STEP,
      finishReason: "tool-calls",
      toolCallCount: 1,
      toolNames: ["rename-thread"],
      onlyRenameCalls: true,
      onlyHousekeepingCalls: true,
      response: { id: "title-request" },
      providerMetadata: { [ApiProvider.AIMLAPI]: { usage: { cost: 0.02 } } },
    });

    expect(ctx.tokenStepCount).toBe(1);
    expect(ctx.providerJobIds).toEqual(["answer-request"]);
    expect(ctx.unchargedRequests).toMatchObject([
      { reason: "thread-naming", requestId: "title-request" },
    ]);
    expect(absorbedCharges()).toEqual([
      expect.objectContaining({
        providerJobId: "title-request",
        absorptionReason: "thread-naming",
        finishReason: "tool-calls",
        costUsd: 0.02,
      }),
    ]);
    await billCompletedSteps(loop);
    expect(billed()).toBe(
      calculateCreditCost(loop.p.modelConfig, 500, 200),
    );
  });

  it("keeps the normal charge when the rename rides with an answer or another tool", async () => {
    const { loop, ctx, absorbedCharges } = setup(ChatModelId.GROK_4_7, "");
    await onStepFinish(loop, {
      ...EMPTY_STEP,
      text: "The answer.",
      toolCallCount: 1,
      toolNames: ["rename-thread"],
      onlyRenameCalls: true,
      onlyHousekeepingCalls: true,
    });
    await onStepFinish(loop, {
      ...EMPTY_STEP,
      toolCallCount: 2,
      toolNames: ["rename-thread", "web-search"],
    });

    expect(ctx.tokenStepCount).toBe(2);
    expect(ctx.unchargedRequests).toEqual([]);
    expect(absorbedCharges()).toEqual([]);
  });

  it("bills a continuation that contains provider text", () => {
    const { loop, ctx } = setup(ChatModelId.GROK_4_7, chunkStream({}));
    onStepFinish(loop, {
      ...EMPTY_STEP,
      usage: { inputTokens: 1_000, outputTokens: 50, totalTokens: 1_050 },
      toolCallCount: 1,
    });
    onStepFinish(loop, {
      ...EMPTY_STEP,
      usage: { inputTokens: 1_200, outputTokens: 400, totalTokens: 1_600 },
      text: "<think>long reasoning, no answer</think>",
    });
    expect(ctx.tokenStepCount).toBe(2);
    expect(ctx.tokenOutput).toBe(450);
    expect(ctx.tokenUncachedInput).toBe(2_200);
  });

  it("never falls back to the SDK aggregate when every step was empty", async () => {
    const { loop, ctx, run, billed } = setup(
      ChatModelId.GROK_4_7,
      chunkStream({
        finishReason: "stop",
        usage: { prompt_tokens: 500, completion_tokens: 200 },
      }),
    );
    onStepFinish(loop, EMPTY_STEP);
    expect(ctx.tokenStepCount).toBe(0);
    await complete(loop, run());
    expect(billed()).toBe(0);
  });

  it("an early-ended turn with only empty steps bills nothing", async () => {
    const { loop, charges } = setup(ChatModelId.GROK_4_7, chunkStream({}));
    onStepFinish(loop, EMPTY_STEP);
    expect(await billCompletedSteps(loop)).toBeNull();
    expect(charges()).toBe(0);
  });
});

async function abortWith(
  reason: AbortReason,
  content: string,
  answerText: boolean,
  presentedError?: ConstructorParameters<typeof StreamAbortError>[3],
): Promise<Harness> {
  const harness = setup(ChatModelId.GROK_4_7, chunkStream({}));
  const { loop, ctx } = harness;
  ctx.currentAssistantMessageId = crypto.randomUUID();
  ctx.currentAssistantContent = content;
  ctx.stepHasAnswerText = answerText;
  await AbortErrorHandler.handleAbortError({
    error: new StreamAbortError(reason, undefined, undefined, presentedError),
    ctx,
    completedCharge: null,
    logger: loop.p.logger,
    threadId: loop.p.threadId,
    isIncognito: true,
    userId: undefined,
    model: loop.p.model,
    modelConfig: loop.p.modelConfig,
    user: loop.p.user,
    t: loop.p.t,
  });
  return harness;
}

it.each([
  { agent: "still at work", ended: false },
  { agent: "that reported its end", ended: true },
])(
  "bills a failed turn without waiting for a native agent $agent",
  async ({ ended }) => {
    const model = ChatModelId.NATIVE_CLAUDE_HAIKU;
    const meter = new NativeRunMeter(getChatModelById(model));
    const { loop } = setup(
      model,
      "",
      undefined,
      undefined,
      subscriptionRunMeter(meter),
    );
    meter.liveTurnStarted();
    // An agent at work ends only when it is told to.
    meter.signal.addEventListener("abort", () => meter.liveTurnSettled());
    if (ended) {
      meter.observe({
        type: "turn-end",
        status: "completed",
        finalText: "",
      });
      setTimeout(() => meter.liveTurnSettled(), 0);
    }
    const { wasHandled } = await runAbortHandler(
      loop,
      new Error("fixture: the answer could not be saved"),
    );
    expect(wasHandled).toBe(false);
    expect(meter.signal.aborted).toBe(!ended);
  },
);

describe("cut-off step on abort", () => {
  it.each([
    { settlement: "list-price debit", waiveDebit: false, activePartial: true },
    { settlement: "zero debit", waiveDebit: true, activePartial: true },
    {
      settlement: "a completed tool boundary",
      waiveDebit: false,
      activePartial: false,
    },
  ])(
    "preserves native shutdown usage under $settlement",
    async ({ waiveDebit, activePartial }) => {
      const model = ChatModelId.NATIVE_CLAUDE_HAIKU;
      const modelConfig = getChatModelById(model);
      const meter = new NativeRunMeter(modelConfig);
      const { loop, ctx, charges, billed, interruptionTypes } = setup(
        model,
        "",
        undefined,
        undefined,
        subscriptionRunMeter(meter),
      );
      loop.p.isIncognito = false;
      if (waiveDebit) {
        const takeWireCharge = loop.takeWireCharge.bind(loop);
        spyOn(loop, "takeWireCharge").mockImplementation(async () => {
          const charge = await takeWireCharge();
          return charge && { ...charge, credits: 0 };
        });
      }
      const messageId = crypto.randomUUID();
      const content = "Partial answer.";
      ctx.lastAssistantMessageId = messageId;
      if (activePartial) {
        ctx.currentAssistantMessageId = messageId;
        ctx.currentAssistantContent = `<think>${content}`;
      }
      const partial = spyOn(ctx.dbWriter, "emitContentDone");
      const metadata = spyOn(ctx.dbWriter, "writeTokenMetadataOnly");
      const tokens = spyOn(ctx.dbWriter, "emitTokensUpdated");
      const waiting = Promise.withResolvers<void>();
      const endLiveTurn = meter.endLiveTurn.bind(meter);
      spyOn(meter, "endLiveTurn").mockImplementation(() => {
        waiting.resolve();
        return endLiveTurn();
      });
      meter.liveTurnStarted();
      meter.observe({ type: "text-delta", blockId: "answer", text: content });
      const error = new StreamAbortError(AbortReason.USER_CANCELLED);
      loop.p.streamAbortController.abort(error);
      const cancellation = runAbortHandler(loop, error);
      try {
        await waiting.promise;
        expect(charges()).toBe(0);
        expect(partial).not.toHaveBeenCalled();
        meter.observe({
          type: "usage",
          scope: "turn",
          usage: {
            inputTokens: 10_000,
            outputTokens: 133,
            cacheReadTokens: 40_000,
            cacheWriteTokens: 1_000,
          },
        });
      } finally {
        meter.liveTurnSettled();
        await cancellation;
      }

      const listUsd = calculateTokenCostUsd(
        modelConfig,
        51_000,
        133,
        40_000,
        1_000,
      );
      const cost = waiveDebit
        ? 0
        : listedCostToCredits(listUsd, modelConfig.apiProvider);
      const counts = {
        promptTokens: 51_000,
        completionTokens: 133,
        cachedInputTokens: 40_000,
        cacheWriteTokens: 1_000,
      };
      expect(await cancellation).toEqual({ wasHandled: true });
      expect(charges()).toBe(1);
      expect(billed()).toBeCloseTo(cost, 6);
      expect(ctx.dbWriter.deductAndEmitCredits).toHaveBeenCalledWith(
        expect.objectContaining({
          upstreamCost: expect.objectContaining({ fallbackCostUsd: listUsd }),
        }),
      );
      if (activePartial) {
        expect(partial.mock.calls.at(-1)?.[0]).toMatchObject({
          messageId,
          // Left open, the stopped answer reads as still thinking (T-281).
          content: `<think>${content}</think>`,
          totalTokens: 51_133,
          promptTokens: 51_000,
          completionTokens: 133,
          cachedInputTokens: 40_000,
        });
      } else {
        expect(partial).not.toHaveBeenCalled();
      }
      expect(metadata.mock.calls.at(-1)?.[0]).toBe(messageId);
      expect(metadata.mock.calls.at(-1)?.[1]).toMatchObject({
        ...counts,
        finishReason: "stopped",
        creditCost: cost,
      });
      expect(tokens.mock.calls.at(-1)?.[0]).toMatchObject({
        messageId,
        totalTokens: 51_133,
        ...counts,
      });
      expect(interruptionTypes()).toEqual([]);
      await runAbortHandler(loop, error);
      expect(charges()).toBe(1);
    },
  );

  it("drops the cached original ID when an ID-less OpenRouter retry aborts", async () => {
    const originalId = "gen-rejected-after-release";
    const visible = "This text reached the user before the provider failed.";
    const firstChunk = {
      id: originalId,
      provider: "Fixture",
      choices: [{ index: 0, delta: { content: visible } }],
    };
    const failure = {
      id: originalId,
      provider: "Fixture",
      choices: [],
      error: { code: "malformed_tool_call", message: "Malformed tool call" },
      usage: {
        prompt_tokens: 10,
        completion_tokens: 5,
        total_tokens: 15,
        cost: 0.02,
      },
    };
    const ended: GenerationAttemptRecord[] = [];
    const replacementEnded = Promise.withResolvers<void>();
    const attempts = new OpenRouterGenerationAttempts({
      modelId: ChatModelId.GROK_4_7,
      now: () => 1,
      recorder: {
        started: () => Promise.resolve(),
        ended: (record): Promise<void> => {
          ended.push({ ...record });
          if (record.attempt === 2) {
            replacementEnded.resolve();
          }
          return Promise.resolve();
        },
      },
    });
    const sdk = createOpenRouter({ apiKey: "fixture" });
    const { loop, ctx, charges, billed } = setup(ChatModelId.GROK_4_7, "", {
      chat: sdk.chat,
      generationAttempts: attempts,
    });
    const deduct = spyOn(
      ctx.dbWriter,
      "deductAndEmitCredits",
    ).mockResolvedValue(undefined);
    const headers = { "content-type": "text/event-stream" };
    const signal = loop.p.streamAbortController.signal;
    const replies = [
      new Response(
        `data: ${JSON.stringify(firstChunk)}\n\ndata: ${JSON.stringify(failure)}\n\n`,
        { headers: { ...headers, "x-generation-id": originalId } },
      ),
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller): void {
            signal.addEventListener(
              "abort",
              () => controller.error(signal.reason),
              {
                once: true,
              },
            );
          },
        }),
        { headers },
      ),
    ].values();
    const fetchImpl = attempts.scope(
      Object.assign(
        (): Promise<Response> =>
          Promise.resolve(
            replies.next().value ?? new Response(null, { status: 500 }),
          ),
        { preconnect: fetch.preconnect },
      ),
    );
    const url = "https://openrouter.ai/api/v1/chat/completions";
    const init = { method: "POST", signal };
    const guarded = withBufferedToolCalls(await fetchImpl(url, init), {
      provider: "OpenRouter",
      logger: loop.p.logger,
      retry: {
        replaceVisible: true,
        signal: init.signal,
        resend: () => fetchImpl(url, init),
      },
    });
    const reader = guarded.body?.getReader();
    const decoder = new TextDecoder();
    expect(decoder.decode((await reader?.read())?.value)).toContain(visible);
    ctx.stepPricingStartedAt = 1;
    ctx.activeProviderRequestId = readOpenRouterGenerationId({
      type: "raw",
      rawValue: firstChunk,
    });
    expect(ctx.activeProviderRequestId).toBe(originalId);
    expect(decoder.decode((await reader?.read())?.value)).toContain(
      "malformed-tool-call",
    );
    // The replace marker rolls back the dropped answer. Any earlier content
    // in the same assistant message is kept by the existing abort path.
    ctx.currentAssistantMessageId = crypto.randomUUID();
    ctx.currentAssistantContent =
      "Earlier content kept in the assistant message.";
    ctx.stepHasAnswerText = true;
    const error = new StreamAbortError(AbortReason.USER_CANCELLED);
    loop.p.streamAbortController.abort(error);
    await reader?.cancel();
    await replacementEnded.promise;
    await attempts.flush();
    expect(ended).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          generationId: originalId,
          reportedCostUsd: 0.02,
        }),
        expect.objectContaining({
          attempt: 2,
          generationId: null,
          endedBy: "cancelled",
        }),
      ]),
    );
    expect(attempts.latestGenerationIdSince(1)).toBeNull();

    await runAbortHandler(loop, error);

    expect(charges()).toBe(1);
    expect(billed()).toBeGreaterThan(0);
    const debit = deduct.mock.calls[0]?.[0];
    expect(debit?.type).toBe("model");
    expect(debit).not.toHaveProperty("providerJob");
    expect(ctx.activeProviderRequestId).toBeNull();
  });

  it.each([false, true])(
    "keeps the cached abort ID when the current request is untracked (OpenRouter: %s)",
    async (openRouter) => {
      const sdk = createOpenRouter({ apiKey: "fixture" });
      const { loop, ctx, charges } = setup(
        openRouter ? ChatModelId.GROK_4_7 : ChatModelId.GLM_5_3_UNCENSORED,
        "",
        openRouter
          ? {
              chat: sdk.chat,
              generationAttempts: new OpenRouterGenerationAttempts({
                modelId: ChatModelId.GROK_4_7,
                recorder: {
                  started: () => Promise.resolve(),
                  ended: () => Promise.resolve(),
                },
              }),
            }
          : undefined,
      );
      const deduct = spyOn(
        ctx.dbWriter,
        "deductAndEmitCredits",
      ).mockResolvedValue(undefined);
      const cachedId = openRouter ? "gen-untracked-current" : "req-current";
      ctx.activeProviderRequestId = cachedId;
      ctx.currentAssistantMessageId = crypto.randomUUID();
      ctx.currentAssistantContent = "Partial answer kept after a user stop.";
      ctx.stepHasAnswerText = true;
      const error = new StreamAbortError(AbortReason.USER_CANCELLED);
      loop.p.streamAbortController.abort(error);
      await runAbortHandler(loop, error);

      expect(charges()).toBe(1);
      expect(ctx.activeProviderRequestId).toBe(cachedId);
      expect(deduct.mock.calls[0]?.[0]).toMatchObject({
        type: "model",
        providerJob: { providerJobId: cachedId },
      });
    },
  );

  it.each([true, false])(
    "a user stop while a NanoGPT failover serves the step charges once (failed over: %s)",
    async (failedOver) => {
      const { loop, ctx } = setup(ChatModelId.GLM_5_3_UNCENSORED, "");
      const deduct = spyOn(
        ctx.dbWriter,
        "deductAndEmitCredits",
      ).mockResolvedValue(undefined);
      spyOn(loop, "cutOffStepFailedOver").mockReturnValue(failedOver);
      const failoverCost = {
        upstreamCostUsd: 0,
        fallbackCostUsd: 0.0009,
        billingBasis: "token_price" as const,
        upstreamProvider: ApiProvider.OPENUNCENSORED,
        requestType: "chat-turn" as const,
      };
      spyOn(loop, "takeRouteFailoverCharges").mockResolvedValue(
        failedOver
          ? [
              {
                apiProvider: ApiProvider.OPENUNCENSORED,
                providerModel: "glm-5.3-uncensored",
                credits: 0.3,
                upstreamCost: failoverCost,
                tokenUsage: { cachedInputTokens: 0, cacheWriteTokens: 0 },
                tokens: { inputTokens: 40, outputTokens: 9 },
                providerJob: { providerJobId: "ou_inflight_fixture" },
                requestCount: 1,
              },
            ]
          : [],
      );
      ctx.currentAssistantMessageId = crypto.randomUUID();
      ctx.currentAssistantContent = "Partial answer from the failover route.";
      ctx.stepHasAnswerText = true;
      const error = new StreamAbortError(AbortReason.USER_CANCELLED);
      loop.p.streamAbortController.abort(error);
      await runAbortHandler(loop, error);

      // A zero-amount call only releases the turn's holds (no ledger row).
      const debits = deduct.mock.calls
        .map(([params]) => params)
        .filter((params) => params.amount > 0);
      expect(debits).toHaveLength(1);
      const debit = debits[0];
      if (failedOver) {
        // Only the in-flight failover request, never a cut-off estimate too.
        expect(debit).toMatchObject({
          amount: 0.3,
          apiProvider: ApiProvider.OPENUNCENSORED,
          providerJob: { providerJobId: "ou_inflight_fixture" },
        });
      } else {
        // No failover: the cut-off step is billed as before.
        expect(debit).toMatchObject({
          type: "model",
          apiProvider: loop.p.modelConfig.apiProvider,
          settlesTurnHolds: true,
        });
        expect(debit?.amount).toBeGreaterThan(0);
      }
    },
  );

  it("a provider stall during reasoning bills nothing", async () => {
    const { charges } = await abortWith(
      AbortReason.PROVIDER_STALL_TIMEOUT,
      "<think>still thinking",
      false,
    );
    expect(charges()).toBe(0);
  });

  // Owner decision 2026-12-15: a step the provider cut is absorbed, never
  // billed, even after answer text; the text and the timeout bubble stay.
  it("a provider stall after partial answer text bills nothing and keeps the bubble", async () => {
    const { charges, interruptionTypes, interruptionId, warningCalls } =
      await abortWith(
        AbortReason.PROVIDER_STALL_TIMEOUT,
        "Partial answer",
        true,
      );
    expect(charges()).toBe(0);
    expect(interruptionTypes()).toEqual([StreamErrorType.TIMEOUT_ERROR]);
    expect(interruptionId()).toBeString();
    expect(warningCalls()).toContainEqual([
      "[AI Stream] Provider timeout ended turn",
      expect.objectContaining({
        streamFailureEvidence: expect.objectContaining({
          errorMessageId: interruptionId(),
        }),
      }),
    ]);
  });

  it("joins an unexpected interruption to the bubble the user sees", async () => {
    const { interruptionTypes, interruptionId, warningCalls } = await abortWith(
      AbortReason.CONTEXT_WINDOW_GUARD,
      "Partial answer",
      true,
    );
    expect(interruptionTypes()).toEqual([StreamErrorType.STREAM_ERROR]);
    expect(interruptionId()).toBeString();
    expect(warningCalls()).toContainEqual([
      "[AI Stream] Interruption shown to chat",
      expect.objectContaining({
        abortReason: AbortReason.CONTEXT_WINDOW_GUARD,
        streamFailureEvidence: expect.objectContaining({
          errorMessageId: interruptionId(),
        }),
      }),
    ]);
  });

  // Prod 2026-12-15 yBR5z1frEhiM4W69: NanoGPT reset the compaction summary
  // request; the only persisted bubble read "generation stopped, partial
  // answer saved" although nothing was saved and the cause was known.
  it("a failed compaction shows its own failure, not the generic stop", async () => {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const message = t("errors.compactingException");
    const { errorContents, interruptionTypes, warningCalls } = await abortWith(
      AbortReason.CONTEXT_WINDOW_GUARD,
      "",
      false,
      fail({ message, errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR }),
    );
    expect(interruptionTypes()).toEqual([StreamErrorType.STREAM_ERROR]);
    expect(errorContents()).toEqual([message]);
    expect(errorContents()).not.toContain(t("info.streamInterrupted"));
    expect(
      warningCalls().map(([line]) => line),
    ).not.toContain("[AI Stream] Interruption shown to chat");
  });

  it("a user stop bills what streamed and ends the turn without an error message", async () => {
    const { billed, errorContents, interruptionTypes } = await abortWith(
      AbortReason.USER_CANCELLED,
      "<think>still thinking",
      false,
    );
    expect(billed()).toBeGreaterThan(0);
    expect(interruptionTypes()).toEqual([]);
    expect(errorContents()).toEqual([]);
  });

  // Stop, a retry and an edit end an answer by one rule: charged for the part
  // used, nothing before its first text. NanoGPT's own request row carries an
  // uncharged request; other providers get one.
  it.each([
    [AbortReason.USER_CANCELLED, "stopped", ChatModelId.GLM_5_3_UNCENSORED, 0, ApiProvider.NANO_GPT],
    [AbortReason.USER_CANCELLED, "stopped", ChatModelId.UNCENSORED_LM_V1_2, 1, ApiProvider.UNCENSORED_AI],
    [AbortReason.SUPERSEDED, "replaced", ChatModelId.GLM_5_3_UNCENSORED, 0, ApiProvider.NANO_GPT],
    [AbortReason.SUPERSEDED, "replaced", ChatModelId.UNCENSORED_LM_V1_2, 1, ApiProvider.UNCENSORED_AI],
    [AbortReason.SUPERSEDED, "replaced", ChatModelId.CLAUDE_SONNET_5_5, 1, ApiProvider.AIMLAPI],
  ] as const)(
    "%s: a %s %s answer is charged once for its text, and not without any",
    async (reason, finishReason, model, absorbedRows, routeProvider) => {
      const cut = async (
        content: string,
        answerText: boolean,
      ): Promise<
        Harness & {
          finish: Mock<Harness["ctx"]["dbWriter"]["writeTokenMetadataOnly"]>;
        }
      > => {
        const harness = setup(model, "", undefined, routeProvider);
        const { loop, ctx } = harness;
        loop.p.isIncognito = false;
        ctx.currentAssistantMessageId = crypto.randomUUID();
        ctx.currentAssistantContent = content;
        ctx.stepStreamedOutputChars = content.length;
        ctx.stepHasAnswerText = answerText;
        ctx.stepPricingStartedAt = Date.now();
        ctx.estimatedInputTokens = 4000;
        const finish = spyOn(ctx.dbWriter, "writeTokenMetadataOnly");
        const error = new StreamAbortError(reason);
        loop.p.streamAbortController.abort(error);
        expect(await runAbortHandler(loop, error)).toEqual({
          wasHandled: true,
        });
        expect(harness.interruptionTypes()).toEqual([]);
        return { ...harness, finish };
      };

      const written = await cut("Partial answer", true);
      expect(written.charges()).toBe(1);
      expect(written.billed()).toBeGreaterThan(0);
      expect(written.absorbedCharges()).toHaveLength(0);
      const shown = written.finish.mock.calls.at(-1)?.[1];
      expect(shown).toMatchObject({ finishReason });
      expect(shown?.creditCost).toBeCloseTo(written.billed() ?? 0, 6);

      const thinking = await cut("<think>still thinking", false);
      expect(thinking.charges()).toBe(0);
      expect(thinking.finish.mock.calls.at(-1)?.[1]).toMatchObject({
        finishReason,
        creditCost: 0,
      });
      expect(thinking.absorbedCharges()).toHaveLength(absorbedRows);
      for (const charge of thinking.absorbedCharges()) {
        expect(charge).toMatchObject({
          absorptionReason: "cut-without-text",
          endedBy: "cancelled",
        });
        expect(charge.costUsd).toBeGreaterThan(0);
      }
      expect(thinking.ctx.unchargedRequests).toHaveLength(1);
    },
  );

  it("an abort before the first token bills nothing", async () => {
    const { charges } = await abortWith(AbortReason.USER_CANCELLED, "", false);
    expect(charges()).toBe(0);
  });

  // Prod 2026-12-15: a stop while a step's tools ran (describe_image) left
  // that fully generated request off the debit; OpenRouter billed it.
  it("a stop while the step's tools ran bills its finished model call at real usage", async () => {
    const { loop, ctx, charges } = setup(
      ChatModelId.GROK_4_7,
      chunkStream({}),
    );
    const deduct = spyOn(
      ctx.dbWriter,
      "deductAndEmitCredits",
    ).mockResolvedValue(undefined);
    ctx.lastAssistantMessageId = crypto.randomUUID();
    ctx.activeProviderRequestId = "gen-tool-phase";
    // The tool result already cleared the visible content.
    ctx.currentAssistantContent = "";
    ctx.stepStreamedOutputChars = 120;
    loop.noteFinishedModelCall({
      usage: {
        inputTokens: 1000,
        outputTokens: 200,
        totalTokens: 1200,
        inputTokenDetails: {},
      },
      finishReason: "tool-calls",
      providerMetadata: undefined,
      responseId: "fixture-response",
      text: "",
      toolCalls: [{ toolName: "describe_image", input: {} }],
      files: [],
    });
    const error = new StreamAbortError(AbortReason.USER_CANCELLED);
    loop.p.streamAbortController.abort(error);
    await runAbortHandler(loop, error);

    expect(ctx.tokenStepCount).toBe(1);
    expect(ctx.providerJobIds).toEqual(["gen-tool-phase"]);
    expect(charges()).toBe(1);
    expect(deduct.mock.calls[0]?.[0]).toMatchObject({
      turnBudget: { totalInputTokens: 1000, totalOutputTokens: 200 },
    });
    expect(deduct.mock.calls[0]?.[0].amount).toBeGreaterThan(0);
    // Settled once: a second abort pass bills nothing more.
    expect(loop.settleFinishedModelCall()).toBe(false);
  });

  it("does not charge a completed rename model request when Stop lands during its tool phase", async () => {
    const { loop, ctx, charges } = setup(ChatModelId.GROK_4_7, "");
    ctx.lastAssistantMessageId = crypto.randomUUID();
    loop.noteFinishedModelCall({
      usage: { ...EMPTY_STEP.usage, inputTokenDetails: {} },
      finishReason: "tool-calls",
      providerMetadata: undefined,
      responseId: "title-before-stop",
      text: "",
      toolCalls: [{ toolName: "rename-thread", input: { title: "Test" } }],
      files: [],
    });

    const error = new StreamAbortError(AbortReason.USER_CANCELLED);
    loop.p.streamAbortController.abort(error);
    await runAbortHandler(loop, error);

    expect(ctx.tokenStepCount).toBe(0);
    expect(ctx.unchargedRequests).toMatchObject([
      { reason: "thread-naming", requestId: "title-before-stop" },
    ]);
    expect(charges()).toBe(0);
  });

  it("a user stop after a tool result cleared the content bills the streamed output", async () => {
    const { loop, ctx, billed } = setup(ChatModelId.GROK_4_7, chunkStream({}));
    ctx.lastAssistantMessageId = crypto.randomUUID();
    ctx.currentAssistantContent = "";
    ctx.stepStreamedOutputChars = 350;
    await AbortErrorHandler.handleAbortError({
      error: new StreamAbortError(AbortReason.USER_CANCELLED),
      ctx,
      completedCharge: null,
      logger: loop.p.logger,
      threadId: loop.p.threadId,
      isIncognito: true,
      userId: undefined,
      model: loop.p.model,
      modelConfig: loop.p.modelConfig,
      user: loop.p.user,
      t: loop.p.t,
    });
    expect(billed()).toBeGreaterThan(0);
  });

  // A person stops in the middle of the text (prod 2026-12-27: 12,039 input
  // tokens booked for a request NanoGPT charged a third less for).
  const STREAMED = "x".repeat(700);

  async function stopMidText(
    model: ChatModelId,
    options: {
      measured?: boolean;
      headless?: boolean;
      lookups?: Array<Awaited<ReturnType<typeof reconcileCutOffStepCost>>>;
    },
  ): Promise<Harness & { lookupCalls: () => number }> {
    const harness = setup(model, chunkStream({}));
    const { loop, ctx } = harness;
    if (options.headless) {
      loop.p.toolExecutionContext.headless = true;
    }
    ctx.estimatedInputTokens = 10_000;
    if (options.measured) {
      onStepFinish(loop, {
        ...EMPTY_STEP,
        usage: {
          inputTokens: 8_000,
          outputTokens: 50,
          totalTokens: 8_050,
          inputTokenDetails: { cacheReadTokens: 6_000 },
        },
        toolCallCount: 1,
      });
      ctx.estimatedInputTokens = 11_000;
    }
    ctx.currentAssistantMessageId = crypto.randomUUID();
    ctx.currentAssistantContent = STREAMED;
    ctx.stepStreamedOutputChars = STREAMED.length;
    ctx.activeProviderRequestId = "req_fixture";
    const lookups = [...(options.lookups ?? [])];
    const costLookup = mock<typeof reconcileCutOffStepCost>(async () => {
      const next = lookups.shift();
      if (!next) {
        return expect.unreachable("unexpected cost lookup");
      }
      return next;
    });
    await AbortErrorHandler.handleAbortError({
      error: new StreamAbortError(AbortReason.USER_CANCELLED),
      ctx,
      completedCharge: null,
      logger: loop.p.logger,
      threadId: loop.p.threadId,
      isIncognito: true,
      userId: undefined,
      model: loop.p.model,
      modelConfig: loop.p.modelConfig,
      user: loop.p.user,
      t: loop.p.t,
      costLookup,
    });
    return { ...harness, lookupCalls: () => costLookup.mock.calls.length };
  }

  const unavailable = (
    reason: "stats-not-ready" | "provider-has-no-cost-lookup",
  ): Awaited<ReturnType<typeof reconcileCutOffStepCost>> => ({
    kind: "unavailable",
    reason,
    generationId: "req_fixture",
    attempts: 5,
    elapsedMs: 5_000,
    lastFailure: null,
    responseStatuses: [],
  });
  const receipt = (
    costUsd: number,
  ): Awaited<ReturnType<typeof reconcileCutOffStepCost>> => ({
    kind: "reconciled",
    costUsd,
    generationId: "req_fixture",
    upstreamProvider: null,
    nativePromptTokens: null,
    nativeCompletionTokens: null,
    providerCancelled: null,
    attempts: 1,
    elapsedMs: 80,
  });
  const routeOf = (provider: ApiProvider): ChatModelId => {
    const route = chatModelOptionsPool.find(
      (option) =>
        option.apiProvider === provider &&
        typeof option.creditCost === "function" &&
        (option.cacheReadTokenCost ?? 0) > 0 &&
        getChatModelById(option.id).apiProvider === provider,
    );
    return route?.id ?? expect.unreachable(`no cached ${provider} route`);
  };

  it.each([ApiProvider.NANO_GPT, ApiProvider.OPENROUTER])(
    "a stopped %s answer is charged and booked from the provider's receipt",
    async (provider) => {
      const { loop, ctx, billed, charges } = await stopMidText(
        routeOf(provider),
        { lookups: [receipt(0.001)] },
      );
      expect(charges()).toBe(1);
      expect(billed()).toBeCloseTo(
        upstreamCostToCredits(0.001, loop.p.modelConfig),
        9,
      );
      expect(ctx.dbWriter.deductAndEmitCredits).toHaveBeenCalledWith(
        expect.objectContaining({
          providerJob: { providerJobId: "req_fixture" },
          upstreamCost: expect.objectContaining({
            upstreamCostUsd: 0.001,
            fallbackCostUsd: 0,
            billingBasis: "upstream_cost",
          }),
        }),
      );
    },
  );

  it("a late receipt is the only charge, and the stop never waits for it", async () => {
    const { loop, billed, charges, lookupCalls } = await stopMidText(
      routeOf(ApiProvider.OPENROUTER),
      { lookups: [unavailable("stats-not-ready"), receipt(0.0008)] },
    );
    await Bun.sleep(0);
    expect(lookupCalls()).toBe(2);
    expect(charges()).toBe(1);
    expect(billed()).toBeCloseTo(
      upstreamCostToCredits(0.0008, loop.p.modelConfig),
      9,
    );
  });

  it.each([
    { kind: "chat", headless: false },
    { kind: "sub-agent", headless: true },
  ])(
    "a stopped $kind step pays no more than its measured prompt and text, the books keep the receipt",
    async ({ headless }) => {
      const { loop, ctx, billed } = await stopMidText(
        routeOf(ApiProvider.NANO_GPT),
        { measured: true, headless, lookups: [receipt(0.5)] },
      );
      const finishedUsd = calculateTokenCostUsd(
        loop.p.modelConfig,
        8_800,
        200,
        8_800,
      );
      expect(billed()).toBeGreaterThan(0);
      expect(billed()).toBeLessThanOrEqual(
        listedCostToCredits(finishedUsd, loop.p.modelConfig),
      );
      const charge = spyOn(
        ctx.dbWriter,
        "deductAndEmitCredits",
      ).mock.calls.at(-1)?.[0];
      const booked =
        charge?.type === "model" ? charge.upstreamCost : undefined;
      expect(booked).toMatchObject({
        upstreamCostUsd: 0.5,
        fallbackCostUsd: 0,
        billingBasis: "upstream_cost",
      });
      expect(booked?.cutOffCarriedUsd).toBeGreaterThan(0.5 - finishedUsd);
    },
  );

  it("a receipt that never appears is billed once, by estimate", async () => {
    const { billed, charges } = await stopMidText(
      routeOf(ApiProvider.OPENROUTER),
      {
        lookups: [unavailable("stats-not-ready"), unavailable("stats-not-ready")],
      },
    );
    await Bun.sleep(0);
    expect(charges()).toBe(1);
    expect(billed()).toBeGreaterThan(0);
  });

  it.each([
    { kind: "chat", headless: false },
    { kind: "sub-agent", headless: true },
  ])(
    "a stopped $kind step without a receipt is priced from the chat's measured numbers",
    async ({ headless }) => {
      const { loop, ctx, billed } = await stopMidText(
        routeOf(ApiProvider.VENICE_AI),
        {
          measured: true,
          headless,
          lookups: [unavailable("provider-has-no-cost-lookup")],
        },
      );
      // 8,000 counted for 10,000 estimated: 11,000 estimated are 8,800. All of
      // it may have come from the cache.
      const finishedUsd = calculateTokenCostUsd(
        loop.p.modelConfig,
        8_800,
        200,
        8_800,
      );
      const bookedUsd = calculateTokenCostUsd(
        loop.p.modelConfig,
        8_800,
        200,
        6_000,
      );
      expect(billed()).toBeLessThanOrEqual(
        listedCostToCredits(finishedUsd, loop.p.modelConfig),
      );
      expect(billed()).toBeGreaterThan(
        listedCostToCredits(finishedUsd * 0.6, loop.p.modelConfig),
      );
      const cutCharge = spyOn(
        ctx.dbWriter,
        "deductAndEmitCredits",
      ).mock.calls.at(-1)?.[0];
      expect(cutCharge?.type === "model" && cutCharge.upstreamCost).toMatchObject(
        {
          upstreamCostUsd: 0,
          fallbackCostUsd: expect.closeTo(bookedUsd, 9),
          billingBasis: "token_price",
        },
      );
    },
  );

  it("without any measured request the estimate stays under the finished price", async () => {
    const { loop, billed } = await stopMidText(routeOf(ApiProvider.VENICE_AI), {
      lookups: [unavailable("provider-has-no-cost-lookup")],
    });
    expect(billed()).toBeLessThan(
      listedCostToCredits(
        calculateTokenCostUsd(loop.p.modelConfig, 7_200, 166),
        loop.p.modelConfig,
      ),
    );
    expect(billed()).toBeGreaterThan(0);
  });

  it("a settled tool-phase step is not billed again as a cut-off step", async () => {
    const { loop, ctx, charges } = setup(
      ChatModelId.GROK_4_7,
      chunkStream({}),
    );
    ctx.currentAssistantMessageId = crypto.randomUUID();
    ctx.currentAssistantContent = "Answer before the tool call";
    ctx.stepHasAnswerText = true;
    ctx.stepStreamedOutputChars = 350;
    await AbortErrorHandler.handleAbortError({
      error: new StreamAbortError(AbortReason.USER_CANCELLED),
      ctx,
      completedCharge: null,
      cutOffStepSettled: true,
      logger: loop.p.logger,
      threadId: loop.p.threadId,
      isIncognito: true,
      userId: undefined,
      model: loop.p.model,
      modelConfig: loop.p.modelConfig,
      user: loop.p.user,
      t: loop.p.t,
    });
    expect(charges()).toBe(0);
  });

  it("a provider stall while only tool input streamed bills nothing", async () => {
    const { loop, ctx, charges } = setup(
      ChatModelId.GROK_4_7,
      chunkStream({}),
    );
    ctx.lastAssistantMessageId = crypto.randomUUID();
    ctx.stepStreamedOutputChars = 350;
    await AbortErrorHandler.handleAbortError({
      error: new StreamAbortError(AbortReason.PROVIDER_STALL_TIMEOUT),
      ctx,
      completedCharge: null,
      logger: loop.p.logger,
      threadId: loop.p.threadId,
      isIncognito: true,
      userId: undefined,
      model: loop.p.model,
      modelConfig: loop.p.modelConfig,
      user: loop.p.user,
      t: loop.p.t,
    });
    expect(charges()).toBe(0);
  });
});

// Owner decision 2026-12-15: a step the PROVIDER cut (finish_reason=error,
// an error or malformed frame, a failed body, a provider timeout) is never
// billed; it is absorbed provider cost (ledgered = false). A user stop keeps
// its billing (see "cut-off step on abort").
describe("provider-cut steps are absorbed, never billed", () => {
  const TOOL_STEP = {
    ...EMPTY_STEP,
    usage: { inputTokens: 1000, outputTokens: 200, totalTokens: 1200 },
    finishReason: "tool-calls",
    toolCallCount: 1,
  };
  const CUT_STEP = {
    ...EMPTY_STEP,
    usage: {},
    finishReason: "error",
    text: "Partial answer the provider cut",
  };
  const ERROR_FRAME_BODY = `data: ${JSON.stringify({
    id: "billing-fixture",
    choices: [
      { index: 0, delta: { content: "Partial" }, finish_reason: null },
    ],
  })}\n\ndata: ${JSON.stringify({
    error: { message: "Upstream busy", code: "busy" },
  })}\n\ndata: [DONE]\n\n`;

  function withId(
    step: Omit<Parameters<typeof onStepFinish>[1], "response">,
    id: string,
  ): Parameters<typeof onStepFinish>[1] {
    return { ...step, response: { id, headers: { "x-generation-id": id } } };
  }

  async function billedFor(
    steps: ReadonlyArray<Parameters<typeof onStepFinish>[1]>,
  ): Promise<{ harness: Harness; amount: number }> {
    const harness = setup(ChatModelId.GROK_4_7, ERROR_FRAME_BODY);
    for (const step of steps) {
      onStepFinish(harness.loop, step);
    }
    harness.ctx.turnHasAnswerText = true;
    await complete(harness.loop, harness.run());
    return { harness, amount: harness.billed() ?? 0 };
  }

  it("a provider cut on the last step bills only the finished steps", async () => {
    const control = await billedFor([withId(TOOL_STEP, "gen-paid")]);
    const { harness, amount } = await billedFor([
      withId(TOOL_STEP, "gen-paid"),
      withId(CUT_STEP, "gen-cut"),
    ]);
    expect(control.amount).toBeGreaterThan(0);
    expect(amount).toBe(control.amount);
    expect(harness.ctx.tokenStepCount).toBe(1);
    expect(harness.ctx.lastStep?.outcome.kind).toBe("absorbed");
    // The cut request stays off the ledger row: the settle task stores its
    // OpenRouter attempt row unledgered with the receipt (counted once).
    expect(harness.ctx.providerJobIds).toEqual(["gen-paid"]);
    expect(harness.absorbedCharges()).toEqual([]);
  });

  it("keeps a NanoGPT refusal with a tool call off the turn debit", async () => {
    const body = chunkStream({
      finishReason: "content_filter",
      usage: { prompt_tokens: 5857, completion_tokens: 132, total_tokens: 5989 },
    });
    const finishedToolStep = withId(TOOL_STEP, "req_finished_tool");
    const control = setup(ChatModelId.GPT_6_1_TERRA, body);
    onStepFinish(control.loop, finishedToolStep);
    await complete(control.loop, control.run());

    const turn = setup(ChatModelId.GPT_6_1_TERRA, body);
    onStepFinish(turn.loop, finishedToolStep);
    onStepFinish(
      turn.loop,
      withId(
        {
          ...TOOL_STEP,
          finishReason: "content-filter",
          usage: { inputTokens: 5857, outputTokens: 132, totalTokens: 5989 },
        },
        "billing-fixture",
      ),
    );
    await complete(turn.loop, turn.run());

    expect(control.priced()).toBeGreaterThan(0);
    expect(turn.priced()).toBe(control.priced());
    // The refusal left the person with nothing.
    expect(turn.billed()).toBe(0);
    expect(turn.ctx.tokenStepCount).toBe(1);
    expect(turn.ctx.lastStep?.outcome.kind).toBe("absorbed");
    expect(turn.ctx.providerJobIds).toEqual(["req_finished_tool"]);
    expect(turn.absorbedCharges()).toEqual([]);
    expect(turn.warningCalls()).toContainEqual([
      "[AI Stream] Provider content filter triggered",
      expect.objectContaining({
        terminalFilterEvidence: expect.objectContaining({
          requestId: "billing-fixture",
          customerBillable: false,
        }),
        occurrenceEvidence: expect.objectContaining({
          providerRequestId: "billing-fixture",
          customerBillable: false,
          completedAnswerPreserved: false,
        }),
      }),
    ]);
  });

  it("keeps a NanoGPT refusal with partial text off a tool-free debit", async () => {
    const turn = setup(
      ChatModelId.GPT_6_1_TERRA,
      chunkStream(
        { content: "Partial answer" },
        {
          finishReason: "content_filter",
          usage: { prompt_tokens: 100, completion_tokens: 4, total_tokens: 104 },
        },
      ),
    );
    turn.ctx.turnHasAnswerText = true;
    await complete(turn.loop, turn.run());

    expect(turn.billed()).toBe(0);
    expect(turn.ctx.providerJobIds).toEqual([]);
    expect(turn.absorbedCharges()).toEqual([]);
    expect(turn.errorContents()).toContainEqual(
      expect.stringContaining("refused this request under its content policy."),
    );
  });

  it("a provider cut on a middle step bills the steps around it, not the cut one", async () => {
    const answer = {
      ...EMPTY_STEP,
      usage: { inputTokens: 1300, outputTokens: 50, totalTokens: 1350 },
      text: "Final answer",
    };
    const control = await billedFor([
      withId(TOOL_STEP, "gen-paid"),
      withId(answer, "gen-answer"),
    ]);
    const { harness, amount } = await billedFor([
      withId(TOOL_STEP, "gen-paid"),
      withId({ ...CUT_STEP, toolCallCount: 1 }, "gen-cut"),
      withId(answer, "gen-answer"),
    ]);
    expect(amount).toBe(control.amount);
    expect(harness.ctx.tokenStepCount).toBe(2);
    expect(harness.ctx.emptyModelSteps).toBe(0);
    expect(harness.ctx.providerJobIds).toEqual(["gen-paid", "gen-answer"]);
  });

  it("keeps a NanoGPT refusal on its own receipt after the loop switches to AI/ML API", () => {
    const { loop, ctx, absorbedCharges } = setup(
      ChatModelId.CLAUDE_SONNET_5_5,
      ERROR_FRAME_BODY,
      undefined,
      ApiProvider.AIMLAPI,
    );
    const refusal = {
      ...EMPTY_STEP,
      finishReason: "content-filter",
      providerMetadata: {
        [ApiProvider.NANO_GPT]: {
          usage: { cost: 0.04419 },
          requestId: "fixture-nano-refusal",
        },
      },
    };

    onStepFinish(loop, refusal);

    expect(ctx.lastStep?.outcome.kind).toBe("absorbed");
    expect(absorbedCharges()).toEqual([]);

    onStepFinish(loop, {
      ...refusal,
      providerMetadata: {
        ...refusal.providerMetadata,
        [ApiProvider.AIMLAPI]: { usage: { cost: 0.02 } },
      },
      response: { id: "fixture-aiml-refusal" },
    });

    expect(absorbedCharges()).toEqual([
      expect.objectContaining({
        apiProvider: ApiProvider.AIMLAPI,
        providerJobId: "fixture-aiml-refusal",
        costUsd: 0.02,
      }),
    ]);
  });

  it("a cut step on a route without its own attempt rows is recorded once as a provisional flat estimate", async () => {
    const model = ChatModelId.UNCENSORED_LM_V1_2;
    const flatCredits = getChatModelById(model).creditCost;
    const { loop, ctx, run, billed, absorbedCharges } = setup(
      model,
      ERROR_FRAME_BODY,
    );
    onStepFinish(loop, withId(CUT_STEP, "uncensored-cut"));
    ctx.turnHasAnswerText = true;
    await complete(loop, run());
    expect(billed() ?? 0).toBe(0);
    expect(absorbedCharges()).toHaveLength(1);
    expect(absorbedCharges()[0]).toMatchObject({
      apiProvider: ApiProvider.UNCENSORED_AI,
      modelId: model,
      providerJobId: "uncensored-cut",
      costSource: "estimate",
      finishReason: "error",
    });
    expect(absorbedCharges()[0]?.costUsd).toBeCloseTo(
      (typeof flatCredits === "number" ? flatCredits : 0) * 0.01,
      8,
    );
  });

  it("a single-request turn the provider cut bills nothing and keeps its text", async () => {
    const model = ChatModelId.UNCENSORED_LM_V1_2;
    const { loop, ctx, run, billed, absorbedCharges } = setup(
      model,
      ERROR_FRAME_BODY,
    );
    ctx.currentAssistantMessageId = crypto.randomUUID();
    ctx.currentAssistantContent = "Partial";
    ctx.turnHasAnswerText = true;
    await complete(loop, run());
    expect(billed() ?? 0).toBe(0);
    expect(absorbedCharges()).toHaveLength(1);
    expect(absorbedCharges()[0]).toMatchObject({
      apiProvider: ApiProvider.UNCENSORED_AI,
      costSource: "estimate",
    });
  });

  it("logs the terminal receipt of an empty reply after tool results", async () => {
    const { loop, run, ctx, billed } = setup(
      ChatModelId.KIMI_K3_1_PRO_OBLITERATUS,
      chunkStream({ reasoning: "Consider the result.", finishReason: "stop" }),
    );
    const error = spyOn(loop.p.logger, "error").mockImplementation(() => undefined);
    ctx.lastAssistantMessageId = crypto.randomUUID();
    ctx.turnHasAnswerText = true;
    onStepFinish(loop, withId({
      ...EMPTY_STEP,
      text: "Let me look that up.",
      toolCallCount: 1,
      toolNames: ["web-search"],
      finishReason: "tool-calls",
    }, "fixture-earlier-tool-step"));
    onStepFinish(loop, withId(EMPTY_STEP, "fixture-empty-terminal-step"));
    expect(ctx.activeProviderRequestId).toBeNull();

    await complete(loop, run());

    expect(error).toHaveBeenCalledWith(
      "[AI Stream] Final step after tool results returned no answer",
      expect.objectContaining({
        emptyFinalStep: expect.objectContaining({
          toolCallCount: 0,
          answeredToolNames: "web-search",
        }),
        providerStepEvidence: expect.objectContaining({
          terminalStep: expect.objectContaining({ requestId: "fixture-empty-terminal-step" }),
        }),
      }),
    );
    expect(billed()).toBeGreaterThan(0);
  });

  it("leaves an empty reply after tool results to the stream wrapper's error row for that request", async () => {
    // Prod 2026-12-17 23:03: NanoGPT "Upstream reported an empty response
    // after its retries" (w7mY, failover route empty too) and this line
    // (ZkKw) were two error rows for one GPT-6.1 Terra request.
    const { loop, run, ctx } = setup(
      ChatModelId.KIMI_K3_1_PRO_OBLITERATUS,
      chunkStream({ reasoning: "Consider the result.", finishReason: "stop" }),
    );
    const error = spyOn(loop.p.logger, "error").mockImplementation(() => undefined);
    const info = spyOn(loop.p.logger, "info").mockImplementation(() => undefined);
    ctx.lastAssistantMessageId = crypto.randomUUID();
    ctx.turnHasAnswerText = true;
    onStepFinish(loop, withId({
      ...EMPTY_STEP,
      text: "Let me look that up.",
      toolCallCount: 1,
      finishReason: "tool-calls",
    }, "fixture-logged-earlier-step"));
    onStepFinish(loop, withId(EMPTY_STEP, "fixture-logged-empty-step"));
    markProviderRequestFailureLogged("fixture-logged-empty-step");

    await complete(loop, run());

    expect(error).not.toHaveBeenCalledWith(
      "[AI Stream] Final step after tool results returned no answer",
      expect.anything(),
    );
    expect(info).toHaveBeenCalledWith(
      "[AI Stream] Final step after tool results returned no answer",
      expect.objectContaining({
        providerStepEvidence: expect.objectContaining({
          terminalStep: expect.objectContaining({ requestId: "fixture-logged-empty-step" }),
        }),
      }),
    );
  });

  it("records the exact cost of a completed empty step only once", async () => {
    const { loop, ctx, run, billed, absorbedCharges } = setup(
      ChatModelId.UNCENSORED_LM_V1_2,
      chunkStream({ finishReason: "stop" }),
    );
    onStepFinish(
      loop,
      withId(
        {
          ...EMPTY_STEP,
          providerMetadata: {
            [ApiProvider.UNCENSORED_AI]: {
              usage: { cost: 0.04, costBasis: "provider-reported" },
            },
          },
        },
        "uncensored-empty",
      ),
    );
    await complete(loop, run());
    expect(ctx.emptyModelSteps).toBe(1);
    expect(billed() ?? 0).toBe(0);
    expect(absorbedCharges()).toEqual([
      expect.objectContaining({
        apiProvider: ApiProvider.UNCENSORED_AI,
        providerJobId: "uncensored-empty",
        endedBy: "body",
        finishReason: "stop",
        costUsd: 0.04,
        costSource: "provider-reported",
      }),
    ]);
  });

  it("a provider stall is absorbed once; the user stop in the tool phase still bills", async () => {
    const stalled = setup(ChatModelId.UNCENSORED_LM_V1_2, chunkStream({}));
    stalled.ctx.currentAssistantMessageId = crypto.randomUUID();
    stalled.ctx.currentAssistantContent = "Partial answer";
    stalled.ctx.stepHasAnswerText = true;
    stalled.ctx.stepPricingStartedAt = Date.now();
    const stall = new StreamAbortError(AbortReason.PROVIDER_STALL_TIMEOUT);
    stalled.loop.p.streamAbortController.abort(stall);
    await runAbortHandler(stalled.loop, stall);
    // The loop marks the abort handled; a second pass records nothing more.
    stalled.ctx.abortHandled = true;
    await runAbortHandler(stalled.loop, stall);
    expect(stalled.charges()).toBe(0);
    expect(stalled.absorbedCharges()).toHaveLength(1);
    expect(stalled.absorbedCharges()[0]).toMatchObject({
      apiProvider: ApiProvider.UNCENSORED_AI,
      endedBy: "body-error",
    });

    // User stop while the step's tools ran: billed once at real usage.
    const absorbedBefore = stalled.absorbedCharges().length;
    const stopped = setup(ChatModelId.GROK_4_7, chunkStream({}));
    stopped.ctx.lastAssistantMessageId = crypto.randomUUID();
    stopped.ctx.stepPricingStartedAt = Date.now();
    stopped.loop.noteFinishedModelCall({
      usage: {
        inputTokens: 1000,
        outputTokens: 200,
        totalTokens: 1200,
        inputTokenDetails: {},
      },
      finishReason: "tool-calls",
      providerMetadata: undefined,
      responseId: "fixture-response",
      text: "",
      toolCalls: [{ toolName: "describe_image", input: {} }],
      files: [],
    });
    const stop = new StreamAbortError(AbortReason.USER_CANCELLED);
    stopped.loop.p.streamAbortController.abort(stop);
    await runAbortHandler(stopped.loop, stop);
    expect(stopped.charges()).toBe(1);
    expect(stopped.billed()).toBeGreaterThan(0);
    expect(stopped.absorbedCharges()).toHaveLength(absorbedBefore);
  });

  it("a response body that failed mid-stream is absorbed, not billed", async () => {
    const { loop, ctx, charges, absorbedCharges } = setup(
      ChatModelId.UNCENSORED_LM_V1_2,
      chunkStream({}),
    );
    ctx.currentAssistantMessageId = crypto.randomUUID();
    ctx.currentAssistantContent = "Partial";
    ctx.stepPricingStartedAt = Date.now();
    const bodyFailure = new APICallError({
      message: "Failed to process successful response",
      url: "https://example.com/v1/chat/completions",
      requestBodyValues: {},
      statusCode: 200,
    });
    const { wasHandled } = await runAbortHandler(loop, bodyFailure);
    expect(wasHandled).toBe(false);
    expect(charges()).toBe(0);
    expect(absorbedCharges()).toHaveLength(1);
    expect(absorbedCharges()[0]).toMatchObject({
      apiProvider: ApiProvider.UNCENSORED_AI,
      endedBy: "body-error",
    });
  });
});
