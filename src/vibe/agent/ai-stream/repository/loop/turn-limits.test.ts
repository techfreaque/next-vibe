import { TurnSpend } from "../billing/turn-spend";
import { usualOutputTokens, worstCaseOutputCredits } from "../billing/step-price";
import { createHash } from "node:crypto";

import type { LanguageModelV4StreamPart } from "@ai-sdk/provider";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import {
  APICallError,
  asSchema,
  NoOutputGeneratedError,
  streamText,
  tool,
} from "ai";
import { afterEach, expect, it, type Mock, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { wrapErrorResponse } from "next-vibe/core/route/next-response";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import executeToolDefinition from "next-vibe/execute-tool/definition";
import { RouteExecuteRepository } from "next-vibe/execute-tool/repository";
import { ExecuteToolGuards } from "next-vibe/execute-tool/repository/guards";
import { toolCancelledResult } from "next-vibe/execute-tool/tool-cancel";
import * as accountAccess from "next-vibe/identity/auth/account-access";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import { EXECUTE_TOOL_ENVELOPE_HINT } from "next-vibe/platforms/ai/tool-arguments";
import { createToolFromEndpoint } from "next-vibe/platforms/ai/tools-loader";
import { Platform } from "next-vibe/platforms/platforms";
import * as webDrain from "next-vibe/platforms/web/drain";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";
import { TaskIncidentType } from "next-vibe/tasks/watchdog/enum";
import { TaskGuard } from "next-vibe/tasks/watchdog/guard";
import { z } from "zod";

import * as spending from "@/credits/anti-farming/spending";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { getRouteHandler } from "@/generated/routes/handlers";
import { formatCreditAmount } from "@/products/credit-money";

import { freeUseMessage } from "../../free-use-notice/notice";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { messageMetadataSchema } from "../../../chat/message-schema";
import {
  chatMediaNames,
  startChatMediaNames,
} from "../../../chat/storage/chat-media-names";
import { logToolCallFailure } from "../tools/tool-failure-log";
import { ProviderFactory } from "../model-choice/infra";
import { DEFAULT_TURN_STEP_LIMIT } from "../../../chat/settings/constants";
import settingsDefinition from "../../../chat/settings/definition";
import { scopedTranslation as settingsTranslation } from "../../../chat/settings/i18n";
import * as envAvailability from "../../../availability/env-availability";
import { getEnvAvailability } from "../../../availability/env-availability";
import { scopedTranslation as imageGenTranslation } from "../../../media/image-generation/i18n";
import {
  ApiProvider,
  calculateCreditCost,
  calculateTokenCostUsd,
  upstreamCostToCredits,
} from "../../../models/models";
import { ModelSelectionType } from "../../../skills/enum";
import { scopedTranslation as ttsTranslation } from "../../../media/text-to-speech/i18n";
import {
  ttsModelDefinitions,
  TtsModelId,
} from "../../../media/text-to-speech/models";
import { TtsSynthesis } from "../../../media/text-to-speech/synthesis";
import {
  ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
  getChatModelById,
} from "../../models";
import { createNanoGPT } from "../../providers/nano-gpt/nano-gpt";
import { OpenRouterGenerationAttempts } from "../../providers/openrouter/generation-attempts";
import { OPENROUTER_TOKEN_FALLBACK_MULTIPLIER } from "../../providers/openrouter/pricing";
import { createOpenUncensored } from "../../providers/openuncensored/openuncensored";
import { OPENUNCENSORED_SETTLEMENT_MULTIPLIER } from "../../providers/openuncensored/openuncensored-pricing";
import { markProviderFailureLogged } from "../../providers/wire/provider-failure-receipt";
import { waitForProviderStream } from "../../providers/wire/stream-transport";
import * as toolCallWire from "../../providers/wire/tool-call-delta-buffer";
import streamDefinition from "../../stream/definition";
import { scopedTranslation } from "../../stream/i18n";
import { MidStreamCompactingHandler } from "../compacting/mid-stream";
import { toAiSdkMessages } from "../context/convert";
import {
  AbortReason,
  StreamAbortError,
  StreamErrorType,
} from "../run-state/constants";
import { buildSseMessageRow } from "../messages/db-writer/sse-row";
import * as stream from "../run-state/stream";
import { StreamingTTSHandler } from "../speech/streaming-tts";
import { estimateInputTokens } from "../billing/token-estimator";
import { ToolsSetupHandler } from "../setup/tools-setup-handler";
import { TurnTiming } from "../timing/turn-timing";
import { StreamErrorCatchHandler } from "../errors/errors";
import { accruedModelCreditsForTask } from "./finalize";
import { StreamLoop } from "./loop";
import { TokenAccumulator } from "../billing/token-accumulator";
import {
  onToolCall,
  onToolError,
  onToolResult,
  toolValidationCause,
} from "../tools/tool-parts";
import {
  truncatedCallTarget,
  truncatedToolCallNote,
} from "../tools/truncated-tool-calls";

const locale = "en-US";
const { t } = scopedTranslation.scopedT(locale);

// Model defaults in the replay use the local catalog without a database lookup.
mock.module("next-vibe/remote-connection/inference-state", () => ({
  getInstanceInferenceState: async (): Promise<{
    hasSystem: boolean;
    forceSystem: boolean;
  }> => ({ hasSystem: false, forceSystem: false }),
  invalidateInstanceInferenceState: (): void => undefined,
}));

const FIXTURE_PROMPT_TOKENS = 200;
const FIXTURE_COMPLETION_TOKENS = 2_500;

type Writer = stream.ToolExecutionContextImpl["dbWriter"];
interface ToolLoopFixture {
  loop: StreamLoop;
  replay: Mock<
    (url: RequestInfo | URL, init?: RequestInit) => Promise<Response>
  >;
  execute: Mock<() => Promise<string>>;
  notice: Mock<Writer["emitErrorMessage"]>;
  deduction: Mock<Writer["deductAndEmitCredits"]>;
  settled: Mock<typeof stream.clearStreamingState>;
  requestBodies: string[];
  reserve: Mock<typeof CreditRepository.reserveModelRequest>;
  release: Mock<typeof CreditRepository.releaseCreditHolds>;
  shrink: Mock<typeof CreditRepository.shrinkCreditHold>;
}

function makeToolLoop(params: {
  turnStepLimit?: number;
  turnCreditLimit?: number;
  refreshTurnLimits?: () => Promise<{
    turnStepLimit?: number;
    turnCreditLimit?: number;
  } | null>;
  creditBalance: number;
  recording?: Array<{
    answer?: string;
    finalAnswer?: string[];
    reasoning?: string;
    reasoningTokens?: number;
    toolName?: string;
    args: Record<string, WidgetData> | string;
    additionalCalls?: { toolName: string; args: Record<string, WidgetData> }[];
    /** Provider finish reason of this step ("length": output limit hit). */
    finishReason?: "length" | "stop";
    completionTokens?: number;
  }>;
  finalAnswerAfter?: number;
  toolFinishReason?: "stop" | "tool_calls";
  model?: ChatModelId;
  modelConfig?: ChatModelOption;
  modelCost?: number;
  /** Time the turn and read tool validation receipts off the wire. */
  timing?: TurnTiming;
}): ToolLoopFixture {
  const logger = createEndpointLogger(false, locale);
  const threadId = crypto.randomUUID();
  const model = params.modelConfig?.id ?? params.model ?? ChatModelId.GROK_4_7;
  const modelConfig = params.modelConfig ?? getChatModelById(model);
  const isOpenUncensored =
    params.modelConfig?.apiProvider === ApiProvider.OPENUNCENSORED;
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
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<stream.ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext,
  });
  const settled = spyOn(stream, "clearStreamingState").mockResolvedValue({
    state: ThreadStreamingState.IDLE,
    updatedAt: new Date(),
  });
  const notice = spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(
    undefined,
  );
  const deduction = spyOn(
    ctx.dbWriter,
    "deductAndEmitCredits",
  ).mockResolvedValue(undefined);
  // Fixture users have no wallet: every request's hold is granted in full
  // (hold contention has its own tests below and in credits/holds.test.ts).
  const reserve = spyOn(
    CreditRepository,
    "reserveModelRequest",
  ).mockImplementation(async ({ desired }) =>
    success({
      holdId: crypto.randomUUID(),
      granted: desired,
      available: desired,
      spendable: desired,
      reserved: 0,
    }),
  );
  const release = spyOn(
    CreditRepository,
    "releaseCreditHolds",
  ).mockResolvedValue(undefined);
  const shrink = spyOn(CreditRepository, "shrinkCreditHold").mockResolvedValue(
    undefined,
  );

  let step = 0;
  const requestBodies: string[] = [];
  const replay = mock(
    async (url: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      expect(String(url)).toContain("/chat/completions");
      if (typeof init?.body === "string") {
        requestBodies.push(init.body);
      }
      step += 1;
      const recorded = params.recording?.[step - 1];
      // A text-only step (toolChoice "none") cannot call the tool.
      const textOnly =
        typeof init?.body === "string" &&
        init.body.includes('"tool_choice":"none"');
      const finished =
        textOnly ||
        recorded?.finalAnswer !== undefined ||
        params.finalAnswerAfter === step ||
        (params.recording !== undefined && !recorded);
      const id = `fixture-${step}`;
      const delta = finished
        ? { content: recorded?.finalAnswer ? "" : "Finished." }
        : {
            tool_calls: [
              {
                index: 0,
                id,
                type: "function",
                function: {
                  name:
                    recorded?.toolName ??
                    (recorded ? "execute-tool" : "fixture_tool"),
                  arguments:
                    typeof recorded?.args === "string"
                      ? recorded.args
                      : JSON.stringify(recorded?.args ?? {}),
                },
              },
              ...(recorded?.additionalCalls ?? []).map((call, index) => ({
                index: index + 1,
                id: `${id}-${index + 1}`,
                type: "function",
                function: {
                  name: call.toolName,
                  arguments: JSON.stringify(call.args),
                },
              })),
            ],
          };
      const chunks = [
        ...(recorded?.reasoning
          ? [
              {
                id,
                choices: [
                  {
                    index: 0,
                    delta: {
                      reasoning: recorded.reasoning,
                      reasoning_content: recorded.reasoning,
                    },
                    finish_reason: null,
                  },
                ],
              },
            ]
          : []),
        ...(
          recorded?.finalAnswer ?? (recorded?.answer ? [recorded.answer] : [])
        ).map((content) => ({
          id,
          choices: [{ index: 0, delta: { content }, finish_reason: null }],
        })),
        { id, choices: [{ index: 0, delta, finish_reason: null }] },
        {
          id,
          choices: [
            {
              index: 0,
              delta: {},
              finish_reason: finished
                ? (recorded?.finishReason ?? "stop")
                : (recorded?.finishReason ??
                  params.toolFinishReason ??
                  "tool_calls"),
            },
          ],
          usage: {
            prompt_tokens: FIXTURE_PROMPT_TOKENS,
            completion_tokens:
              recorded?.completionTokens ?? FIXTURE_COMPLETION_TOKENS,
            total_tokens:
              FIXTURE_PROMPT_TOKENS +
              (recorded?.completionTokens ?? FIXTURE_COMPLETION_TOKENS),
            ...(recorded?.reasoningTokens !== undefined
              ? {
                  completion_tokens_details: {
                    reasoning_tokens: recorded.reasoningTokens,
                  },
                }
              : {}),
          },
        },
      ];
      return new Response(
        `${chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("")}data: [DONE]\n\n`,
        isOpenUncensored || typeof recorded?.args === "string"
          ? {
              headers: {
                "content-type": "text/event-stream",
                "x-request-id": id,
              },
            }
          : undefined,
      );
    },
  );
  const fetchReplay = waitForProviderStream(
    Object.assign(replay, { preconnect: fetch.preconnect }),
    params.timing,
  );
  // No pricing catalog: OpenUncensored steps budget at the listed route price.
  const noCatalog = Object.assign(
    async (): Promise<Response> => new Response(null, { status: 404 }),
    { preconnect: fetch.preconnect },
  );
  const provider = isOpenUncensored
    ? createOpenUncensored(
        logger,
        fetchReplay,
        undefined,
        modelConfig,
        noCatalog,
      )
    : createNanoGPT(logger, fetchReplay);
  let executions = 0;
  const execute = mock(async (): Promise<string> => {
    executions += 1;
    return `fixture result ${executions}`;
  });
  const loop = new StreamLoop({
    provider,
    modelConfig,
    messages: [{ role: "user", content: "Run the fixture tool." }],
    streamAbortController: stream.AbortControllerSetup.setupAbortController(),
    systemPrompt: "",
    tools: {
      fixture_tool: tool({ inputSchema: z.object({}), execute }),
    },
    toolsConfig: new Map(),
    activeToolNames: null,
    ctx,
    timing: params.timing,
    threadId,
    model,
    skill: "fixture",
    isIncognito: true,
    userId: undefined,
    emittedToolResultIds: undefined,
    ttsHandler: null,
    user,
    locale,
    logger,
    t,
    toolExecutionContext,
    creditBalance: params.creditBalance,
    modelCost: params.modelCost ?? 1,
    turnStepLimit: params.turnStepLimit,
    turnCreditLimit: params.turnCreditLimit,
    refreshTurnLimits: params.refreshTurnLimits,
    midStreamCompactingThreshold: 0,
    midStreamCompactingParams: {
      model,
      skill: "fixture",
      threadId,
      isIncognito: true,
      userId: undefined,
      user,
      providerModel: provider.chat("fixture"),
      t,
    },
  });
  return {
    loop,
    replay,
    execute,
    notice,
    deduction,
    settled,
    requestBodies,
    reserve,
    release,
    shrink,
  };
}

afterEach(() => mock.restore());

it("keeps a paid tool in flight and checkpoints before opening another model request during drain", async () => {
  const { loop, execute, replay, notice, settled } = makeToolLoop({
    turnStepLimit: 5,
    creditBalance: 100_000,
  });
  const entered = Promise.withResolvers<void>();
  const result = Promise.withResolvers<string>();
  execute.mockImplementation(() => {
    entered.resolve();
    return result.promise;
  });
  loop.p.canCheckpointForDrain = true;
  spyOn(webDrain, "isDrainRequested").mockReturnValue(true);
  const run = loop.run();
  try {
    await entered.promise;
    expect(replay).toHaveBeenCalledTimes(1);
    expect(loop.p.ctx.drainHandoffBudget).toBeUndefined();
    result.resolve("paid tool result");
    await run;
    expect(replay).toHaveBeenCalledTimes(1);
    expect(execute).toHaveBeenCalledTimes(1);
    expect(notice).not.toHaveBeenCalled();
    expect(settled).not.toHaveBeenCalled();
    expect(loop.p.ctx.drainHandoffBudget).toEqual({
      remainingSteps: 4,
      remainingCredits: 0,
    });
  } finally {
    result.resolve("paid tool result");
    await run;
  }
});

it("settles cancellation during attachment preparation before opening a chat request", async () => {
  const { loop, reserve, replay, notice, deduction } = makeToolLoop({
    creditBalance: 100_000,
  });
  const chat = spyOn(loop.p.provider, "chat");
  loop.p.streamAbortController.abort(
    new StreamAbortError(AbortReason.USER_CANCELLED),
  );

  await expect(loop.run()).resolves.toBeUndefined();
  expect(loop.p.ctx.abortHandled).toBe(true);
  expect(chat).not.toHaveBeenCalled();
  expect(reserve).not.toHaveBeenCalled();
  expect(replay).not.toHaveBeenCalled();
  expect(notice).not.toHaveBeenCalled();
  expect(deduction).not.toHaveBeenCalled();
});

it.each([null, 429, 503])(
  "keeps a provider failure when the SDK appends an empty-output error (HTTP status: %s)",
  async (statusCode) => {
    const { loop, notice } = makeToolLoop({ creditBalance: 100_000 });
    const { ctx, logger, model, modelConfig, threadId, user } = loop.p;
    const loggedError = spyOn(logger, "error").mockImplementation(
      () => undefined,
    );
    const loggedInfo = spyOn(logger, "info").mockImplementation(
      () => undefined,
    );
    const provider = createNanoGPT(
      logger,
      Object.assign(async () => new Response(null, { status: 500 }), {
        preconnect: fetch.preconnect,
      }),
    );
    const modelFixture = provider.chat("fixture");
    spyOn(provider, "chat").mockReturnValue(modelFixture);
    const upstreamMessage =
      statusCode === 429
        ? "Rate limit exceeded. Please try again later."
        : statusCode === 503
          ? "The requested service is temporarily unavailable."
          : "Upstream closed the connection";
    const upstream =
      statusCode !== null
        ? new APICallError({
            message: upstreamMessage,
            url: "https://provider.example/v1/chat/completions",
            requestBodyValues: {},
            statusCode,
            isRetryable: false,
          })
        : new Error(upstreamMessage);
    spyOn(modelFixture, "doStream").mockResolvedValue({
      stream: new ReadableStream<LanguageModelV4StreamPart>({
        start(controller): void {
          controller.enqueue({ type: "error", error: upstream });
          controller.enqueue({
            type: "error",
            error: new NoOutputGeneratedError({
              message: "No output generated. Check the stream for errors.",
            }),
          });
          controller.close();
        },
      }),
    });
    loop.p.provider = provider;

    await loop.run().catch((error: Error) =>
      StreamErrorCatchHandler.handleError({
        error,
        ctx,
        model,
        modelConfig,
        threadId,
        user,
        logger,
        t,
      }),
    );
    expect(ctx.lastProviderErrorText).toContain(upstreamMessage);
    expect(notice).toHaveBeenCalledTimes(1);
    expect(notice.mock.calls[0]?.[0].causeKey).toBe(
      statusCode !== null
        ? "errors.providerBusy"
        : "errors.upstreamConnectionClosed",
    );
    // One provider event, one error row: the error part's row. The turn
    // ending on it is an info line that keeps the run and message ids.
    const errorRows = loggedError.mock.calls.map(([message]) => message);
    expect(errorRows).not.toContain("Stream error");
    expect(
      errorRows.filter((message) =>
        String(message).startsWith("[AI Stream] Provider emitted"),
      ),
    ).toHaveLength(1);
    expect(loggedInfo).toHaveBeenCalledWith(
      "[AI Stream] Turn ended on the provider failure logged above",
      expect.objectContaining({
        streamFailureEvidence: expect.objectContaining({
          upstreamStatus: statusCode,
          upstreamRetryable: statusCode === null ? null : false,
        }),
      }),
    );
  },
);

it("logs one error row when the provider wrapper already logged the failure", async () => {
  const { loop, notice } = makeToolLoop({ creditBalance: 100_000 });
  const { ctx, logger, model, modelConfig, threadId, user } = loop.p;
  const loggedError = spyOn(logger, "error").mockImplementation(
    () => undefined,
  );
  const loggedInfo = spyOn(logger, "info").mockImplementation(() => undefined);
  const provider = createNanoGPT(
    logger,
    Object.assign(async () => new Response(null, { status: 500 }), {
      preconnect: fetch.preconnect,
    }),
  );
  const modelFixture = provider.chat("fixture");
  spyOn(provider, "chat").mockReturnValue(modelFixture);
  // Prod 2026-12-17 17:01: Uncensored AI's wrapper logged "Upstream
  // concurrency limit persisted after retries" for a Parasail 429; the loop
  // and the turn's handler added two more error rows for the same request.
  const upstream = markProviderFailureLogged(
    new APICallError({
      message: "Parasail API error: 429 - Concurrent request limit reached.",
      url: "https://provider.example/v1/chat/completions",
      requestBodyValues: {},
      statusCode: 429,
      isRetryable: false,
    }),
  );
  spyOn(modelFixture, "doStream").mockRejectedValue(upstream);
  loop.p.provider = provider;

  await loop.run().catch((error: Error) =>
    StreamErrorCatchHandler.handleError({
      error,
      ctx,
      model,
      modelConfig,
      threadId,
      user,
      logger,
      t,
    }),
  );
  expect(notice).toHaveBeenCalledTimes(1);
  expect(notice.mock.calls[0]?.[0].causeKey).toBe("errors.providerBusy");
  expect(loggedError).not.toHaveBeenCalled();
  expect(loggedInfo).toHaveBeenCalledWith(
    "[AI Stream] Provider error part already logged by the provider",
    expect.objectContaining({ upstreamStatus: 429 }),
  );
  expect(loggedInfo).toHaveBeenCalledWith(
    "[AI Stream] Turn ended on the provider failure logged above",
    expect.objectContaining({ providerErrorKey: "errors.providerBusy" }),
  );
});

const rename = {
  toolName: "rename-thread",
  input: { title: "Weekend plans", description: "Comparing train routes." },
  callbackMode: "endLoop" as const,
};

function makeRenameReplay(
  recording: NonNullable<Parameters<typeof makeToolLoop>[0]["recording"]>,
  asGuest = false,
  modelConfig?: ChatModelOption,
  timing?: TurnTiming,
): ToolLoopFixture & {
  dispatch: Mock<typeof RouteExecuteRepository.execute>;
  stored: Mock<Writer["emitToolResult"]>;
  warnings: Mock<StreamLoop["p"]["logger"]["warn"]>;
} {
  const replay = makeToolLoop({
    creditBalance: 100_000,
    recording,
    modelConfig,
    timing,
  });
  const p = replay.loop.p;
  if (!asGuest) {
    p.user = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    // The fixture account has no users row, and a missing row reads as a
    // revoked session (account-access.ts, 2026-12-13): stand in for an
    // active account so the turn reaches the model.
    const userId = p.user.id;
    spyOn(accountAccess, "isAgentAccessSuspended").mockImplementation(
      async (user) => !user.isPublic && user.id !== userId,
    );
  }
  p.tools = {
    "execute-tool": createToolFromEndpoint(executeToolDefinition.POST, {
      user: p.user,
      locale,
      logger: p.logger,
      toolExecutionContext: p.toolExecutionContext,
      requiresConfirmation: false,
    }),
  };
  const dispatch = spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
    success({ result: { updatedTitle: "Weekend plans" } }),
  );
  const stored = spyOn(p.ctx.dbWriter, "emitToolResult");
  // Warn and error reports in one list: a model's invalid arguments are an
  // error row since 2026-12-19, their delivery evidence stays a warning.
  const warnings = mock<StreamLoop["p"]["logger"]["warn"]>(() => undefined);
  spyOn(p.logger, "warn").mockImplementation(warnings);
  spyOn(p.logger, "error").mockImplementation((message, error, ...metadata) =>
    warnings(message, ...(error === undefined ? [] : [error]), ...metadata),
  );
  return { ...replay, dispatch, stored, warnings };
}

it("shows Continue at the saved endLoop boundary after completed tools", async () => {
  const work = {
    toolName: "self-instance-id",
    input: {},
    callbackMode: "wait",
  };
  const { loop, replay, dispatch, stored, notice, deduction, settled } =
    makeRenameReplay([
      { answer: "I started the audit.", args: work },
      { args: work },
      { args: { ...work, callbackMode: "endLoop" } },
    ]);
  loop.p.toolExecutionContext.headless = false;
  await loop.run();

  expect(replay).toHaveBeenCalledTimes(3);
  expect(dispatch).toHaveBeenCalledTimes(3);
  expect(stored).toHaveBeenCalledTimes(3);
  const lastResultId = stored.mock.calls.at(-1)?.[0].toolMessageId;
  expect(lastResultId).toBeTruthy();
  expect(notice).toHaveBeenCalledTimes(1);
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({
      content: t("info.turnEndedAfterTools"),
      errorType: StreamErrorType.TURN_ENDED_AFTER_TOOLS,
      parentId: lastResultId,
    }),
  );
  expect(deduction).toHaveBeenCalledTimes(1);
  expect(settled).toHaveBeenCalledTimes(1);
});

it("shows no Continue when the endLoop step itself wrote the answer (T-216)", async () => {
  const work = {
    toolName: "self-instance-id",
    input: {},
    callbackMode: "wait",
  };
  const { loop, notice } = makeRenameReplay([
    { answer: "I started the audit.", args: work },
    { args: work },
    {
      answer: "The audit is complete. Paste the output when you have it.",
      args: { ...work, callbackMode: "endLoop" },
    },
  ]);
  loop.p.toolExecutionContext.headless = false;
  await loop.run();

  expect(notice).not.toHaveBeenCalled();
});

it("runs a lookup that carries an empty field the tool does not have", async () => {
  // Prod 63yZ97QX: glm-5.3 looked a tool up with an empty input next to its
  // name and got "Unknown key" instead of the schema.
  const { loop, dispatch, stored } = makeRenameReplay([
    {
      args: {
        toolName: "tool-help",
        input: { toolName: "generate_image", input: {} },
      },
    },
  ]);
  await loop.run();
  expect(dispatch).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(dispatch.mock.calls[0]?.[0])).not.toContain(
    '"input":{}',
  );
  expect(stored.mock.calls[0]?.[0].error).toBeUndefined();
});

for (const path of ["execute-tool", "discovered"] as const) {
  it(`answers after a refused tool that asked to end the turn (${path})`, async () => {
    // Atlas 2026-12-27: ai-run, switched off for the skill, was called with
    // endLoop. The turn ended on the refusal: an error card, no answer.
    const call = { toolName: "self-instance-id", input: {} };
    const { loop, replay, dispatch, notice, requestBodies } = makeRenameReplay([
      path === "execute-tool"
        ? { args: { ...call, callbackMode: "endLoop" } }
        : { toolName: call.toolName, args: { callbackMode: "endLoop" } },
    ]);
    loop.p.toolExecutionContext.headless = false;
    dispatch.mockResolvedValue(
      fail({
        message: t("errors.toolExecutionErrorDetail", {
          error: "switched off for this skill",
        }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
    );
    await loop.run();

    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(replay).toHaveBeenCalledTimes(2);
    expect(requestBodies[1]).toContain("switched off for this skill");
    expect(notice).not.toHaveBeenCalled();
  });
}

it("delivers a refused generate_image call made next to a direct rename with endLoop", async () => {
  // Prod T3WgBpmNrUKzS7oA 12-19: Uncensored LM answered, called
  // generate_image through execute-tool with a relative inputMediaUrl and
  // rename-thread with endLoop in the same step. The turn ended without
  // another request, so the model never saw the refusal.
  const realExecute = RouteExecuteRepository.execute.bind(
    RouteExecuteRepository,
  );
  const { loop, replay, dispatch, requestBodies } = makeRenameReplay([
    {
      answer: "Here is your image.",
      toolName: "execute-tool",
      args: {
        toolName: "generate_image",
        input: { prompt: "A goldfinch", inputMediaUrl: "/goldfinch.png" },
      },
      additionalCalls: [
        {
          toolName: rename.toolName,
          args: { ...rename.input, callbackMode: rename.callbackMode },
        },
      ],
    },
  ]);
  dispatch.mockImplementation(async (...args) =>
    args[0].toolName === rename.toolName
      ? success({ result: { updatedTitle: "Fixture" } })
      : realExecute(...args),
  );
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(2);
  expect(requestBodies[1]).toContain("inputMediaUrl");
});

it("ends a visible answer plus a successful rename in one model step", async () => {
  const { loop, replay, dispatch } = makeRenameReplay([
    { answer: "Hello!", args: rename },
  ]);
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(1);
  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
});

it("keeps a guest reply to one provider request after automatic naming", async () => {
  const args = { toolName: rename.toolName, input: rename.input };
  const { loop, replay, dispatch } = makeRenameReplay(
    [{ answer: "You can edit it here.", args }],
    true,
  );
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(1);
  expect(dispatch.mock.calls.map(([data]) => data.input)).toEqual([rename.input]);
});

// Prod 2026-12-24..26 (41 turns, 19 users): the model wrote an introduction,
// called a tool, then renamed the thread in a step of its own; the loop took
// the introduction for the answer and ended the turn.
const acting = {
  toolName: "self-instance-id",
  input: {},
  callbackMode: "wait",
};

const unansweredRenames: {
  name: string;
  steps: Parameters<typeof makeRenameReplay>[0];
  requests: number;
}[] = [
  {
    name: "after a step with text and a tool",
    steps: [{ answer: "I will save that.", args: acting }, { args: rename }],
    requests: 3,
  },
  {
    name: "after several tool steps",
    steps: [
      { answer: "I will save that.", args: acting },
      { args: { ...acting, input: { step: 2 } } },
      { args: rename },
    ],
    requests: 4,
  },
  {
    name: "before any text",
    steps: [{ args: rename }, { args: acting }],
    requests: 3,
  },
  {
    name: "in the same step as text and a tool",
    steps: [
      {
        answer: "I will save that.",
        args: acting,
        additionalCalls: [{ toolName: "execute-tool", args: rename }],
      },
    ],
    requests: 2,
  },
  {
    name: "listed before the tool of its step",
    steps: [
      {
        answer: "I will save that.",
        args: rename,
        additionalCalls: [{ toolName: "execute-tool", args: acting }],
      },
    ],
    requests: 2,
  },
];

it.each(unansweredRenames)(
  "goes on to the answer when the rename comes $name",
  async ({ steps, requests }) => {
    const { loop, replay, notice, requestBodies } = makeRenameReplay(steps);
    loop.p.toolExecutionContext.headless = false;
    await loop.run();

    expect(replay).toHaveBeenCalledTimes(requests);
    // The next step keeps its tools: the model may have more to do.
    expect(requestBodies.at(-1)).not.toContain('"tool_choice":"none"');
    expect(notice).not.toHaveBeenCalled();
    expect(loop.p.ctx.sdkStopReason).toBeNull();
    expect(loop.p.ctx.sdkEndLoop.owesAnswer()).toBe(false);
  },
);

it("ends on the rename once the tool's result was answered", async () => {
  const { loop, replay, notice } = makeRenameReplay([
    { answer: "I will save that.", args: acting },
    { answer: "Saved.", args: rename },
  ]);
  loop.p.toolExecutionContext.headless = false;
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(2);
  expect(notice).not.toHaveBeenCalled();
  expect(loop.p.ctx.sdkStopReason).toBe("end-loop");
});

it("asks for text only after a second rename without a word", async () => {
  const { loop, replay, requestBodies } = makeRenameReplay([
    { args: rename },
    { args: { ...rename, input: { title: "Trip plans" } } },
  ]);
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(3);
  expect(requestBodies[1]).not.toContain('"tool_choice":"none"');
  expect(requestBodies[2]).toContain('"tool_choice":"none"');
});

it("asks once more when that text-only step brings nothing", async () => {
  // Prod 2026-12-28 Fj49NVqi: two tool steps, then the loop's own text-only
  // step ended "stop" without a word; the turn ended there with an error.
  const { loop, replay, warnings } = makeRenameReplay([
    { args: rename },
    { args: { ...rename, input: { title: "Trip plans" } } },
    { finalAnswer: [], args: {} },
    { finalAnswer: ["Here is the visible answer."], args: {} },
  ]);
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(4);
  expect(loop.p.ctx.turnHasAnswerText).toBe(true);
  expect(
    warnings.mock.calls.some(
      ([message]) => message === "[AI Stream] Turn ended without answer text",
    ),
  ).toBe(false);
});

it("still answers when an ai-run maxTurns cap of 1 was spent on the silent rename", async () => {
  // Prod 2026-12-18: an ai-run sub-agent with maxTurns 1 renamed its new
  // thread (endLoop) in step 0; the cap stopped the owed answer step and the
  // run ended with "Turn ended without answer text".
  const { loop, replay, dispatch, warnings } = makeRenameReplay([
    { args: rename },
  ]);
  loop.p.maxToolCalls = 1;
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(2);
  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  expect(loop.p.ctx.forcedAnswerStepUsed).toBe(true);
  expect(
    warnings.mock.calls.some(
      ([message]) => message === "[AI Stream] Turn ended without answer text",
    ),
  ).toBe(false);
});

it("still answers when an ai-run maxTurns cap of 1 was spent on a lookup", async () => {
  // Prod 2026-12-31 EPjYRQTX: the only allowed step called a tool without
  // endLoop, so the rule for the silent rename did not apply.
  const { loop, replay, requestBodies, warnings } = makeRenameReplay([
    { args: { toolName: "web-search", input: { query: "trip plans" } } },
  ]);
  loop.p.maxToolCalls = 1;
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(2);
  expect(requestBodies[1]).toContain('"tool_choice":"none"');
  expect(loop.p.ctx.turnHasAnswerText).toBe(true);
  expect(
    warnings.mock.calls.some(
      ([message]) => message === "[AI Stream] Turn ended without answer text",
    ),
  ).toBe(false);
});

it("advertises remote dispatch only where the execute-tool folder permits it", async () => {
  const { loop } = makeRenameReplay([]);
  const p = loop.p;
  const incognitoTool = p.tools?.["execute-tool"];
  const advertised = await asSchema(incognitoTool?.inputSchema).jsonSchema;
  expect(advertised.properties).toHaveProperty("toolName");
  expect(advertised.properties).not.toHaveProperty("instanceId");
  expect(incognitoTool?.description).toContain("Omit instanceId");

  const privateTool = createToolFromEndpoint(executeToolDefinition.POST, {
    user: p.user,
    locale,
    logger: p.logger,
    toolExecutionContext: {
      ...p.toolExecutionContext,
      rootFolderId: DefaultFolderId.PRIVATE,
    },
    requiresConfirmation: false,
  });
  const privateSchema = await asSchema(privateTool.inputSchema).jsonSchema;
  expect(privateSchema.properties).toHaveProperty("instanceId");
});

it("stops a paid tool after its credit refusal in the same reply", async () => {
  // Prod 6fe8bf4a 12-19: after the first 402 the model sent 8 more run_code
  // calls with new code within 77 s; none could run on the same balance.
  const { loop, dispatch } = makeRenameReplay([]);
  const run = loop.p.tools?.["execute-tool"]?.execute;
  expect(run).toBeDefined();
  if (!run) {
    return;
  }
  dispatch.mockResolvedValueOnce(
    fail({
      message: creditsScopedTranslation
        .scopedT(locale)
        .t("errors.insufficientCredits", { cost: 3 }),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
  );
  const call = (code: string, toolCallId: string): ReturnType<typeof run> =>
    run(
      { toolName: "run_code", input: { code } },
      { toolCallId, messages: [], context: {} },
    );

  const first = await call("print(1)", "call-paid-1");
  expect(first).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  });
  expect(JSON.stringify(first)).toContain("You need 3 credits");
  expect(JSON.stringify(first)).toContain("Do not call run_code again");

  const second = await call("print(2)", "call-paid-2");
  expect(second).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  });
  expect(JSON.stringify(second)).toContain("Not run: run_code");
  expect(dispatch).toHaveBeenCalledTimes(1);

  // One error row per reply: the skipped repeat ran nothing, so the shared
  // tool-failure row (emitToolResult) is not written for it again.
  const rowLogger = createEndpointLogger(false, locale);
  const rowSpy = spyOn(rowLogger, "error");
  if (!second.success) {
    logToolCallFailure({
      logger: rowLogger,
      toolCallId: "call-paid-2",
      toolName: "execute-tool",
      targetToolName: "run_code",
      error: second,
      model: "test-model",
    });
  }
  expect(rowSpy).not.toHaveBeenCalled();
  rowSpy.mockRestore();
});

it.each([
  { firstCall: "rename", rejectedCalls: ["execute-tool"] },
  { firstCall: "rename", rejectedCalls: ["generate_video"] },
  {
    firstCall: "validation failure",
    rejectedCalls: ["execute-tool", "generate_video"],
  },
])(
  "delivers rejected $rejectedCalls input when $firstCall comes first in the step",
  async ({ firstCall, rejectedCalls }) => {
    const invalid = {
      prompt: "Offline video fixture",
      durationSeconds: 4,
      orientation: "portrait",
    };
    const wrappedCall = {
      toolName: "execute-tool",
      args: { toolName: "generate_video", input: invalid },
    };
    const directCall = { toolName: "generate_video", args: invalid };
    const { loop, replay, dispatch, requestBodies } = makeRenameReplay([
      firstCall === "rename"
        ? {
            answer: "Preparing the clip.",
            args: rename,
            additionalCalls: [
              rejectedCalls.some((name: string) => name === "execute-tool")
                ? wrappedCall
                : directCall,
            ],
          }
        : {
            answer: "Preparing the clip.",
            ...wrappedCall,
            additionalCalls: [
              directCall,
              { toolName: "execute-tool", args: rename },
            ],
          },
    ]);
    const rejection = fail({
      message: t("errors.toolExecutionErrorDetail", {
        error: "Use duration and aspectRatio",
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    dispatch.mockImplementation(async (data) =>
      data.toolName === rename.toolName
        ? success({ result: { updatedTitle: "Fixture" } })
        : rejection,
    );
    await loop.run();
    expect(replay).toHaveBeenCalledTimes(2);
    // durationSeconds is renamed to duration on both paths (ratio would be
    // aspectRatio too); orientation has no alias and stays wrong.
    expect(requestBodies[1]?.match(/Unknown key 'orientation'/g)).toHaveLength(
      rejectedCalls.length,
    );
    expect(
      dispatch.mock.calls.filter(([data]) => data.toolName === rename.toolName),
    ).toHaveLength(1);
  },
);

it("refuses a helper before any model call once the turn used up its limit", async () => {
  const turn = new TurnSpend(1, true);
  turn.join(() => 1);
  // The helper's own settings name no limit: the turn's limit is what counts.
  const { loop, replay } = makeToolLoop({ creditBalance: 100_000 });
  loop.p.toolExecutionContext.turnSpend = turn;
  await loop.run();
  expect(loop.p.turnCreditLimit).toBe(1);
  expect(replay).not.toHaveBeenCalled();
});

it("pauses a turn on what its helper spent, not only on its own steps", async () => {
  const { loop, execute, replay } = makeToolLoop({
    turnStepLimit: 5,
    turnCreditLimit: 50,
    creditBalance: 100_000,
  });
  execute.mockImplementation(async () => {
    loop.p.toolExecutionContext.turnSpend?.join(() => 60);
    return "the helper's answer";
  });
  await loop.run();
  // Without the helper the same turn goes on to its step limit.
  expect(execute).toHaveBeenCalledTimes(1);
  expect(replay.mock.calls.length).toBeLessThan(3);
  expect(loop.p.ctx.reachedTurnCreditLimit?.used).toBeGreaterThanOrEqual(60);
});

// Preserve the production replay after the historical broker route was retired.
const historicalOpenUncensoredGlmFlash = {
  ...getChatModelById(ChatModelId.GLM_5_3_FLASH_UNCENSORED),
  apiProvider: ApiProvider.OPENUNCENSORED,
  providerModel: "glm-5.3-flash-uncensored",
  nativeTools: undefined,
  inputs: ["text"],
  creditCost: calculateCreditCost,
  inputTokenCost: 0.11,
  outputTokenCost: 0.45,
  cacheReadTokenCost: 0.045,
} satisfies ChatModelOption;

it("dispatches the nested Flash rename with its original preview and endLoop", async () => {
  const args = {
    toolName: rename.toolName,
    input: {
      input: { toolName: rename.toolName, title: rename.input.title },
      description: rename.input.description,
      callbackMode: rename.callbackMode,
    },
  };
  const modelConfig = historicalOpenUncensoredGlmFlash;
  const { loop, replay, dispatch, stored } = makeRenameReplay(
    [{ answer: "Hello!", args }],
    false,
    modelConfig,
  );
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(1);
  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  expect(stored.mock.calls[0]?.[0].error).toBeUndefined();
});

it("combines waiting speech after the first chunk before stopping the turn", async () => {
  const spoken = [
    "This is the first sentence of a complete reply.",
    "This second sentence has enough text to become its own speech request.",
    "This third sentence has enough text to queue behind the second sentence.",
  ];
  const { loop, replay, dispatch } = makeRenameReplay([
    { answer: spoken.join(" "), args: rename },
  ]);
  const { p } = loop;
  const audioFrames: Array<{ audioIsFinal: boolean; chunkIndex: number }> = [];
  const voice = new StreamingTTSHandler({
    wsEmit: (slug, event): EmitResult => {
      if (slug === "audio-chunk") {
        const frame = z
          .object({
            audioIsFinal: z.boolean(),
            chunkIndex: z.number(),
          })
          .safeParse(event?.responseData);
        if (frame.success) {
          audioFrames.push(frame.data);
        }
      }
      return { delivered: true, relayed: false, dropped: false };
    },
    logger: p.logger,
    locale,
    voiceModelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: TtsModelId.OPENAI_NOVA,
    },
    language: "en",
    user: p.user,
    enabled: true,
    availability: {
      ...(await getEnvAvailability()),
      edenAiTts: true,
      nanoGPT: false,
      openAiTts: false,
    },
    toolExecutionContext: {
      ...p.toolExecutionContext,
      threadId: undefined,
      abortSignal: p.streamAbortController.signal,
    },
  });
  voice.setThreadId(p.threadId);
  p.ttsHandler = voice;
  spyOn(spending, "protectedBalance").mockResolvedValue(success(100));
  spyOn(CreditRepository, "gateFreeTierCap").mockResolvedValue(success(null));
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 0,
      permanent: 100,
      expiring: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  spyOn(CreditRepository, "deductCreditsForTTS").mockResolvedValue(
    success({ charged: 0 }),
  );
  const speechDraining = Promise.withResolvers<void>();
  const flush = voice.flush.bind(voice);
  spyOn(voice, "flush").mockImplementation(() => {
    speechDraining.resolve();
    return flush();
  });
  const synthesis = spyOn(TtsSynthesis, "run").mockImplementation(
    async ({ primary, signal }) => {
      await speechDraining.promise;
      expect(signal.aborted).toBe(false);
      return success({
        audioUrl: "https://audio.example.test/reply.mp3",
        model: primary,
        providerCostUsd: 0.0001,
        providerJobId: "speech-reply-fixture",
      });
    },
  );
  try {
    await loop.run();
    expect(replay).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(p.streamAbortController.signal.reason).toMatchObject({
      reason: AbortReason.LOOP_STOP,
    });
    expect(synthesis.mock.calls.map(([params]) => params.text)).toEqual([
      spoken[0],
      spoken.slice(1).join(" "),
    ]);
    expect(audioFrames).toEqual([
      { audioIsFinal: false, chunkIndex: 0 },
      { audioIsFinal: false, chunkIndex: 1 },
      { audioIsFinal: true, chunkIndex: 2 },
    ]);
  } finally {
    speechDraining.resolve();
  }
});

it("reports the streaming speech resolution failure and the matching localized error", async () => {
  const { loop } = makeRenameReplay([]);
  const { p } = loop;
  const synthesis = spyOn(TtsSynthesis, "run");
  const errors = spyOn(p.logger, "error").mockImplementation(() => undefined);
  const info = spyOn(p.logger, "info").mockImplementation(() => undefined);
  const availability = {
    ...(await getEnvAvailability()),
    edenAiTts: false,
    elevenlabs: false,
    nanoGPT: false,
    openAiTts: false,
    openRouter: false,
    unbottledSystem: false,
  };
  const ttsT = ttsTranslation.scopedT(locale).t;
  const cases = [
    {
      nanoGPT: false,
      log: errors,
      outcome: "[Streaming TTS] No TTS provider available",
      details: { failureReason: "no-available-model" },
      message: ttsT("post.errors.noTtsProviderConfigured"),
    },
    {
      nanoGPT: true,
      log: info,
      outcome: OperationalOutcome.TTS_VOICE_LANGUAGE_UNSUPPORTED,
      details: {},
      message: TtsSynthesis.languageRefusalMessage(ttsT, {
        voiceId: TtsModelId.KOKORO_BELLA,
        language: "de",
        capableVoiceIds: TtsSynthesis.voicesSpeaking(
          "de",
          p.user,
          { ...availability, nanoGPT: true },
          ttsModelDefinitions[TtsModelId.KOKORO_BELLA].content,
        ),
      }),
    },
  ];
  for (const { nanoGPT, log, outcome, details, message } of cases) {
    const emitted: string[] = [];
    const voice = new StreamingTTSHandler({
      wsEmit: (slug, event): EmitResult => {
        if (slug === "error") {
          const result = z
            .object({
              messages: z.array(z.object({ errorMessage: z.string() })),
            })
            .safeParse(event?.responseData);
          if (result.success) {
            emitted.push(
              ...result.data.messages.map((part) => part.errorMessage),
            );
          }
        }
        return { delivered: true, relayed: false, dropped: false };
      },
      logger: p.logger,
      locale,
      voiceModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: TtsModelId.KOKORO_BELLA,
      },
      language: "de",
      user: p.user,
      enabled: true,
      availability: { ...availability, nanoGPT },
      toolExecutionContext: p.toolExecutionContext,
    });
    voice.setThreadId(p.threadId);
    voice.setMessageId(crypto.randomUUID());
    voice.addDelta("A short reply.");
    await voice.flush();
    expect(emitted).toEqual([message]);
    expect(voice.enabled).toBe(false);
    expect(log).toHaveBeenLastCalledWith(
      outcome,
      expect.objectContaining({
        voiceId: TtsModelId.KOKORO_BELLA,
        requestedLanguage: "de",
        languageSource: "request",
        ...details,
      }),
    );
  }
  expect(synthesis).not.toHaveBeenCalled();
});

it("reports a rejected speech chunk with the provider failure and stops synthesis", async () => {
  const { loop } = makeRenameReplay([]);
  const { p } = loop;
  const message = ttsTranslation
    .scopedT(locale)
    .t("post.errors.conversionFailed", {
      error: "Invalid voice",
    });
  const synthesis = spyOn(TtsSynthesis, "run").mockResolvedValue(
    fail({ message, errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR }),
  );
  const deduct = spyOn(CreditRepository, "deductCreditsForTTS");
  spyOn(spending, "protectedBalance").mockResolvedValue(success(100));
  spyOn(CreditRepository, "gateFreeTierCap").mockResolvedValue(success(null));
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 0,
      permanent: 100,
      expiring: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  const errors: string[] = [];
  const voice = new StreamingTTSHandler({
    wsEmit: (slug, event): EmitResult => {
      if (slug === "error") {
        const parsed = z
          .object({ messages: z.array(z.object({ errorMessage: z.string() })) })
          .safeParse(event?.responseData);
        if (parsed.success) {
          errors.push(...parsed.data.messages.map((part) => part.errorMessage));
        }
      }
      return { delivered: true, relayed: false, dropped: false };
    },
    logger: p.logger,
    locale,
    voiceModelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: TtsModelId.INWORLD_MAX_JULIA,
    },
    language: "en",
    user: p.user,
    enabled: true,
    availability: { ...(await getEnvAvailability()), nanoGPT: true },
    toolExecutionContext: p.toolExecutionContext,
  });
  voice.setThreadId(p.threadId);
  voice.setMessageId(crypto.randomUUID());
  voice.addDelta("A short reply.");
  await voice.flush();
  voice.addDelta("A second reply.");
  await voice.flush();

  expect(synthesis).toHaveBeenCalledTimes(1);
  expect(errors).toEqual([message]);
  expect(voice.enabled).toBe(false);
  expect(deduct).not.toHaveBeenCalled();
});

it("uses the same endLoop for the rename and the loop when the model nests it", async () => {
  const { loop, replay, dispatch } = makeRenameReplay([
    {
      answer: "Hello!",
      args: {
        toolName: rename.toolName,
        input: { ...rename.input, callbackMode: rename.callbackMode },
      },
    },
  ]);
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(1);
  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
});

it.each([
  [
    "refusal",
    fail({
      message: t("errors.toolExecutionErrorDetail", {
        error: "The model chroma does not accept reference images.",
      }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    }),
    "does not accept reference images",
  ],
  [
    "result",
    success({ result: { imageUrl: "https://example.test/goldfinch.png" } }),
    "https://example.test/goldfinch.png",
  ],
] as const)(
  "gives the model a discovered tool's real outcome in its next step (%s)",
  async (_label, outcome, expected) => {
    // Prod 2026-12-07 (LDEAAb): Uncensored LM called generate_image, which was
    // not in the SDK tool set. The loop ran it, but the SDK had already sent
    // "unavailable tool" as the result of that call.
    const { loop, requestBodies } = makeToolLoop({
      creditBalance: 100_000,
      recording: [
        {
          toolName: "generate_image",
          args: {
            prompt: "Draw a goldfinch.",
            inputMediaUrl: "https://example.test/reference.png",
          },
        },
      ],
    });
    const dispatch = spyOn(
      RouteExecuteRepository,
      "execute",
    ).mockImplementation(async () => {
      // Slower than the SDK's step turnaround.
      await new Promise((resolve) => setTimeout(resolve, 50));
      return outcome;
    });
    await loop.run();
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(requestBodies).toHaveLength(2);
    const followUp = requestBodies[1] ?? "";
    expect(followUp).toContain(expected);
    expect(followUp).not.toContain("unavailable tool");
  },
);

it("counts a discovered tool's refusal once the model's next request carried it", async () => {
  const timing = new TurnTiming(performance.now());
  const { loop } = makeToolLoop({
    creditBalance: 100_000,
    timing,
    recording: [
      {
        toolName: "generate_image",
        args: {
          prompt: "Draw a goldfinch.",
          inputMediaUrl: "https://example.test/reference.png",
        },
      },
    ],
  });
  spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
    fail({
      message: t("errors.toolExecutionErrorDetail", {
        error: "The model chroma does not accept reference images.",
      }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    }),
  );
  const warn = spyOn(loop.p.logger, "warn");
  const info = spyOn(loop.p.logger, "info");
  await loop.run();
  timing.log(loop.p.logger, loop.p.model, "fixture", undefined);
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Fallback tool execution failed",
    expect.anything(),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.MODEL_TOOL_VALIDATION_DELIVERED,
    expect.objectContaining({ toolName: "generate_image", errorCode: 400 }),
  );
});

it("counts an unknown tool name once the model's next request carried the catalog miss", async () => {
  // Prod 2026-12-18 XUwrUQfnqxm3WfFy: UncensoredLM called a tool "upload";
  // the result told it to look the name up with tool-help.
  const timing = new TurnTiming(performance.now());
  const { loop } = makeToolLoop({
    creditBalance: 100_000,
    timing,
    recording: [
      { toolName: "generate_image", args: { prompt: "A goldfinch." } },
    ],
  });
  spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
    withRouteFailureSource(
      fail({
        message: t("errors.toolExecutionErrorDetail", {
          error:
            'Tool "upload" was not found. Use tool-help to find the registered tool name and try again.',
        }),
        errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
      }),
      "handler-result",
      "tool-route-not-in-local-catalog",
    ),
  );
  const warn = spyOn(loop.p.logger, "warn");
  const info = spyOn(loop.p.logger, "info");
  await loop.run();
  timing.log(loop.p.logger, loop.p.model, "fixture", undefined);
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Fallback tool execution failed",
    expect.anything(),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.MODEL_TOOL_VALIDATION_DELIVERED,
    expect.objectContaining({ errorCode: 400 }),
  );
});

it("counts a cortex-edit find miss once the model's next request carried it", async () => {
  // Prod 2026-12-19 ZpeG6iNbnrRoR8it: the find text was not in the file; the
  // 404 told the model to read the file first, and its next edit succeeded.
  const timing = new TurnTiming(performance.now());
  const { loop } = makeToolLoop({
    creditBalance: 100_000,
    timing,
    recording: [
      {
        toolName: "cortex-edit",
        args: { path: "/memories/notes.md", find: "old", replace: "new" },
      },
    ],
  });
  spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
    withRouteFailureSource(
      fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      }),
      "handler-result",
      "cortex-edit-text-not-found",
    ),
  );
  const warn = spyOn(loop.p.logger, "warn");
  const info = spyOn(loop.p.logger, "info");
  await loop.run();
  timing.log(loop.p.logger, loop.p.model, "fixture", undefined);
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Fallback tool execution failed",
    expect.anything(),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.MODEL_TOOL_VALIDATION_DELIVERED,
    expect.objectContaining({ toolName: "cortex-edit", errorCode: 404 }),
  );
});

it("counts a discovered tool's credit refusal once the model's next request carried it", async () => {
  // Prod NfGuLa (2026-12-08): the model's image call needed 1.7 credits while
  // the turn's own model hold kept the rest for its next step. The 402 is the
  // credits layer's decision and reaches the model as its tool result.
  const timing = new TurnTiming(performance.now());
  const { loop } = makeToolLoop({
    creditBalance: 100_000,
    timing,
    recording: [
      { toolName: "generate_image", args: { prompt: "Draw a goldfinch." } },
    ],
  });
  spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
    fail({
      message: t("errors.toolExecutionError"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
  );
  const warn = spyOn(loop.p.logger, "warn");
  const info = spyOn(loop.p.logger, "info");
  await loop.run();
  timing.log(loop.p.logger, loop.p.model, "fixture", undefined);
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Fallback tool execution failed",
    expect.anything(),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.MODEL_TOOL_CREDIT_REFUSAL_DELIVERED,
    expect.objectContaining({ toolName: "generate_image", errorCode: 402 }),
  );
});

it("records the allowance scope of a discovered tool refusal", async () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  // The refusal's error row is the shared tool failure row (emitToolResult);
  // the fallback's line keeps the refusal evidence.
  const evidence = spyOn(loop.p.logger, "info");
  const stored = spyOn(loop.p.ctx.dbWriter, "emitToolResult");
  const refusal = fail({
    message: t("errors.toolExecutionError"),
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    allowance: {
      scope: "inFlight",
      remaining: 0,
      resetsAt: "2026-12-05T00:00:00.000Z",
    },
  });
  const dispatch = spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
    refusal,
  );

  await onToolError(
    loop,
    {
      type: "tool-error",
      toolName: "fetch-url-content",
      toolCallId: "fixture-fetch",
    },
    {
      messageId: crypto.randomUUID(),
      toolCallData: {
        parentId: null,
        toolCall: {
          toolCallId: "fixture-fetch",
          toolName: "fetch-url-content",
          args: { url: "https://example.test/fixture" },
        },
      },
    },
  );

  expect(dispatch).toHaveBeenCalledTimes(1);
  expect(stored.mock.calls[0]?.[0].error).toBe(refusal);
  expect(evidence).toHaveBeenCalledWith(
    "[AI Stream] Fallback tool execution failed",
    expect.objectContaining({
      fallbackToolRefusal: {
        stage: null,
        denialCode: null,
        allowanceScope: "inFlight",
        publicRoleDenial: false,
        callbackMode: "wait",
        evidence: null,
      },
    }),
  );
});

it.each(["native:agy:read", "native:codex:shell", "native:claude:Read"])(
  "keeps a %s provider tool error without redispatching it through Vibe",
  async (toolName) => {
    const { loop } = makeToolLoop({ creditBalance: 100_000 });
    const dispatch = spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
      fail({
        message: t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );
    const stored = spyOn(loop.p.ctx.dbWriter, "emitToolResult");
    await onToolError(
      loop,
      {
        type: "tool-error",
        toolName,
        toolCallId: "fixture-read",
        providerExecuted: true,
        error: "The provider denied the file read",
      },
      {
        messageId: crypto.randomUUID(),
        toolCallData: {
          parentId: null,
          toolCall: {
            toolCallId: "fixture-read",
            toolName,
            args: { Path: "workspace.txt" },
          },
        },
      },
    );

    expect(dispatch).not.toHaveBeenCalled();
    expect(stored.mock.calls[0]?.[0]).toMatchObject({
      toolCall: { status: "failed" },
      error: {
        message: t("errors.toolExecutionErrorDetail", {
          error: "The provider denied the file read",
        }),
      },
    });
  },
);

it("validates a discovered tool before showing its confirmation", async () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  const stored = spyOn(loop.p.ctx.dbWriter, "emitToolResult");
  const dispatch = spyOn(RouteExecuteRepository, "execute");
  const part = {
    type: "tool-error" as const,
    toolName: "contact-form",
    toolCallId: "fixture-contact",
  };
  const args = { message: "The page is broken after login." };
  for (const input of [
    { ...args, subject: "not-a-contact-subject" },
    { ...args, name: "Ada Lovelace" },
  ]) {
    await onToolError(loop, part, {
      messageId: crypto.randomUUID(),
      toolCallData: {
        parentId: null,
        toolCall: {
          toolCallId: part.toolCallId,
          toolName: part.toolName,
          args: input,
        },
      },
    });
  }

  expect(dispatch).not.toHaveBeenCalled();
  const rejected = stored.mock.calls[0]?.[0];
  expect(rejected?.toolCall.status).toBe("failed");
  expect(rejected?.toolCall.waitingForConfirmation).not.toBe(true);
  expect(rejected?.error?.errorType.errorKey).toBe(
    "errorTypes.validation_error",
  );
  // A model's subject text is mapped by contact-form's requestDefaults
  // (aa83ac0fe5); the guest's missing name still stops the call.
  expect(rejected?.error?.message).toContain("name");
  expect(rejected?.error?.message).not.toContain("subject");
  expect(stored.mock.calls[1]?.[0].toolCall.waitingForConfirmation).toBe(true);
  // The turn ends at the card instead of going on without the answer.
  expect(loop.p.ctx.stepHasToolsAwaitingConfirmation).toBe(true);
});

it("parks a call with the arguments that were checked, and keeps the model's words", () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  const toolCallId = "fixture-park";
  const said = { prompt: "a red sky", inputMediaUrl: "amber-robin.png" };
  const checked = { ...said, inputMediaUrl: "/api/files/one/two.png" };
  const pending = {
    messageId: crypto.randomUUID(),
    toolCallData: {
      parentId: null,
      toolCall: { toolCallId, toolName: "generate_image", args: said },
    },
  };
  const context = {
    ...loop.p.toolExecutionContext,
    callerToolCallId: toolCallId,
    pendingToolMessages: new Map([[toolCallId, pending]]),
  };
  ExecuteToolGuards.parkForConfirmation({
    toolName: "generate_image",
    input: checked,
    toolExecutionContext: context,
    logger: loop.p.logger,
  });
  expect(pending.toolCallData.toolCall).toMatchObject({
    args: checked,
    rawArgs: said,
    waitingForConfirmation: true,
  });
  expect(context.stepHasToolsAwaitingConfirmation).toBe(true);
});

it("stores the validated destination and fields when a nested call waits for approval", async () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  const stored = spyOn(loop.p.ctx.dbWriter, "emitToolResult");
  const toolCallId = "fixture-nested-contact";
  const input = {
    name: "Ada Lovelace",
    message: "Please help with the sidebar.",
  };
  const rawArgs = { input: { toolName: "contact-form", ...input } };
  await onToolResult(
    loop,
    {
      type: "tool-result",
      toolName: "execute-tool",
      toolCallId,
      output: {
        result: {
          status: "waiting_for_confirmation",
          toolName: "contact-form",
        },
      },
    },
    {
      messageId: crypto.randomUUID(),
      toolCallData: {
        parentId: null,
        toolCall: { toolCallId, toolName: "execute-tool", args: rawArgs },
      },
    },
  );

  expect(stored.mock.calls[0]?.[0].toolCall).toMatchObject({
    args: { toolName: "contact-form", input },
    rawArgs,
    waitingForConfirmation: true,
    isConfirmed: false,
  });
});

it("keeps a cancelled video tool result without reporting invalid model arguments", async () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  const stored = spyOn(loop.p.ctx.dbWriter, "emitToolResult");
  const error = spyOn(loop.p.logger, "error");
  const warn = spyOn(loop.p.logger, "warn");
  const toolCallId = "fixture-cancelled-video";
  const output = toolCancelledResult(locale);
  await onToolResult(
    loop,
    { type: "tool-result", toolName: "execute-tool", toolCallId, output },
    {
      messageId: crypto.randomUUID(),
      toolCallData: {
        parentId: null,
        toolCall: {
          toolCallId,
          toolName: "execute-tool",
          args: { toolName: "generate_video", input: { prompt: "Fixture" } },
        },
      },
    },
  );

  expect(stored.mock.calls[0]?.[0].error).toMatchObject({
    message: output.message,
    errorType: output.errorType,
  });
  expect(error).not.toHaveBeenCalledWith(
    "[AI Stream] Invalid model tool arguments",
    expect.anything(),
  );
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Invalid model tool arguments",
    expect.anything(),
  );
});

it.each([
  { input: { prompt: "Draw a bicycle." } },
  { prompt: "Draw a bicycle.", input: {} },
  { prompt: "Draw a bicycle.", input: { prompt: "Draw a bicycle." } },
])(
  "unwraps compatible fields for a discovered image tool: %j",
  async (args) => {
    const { loop } = makeToolLoop({ creditBalance: 100_000 });
    const dispatch = spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
      success({ result: { imageUrl: "https://example.test/fixture.png" } }),
    );
    const part = {
      type: "tool-error" as const,
      toolName: "generate_image",
      toolCallId: "fixture-image",
    };
    await onToolError(loop, part, {
      messageId: crypto.randomUUID(),
      toolCallData: {
        parentId: null,
        toolCall: {
          toolCallId: part.toolCallId,
          toolName: part.toolName,
          args: { ...args, callbackMode: "endLoop" },
        },
      },
    });
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch.mock.calls[0]?.[0]).toMatchObject({
      toolName: "generate_image",
      input: { prompt: "Draw a bicycle." },
      callbackMode: "endLoop",
    });
  },
);

it("unwraps a discovered tool's fields sent inside input", async () => {
  // Prod 2026-12-19 5qqvW1nQ: qwen4 sent cortex-list { input: { path } }
  // to a tool it was not offered and read "Unknown key 'input'".
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  const dispatch = spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
    success({ result: { items: [] } }),
  );
  const part = {
    type: "tool-error" as const,
    toolName: "cortex-list",
    toolCallId: "fixture-list",
  };
  await onToolError(loop, part, {
    messageId: crypto.randomUUID(),
    toolCallData: {
      parentId: null,
      toolCall: {
        toolCallId: part.toolCallId,
        toolName: part.toolName,
        args: { input: { path: "/documents" } },
      },
    },
  });
  expect(dispatch).toHaveBeenCalledTimes(1);
  expect(dispatch.mock.calls[0]?.[0]).toMatchObject({
    toolName: "cortex-list",
    input: { path: "/documents" },
  });
});

it.each<{ toolName: string; input: Record<string, WidgetData> }>([
  {
    toolName: "tool-help",
    input: { toolName: "generate_video" },
  },
  {
    toolName: "generate_video",
    input: {
      prompt: "Animate the bicycle.",
      model: "veo-3-1",
      duration: 8,
      frameReferences: [
        { url: "https://example.test/fixture.png", role: "first" },
      ],
    },
  },
])(
  "dispatches wrapped discovered $toolName arguments",
  async ({ toolName, input }) => {
    const { loop } = makeToolLoop({ creditBalance: 100_000 });
    const dispatch = spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
      success({ result: {} }),
    );
    const toolCallId = "fixture-wrapped-discovered";
    await onToolError(
      loop,
      { type: "tool-error", toolName, toolCallId },
      {
        messageId: crypto.randomUUID(),
        toolCallData: {
          parentId: null,
          toolCall: { toolName, toolCallId, args: { input } },
        },
      },
    );
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch.mock.calls[0]?.[0]).toMatchObject({ toolName, input });
  },
);

it("gives a discovered tool call its own call identity", async () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  const dispatch = spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
    success({ result: { imageUrl: "https://example.test/fixture.png" } }),
  );
  const messageId = crypto.randomUUID();
  const parentId = crypto.randomUUID();
  const part = {
    type: "tool-error" as const,
    toolName: "generate_image",
    toolCallId: "fixture-call-identity",
  };
  await onToolError(loop, part, {
    messageId,
    toolCallData: {
      parentId,
      toolCall: {
        toolCallId: part.toolCallId,
        toolName: part.toolName,
        args: { prompt: "Draw a bicycle." },
      },
    },
  });
  // ai-run reads callerToolCallId: without it a model's sub-run counted as a
  // direct background run (guest refused, incognito parent left behind).
  expect(dispatch.mock.calls[0]?.[5]).toMatchObject({
    callerToolCallId: part.toolCallId,
    currentToolMessageId: messageId,
    leafMessageId: parentId,
  });
  expect(loop.p.toolExecutionContext.callerToolCallId).toBeUndefined();
});

it("keeps conflicting discovered image prompts out of dispatch", async () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  const dispatch = spyOn(RouteExecuteRepository, "execute");
  const part = {
    type: "tool-error" as const,
    toolName: "generate_image",
    toolCallId: "fixture-conflicting-image",
  };
  await onToolError(loop, part, {
    messageId: crypto.randomUUID(),
    toolCallData: {
      parentId: null,
      toolCall: {
        toolCallId: part.toolCallId,
        toolName: part.toolName,
        args: {
          prompt: "Draw a bicycle.",
          input: { prompt: "Draw a boat." },
        },
      },
    },
  });
  expect(dispatch).not.toHaveBeenCalled();
});

it("stores repaired discovered image arguments for confirmation", async () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  loop.p.toolsConfig.set("generate_image", {
    label: "Image fixture",
    credits: 0,
    requiresConfirmation: true,
  });
  const stored = spyOn(loop.p.ctx.dbWriter, "emitToolResult").mockResolvedValue(
    undefined,
  );
  const dispatch = spyOn(RouteExecuteRepository, "execute");
  const part = {
    type: "tool-error" as const,
    toolName: "generate_image",
    toolCallId: "fixture-approve-image",
  };
  const args = {
    prompt: "Draw a bicycle.",
    input: {},
    callbackMode: "endLoop",
  };
  await onToolError(loop, part, {
    messageId: crypto.randomUUID(),
    toolCallData: {
      parentId: null,
      toolCall: { toolCallId: part.toolCallId, toolName: part.toolName, args },
    },
  });
  expect(dispatch).not.toHaveBeenCalled();
  expect(stored.mock.calls[0]?.[0].toolCall).toMatchObject({
    args: { prompt: "Draw a bicycle." },
    rawArgs: args,
    waitingForConfirmation: true,
  });
  expect(stored.mock.calls[0]?.[0].toolCall.args).toEqual({
    prompt: "Draw a bicycle.",
  });

  const invalidArgs = [
    { ...args, callbackMode: "invalid" },
    { ...args, input: { unsupported: "fixture value" } },
  ];
  for (const [index, invalid] of invalidArgs.entries()) {
    const toolCallId = `fixture-invalid-image-input-${index}`;
    await onToolError(
      loop,
      { ...part, toolCallId },
      {
        messageId: crypto.randomUUID(),
        toolCallData: {
          parentId: null,
          toolCall: {
            toolCallId,
            toolName: part.toolName,
            args: invalid,
          },
        },
      },
    );
    const rejected = stored.mock.calls[index + 1]?.[0];
    expect(rejected?.toolCall.waitingForConfirmation).not.toBe(true);
    expect(rejected?.error?.errorType.errorKey).toBe(
      ErrorResponseTypes.VALIDATION_ERROR.errorKey,
    );
  }
  expect(dispatch).not.toHaveBeenCalled();
});

it("keeps shared media out of automatic tool transcript rows", async () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  const { user, locale, logger, toolExecutionContext, toolsConfig } = loop.p;
  startChatMediaNames(toolExecutionContext, user, locale, logger);
  for (const target of ["describe_video", "extract_video_audio"]) {
    toolsConfig.set(target, {
      label: target,
      credits: 0,
      requiresConfirmation: false,
    });
  }
  const fileUrl = `data:video/mp4;base64,${Buffer.alloc(11_030_000, 65).toString("base64")}`;
  const file = await chatMediaNames(toolExecutionContext)?.attachment({
    url: fileUrl,
    filename: "fixture.mp4",
    mimeType: "video/mp4",
  });
  const emitted = spyOn(loop.p.ctx.dbWriter.deps, "wsEmit");
  const input = {
    toolName: "describe_video",
    input: { fileUrl, context: "Describe the speaker" },
  };
  const part = {
    type: "tool-call" as const,
    toolCallId: "fixture-inline-video",
    toolName: "execute-tool",
    input,
  };
  const automatic = await onToolCall(loop, part);
  const args = { ...input, input: { ...input.input, fileUrl: file?.name } };
  expect(file?.name).toBeDefined();
  const toolCreation = z.tuple([
    z.literal("message-created"),
    z.object({
      responseData: z.object({
        messages: z.array(z.object({ role: z.literal(ChatMessageRole.TOOL) })),
      }),
    }),
  ]);
  const publication = emitted.mock.calls.find(
    (call) => toolCreation.safeParse(call).success,
  );
  expect(publication).toBeDefined();
  expect(JSON.stringify(publication).length).toBeLessThan(1_500);
  expect(automatic.pendingToolMessage.toolCallData.toolCall.args).toEqual(args);
  expect(JSON.stringify(automatic.pendingToolMessage).length).toBeLessThan(1_000);
  expect(part.input.input.fileUrl.length).toBeGreaterThan(14_000_000);

  const extract = await onToolCall(loop, {
    ...part,
    toolCallId: "fixture-extract-inline-video",
    input: {
      toolName: "extract_video_audio",
      input: { inputVideoUrl: fileUrl },
    },
  });
  expect(extract.pendingToolMessage.toolCallData.toolCall.args).toEqual({
    toolName: "extract_video_audio",
    input: { inputVideoUrl: file?.name },
  });

  const approved = await onToolCall(loop, {
    ...part,
    toolCallId: "fixture-inline-video-approval",
    input: { ...input, callbackMode: "approve" },
  });
  expect(approved.pendingToolMessage.toolCallData.toolCall.args).toEqual({
    ...input,
    callbackMode: "approve",
  });

  const approvalGate = spyOn(
    ExecuteToolGuards,
    "isConfirmationRequired",
  ).mockResolvedValue(true);
  try {
    const guarded = await onToolCall(loop, {
      ...part,
      toolCallId: "fixture-inline-video-guarded",
    });
    expect(guarded.pendingToolMessage.toolCallData.toolCall.args).toEqual(input);
  } finally {
    approvalGate.mockRestore();
  }
});

it("records a failed tool step when the provider supplies an error without its input", async () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  const emitted = spyOn(loop.p.ctx.dbWriter, "emitToolCall").mockResolvedValue(
    undefined,
  );
  const stored = spyOn(loop.p.ctx.dbWriter, "emitToolResult").mockResolvedValue(
    undefined,
  );

  await onToolError(
    loop,
    {
      type: "tool-error",
      toolName: "native:codex:read",
      toolCallId: "fixture-provider-tool-error",
      providerExecuted: true,
      error: "The provider rejected the call before reading its arguments.",
    },
    undefined,
  );

  expect(emitted.mock.calls[0]?.[0].toolCall).toMatchObject({
    toolCallId: "fixture-provider-tool-error",
    args: null,
  });
  expect(stored.mock.calls[0]?.[0]).toMatchObject({
    toolCall: { status: "failed" },
    error: {
      message: t("errors.toolExecutionErrorDetail", {
        error: "The provider rejected the call before reading its arguments.",
      }),
    },
  });
});

it("classifies an unrecognized tool name in onToolError as INVALID_REQUEST_ERROR (400), not EXTERNAL_SERVICE_ERROR (500) (prod umTlGGtCnFYW6Q-S)", async () => {
  const { loop } = makeToolLoop({ creditBalance: 100_000 });
  loop.p.activeToolNames = new Set(["web-search"]);
  const stored = spyOn(loop.p.ctx.dbWriter, "emitToolResult").mockResolvedValue(
    undefined,
  );
  spyOn(loop.p.ctx.dbWriter, "emitToolCall").mockResolvedValue(undefined);

  // Case 1: pending tool message present, activeToolNames restricted, unknown tool
  const partWithPending = {
    type: "tool-error" as const,
    toolName: "invented_nonexistent_tool",
    toolCallId: "fixture-unknown-restricted",
    error: new Error(
      "Model tried to call unavailable tool 'invented_nonexistent_tool'.",
    ),
  };
  await onToolError(loop, partWithPending, {
    messageId: crypto.randomUUID(),
    toolCallData: {
      parentId: null,
      toolCall: {
        toolCallId: partWithPending.toolCallId,
        toolName: partWithPending.toolName,
        args: {},
      },
    },
  });
  expect(stored.mock.calls[0]?.[0].error?.errorType.errorKey).toBe(
    ErrorResponseTypes.INVALID_REQUEST_ERROR.errorKey,
  );
  expect(stored.mock.calls[0]?.[0].error?.errorType.errorCode).toBe(400);

  // Case 2: no pending tool message, unknown tool
  await onToolError(
    loop,
    {
      type: "tool-error" as const,
      toolName: "invented_unmatched_tool",
      toolCallId: "fixture-unknown-unmatched",
      input: {},
      error: new Error(
        "Model tried to call unavailable tool 'invented_unmatched_tool'.",
      ),
    },
    undefined,
  );
  expect(stored.mock.calls[1]?.[0].error?.errorType.errorKey).toBe(
    ErrorResponseTypes.INVALID_REQUEST_ERROR.errorKey,
  );
  expect(stored.mock.calls[1]?.[0].error?.errorType.errorCode).toBe(400);
});

it.each([
  {
    toolName: "rename-thread",
    callbackMode: "wait",
    input: { title: "sample-secret", callbackMode: "endLoop" },
  },
  {
    toolName: "rename-thread",
    input: { name: "sample-secret" },
    endloop: true,
  },
  {
    toolName: "rename-thread",
    input: { topic: "sample-secret" },
    callbackMode: "endLoop",
  },
])(
  "keeps the rejected input through storage and retry without repeating the answer",
  async (badArgs) => {
    const { loop, replay, dispatch, stored, requestBodies, warnings } =
      makeRenameReplay([{ answer: "Hello!", args: badArgs }, { args: rename }]);
    await loop.run();
    expect(replay).toHaveBeenCalledTimes(2);
    expect(dispatch).toHaveBeenCalledTimes(1);
    const first = stored.mock.calls[0]?.[0].toolCall;
    expect(first?.args).toEqual(badArgs);
    expect(first?.error?.errorType).toMatchObject({
      errorCode: 400,
      errorKey: "errorTypes.validation_error",
    });
    const nestedMode = "callbackMode" in badArgs.input;
    const badKey = nestedMode
      ? "callbackMode"
      : "endloop" in badArgs
        ? "endloop"
        : "topic";
    expect(first?.error?.message).toContain(badKey);
    const { messages: secondPrompt } = z
      .object({ messages: z.array(z.json()) })
      .parse(JSON.parse(requestBodies[1] ?? "{}"));
    expect(JSON.stringify(secondPrompt)).toContain("sample-secret");
    expect(JSON.stringify(secondPrompt)).toContain(
      nestedMode ? "Misplaced callbackMode" : "Unknown key",
    );
    const warning = warnings.mock.calls.find(
      ([message]) => message === "[AI Stream] Invalid model tool arguments",
    );
    expect(warning?.[1]).toMatchObject({
      model: loop.p.model,
      toolName: "execute-tool",
      targetToolName: "rename-thread",
      issueKind: nestedMode
        ? "wrapper-callback-inside-input"
        : "endloop" in badArgs
          ? "wrapper-unknown-field"
          : "target-input-rejected",
      validationCause:
        nestedMode || "endloop" in badArgs ? undefined : "unknown-field",
    });
    expect(JSON.stringify(warning)).not.toContain("sample-secret");
  },
);

const fields = (
  missing: string[],
  unknown = 0,
): {
  missingRequiredFields: string[];
  unrecognizedFieldCount: number;
} => ({ missingRequiredFields: missing, unrecognizedFieldCount: unknown });

it("classifies rejected tool fields without values or localized text", () => {
  const kind = "target-input-rejected";
  expect(
    toolValidationCause(
      kind,
      fields([]),
      "Datos de solicitud inválidos: La validación falló (1 error):\n  • fileUrl: Expected an absolute URL. Expected input { fileUrl: string }",
    ),
  ).toBe("invalid:fileUrl");
  expect(
    toolValidationCause(
      kind,
      fields([]),
      "Invalid request data: Validation failed (1 error):\n  • fileUrl: Se esperaba una URL absoluta",
    ),
  ).toBe("invalid:fileUrl");
  expect(
    toolValidationCause(
      kind,
      fields(["threadId"]),
      "• threadId: received undefined\n  • messageId: received undefined",
    ),
  ).toBe("missing:threadId");
  expect(
    toolValidationCause(
      kind,
      fields([], 1),
      "input: Unknown key 'startLine' in input.",
    ),
  ).toBe("unknown-field");
  expect(
    toolValidationCause(kind, fields(["url"], 1), "Unknown key 'reference'"),
  ).toBe("unknown-field+missing:url");
  expect(
    toolValidationCause(
      "arguments-rejected",
      undefined,
      "Tool error: Unknown key 'input' in input.",
    ),
  ).toBe("unknown-field");
  expect(
    toolValidationCause(kind, undefined, "input.url: Use a public http(s) URL"),
  ).toBe("invalid:url");
  expect(
    toolValidationCause(
      kind,
      fields([]),
      "• items.0.name: Required\n• items[1].name: Required",
    ),
  ).toBe("invalid:items");
  expect(
    toolValidationCause(
      kind,
      fields([]),
      "Line range 25-25 is out of bounds. The file has 20 lines.",
    ),
  ).toBe("refused");
  expect(
    toolValidationCause(
      "wrapper-input-empty",
      fields(["prompt"]),
      "• prompt: Required",
    ),
  ).toBeUndefined();
});

it("reports malformed wrapped JSON without storing its contents", async () => {
  const input = '{"path":"private text","content":';
  const invalid = { toolName: "cortex-write", input };
  const { loop, warnings } = makeRenameReplay([
    { answer: "Hello!", args: invalid },
    { args: rename },
  ]);
  await loop.run();
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    issueKind: "wrapper-input-not-object",
    occurrenceEvidence: {
      toolMessageTag: expect.stringMatching(/^[\w-]{12}$/),
      validationSource: "recorded-input",
    },
    toolValidationTurnEvidence: {
      source: "recorded-input",
      wrapperInputEncoding: "malformed-json",
      wrapperInputJsonFailure: "unexpected-end",
      wrapperInputJsonChars: input.length,
      wrappedTargetRemote: false,
    },
  });
  expect(JSON.stringify(warning)).not.toContain("private text");
});

it("logs which search scope and which callback mode a refused call sent, never its text", async () => {
  const { loop, warnings } = makeRenameReplay([
    {
      answer: "Hello!",
      args: {
        toolName: "web-search",
        input: { query: "private words", scope: "news" },
      },
    },
    { args: { ...rename, callbackMode: "private mode" } },
    { args: rename },
  ]);
  await loop.run();
  const evidence = warnings.mock.calls
    .filter(([message]) => message === "[AI Stream] Invalid model tool arguments")
    .map(([, metadata]) => metadata);
  expect(evidence).toEqual([
    expect.objectContaining({
      occurrenceEvidence: expect.objectContaining({ searchScope: "news" }),
    }),
    expect.objectContaining({
      occurrenceEvidence: expect.objectContaining({
        callbackModeSent: "other-string(12)",
      }),
    }),
  ]);
  expect(JSON.stringify(evidence)).not.toContain("private");
});

it("asks for both the target and an object when the dispatcher input is broken JSON", async () => {
  const args = { callbackMode: "wait", input: '{"title":"broken" text}' };
  const { loop, dispatch, stored, requestBodies, warnings } = makeRenameReplay([
    { answer: "Hello!", args },
    { args: rename },
  ]);

  await loop.run();

  const correction = "pass its fields as a JSON object in input";
  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  expect(stored.mock.calls[0]?.[0].toolCall.error?.message).toContain(
    correction,
  );
  expect(requestBodies[1]).toContain(correction);
  expect(warnings.mock.calls).toContainEqual([
    "[AI Stream] Invalid model tool arguments",
    expect.objectContaining({
      issueKind: "wrapper-target-missing",
      toolValidationTurnEvidence: expect.objectContaining({
        wrapperInputJsonFailure: "invalid-syntax",
      }),
    }),
  ]);
});

it("corrects a nested dispatcher target and array input without losing sibling fields", async () => {
  const { loop, dispatch, stored, requestBodies, warnings } = makeRenameReplay([
    {
      answer: "Hello!",
      args: {
        input: {
          toolName: rename.toolName,
          title: rename.input.title,
          input: [rename.input.description],
        },
      },
    },
    { args: rename },
  ]);

  await loop.run();

  const correction =
    "Replace the nested input array with one JSON object. Put each argument in its named field, including any fields sent beside the array.";
  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  expect(stored.mock.calls[0]?.[0].toolCall.error?.message).toContain(
    correction,
  );
  expect(requestBodies[1]).toContain(correction);
  expect(warnings.mock.calls).toContainEqual([
    "[AI Stream] Invalid model tool arguments",
    expect.objectContaining({
      issueKind: "wrapper-target-missing",
      toolValidationTurnEvidence: expect.objectContaining({
        nestedExecuteToolSiblingFields: true,
        wrapperInputSingletonEncoding: "plain-text",
      }),
    }),
  ]);
});

it("rejects a Cortex read that is only named inside input before dispatch and links the failed call", async () => {
  const corrected = {
    toolName: "cortex-read",
    input: { path: "/documents/example.md" },
  };
  const { loop, dispatch, stored, warnings } = makeRenameReplay([
    { args: { input: { toolName: "cortex-read" } } },
    { args: corrected },
  ]);
  await loop.run();

  expect(dispatch).toHaveBeenCalledTimes(1);
  expect(dispatch.mock.calls[0]?.[0].input).toEqual(corrected.input);
  const failed = stored.mock.calls[0]?.[0];
  if (!failed) {
    expect.unreachable("missing rejected Cortex tool result");
  }
  expect(failed.error?.message).toContain(
    "The tool name belongs at the top level, not inside input",
  );

  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    issueKind: "wrapper-target-missing",
    toolValidationTurnEvidence: {
      source: "recorded-input",
      historyExpected: false,
      toolMessageTag: createHash("sha256")
        .update(failed.toolMessageId)
        .digest("base64url")
        .slice(0, 12),
    },
  });
  expect(JSON.stringify(warning)).not.toContain(failed.toolMessageId);
});

it.each([
  {
    toolName: "web-search",
    input: { query: "train schedules" },
    hint: "input is empty. web-search needs query.",
  },
])(
  "requires the missing input before dispatching %j",
  async ({ toolName, input, hint }) => {
    const { loop, dispatch, stored } = makeRenameReplay([
      { args: { toolName, input: {} } },
      { args: { toolName, input } },
    ]);
    await loop.run();

    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch.mock.calls[0]?.[0].input).toEqual(input);
    expect(stored.mock.calls[0]?.[0].error?.message).toContain(hint);
  },
);

it("reports the shape and encoding of arguments that are not an object", async () => {
  // Prod 2026-12-19 -130bhSZC: uncensored-lm sent non-object arguments and
  // the row only said "arguments-not-object".
  const { loop, warnings } = makeRenameReplay([
    { answer: "Hello!", args: JSON.stringify("Weekend plans") },
    { args: rename },
  ]);
  await loop.run();
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    issueKind: "arguments-not-object",
    toolValidationTurnEvidence: { argumentsShape: "string" },
  });
  expect(JSON.stringify(warning)).not.toContain("Weekend plans");
});

it("reports the shape of an unrecoverable singleton wrapper input", async () => {
  const invalid = {
    input: { toolName: "rename-thread", input: ["private plain text"] },
  };
  const { loop, dispatch, warnings } = makeRenameReplay([
    { answer: "Hello!", args: invalid },
    { args: rename },
  ]);
  await loop.run();
  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    targetToolName: "rename-thread",
    issueKind: "wrapper-input-not-object",
    toolValidationTurnEvidence: {
      wrapperInputArrayLength: 1,
      wrapperInputSingletonShape: "string",
      wrapperInputSingletonEncoding: "plain-text",
      targetFields: { inputShape: "array", missingRequiredFields: [] },
    },
  });
  expect(JSON.stringify(warning)).not.toContain("private plain text");
});

it("reports malformed wire JSON separately from a missing wrapper target", async () => {
  const { loop, dispatch, stored, warnings } = makeRenameReplay([
    { answer: "Hello!", args: '{"toolName": "private marker' },
    { args: rename },
  ]);

  await loop.run();

  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  expect(stored.mock.calls[0]?.[0].toolCall.error?.message).toContain(
    "Close every string with a double quote",
  );
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    issueKind: "arguments-invalid-json",
    toolValidationTurnEvidence: {
      wire: {
        repair: "unparsable",
        streamBoundary: "tool-calls",
        jsonFailure: "unterminated-string",
      },
      // The masked shape, without which a wire failure cannot be replayed.
      argumentsJson: { shape: expect.any(String) },
    },
  });
  expect(JSON.stringify(warning)).not.toContain("private marker");
});

it.each([
  [false, null, undefined],
  [true, null, undefined],
  [true, "upstream/region", "upstream/region"],
  [true, "https://example.test/private-path", undefined],
])(
  "keeps malformed argument shape and sanitized wire host with a prompt receipt: %s %s",
  async (hasPromptReceipt, host, expectedHost) => {
    const takeWireEvidence = toolCallWire.takeToolCallWireEvidence;
    const args = '{"toolName": "private marker ✨';
    spyOn(toolCallWire, "takeToolCallWireEvidence").mockImplementation((id) => {
      takeWireEvidence(id);
      return hasPromptReceipt
        ? {
            provider: "UncensoredAI",
            host,
            promptSource: "markup",
            deltaCount: 0,
            firstParsableChars: null,
            finalChars: args.length,
            repair: "none",
          }
        : undefined;
    });
    const { loop, dispatch, stored, warnings } = makeRenameReplay(
      [{ answer: "Hello!", args }, { args: rename }],
      false,
      getChatModelById(ChatModelId.UNCENSORED_LM_V1_2),
    );
    await loop.run();

    expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
    expect(stored.mock.calls[0]?.[0].toolCall.error?.message).toContain(
      "Close every string with a double quote",
    );
    const warning = warnings.mock.calls.find(
      ([message]) => message === "[AI Stream] Invalid model tool arguments",
    );
    expect(warning?.[1]).toMatchObject({
      issueKind: "arguments-invalid-json",
      toolValidationTurnEvidence: {
        wire: hasPromptReceipt
          ? expect.objectContaining({ promptSource: "markup", repair: "none" })
          : null,
        argumentsJson: {
          reason: "unterminated-string",
          chars: args.length,
        },
      },
    });
    expect(warning?.[1]).toMatchObject({
      occurrenceEvidence: expectedHost
        ? { wireHost: expectedHost }
        : expect.not.objectContaining({ wireHost: expect.any(String) }),
    });
    expect(JSON.stringify(warning)).not.toContain("private marker");
    expect(JSON.stringify(warning)).not.toContain("✨");
  },
);

it("asks the model to remove text after a whole argument object before retrying", async () => {
  const takeWireEvidence = toolCallWire.takeToolCallWireEvidence;
  spyOn(toolCallWire, "takeToolCallWireEvidence").mockImplementation((id) => {
    takeWireEvidence(id);
    return undefined;
  });
  const args = `${JSON.stringify(rename)}extra-marker`;
  const { loop, dispatch, stored, warnings } = makeRenameReplay(
    [{ answer: "Hello!", args }, { args: rename }],
    false,
    getChatModelById(ChatModelId.UNCENSORED_LM_V1_2),
  );
  await loop.run();

  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  expect(stored.mock.calls[0]?.[0].toolCall.error?.message).toContain(
    "Remove everything after the object's closing brace.",
  );
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    toolValidationTurnEvidence: {
      wire: null,
      argumentsJson: { reason: "trailing-content", chars: args.length },
    },
  });
  expect(JSON.stringify(warning)).not.toContain("extra-marker");
});

it("explains a missing wrapper target before the model retries", async () => {
  const { loop, dispatch, requestBodies, stored, warnings } = makeRenameReplay([
    { answer: "Hello!", args: { input: { title: "Weekend plans" } } },
    { args: rename },
  ]);

  await loop.run();

  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  expect(stored.mock.calls[0]?.[0].toolCall.error?.message).toContain(
    EXECUTE_TOOL_ENVELOPE_HINT,
  );
  const followup = z
    .object({ messages: z.array(z.json()) })
    .parse(JSON.parse(requestBodies[1] ?? "{}"));
  expect(JSON.stringify(followup.messages)).toContain(
    EXECUTE_TOOL_ENVELOPE_HINT,
  );
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    issueKind: "wrapper-target-missing",
    toolValidationTurnEvidence: {
      issues: expect.stringContaining(EXECUTE_TOOL_ENVELOPE_HINT),
      wrapperInputShape: "record",
      nestedExecuteToolTargetShape: "missing",
      normalizedWrapperValidationStage: "wrapper-target",
    },
  });
});

it.each([
  { ...rename },
  {
    toolName: rename.toolName,
    input: { ...rename.input, callbackMode: rename.callbackMode },
  },
])(
  "rejects a guest rename with a dispatch control and accepts the corrected input",
  async (badArgs) => {
    const corrected = { toolName: rename.toolName, input: rename.input };
    const { loop, dispatch, stored, requestBodies } = makeRenameReplay(
      [{ answer: "Hello!", args: badArgs }, { args: corrected }],
      true,
    );

    await loop.run();

    expect(dispatch.mock.calls.map(([data]) => data.input)).toEqual([
      rename.input,
    ]);
    expect(stored.mock.calls[0]?.[0].toolCall.error?.message).toContain(
      "Omit callbackMode",
    );
    expect(requestBodies[1]).toContain("Omit callbackMode");
  },
);

it("corrects a rejected callback mode without rejecting the rename input", async () => {
  const { loop, dispatch, stored, warnings } = makeRenameReplay([
    { answer: "Hello!", args: { ...rename, callbackMode: "background" } },
    { args: rename },
  ]);
  await loop.run();

  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  expect(stored.mock.calls[0]?.[0].toolCall.error?.message).toContain(
    "Choose a supported callback mode (wait, approve)",
  );
  expect(stored.mock.calls[0]?.[0].toolCall.error?.message).not.toContain(
    "detach",
  );
  expect(
    warnings.mock.calls.find(
      ([message]) => message === "[AI Stream] Invalid model tool arguments",
    )?.[1],
  ).toMatchObject({
    targetToolName: "rename-thread",
    issueKind: "wrapper-callback-invalid",
    toolValidationTurnEvidence: {
      normalizedWrapperValidationStage: "wrapper-callback-mode",
    },
  });
});

it("shows the correct envelope for a recursive execute-tool call", async () => {
  const recursive = {
    toolName: "execute-tool",
    input: { query: "private fixture" },
    callbackMode: "endLoop",
  };
  const { loop, dispatch, stored, requestBodies, warnings } = makeRenameReplay([
    { answer: "Hello!", args: recursive },
    { args: rename },
  ]);

  await loop.run();

  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  expect(stored.mock.calls[0]?.[0].toolCall.error?.message).toContain(
    EXECUTE_TOOL_ENVELOPE_HINT,
  );
  expect(requestBodies[1]).toContain(EXECUTE_TOOL_ENVELOPE_HINT);
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    targetToolName: "execute-tool",
    issueKind: "wrapper-target-self",
    validationCause: undefined,
    toolValidationTurnEvidence: {
      inspectedTargetSchema: false,
      wrappedTargetRemote: false,
    },
  });
  expect(JSON.stringify(warning)).not.toContain("private fixture title");
});

it("gives OpenUncensored GLM the required tool fields without changing the execution and confirmation path", async () => {
  const { loop, requestBodies } = makeToolLoop({
    creditBalance: 100_000,
    recording: [
      { toolName: "generate_image", args: { prompt: "Draw a goldfinch." } },
      { toolName: "rename-thread", args: { title: "Trip plans" } },
      { toolName: "web-search", args: { query: "Vienna train schedules" } },
      {
        toolName: "cortex-edit",
        args: { path: "/documents/trip.txt", find: "Vienna", replace: "Graz" },
      },
      { toolName: "cortex-read", args: { path: "/documents/trip.txt" } },
    ],
  });
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.GLM_5_3_UNCENSORED &&
      option.apiProvider === ApiProvider.OPENUNCENSORED,
  );
  if (!modelConfig) {
    expect.unreachable("missing OpenUncensored GLM 5.3 route");
  }
  const setup = {
    modelConfig,
    pinnedTools: [
      { toolId: "generate_image" },
      { toolId: "rename-thread" },
      { toolId: "web-search" },
    ],
    availableTools: null,
    confirmationOverrides: [
      { toolId: "generate_image", requiresConfirmation: true },
    ],
    rootFolderId: DefaultFolderId.INCOGNITO,
    user: loop.p.user,
    locale: loop.p.locale,
    logger: loop.p.logger,
    systemPrompt: "Fixture",
    toolConfirmationResults: [],
    toolExecutionContext: loop.p.toolExecutionContext,
  };
  const { tools, systemPrompt } =
    await ToolsSetupHandler.setupStreamingTools(setup);
  expect(Object.keys(tools ?? {}).toSorted()).toEqual([
    "execute-tool",
    "generate_image",
    "rename-thread",
    "web-search",
  ]);
  expect(systemPrompt).toContain("generate_image [native] [confirm]");
  expect(systemPrompt).toContain('Call rename-thread with {"title":');
  const image = tools?.generate_image;
  const renameTool = tools?.["rename-thread"];
  const imageSchema = asSchema(image?.inputSchema);
  const renameSchema = asSchema(renameTool?.inputSchema);
  const searchSchema = asSchema(tools?.["web-search"]?.inputSchema);
  expect((await imageSchema.jsonSchema).required).toContain("prompt");
  expect((await renameSchema.jsonSchema).required ?? []).not.toContain("title");
  const searchWireSchema = await searchSchema.jsonSchema;
  expect(searchWireSchema.required).toContain("query");
  expect(searchWireSchema.properties?.url).toBeUndefined();
  expect(systemPrompt).toContain('Call web-search with {"query":');
  expect(systemPrompt).not.toContain('{"toolName":"web-search","input":');
  expect(
    (
      await searchSchema.validate?.({
        query: "train info",
        url: "https://example.test/timetable",
      })
    )?.success,
  ).toBe(false);
  expect((await imageSchema.validate?.({}))?.success).toBe(false);
  // An empty rename is a "title unchanged" no-op in the handler, not a
  // schema refusal.
  expect((await renameSchema.validate?.({}))?.success).toBe(true);
  expect(
    (await renameSchema.validate?.({ description: "Trip preview" }))?.success,
  ).toBe(true);

  const dispatch = spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
    success({ result: "fixture" }),
  );
  const model = loop.p.provider.chat("fixture");
  const imageTurn = streamText({ model, prompt: "Draw a goldfinch.", tools });
  expect(await imageTurn.toolResults).toMatchObject([
    {
      toolName: "generate_image",
      output: { status: "waiting_for_confirmation" },
    },
  ]);
  expect(dispatch).not.toHaveBeenCalled();
  const renameTurn = streamText({
    model,
    prompt: "Name this thread Trip plans.",
    tools,
  });
  expect(await renameTurn.toolResults).toMatchObject([
    { toolName: "rename-thread", output: { result: "fixture" } },
  ]);
  const searchTurn = streamText({
    model,
    prompt: "Search for Vienna train schedules.",
    tools,
  });
  expect(await searchTurn.toolResults).toMatchObject([
    { toolName: "web-search", output: { result: "fixture" } },
  ]);
  expect(JSON.parse(requestBodies[0] ?? "{}")).toMatchObject({
    tools: expect.arrayContaining([
      expect.objectContaining({
        function: expect.objectContaining({
          name: "generate_image",
          parameters: expect.objectContaining({ required: ["prompt"] }),
        }),
      }),
      expect.objectContaining({
        function: expect.objectContaining({
          name: "rename-thread",
          parameters: expect.objectContaining({
            properties: expect.objectContaining({
              title: expect.anything(),
              description: expect.anything(),
            }),
          }),
        }),
      }),
      expect.objectContaining({
        function: expect.objectContaining({
          name: "web-search",
          parameters: expect.objectContaining({ required: ["query"] }),
        }),
      }),
    ]),
  });
  expect(dispatch).toHaveBeenCalledWith(
    expect.objectContaining({
      toolName: "rename-thread",
      input: { title: "Trip plans", threadId: loop.p.threadId },
    }),
    loop.p.user,
    loop.p.locale,
    loop.p.logger,
    expect.any(Function),
    expect.anything(),
    Platform.AI,
  );
  expect(dispatch.mock.calls.map(([data]) => data.toolName)).toEqual([
    "rename-thread",
    "web-search",
  ]);

  const limited = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    availableTools: [{ toolId: "rename-thread" }],
  });
  expect(limited.tools?.generate_image).toBeUndefined();
  expect(limited.tools?.["web-search"]).toBeUndefined();
  expect(limited.tools?.["rename-thread"]).toBeDefined();
  const flashModel = historicalOpenUncensoredGlmFlash;
  const flash = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    modelConfig: flashModel,
  });
  expect(Object.keys(flash.tools ?? {}).toSorted()).toEqual([
    "execute-tool",
    "rename-thread",
  ]);
  const flashRenameSchema = asSchema(
    flash.tools?.["rename-thread"]?.inputSchema,
  );
  expect((await flashRenameSchema.jsonSchema).required ?? []).not.toContain(
    "title",
  );
  expect((await flashRenameSchema.validate?.({}))?.success).toBe(true);
  expect(
    (await flashRenameSchema.validate?.({ description: "Trip preview" }))
      ?.success,
  ).toBe(true);

  const fetchSetup = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    pinnedTools: [{ toolId: "fetch-url" }],
  });
  const fetchSchema = asSchema(
    fetchSetup.tools?.["fetch-url-content"]?.inputSchema,
  );
  expect((await fetchSchema.jsonSchema).required).toEqual(["url"]);
  expect(
    (await fetchSchema.validate?.({ url: "https://example.test/guide" }))
      ?.success,
  ).toBe(true);
  expect((await fetchSchema.validate?.({ input: "{}" }))?.success).toBe(false);

  const historyTools = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    modelConfig: flashModel,
    pinnedTools: [
      { toolId: "media-history" },
      { toolId: "vibe_agent_chat_threads_threadId_messages_GET" },
    ],
  });
  const mediaSchema = asSchema(
    historyTools.tools?.["media-history"]?.inputSchema,
  );
  const mediaParameters = await mediaSchema.jsonSchema;
  expect(mediaParameters.properties?.kind).toBeDefined();
  expect(mediaParameters.properties?.page).toBeUndefined();
  expect(mediaParameters.properties?.limit).toBeUndefined();
  expect((await mediaSchema.validate?.({ kind: "image" }))?.success).toBe(true);

  const messagesSchema = asSchema(
    historyTools.tools?.["thread-messages"]?.inputSchema,
  );
  const messageParameters = await messagesSchema.jsonSchema;
  expect(messageParameters.required).toEqual(
    expect.arrayContaining(["threadId"]),
  );
  expect(messageParameters.properties?.pagination).toBeUndefined();
  expect(
    (await messagesSchema.validate?.({ threadId: loop.p.threadId }))?.success,
  ).toBe(false);

  const deniedHistory = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    modelConfig: flashModel,
    pinnedTools: [{ toolId: "media-history" }, { toolId: "thread-messages" }],
    availableTools: [{ toolId: "media-history" }],
    deniedToolIds: new Set(["media-history"]),
  });
  expect(Object.keys(deniedHistory.tools ?? {})).toEqual(["execute-tool"]);

  const cortexUser = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.CUSTOMER],
  } satisfies StreamLoop["p"]["user"];
  const cortexSetup = {
    ...setup,
    modelConfig: flashModel,
    user: cortexUser,
    rootFolderId: DefaultFolderId.PRIVATE,
    toolExecutionContext: {
      ...setup.toolExecutionContext,
      rootFolderId: DefaultFolderId.PRIVATE,
    },
    pinnedTools: [{ toolId: "cortex-edit" }, { toolId: "cortex-search" }],
    availableTools: [{ toolId: "cortex-edit" }, { toolId: "cortex-search" }],
    confirmationOverrides: [
      { toolId: "cortex-edit", requiresConfirmation: true },
    ],
  };
  const cortexTools = await ToolsSetupHandler.setupStreamingTools(cortexSetup);
  const editSchema = asSchema(cortexTools.tools?.["cortex-edit"]?.inputSchema);
  const cortexSearchSchema = asSchema(
    cortexTools.tools?.["cortex-search"]?.inputSchema,
  );
  expect((await cortexSearchSchema.jsonSchema).required).toContain("query");
  expect(cortexTools.systemPrompt).toContain(
    'Call cortex-edit with {"path":"/documents/notes/plan.md","find":"Draft","replace":"Final"}.',
  );
  expect(cortexTools.systemPrompt).not.toContain(
    '{"toolName":"cortex-edit","input":',
  );
  const path = "/documents/trip.txt";
  expect((await cortexSearchSchema.validate?.({ path }))?.success).toBe(false);
  expect(
    (await cortexSearchSchema.validate?.({ path, query: "Vienna" }))?.success,
  ).toBe(true);
  expect((await editSchema.jsonSchema).properties?.replace).toMatchObject({
    type: "string",
  });
  const edit = { path, find: "Vienna", replace: "Graz" };
  expect(
    (
      await editSchema.validate?.({
        ...edit,
        replace: true,
        newContent: "Graz",
      })
    )?.success,
  ).toBe(false);
  expect((await editSchema.validate?.(edit))?.success).toBe(true);
  expect(
    (
      await editSchema.validate?.({
        ...edit,
        replace: null,
        newContent: "Graz",
      })
    )?.success,
  ).toBe(true);
  expect(cortexTools.toolsConfig.get("cortex-edit")?.requiresConfirmation).toBe(
    true,
  );
  const cortexFileTools = await ToolsSetupHandler.setupStreamingTools({
    ...cortexSetup,
    pinnedTools: [{ toolId: "cortex-read" }, { toolId: "cortex-write" }],
    availableTools: [{ toolId: "cortex-read" }, { toolId: "cortex-write" }],
    confirmationOverrides: [
      { toolId: "cortex-write", requiresConfirmation: true },
    ],
  });
  expect(cortexFileTools.systemPrompt).toContain(
    'Call cortex-read with {"path":"/documents/notes/plan.md"}',
  );
  expect(cortexFileTools.systemPrompt).toContain(
    'Call cortex-write with {"path":"/documents/notes/plan.md","content":',
  );
  for (const toolName of ["cortex-read", "cortex-write"]) {
    expect(cortexFileTools.systemPrompt).not.toContain(
      `{"toolName":"${toolName}","input":`,
    );
  }
  const readSchema = asSchema(
    cortexFileTools.tools?.["cortex-read"]?.inputSchema,
  );
  expect((await readSchema.jsonSchema).required).toEqual(["path"]);
  expect((await readSchema.jsonSchema).properties?.query).toBeUndefined();
  expect((await readSchema.validate?.({ path }))?.success).toBe(true);
  const writeSchema = asSchema(
    cortexFileTools.tools?.["cortex-write"]?.inputSchema,
  );
  expect((await writeSchema.jsonSchema).required).toEqual(
    expect.arrayContaining(["path", "content"]),
  );
  expect((await writeSchema.validate?.({ content: "Plan" }))?.success).toBe(
    false,
  );
  expect(
    (await writeSchema.validate?.({ path, content: "Plan" }))?.success,
  ).toBe(true);
  expect(
    cortexFileTools.toolsConfig.get("cortex-write")?.requiresConfirmation,
  ).toBe(true);

  const withoutCortex = await ToolsSetupHandler.setupStreamingTools({
    ...cortexSetup,
    availableTools: [{ toolId: "cortex-search" }],
    deniedToolIds: new Set(["cortex-search"]),
  });
  expect(Object.keys(withoutCortex.tools ?? {})).toEqual(["execute-tool"]);

  const flagshipCortex = await ToolsSetupHandler.setupStreamingTools({
    ...cortexSetup,
    modelConfig,
  });
  const flagshipEditSchema = asSchema(
    flagshipCortex.tools?.["cortex-edit"]?.inputSchema,
  );
  expect((await flagshipEditSchema.jsonSchema).required).toContain("path");
  expect(
    (await flagshipEditSchema.validate?.({ find: "Vienna", replace: "Graz" }))
      ?.success,
  ).toBe(false);
  const editTurn = streamText({
    model,
    prompt: "Replace Vienna with Graz in my trip notes.",
    tools: flagshipCortex.tools,
  });
  expect(await editTurn.toolResults).toMatchObject([
    { toolName: "cortex-edit", output: { status: "waiting_for_confirmation" } },
  ]);
  expect(JSON.parse(requestBodies.at(-1) ?? "{}")).toMatchObject({
    tools: expect.arrayContaining([
      expect.objectContaining({
        function: expect.objectContaining({
          name: "cortex-edit",
          parameters: expect.objectContaining({
            required: expect.arrayContaining(["path"]),
          }),
        }),
      }),
    ]),
  });
  expect(dispatch).toHaveBeenCalledTimes(2);
  const deniedFlagshipEdit = await ToolsSetupHandler.setupStreamingTools({
    ...cortexSetup,
    modelConfig,
    deniedToolIds: new Set(["cortex-edit"]),
  });
  expect(deniedFlagshipEdit.tools?.["cortex-edit"]).toBeUndefined();

  const flagshipFiles = await ToolsSetupHandler.setupStreamingTools({
    ...cortexSetup,
    modelConfig,
    pinnedTools: [{ toolId: "cortex-read" }],
    availableTools: [{ toolId: "cortex-read" }],
  });
  const flagshipReadSchema = asSchema(
    flagshipFiles.tools?.["cortex-read"]?.inputSchema,
  );
  expect((await flagshipReadSchema.jsonSchema).required).toEqual(["path"]);
  expect(
    (await flagshipReadSchema.validate?.({ query: "Vienna" }))?.success,
  ).toBe(false);
  expect(flagshipFiles.systemPrompt).toContain(
    'Call cortex-read with {"path":"/documents/notes/plan.md"}',
  );
  const readTurn = streamText({
    model,
    prompt: "Read my trip notes.",
    tools: flagshipFiles.tools,
  });
  expect(await readTurn.toolResults).toMatchObject([
    { toolName: "cortex-read", output: { result: "fixture" } },
  ]);
  expect(JSON.parse(requestBodies.at(-1) ?? "{}")).toMatchObject({
    tools: expect.arrayContaining([
      expect.objectContaining({
        function: expect.objectContaining({
          name: "cortex-read",
          parameters: expect.objectContaining({ required: ["path"] }),
        }),
      }),
    ]),
  });
  const deniedFlagshipRead = await ToolsSetupHandler.setupStreamingTools({
    ...cortexSetup,
    modelConfig,
    pinnedTools: [{ toolId: "cortex-read" }],
    availableTools: [{ toolId: "cortex-read" }],
    deniedToolIds: new Set(["cortex-read"]),
  });
  expect(deniedFlagshipRead.tools?.["cortex-read"]).toBeUndefined();

  const uncensoredModel = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);
  const uncensored = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    modelConfig: uncensoredModel,
  });
  expect(Object.keys(uncensored.tools ?? {}).toSorted()).toEqual([
    "execute-tool",
    "generate_image",
  ]);
  expect(uncensored.systemPrompt).toContain(
    "generate_image [native] [confirm]",
  );
  const uncensoredImageSchema = asSchema(
    uncensored.tools?.generate_image?.inputSchema,
  );
  const imageParameters = await uncensoredImageSchema.jsonSchema;
  expect(imageParameters.required).toContain("prompt");
  expect(imageParameters.properties?.aspectRatio).toBeDefined();
  expect(imageParameters.properties?.width).toBeUndefined();
  expect(
    (
      await uncensoredImageSchema.validate?.({
        prompt: "A square oil painting of a goldfinch at dawn",
        aspectRatio: "1:1",
      })
    )?.success,
  ).toBe(true);
  const denied = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    modelConfig: uncensoredModel,
    deniedToolIds: new Set(["generate_image"]),
  });
  expect(denied.tools?.generate_image).toBeUndefined();

  const other = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    modelConfig: getChatModelById(ChatModelId.GROK_4_7),
  });
  expect(Object.keys(other.tools ?? {})).toEqual(["execute-tool"]);
});

it("gives MiniMax a direct web-search schema only when the tool is visible and allowed", async () => {
  const modelConfig = getChatModelById(ChatModelId.MINIMAX_M3_1_FLASH);
  const query = "Vienna train schedules";
  const { loop, requestBodies } = makeToolLoop({
    modelConfig,
    creditBalance: 100_000,
    recording: [{ toolName: "web-search", args: { query } }],
  });
  const setup: Parameters<typeof ToolsSetupHandler.setupStreamingTools>[0] = {
    modelConfig,
    pinnedTools: [{ toolId: "web-search" }],
    availableTools: [{ toolId: "web-search" }],
    confirmationOverrides: undefined,
    rootFolderId: DefaultFolderId.INCOGNITO,
    user: loop.p.user,
    locale,
    logger: loop.p.logger,
    systemPrompt: "Fixture",
    toolConfirmationResults: [],
    toolExecutionContext: loop.p.toolExecutionContext,
  };
  const { tools, systemPrompt } =
    await ToolsSetupHandler.setupStreamingTools(setup);
  expect(systemPrompt).toContain('Call web-search with {"query":');

  const dispatch = spyOn(RouteExecuteRepository, "execute").mockResolvedValue(
    success({ result: "fixture" }),
  );
  const result = streamText({
    model: loop.p.provider.chat(modelConfig.providerModel),
    prompt: "Search for train schedules.",
    tools,
  });
  expect(await result.toolResults).toMatchObject([
    { toolName: "web-search", output: { result: "fixture" } },
  ]);
  expect(JSON.parse(requestBodies[0] ?? "{}")).toMatchObject({
    tools: expect.arrayContaining([
      expect.objectContaining({
        function: expect.objectContaining({
          name: "web-search",
          parameters: expect.objectContaining({ required: ["query"] }),
        }),
      }),
    ]),
  });
  expect(dispatch.mock.calls.map(([data]) => data.toolName)).toEqual([
    "web-search",
  ]);

  const notAllowed = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    availableTools: [],
  });
  const notVisible = await ToolsSetupHandler.setupStreamingTools({
    ...setup,
    pinnedTools: [{ toolId: "generate_image" }],
  });
  expect(notAllowed.tools?.["web-search"]).toBeUndefined();
  expect(notVisible.tools?.["web-search"]).toBeUndefined();
});

it("answers an empty endLoop rename with title unchanged and ends the turn", async () => {
  // Prod 12-19 5VYJha7Y: models sent rename-thread with neither a title nor
  // a preview text, often with endLoop. That is a no-op, not a failure.
  const missingChange = { toolName: "rename-thread", callbackMode: "endLoop" };
  const { loop, replay, dispatch, stored } = makeRenameReplay([
    { answer: "Hello!", args: missingChange },
    { args: rename },
  ]);
  const handler = await getRouteHandler("rename-thread");
  const unchanged = await handler?.({
    data: {},
    urlPathParams: {},
    user: loop.p.user,
    platform: Platform.AI,
    locale,
    logger: loop.p.logger,
    toolExecutionContext: loop.p.toolExecutionContext,
  });
  expect(unchanged).toMatchObject({ success: true });
  if (!unchanged || !("success" in unchanged) || !unchanged.success) {
    return;
  }
  expect(JSON.stringify(unchanged.data)).toContain("Nothing changed");
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(1);
  expect(dispatch).toHaveBeenCalledTimes(1);
  expect(dispatch.mock.calls[0]?.[0].toolName).toBe("rename-thread");
  expect(stored.mock.calls[0]?.[0].toolCall.error).toBeUndefined();
});

it("reports a rejected image reference's format without logging its value", async () => {
  const reference = "[image](private-image.png)";
  const input = { prompt: "Draw a sketch", inputMediaUrl: reference };
  const { loop, warnings, dispatch } = makeRenameReplay([
    {
      answer: "Working on the image.",
      args: {
        toolName: "generate_image",
        input,
      },
    },
    { args: rename },
  ]);
  const handler = await getRouteHandler("generate_image");
  const rejected = await handler?.({
    data: input,
    urlPathParams: {},
    user: loop.p.user,
    platform: Platform.AI,
    locale,
    logger: loop.p.logger,
    toolExecutionContext: loop.p.toolExecutionContext,
  });
  expect(rejected).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  if (!rejected || !("success" in rejected) || rejected.success) {
    return;
  }
  dispatch.mockResolvedValueOnce(rejected);
  await loop.run();

  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    targetToolName: "generate_image",
    toolValidationTurnEvidence: { mediaReferenceFormat: "markdown-link" },
  });
  expect(JSON.stringify(warning)).not.toContain("private-image");
});

it("keeps the typed cause of a localized image dimension refusal", async () => {
  const { loop, warnings, dispatch } = makeRenameReplay([
    {
      args: {
        toolName: "generate_image",
        input: {
          prompt: "Edit the reference",
          inputMediaUrl: "https://example.test/reference.png",
        },
      },
    },
    { args: rename },
  ]);
  dispatch.mockResolvedValueOnce(
    withRouteFailureSource(
      fail({
        message: imageGenTranslation
          .scopedT(locale)
          .t("post.errors.referenceTooLarge", {
            width: "5000",
            height: "5000",
            model: "Fixture",
            maxMegapixels: "16",
          }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        expected: true,
      }),
      "handler-result",
      "image-reference-dimensions:tooLarge",
    ),
  );
  await loop.run();

  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    targetToolName: "generate_image",
    validationCause: "handler:image-reference-dimensions:tooLarge",
  });
});

it.each([
  {
    toolName: "describe_image",
    field: "fileUrl",
    input: { fileUrl: "[image](private-image.png)", context: "private visual question" },
    format: "markdown-link",
  },
  {
    toolName: "describe_image",
    field: "fileUrl",
    input: { fileUrl: "/uploads/private-image.png" },
    format: "unrecognized-upload-path",
  },
  {
    toolName: "mux_video_audio",
    field: "inputVideoUrl",
    input: { inputVideoUrl: "private-video.mp4", audioUrl: "https://example.test/voice.mp3" },
    format: "bare-filename",
  },
  {
    toolName: "mux_video_audio",
    field: "audioUrl",
    input: { inputVideoUrl: "https://example.test/video.mp4", audioUrl: "private-audio.mp3" },
    format: "bare-filename",
  },
])(
  "classifies a rejected $toolName $field reference without logging values",
  async ({ toolName, field, input, format }) => {
    const { loop, warnings, dispatch } = makeRenameReplay([
      { args: { toolName, input } },
      { args: rename },
    ]);
    const handler = await getRouteHandler(toolName);
    const rejected = await handler?.({
      data: input,
      urlPathParams: {},
      user: loop.p.user,
      platform: Platform.AI,
      locale,
      logger: loop.p.logger,
      toolExecutionContext: loop.p.toolExecutionContext,
    });
    expect(rejected).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    if (!rejected || !("success" in rejected) || rejected.success) {
      return;
    }
    dispatch.mockResolvedValueOnce(rejected);
    await loop.run();

    const warning = warnings.mock.calls.find(
      ([message]) => message === "[AI Stream] Invalid model tool arguments",
    );
    expect(warning?.[1]).toMatchObject({
      targetToolName: toolName,
      validationCause: `invalid:${field}`,
      occurrenceEvidence: { referenceFormat: format },
      toolValidationTurnEvidence: { mediaReferenceFormat: format },
    });
    for (const value of Object.values(input)) {
      expect(JSON.stringify(warning)).not.toContain(value);
    }
  },
);

it.each([
  [
    "[image](https://storage.example/image.png?signature=a)",
    "https://storage.example/image.png?signature=a",
  ],
  [
    " /api/en-GLOBAL/vibe/agent/chat/threads/files/thread/image.png ",
    "/api/en-GLOBAL/vibe/agent/chat/threads/files/thread/image.png",
  ],
])("sends the link inside a wrapped image reference", async (sent, link) => {
  const { loop, warnings, dispatch } = makeRenameReplay([
    { args: { toolName: "describe_image", input: { fileUrl: sent } } },
    { args: rename },
  ]);
  await loop.run();
  expect(dispatch.mock.calls[0]?.[0]).toMatchObject({
    toolName: "describe_image",
    input: { fileUrl: link },
  });
  expect(
    warnings.mock.calls.filter(
      ([message]) => message === "[AI Stream] Invalid model tool arguments",
    ),
  ).toEqual([]);
});

it("distinguishes malformed wrapper arrays without logging their contents", async () => {
  const { loop, dispatch, warnings } = makeRenameReplay([
    {
      answer: "Hello!",
      args: {
        input: {
          toolName: "rename-thread",
          callbackMode: "endLoop",
          input: ['{"title":"private array title"}', "private array text"],
        },
      },
    },
    { args: rename },
  ]);

  await loop.run();

  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    targetToolName: "rename-thread",
    issueKind: "wrapper-input-not-object",
    toolValidationTurnEvidence: {
      wrapperInputArrayLength: 2,
      wrapperInputArrayElements: [
        { shape: "string", encoding: "json-object" },
        { shape: "string", encoding: "plain-text" },
      ],
    },
  });
  expect(JSON.stringify(warning)).not.toContain("private array");
});

it("keeps the shape of rejected video frames without recording their values", async () => {
  const { loop, warnings, dispatch } = makeRenameReplay([
    {
      args: {
        toolName: "generate_video",
        input: {
          prompt: "Animate the reference",
          frameReferences: [
            { url: "private-frame.png", role: "first" },
            { url: "https://example.test/last.png", role: "private-role" },
          ],
        },
      },
    },
    { args: rename },
  ]);
  dispatch.mockResolvedValueOnce(
    fail({
      message: imageGenTranslation
        .scopedT(locale)
        .t("post.errors.validation_failed.title"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    }),
  );
  await loop.run();
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    targetToolName: "generate_video",
    toolValidationTurnEvidence: {
      frameReferencesShape: "array",
      frameReferenceCount: 2,
      frameReferenceEntries: [
        { shape: "record", role: "first", urlFormat: "bare-filename" },
        { shape: "record", role: "string", urlFormat: "absolute-url" },
      ],
    },
  });
  expect(JSON.stringify(warning)).not.toContain("private-frame.png");
  expect(JSON.stringify(warning)).not.toContain("private-role");
  expect(JSON.stringify(warning)).not.toContain("last.png");
});

it("attributes an unknown rename field to the envelope that supplied it", async () => {
  const { loop, dispatch, warnings } = makeRenameReplay([
    {
      answer: "Hello!",
      args: { ...rename, fixtureExtra: { text: "private extra value" } },
    },
    { args: rename },
  ]);

  await loop.run();

  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    targetToolName: "rename-thread",
    validationCause: "unknown-field",
    toolValidationTurnEvidence: {
      wrapperFieldsMovedIntoInput: 1,
      targetFields: { unrecognizedFieldCount: 1 },
    },
  });
  expect(JSON.stringify(warning)).not.toContain("private extra value");
});

it("classifies a rejected nested wrapper by the repaired envelope", async () => {
  const badArgs = {
    input: {
      toolName: "rename-thread",
      // Two different modes: nobody can tell which one is meant.
      callbackMode: "wait",
      input: { title: "Weekend plans", callbackMode: "detach" },
    },
  };
  const { loop, warnings } = makeRenameReplay([
    { answer: "Hello!", args: badArgs },
    { args: rename },
  ]);
  await loop.run();
  const warning = warnings.mock.calls.find(
    ([message]) => message === "[AI Stream] Invalid model tool arguments",
  );
  expect(warning?.[1]).toMatchObject({
    targetToolName: "rename-thread",
    issueKind: "wrapper-callback-inside-input",
  });
});

it.each(["Hello!", "<think>Pick a title.</think>"])(
  "bounds rejected rename repairs when the model first writes %s",
  async (answer) => {
    const missingInput = {
      toolName: "rename-thread",
      input: { threadId: "weekend-plans" },
    };
    const { loop, replay, dispatch, stored, requestBodies } = makeRenameReplay([
      { answer, args: missingInput },
      { args: missingInput },
    ]);
    await loop.run();

    if (answer.startsWith("<think>")) {
      expect(replay).toHaveBeenCalledTimes(3);
      expect(requestBodies[2]).toContain("you have not written");
      expect(requestBodies[2]).toContain('"tool_choice":"none"');
    } else {
      expect(replay).toHaveBeenCalledTimes(2);
    }
    expect(dispatch).not.toHaveBeenCalled();
    expect(stored).toHaveBeenCalledTimes(2);
    expect(
      stored.mock.calls.every(
        ([result]) =>
          result.toolCall.error?.errorType.errorKey ===
          ErrorResponseTypes.VALIDATION_ERROR.errorKey,
      ),
    ).toBe(true);
  },
);

it("counts a rejected rename once the model's next request carried the error", async () => {
  // Prod 12-04..12-07 (EIiTX, 67 rows): GLM sent execute-tool rename-thread
  // with an input it could not run, read the error and renamed on the next
  // step (an empty input is a "title unchanged" no-op since 12-19). The
  // rename was excluded from delivery receipts, so every repair stayed a
  // warning.
  const timing = new TurnTiming(performance.now());
  const empty = {
    toolName: rename.toolName,
    input: { threadId: "weekend-plans" },
    callbackMode: "endLoop",
  };
  const { loop, dispatch, warnings, requestBodies } = makeRenameReplay(
    [{ args: empty }, { answer: "Hello!", args: rename }],
    false,
    undefined,
    timing,
  );
  const info = spyOn(loop.p.logger, "info");

  await loop.run();
  timing.log(loop.p.logger, loop.p.model, "fixture", undefined);

  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([rename]);
  expect(requestBodies[1]).toContain("Unknown key 'threadId' in input");
  // A model mistake is an error row even when the model read it back.
  expect(warnings).toHaveBeenCalledWith(
    "[AI Stream] Invalid model tool arguments",
    expect.objectContaining({ targetToolName: "rename-thread" }),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.MODEL_TOOL_VALIDATION_DELIVERED,
    expect.objectContaining({ targetToolName: "rename-thread" }),
  );
});

it("stops a background turn after its second rejected rename", async () => {
  const missingInput = {
    toolName: "rename-thread",
    input: { threadId: "weekend-plans" },
  };
  const { loop, replay, dispatch, stored } = makeRenameReplay([
    { args: missingInput },
    { args: missingInput },
    { args: rename },
  ]);
  loop.p.toolExecutionContext.cronTaskId = crypto.randomUUID();

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(2);
  expect(dispatch).not.toHaveBeenCalled();
  expect(stored).toHaveBeenCalledTimes(2);
  expect(loop.p.ctx.renameRepairsExhausted).toBe(true);
});

it("says why the last rejected rename never reached the model", async () => {
  const timing = new TurnTiming(performance.now());
  const missingInput = {
    toolName: "rename-thread",
    input: { threadId: "weekend-plans" },
  };
  const { loop, warnings } = makeRenameReplay(
    [{ answer: "Hello!", args: missingInput }, { args: missingInput }],
    false,
    undefined,
    timing,
  );
  const info = spyOn(loop.p.logger, "info");

  await loop.run();
  timing.log(loop.p.logger, loop.p.model, "fixture", undefined);

  expect(
    info.mock.calls.filter(
      ([message]) =>
        message === OperationalOutcome.MODEL_TOOL_VALIDATION_DELIVERED,
    ),
  ).toHaveLength(1);
  expect(
    warnings.mock.calls.filter(
      ([message]) => message === "[AI Stream] Invalid model tool arguments",
    ),
  ).toHaveLength(2);
  const undelivered = info.mock.calls.filter(
    ([message]) =>
      message ===
      "[AI Stream] Invalid model tool arguments: not delivered to the model",
  );
  expect(undelivered).toHaveLength(1);
  expect(undelivered[0]?.[2]).toMatchObject({
    undeliveredValidation: {
      laterProviderRequests: 0,
      turnEnd: {
        renameRepairsExhausted: true,
        endLoop: false,
        sdkStopReason: "rename-repairs-exhausted",
      },
    },
  });
});

it("tells the model the turn is open if the rename was preceded only by thinking", async () => {
  const { loop, replay, requestBodies } = makeRenameReplay([
    { answer: "<think>Pick a title.</think>", args: rename },
  ]);
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(2);
  expect(requestBodies[1]).toContain("The turn is still open");
  expect(requestBodies[1]).not.toContain('"tool_choice":"none"');
});

it("does not schedule a wall-clock turn timeout and still follows parent aborts", () => {
  const timeout = spyOn(AbortSignal, "timeout");
  const parent = new AbortController();
  const controller = stream.AbortControllerSetup.setupAbortController(
    parent.signal,
  );

  expect(timeout).not.toHaveBeenCalled();
  expect(controller.signal.aborted).toBe(false);
  const reason = new StreamAbortError(AbortReason.USER_CANCELLED);
  parent.abort(reason);
  expect(controller.signal.reason).toBe(reason);
  expect(
    stream.AbortControllerSetup.setupAbortController(parent.signal).signal
      .reason,
  ).toBe(reason);
});

it.each([undefined, 5])(
  "answers in the last of %s allowed steps from the tool results, then pauses",
  async (turnStepLimit) => {
    const limit = turnStepLimit ?? DEFAULT_TURN_STEP_LIMIT;
    const { loop, replay, execute, notice, deduction, settled, requestBodies } =
      makeToolLoop({ turnStepLimit, creditBalance: 100_000 });

    await loop.run();

    // Never step limit + 1: the last allowed step is the answer.
    expect(replay).toHaveBeenCalledTimes(limit);
    expect(execute).toHaveBeenCalledTimes(limit - 1);
    const answerRequest = requestBodies.at(-1) ?? "";
    expect(answerRequest).toContain('"tool_choice":"none"');
    expect(answerRequest).toContain("reached its step limit");
    expect(answerRequest).toContain(`fixture result ${limit - 1}`);
    expect(requestBodies.slice(0, -1).join("")).not.toContain(
      '"tool_choice":"none"',
    );
    expect(loop.p.ctx.turnHasAnswerText).toBe(true);
    expect(notice).toHaveBeenCalledTimes(1);
    expect(notice).toHaveBeenCalledWith(
      expect.objectContaining({
        errorType: StreamErrorType.TURN_STEP_LIMIT,
        turnStepLimit: limit,
        content: t("info.turnStepLimit", { steps: limit.toString() }),
      }),
    );
    expect(deduction).toHaveBeenCalledTimes(1);
    expect(settled).toHaveBeenCalledTimes(1);
  },
);

/** Credits one fixture step costs on the default model. */
async function fixtureStepCredits(): Promise<number> {
  const unlimited = makeToolLoop({ turnStepLimit: 5, creditBalance: 100_000 });
  await unlimited.loop.run();
  const perStep =
    TokenAccumulator.spentCredits(
      unlimited.loop.p.ctx,
      unlimited.loop.p.modelConfig,
    ) / 5;
  mock.restore();
  return perStep;
}

it("refuses a first model request that exceeds the chosen credit limit", async () => {
  const { loop, replay, execute, reserve, deduction, notice } = makeToolLoop({
    turnCreditLimit: 0.000001,
    creditBalance: 100_000,
  });

  const result = await loop.run();

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  });
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({ errorType: StreamErrorType.TURN_CREDIT_LIMIT }),
  );
  expect(replay).not.toHaveBeenCalled();
  expect(execute).not.toHaveBeenCalled();
  expect(reserve).not.toHaveBeenCalled();
  expect(deduction).not.toHaveBeenCalled();
});

it("answers inside the per-turn credit limit instead of passing it on a tool result", async () => {
  const perStep = await fixtureStepCredits();
  expect(perStep).toBeGreaterThan(0);
  // Room for three steps and a half: two tool steps, then the answer.
  const limit = perStep * 3.5;
  const { loop, replay, execute, notice, deduction, requestBodies } =
    makeToolLoop({
      turnStepLimit: 50,
      turnCreditLimit: limit,
      creditBalance: 100_000,
    });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(3);
  expect(execute).toHaveBeenCalledTimes(2);
  expect(requestBodies.at(-1)).toContain('"tool_choice":"none"');
  expect(requestBodies.at(-1)).toContain("reached its credit limit");
  expect(loop.p.ctx.turnHasAnswerText).toBe(true);
  const [pause] = notice.mock.calls[0];
  expect(notice).toHaveBeenCalledTimes(1);
  expect(pause.errorType).toBe(StreamErrorType.TURN_CREDIT_LIMIT);
  // The ledger: the answer included, the turn stays inside its limit.
  const spent = TokenAccumulator.spentCredits(
    loop.p.ctx,
    loop.p.modelConfig,
  );
  expect(spent).toBeLessThanOrEqual(limit);
  expect(deduction).toHaveBeenCalledTimes(1);
  expect(deduction.mock.calls[0][0].amount).toBeLessThanOrEqual(limit);
  // The pause names what the turn spent, the answer included.
  expect(pause.turnCreditLimit?.used).toBeGreaterThan(perStep * 2.5);
  expect(pause.turnCreditLimit?.used).toBeLessThanOrEqual(limit);
});

it("answers with the last step the balance can pay and says why the tools stopped", async () => {
  const perStep = await fixtureStepCredits();
  const creditBalance = perStep * 3.5;
  const { loop, replay, execute, notice, deduction, requestBodies } =
    makeToolLoop({ turnStepLimit: 50, creditBalance });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(3);
  expect(execute).toHaveBeenCalledTimes(2);
  expect(requestBodies.at(-1)).toContain("credit balance is nearly used up");
  expect(loop.p.ctx.turnHasAnswerText).toBe(true);
  expect(loop.p.ctx.creditBudgetStopped).toBe(false);
  expect(notice).toHaveBeenCalledTimes(1);
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({
      content: t("errors.balanceAnsweredEarly"),
      error: expect.objectContaining({
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
    }),
  );
  expect(deduction).toHaveBeenCalledTimes(1);
  expect(deduction.mock.calls[0][0].amount).toBeLessThanOrEqual(
    creditBalance,
  );
});

it("pauses without a step when not even the answer fits the credit limit", async () => {
  const perStep = await fixtureStepCredits();
  // After one step half a step is left: no request starts.
  const limit = perStep * 1.5;
  const { loop, replay, notice, deduction } = makeToolLoop({
    turnStepLimit: 50,
    turnCreditLimit: limit,
    creditBalance: 100_000,
  });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(1);
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({ errorType: StreamErrorType.TURN_CREDIT_LIMIT }),
  );
  expect(deduction.mock.calls[0][0].amount).toBeLessThanOrEqual(limit);
});

it("pauses when the provider marks a tool round as stop", async () => {
  const { loop, replay, notice } = makeToolLoop({
    turnStepLimit: 5,
    creditBalance: 100_000,
    toolFinishReason: "stop",
  });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(5);
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({ errorType: StreamErrorType.TURN_STEP_LIMIT }),
  );
});

it("finishes normally when a step before the last allowed one answers", async () => {
  const { loop, replay, execute, notice } = makeToolLoop({
    turnStepLimit: 5,
    creditBalance: 100_000,
    finalAnswerAfter: 4,
  });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(4);
  expect(execute).toHaveBeenCalledTimes(3);
  expect(notice).not.toHaveBeenCalled();
});

const grok = getChatModelById(ChatModelId.GROK_4_7);
const grokFixtureCharge = upstreamCostToCredits(
  calculateTokenCostUsd(
    grok,
    FIXTURE_PROMPT_TOKENS,
    FIXTURE_COMPLETION_TOKENS,
    0,
  ) * OPENROUTER_TOKEN_FALLBACK_MULTIPLIER,
  grok,
);

const flatModel = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);
const flatFee = calculateCreditCost(flatModel, 0, 0);

it("answers without tools, and says why, when the balance covers one step", async () => {
  const { loop, replay, execute, notice, requestBodies } = makeToolLoop({
    turnStepLimit: 5,
    creditBalance: flatFee * 1.9,
    model: flatModel.id,
    modelCost: flatFee,
  });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(1);
  expect(execute).not.toHaveBeenCalled();
  expect(requestBodies[0]).toContain('"tool_choice":"none"');
  expect(requestBodies[0]).toContain("this is your only step");
  expect(loop.p.ctx.turnHasAnswerText).toBe(true);
  expect(notice).toHaveBeenCalledTimes(1);
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({
      content: t("errors.balanceAnsweredWithoutTools"),
      causeKey: "errors.balanceAnsweredWithoutTools",
    }),
  );
});

it("runs a tool and answers when the balance covers two steps", async () => {
  const { loop, replay, execute, requestBodies } = makeToolLoop({
    turnStepLimit: 5,
    creditBalance: flatFee * 2,
    model: flatModel.id,
    modelCost: flatFee,
  });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(2);
  expect(execute).toHaveBeenCalledTimes(1);
  expect(requestBodies[1]).toContain('"tool_choice":"none"');
  expect(loop.p.ctx.turnHasAnswerText).toBe(true);
  expect(loop.p.ctx.creditBudgetStopped).toBe(false);
});

it.each([[ChatModelId.GROK_4_7, grokFixtureCharge + 0.1, 1]] as const)(
  "settles completed usage before an unaffordable round on %s",
  async (model, creditBalance, modelCost) => {
    const { loop, replay, execute, notice, deduction, settled } = makeToolLoop({
      turnStepLimit: 5,
      creditBalance,
      model,
      modelCost,
    });
    const info = spyOn(loop.p.logger, "info").mockImplementation(
      () => undefined,
    );

    await loop.run();

    expect(replay).toHaveBeenCalledTimes(1);
    expect(execute).toHaveBeenCalledTimes(1);
    expect(loop.p.ctx.creditBudgetStopped).toBe(true);
    const refusedStep = loop.p.ctx.creditBudgetNextStep;
    if (!refusedStep) {
      expect.unreachable(
        "Expected affordability evidence for the refused step",
      );
    }
    expect(refusedStep.inputTokens).toBeGreaterThan(0);
    expect(refusedStep.requiredCredits).toBeGreaterThan(
      refusedStep.remainingCredits,
    );
    expect(info).toHaveBeenCalledWith(
      "[AI Stream] Turn cut short by the remaining balance",
      expect.objectContaining({
        balanceEvidence: expect.objectContaining({ gate: "turn-budget" }),
        budgetNextInputTokens: refusedStep.inputTokens,
        budgetNextRequiredCredits: refusedStep.requiredCredits,
        budgetNextRemainingCredits: refusedStep.remainingCredits,
      }),
    );
    expect(notice).toHaveBeenCalledTimes(1);
    expect(notice).toHaveBeenCalledWith(
      expect.objectContaining({
        content: t("errors.balanceStoppedBeforeAnswer", {
          cost: formatCreditAmount(refusedStep.requiredCredits, locale),
          balance: formatCreditAmount(
            Math.max(0, refusedStep.remainingCredits),
            locale,
          ),
        }),
      }),
    );
    expect(deduction).toHaveBeenCalledTimes(1);
    const [charge] = deduction.mock.calls[0];
    expect(charge.amount).toBeGreaterThan(0);
    expect(charge.amount).toBeLessThanOrEqual(creditBalance);
    if (model === ChatModelId.GROK_4_7) {
      expect(charge.amount).toBe(grokFixtureCharge);
    }
    expect(settled).toHaveBeenCalledTimes(1);
  },
);

it("counts a tool refusal the balance stop kept from the model as a stopped turn", async () => {
  // Prod 6rxeCp + kfk2vz (2026-12-08 13:51): UncensoredLM sent generate_image
  // a reference the tool refused, the 400 was stored as the tool result, and
  // the balance could not pay the step that would have carried it back.
  // The rejected-only step is free. Another request holds the balance
  // before the model can receive the rejection.
  const timing = new TurnTiming(performance.now());
  const { loop, replay, reserve, notice } = makeToolLoop({
    turnStepLimit: 5,
    creditBalance: flatFee * 2,
    model: ChatModelId.UNCENSORED_LM_V1_2,
    modelCost: flatFee,
    timing,
    recording: [
      {
        toolName: "generate_image",
        args: {
          prompt: "Draw a goldfinch.",
          inputMediaUrl: "https://example.test/reference",
        },
      },
    ],
  });
  spyOn(RouteExecuteRepository, "execute").mockImplementation(async () => {
    reserve.mockResolvedValue(
      success({
        holdId: null,
        granted: 0,
        available: 0.5,
        spendable: flatFee * 2,
        reserved: flatFee * 2 - 0.5,
      }),
    );
    return fail({
      message: t("errors.toolExecutionErrorDetail", {
        error: "The link on example.test opens a web page, not an image file",
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  });
  const warn = spyOn(loop.p.logger, "warn");
  const info = spyOn(loop.p.logger, "info");

  await loop.run();
  timing.log(loop.p.logger, loop.p.model, "fixture", undefined);

  expect(replay).toHaveBeenCalledTimes(1);
  expect(loop.p.ctx.creditBudgetStopped).toBe(true);
  expect(notice).toHaveBeenCalledTimes(1);
  expect(warn).not.toHaveBeenCalledWith(
    "[AI Stream] Fallback tool execution failed",
    expect.anything(),
    expect.anything(),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.MODEL_TOOL_VALIDATION_TURN_STOPPED,
    expect.objectContaining({ toolName: "generate_image", errorCode: 400 }),
    expect.objectContaining({
      turnEnd: expect.objectContaining({ creditBudgetStopped: true }),
    }),
  );
});

it("prices the tool output sent to Kimi when the executor returns a large payload", async () => {
  const { loop, replay, requestBodies } = makeToolLoop({
    model: ChatModelId.KIMI_K3,
    creditBalance: 39.4,
    finalAnswerAfter: 2,
  });
  loop.p.tools = {
    fixture_tool: tool({
      inputSchema: z.object({}),
      execute: async () => "x".repeat(1_550_000),
      toModelOutput: () => ({ type: "text", value: "Image ready." }),
    }),
  };
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(2);
  expect(requestBodies[1]).toContain("Image ready.");
  expect(requestBodies[1]?.length).toBeLessThan(10_000);
  const finalRequest = z
    .object({ max_tokens: z.number().positive() })
    .parse(JSON.parse(requestBodies[1] ?? "{}"));
  expect(loop.p.ctx.creditBudgetOutputTokens).toBe(finalRequest.max_tokens);
});

it.each([
  { model: ChatModelId.KIMI_K3, creditBalance: 9.99 },
  { model: ChatModelId.KIMI_K3_1_PRO, creditBalance: 9.99 },
])(
  "refuses an unaffordable prepared first request before calling inference ($model, $creditBalance credits)",
  async ({ model, creditBalance }) => {
    const { loop, replay, notice, deduction } = makeToolLoop({
      model,
      creditBalance,
    });
    loop.p.messages = [{ role: "user", content: "prompt ".repeat(120_000) }];

    const result = await loop.run();

    expect(replay).not.toHaveBeenCalled();
    expect(deduction).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
    expect(notice).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        }),
      }),
    );
  },
);

it("stops before dispatch when preparing the next step spends its budget", async () => {
  // Room after the first step for a tool step and an answer: the turn-end
  // owner lets the next step prepare, and its paid summary spends the rest.
  const creditBalance = 40;
  const compactionCredits = 20;
  const { loop, replay, notice, deduction, settled } = makeToolLoop({
    model: ChatModelId.KIMI_K3,
    creditBalance,
    finalAnswerAfter: 2,
  });
  loop.p.midStreamCompactingThreshold = 1;
  const compact = spyOn(
    MidStreamCompactingHandler,
    "compact",
  ).mockImplementation(async ({ ctx, stepMessages }) => {
    ctx.dbWriter.totalCreditsDeducted += compactionCredits;
    return { messages: stepMessages, compactingMessageId: crypto.randomUUID() };
  });

  await loop.run();

  expect(compact).toHaveBeenCalledTimes(1);
  expect(replay).toHaveBeenCalledTimes(1);
  expect(notice).toHaveBeenCalledTimes(1);
  const stoppedStep = loop.p.ctx.creditBudgetNextStep;
  if (!stoppedStep) {
    return expect.unreachable("Expected the refused next step");
  }
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({
      content: t("errors.balanceStoppedBeforeAnswer", {
        cost: formatCreditAmount(stoppedStep.requiredCredits, locale),
        balance: formatCreditAmount(
          Math.max(0, stoppedStep.remainingCredits),
          locale,
        ),
      }),
      error: expect.objectContaining({
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
    }),
  );
  expect(deduction).toHaveBeenCalledTimes(1);
  expect(deduction.mock.calls[0][0].amount).toBeLessThanOrEqual(
    creditBalance - compactionCredits,
  );
  expect(settled).toHaveBeenCalledTimes(1);
});

it("compacts slow single-lane NanoGPT routes at their 24k route cap when a tool result bloats the next step", async () => {
  const { loop, replay, execute } = makeToolLoop({
    model: ChatModelId.QWEN4_DEALIGNAI,
    creditBalance: 500,
    finalAnswerAfter: 2,
  });
  // High configured threshold (150k) must still clamp to Qwen4 DealignAI's 24k cap.
  loop.p.midStreamCompactingThreshold = 150_000;
  // Seed ~16k-token conversation history, then append a ~15k-token tool result
  // (~31k total > 24k route cap) while Step 0 reported only 200 input tokens.
  loop.p.messages = [{ role: "user", content: "x".repeat(56_000) }];
  execute.mockResolvedValue("y".repeat(40_000));
  const compact = spyOn(
    MidStreamCompactingHandler,
    "compact",
  ).mockImplementation(async ({ stepMessages }) => ({
    messages: stepMessages.slice(0, 1),
    compactingMessageId: crypto.randomUUID(),
  }));

  await loop.run();

  expect(compact).toHaveBeenCalledTimes(1);
  expect(compact.mock.calls[0]?.[0]?.threshold).toBe(24_000);
  expect(replay).toHaveBeenCalledTimes(2);
});

it.each(["before preparation", "after compaction"] as const)(
  "stops a scheduled model request at the accrued task cap %s",
  async (stopPhase) => {
    const modelConfig: ChatModelOption = {
      ...getChatModelById(ChatModelId.GROK_4_7),
      creditCost: 25,
      inputTokenCost: undefined,
      maxInputTokenCost: undefined,
      outputTokenCost: undefined,
    };
    const { loop, replay, deduction } = makeToolLoop({
      modelConfig,
      creditBalance: 1_000,
      // Include visible output so the completed step has its full charge.
      recording: [
        { answer: "Working on it.", toolName: "fixture_tool", args: {} },
      ],
    });
    const taskId = "scheduled-fixture";
    loop.p.toolExecutionContext.cronTaskId = taskId;
    loop.p.midStreamCompactingThreshold = 1;
    const requestCredits = calculateCreditCost(modelConfig, 0, 0);
    const initialSpend =
      100 - requestCredits - (stopPhase === "after compaction" ? 1 : 0);
    loop.p.ctx.dbWriter.totalCreditsDeducted = initialSpend;
    let ledgerSpend = initialSpend;
    const compact = spyOn(
      MidStreamCompactingHandler,
      "compact",
    ).mockImplementation(async ({ ctx, stepMessages }) => {
      ledgerSpend += 1;
      ctx.dbWriter.totalCreditsDeducted += 1;
      return {
        messages: stepMessages,
        compactingMessageId: crypto.randomUUID(),
      };
    });
    const admission = spyOn(
      TaskGuard,
      "beforeModelDispatch",
    ).mockImplementation(async ({ accruedModelCredits }) =>
      ledgerSpend + accruedModelCredits >= 100
        ? {
            ok: false,
            abortReason: AbortReason.BUDGET_EXCEEDED,
            incidentType: TaskIncidentType.BUDGET,
            reason: "Fixture task cap reached",
          }
        : { ok: true },
    );

    await loop.run();

    expect(replay).toHaveBeenCalledTimes(1);
    expect(compact).toHaveBeenCalledTimes(
      stopPhase === "after compaction" ? 1 : 0,
    );
    expect(admission.mock.calls.map(([params]) => params)).toEqual([
      {
        taskId,
        accruedModelCredits: 0,
        threadId: loop.p.threadId,
        nextStepMinCredits: 0,
      },
      {
        taskId,
        accruedModelCredits: requestCredits,
        threadId: loop.p.threadId,
        nextStepMinCredits: 0,
      },
      ...(stopPhase === "after compaction"
        ? [
            {
              taskId,
              accruedModelCredits: requestCredits,
              threadId: loop.p.threadId,
              nextStepMinCredits: 0,
            },
          ]
        : []),
    ]);
    expect(loop.p.streamAbortController.signal.reason).toMatchObject({
      reason: AbortReason.BUDGET_EXCEEDED,
    });
    expect(deduction).toHaveBeenCalledTimes(1);
    expect(deduction.mock.calls[0]?.[0]).toMatchObject({
      amount: requestCredits,
      turnBudget: {
        trackedModelSteps: 1,
        settlement: "ended-early",
        taskModelAdmission: { completedModelSteps: 0, accruedModelCredits: 0 },
      },
    });
  },
);

it("refuses a scheduled first request when preparation already reached the task cap", async () => {
  const { loop, replay, deduction } = makeToolLoop({ creditBalance: 1_000 });
  const taskId = "scheduled-fixture";
  loop.p.toolExecutionContext.cronTaskId = taskId;
  const admission = spyOn(TaskGuard, "beforeModelDispatch").mockResolvedValue({
    ok: false,
    abortReason: AbortReason.BUDGET_EXCEEDED,
    incidentType: TaskIncidentType.BUDGET,
    reason: "Fixture task cap reached",
  });

  expect(await loop.run()).toMatchObject({
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  });
  expect(admission).toHaveBeenCalledWith(
    {
      taskId,
      accruedModelCredits: 0,
      threadId: loop.p.threadId,
      nextStepMinCredits: expect.any(Number),
    },
    loop.p.logger,
  );
  expect(replay).not.toHaveBeenCalled();
  expect(deduction).not.toHaveBeenCalled();
});

it("prices accrued task work on the routes that delivered it", () => {
  const firstModel: ChatModelOption = {
    ...getChatModelById(ChatModelId.GROK_4_7),
    creditCost: 25,
    inputTokenCost: undefined,
    maxInputTokenCost: undefined,
    outputTokenCost: undefined,
  };
  const secondModel = { ...firstModel, creditCost: 5 };
  const { loop } = makeToolLoop({
    modelConfig: secondModel,
    creditBalance: 1_000,
  });
  const { ctx } = loop.p;
  ctx.tokenStepCount = 1;
  loop.servedRouteSwitches.push({
    modelConfig: firstModel,
    counters: TokenAccumulator.snapshot(ctx),
    providerJobCount: 0,
  });
  ctx.tokenStepCount = 2;

  expect(accruedModelCreditsForTask(loop)).toBe(
    calculateCreditCost(firstModel, 0, 0) +
      calculateCreditCost(secondModel, 0, 0),
  );
  ctx.tokensBilled = true;
  expect(accruedModelCreditsForTask(loop)).toBe(0);
});

it("sends live execute-tool image data through the model's media transport", async () => {
  const imageBytes = `/9j/${"A".repeat(1_550_000)}`;
  const { loop, replay, requestBodies, dispatch } = makeRenameReplay([
    { args: { toolName: "rename-thread", input: rename.input } },
  ]);
  loop.p.creditBalance = 39.4;
  loop.p.model = ChatModelId.VENICE_UNCENSORED;
  loop.p.modelConfig = getChatModelById(loop.p.model);
  dispatch.mockResolvedValueOnce(
    success({
      result: {
        type: "content",
        value: [
          { type: "image-data", data: imageBytes, mediaType: "image/jpeg" },
          { type: "text", text: "Generated image." },
        ],
      },
    }),
  );
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(2);
  expect(requestBodies[1]).toContain("Generated image.");
  expect(requestBodies[1]).not.toContain(imageBytes.slice(0, 200));
});

it("declines a 6.5-credit request before calling the model if preparation left 0.5", async () => {
  const { loop, replay, deduction, notice } = makeToolLoop({
    model: ChatModelId.UNCENSORED_LM_V1_2,
    modelCost: 6.5,
    creditBalance: 7,
  });
  loop.p.ctx.dbWriter.totalCreditsDeducted = 6.5;
  const refusal = await loop.run();
  expect(refusal?.errorType.errorCode).toBe(402);
  expect(replay).not.toHaveBeenCalled();
  expect(deduction).not.toHaveBeenCalled();
  expect(notice).toHaveBeenCalledTimes(1);
});

it("reserves every model request of a turn and settles the previous hold first", async () => {
  const { loop, replay, reserve, release, shrink, deduction } = makeToolLoop({
    turnStepLimit: 5,
    creditBalance: 100_000,
    finalAnswerAfter: 3,
  });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(3);
  expect(reserve).toHaveBeenCalledTimes(3);
  const requests = reserve.mock.calls.map(([params]) => params);
  expect(requests[0]?.settle).toBeUndefined();
  for (const [index, request] of requests.entries()) {
    expect(request.desired).toBeGreaterThanOrEqual(request.minimum);
    expect(request.minimum).toBeGreaterThan(0);
    // Earlier holds of the turn stay alive while it runs.
    expect(request.keepAlive).toHaveLength(index);
    if (index > 0) {
      // The previous request's hold shrinks to its actual cost first.
      expect(request.settle?.holdId).toBe(request.keepAlive?.[index - 1]);
      expect(request.settle?.amount).toBeGreaterThan(0);
    }
  }
  // Each tool round lowers its request's hold while the tool runs (an
  // inline sub-agent must not find the pool held), never below its minimum.
  expect(shrink).toHaveBeenCalledTimes(2);
  for (const [index, [holdId, amount]] of shrink.mock.calls.entries()) {
    expect(holdId).toBe(requests[index + 1]?.keepAlive?.[index] ?? "");
    expect(amount).toBeGreaterThanOrEqual(requests[index]?.minimum ?? 0);
    expect(amount).toBeLessThan(requests[index]?.desired ?? 0);
  }
  // The turn's model charge settles the holds (stubbed here: nothing was
  // settled), and the loop frees what is left on exit.
  expect(deduction).toHaveBeenCalledTimes(1);
  expect(deduction.mock.calls[0]?.[0]).toMatchObject({
    type: "model",
    settlesTurnHolds: true,
  });
  expect(release).toHaveBeenCalledTimes(1);
  expect(release.mock.calls[0]?.[0]).toHaveLength(3);
  expect(loop.p.ctx.dbWriter.creditHoldIds).toEqual([]);
});

it("releases unused output capacity before a tool can reserve from the same pool", async () => {
  const { loop, execute, reserve, shrink } = makeToolLoop({
    creditBalance: 100_000,
    finalAnswerAfter: 2,
  });
  const enteredShrink = Promise.withResolvers<void>();
  const shrunk = Promise.withResolvers<void>();
  shrink.mockImplementationOnce(() => {
    enteredShrink.resolve();
    return shrunk.promise;
  });

  const run = loop.run();
  try {
    await Promise.race([enteredShrink.promise, run]);
    await Bun.sleep(0);
    expect(shrink).toHaveBeenCalledTimes(1);
    expect(reserve).toHaveBeenCalledTimes(1);
    expect(execute).not.toHaveBeenCalled();
  } finally {
    shrunk.resolve();
    await run;
  }
  expect(execute).toHaveBeenCalledTimes(1);
});

it.each([true, false])(
  "sends the route's full output limit whatever the hold grants, with no Kimi reasoning override (partial hold: %s)",
  async (partialHold) => {
    // Max 2026-12-11: no cap on model output. A hold below the worst case
    // (other requests of the pool hold the rest) or a small wallet only gate
    // the request; the output budget stays the route's own limit.
    const { loop, replay, reserve, requestBodies } = makeToolLoop({
      model: ChatModelId.KIMI_K3,
      creditBalance: 100_000,
      finalAnswerAfter: 1,
    });
    loop.p.modelConfig = {
      ...loop.p.modelConfig,
      apiProvider: ApiProvider.OPENROUTER,
      providerModel: "moonshotai/kimi-k3",
    };
    const router = createOpenRouter({
      apiKey: "fixture",
      fetch: Object.assign(
        async (
          input: RequestInfo | URL,
          init?: RequestInit,
        ): Promise<Response> =>
          new Response((await replay(input, init)).body, {
            headers: { "content-type": "text/event-stream" },
          }),
        { preconnect: fetch.preconnect },
      ),
    });
    loop.p.provider = {
      chat: (modelId): ReturnType<typeof router.chat> => router.chat(modelId),
      generationAttempts: new OpenRouterGenerationAttempts({
        recorder: {
          started: (): Promise<void> => Promise.resolve(),
          ended: (): Promise<void> => Promise.resolve(),
        },
        modelId: loop.p.modelConfig.id,
      }),
    };
    if (partialHold) {
      reserve.mockImplementation(async ({ minimum }) =>
        success({
          holdId: crypto.randomUUID(),
          granted: minimum + 1,
          available: minimum + 1,
          spendable: minimum + 1,
          reserved: 0,
        }),
      );
    }

    await loop.run();

    expect(replay).toHaveBeenCalledTimes(1);
    const request = z
      .object({
        max_tokens: z.number().positive(),
        reasoning: z.object({ effort: z.literal("high") }).optional(),
      })
      .parse(JSON.parse(requestBodies[0] ?? "{}"));
    expect<number | undefined>(request.max_tokens).toBe(
      loop.p.modelConfig.maxOutputTokens,
    );
    expect(request.reasoning?.effort).toBeUndefined();
    expect(loop.p.ctx.creditBudgetOutputTokens).toBe(request.max_tokens);
    expect(loop.p.ctx.sdkTurnHasAnswerText).toBe(true);
  },
);

it("keeps the first UncensoredLM request inside Parasail's CJK context budget", async () => {
  const modelConfig = chatModelOptionsPool.find(
    (route) =>
      route.id === ChatModelId.UNCENSORED_LM_V1_2 &&
      route.apiProvider === ApiProvider.UNCENSORED_AI,
  );
  if (!modelConfig) {
    expect.unreachable("missing UncensoredLM route");
  }
  const { loop, requestBodies } = makeToolLoop({
    modelConfig,
    creditBalance: 100_000,
    finalAnswerAfter: 1,
  });
  const text = "这是一段用于验证多语言上下文预算的文本".repeat(1_750);
  loop.p.messages.splice(0, 1, {
    role: "user",
    content: text + "The quick brown fox jumps over the lazy dog. ".repeat(600),
  });

  await loop.run();

  expect(requestBodies).toHaveLength(1);
  const request = z
    .object({ max_tokens: z.number().positive() })
    .parse(JSON.parse(requestBodies[0] ?? "{}"));
  expect(request.max_tokens + 49_158).toBeLessThan(65_536);
});

it("sends the route's full output limit on free requests even when the allowance covers less", async () => {
  const modelConfig = chatModelOptionsPool.find(
    (route) =>
      route.id === ChatModelId.GEMINI_4_ARGON &&
      route.apiProvider === ApiProvider.NANO_GPT,
  );
  if (!modelConfig?.maxOutputTokens) {
    expect.unreachable("missing NanoGPT Gemini 4 Argon route output limit");
  }
  const { loop, requestBodies, reserve } = makeToolLoop({
    modelConfig,
    creditBalance: 20,
    finalAnswerAfter: 2,
  });
  loop.p.freeTierReservationId = crypto.randomUUID();
  // The pool grants less than the worst-case cost of a full-length answer.
  reserve.mockImplementation(async ({ desired }) => {
    const granted = Math.min(desired, 10);
    return success({
      holdId: crypto.randomUUID(),
      granted,
      available: granted,
      spendable: granted,
      reserved: 0,
    });
  });

  await loop.run();

  expect(requestBodies).toHaveLength(2);
  for (const body of requestBodies) {
    const request = z
      .object({ max_tokens: z.number().positive() })
      .parse(JSON.parse(body));
    expect(request.max_tokens).toBe(modelConfig.maxOutputTokens);
    // The allowance alone would not have paid for this budget.
    expect(
      worstCaseOutputCredits(modelConfig, request.max_tokens),
    ).toBeGreaterThan(10);
  }
});

it("refuses the first request before inference when other requests hold the balance", async () => {
  const { loop, replay, reserve, deduction, notice } = makeToolLoop({
    model: ChatModelId.KIMI_K3,
    creditBalance: 100_000,
  });
  reserve.mockResolvedValue(
    success({
      holdId: null,
      granted: 0,
      available: 0.4,
      spendable: 5,
      reserved: 4.6,
    }),
  );

  const refusal = await loop.run();

  expect(refusal).toMatchObject({
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  });
  expect(replay).not.toHaveBeenCalled();
  expect(deduction).not.toHaveBeenCalled();
  expect(notice).toHaveBeenCalledTimes(1);
});

it.each([
  { ageMs: 5_000, lastRefreshAgeMs: 5_000, count: 1, expected: true },
  { ageMs: 72_166, lastRefreshAgeMs: 12_103, count: 1, expected: true },
  { ageMs: 179_000, lastRefreshAgeMs: 178_000, count: 1, expected: false },
  { ageMs: 5_000, lastRefreshAgeMs: 5_000, count: 2, expected: false },
])(
  "distinguishes fresh and renewed free-pool holds from stale or incomplete evidence ($ageMs/$lastRefreshAgeMs/$count)",
  async ({ ageMs, lastRefreshAgeMs, count, expected }) => {
    const { PublicCapRepository } =
      await import("@/credits/public-cap/repository");
    const { scopedTranslation: publicCapTranslation } =
      await import("@/credits/public-cap/i18n");
    const capT = publicCapTranslation.scopedT(locale).t;
    const { loop, replay, reserve, deduction, notice } = makeToolLoop({
      model: ChatModelId.UNCENSORED_LM_V1_2,
      modelCost: 6.5,
      creditBalance: 10,
    });
    const heldMessage = freeUseMessage(
      { scope: "inFlight", remaining: 0.5, resetsAt: new Date().toISOString() },
      locale,
    );
    const reservationId = crypto.randomUUID();
    loop.p.freeTierReservationId = reservationId;
    loop.p.dailyLimit = { message: capT("repository.capUnavailable") };
    const info = spyOn(loop.p.logger, "info").mockImplementation(
      () => undefined,
    );
    const warn = spyOn(loop.p.logger, "warn").mockImplementation(
      () => undefined,
    );
    reserve.mockResolvedValue(
      success({
        holdId: null,
        granted: 0,
        available: 0.5,
        spendable: 10,
        reserved: 9.5,
        activeHolderCount: count,
        holders: [
          {
            holdId: crypto.randomUUID(),
            ageMs,
            lastRefreshAgeMs,
            expiresInMs: 180_000 - lastRefreshAgeMs,
            amount: 9.5,
            modelId: ChatModelId.UNCENSORED_LM_V1_2,
          },
        ],
      }),
    );
    const release = spyOn(
      PublicCapRepository,
      "releaseUnusedReservation",
    ).mockResolvedValue(undefined);
    try {
      const result = await loop.run();
      expect(result).toMatchObject({
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        message: heldMessage,
        allowance: { scope: "inFlight", remaining: 0.5 },
      });
      expect(notice).toHaveBeenCalledWith(
        expect.objectContaining({
          content: heldMessage,
          error: expect.objectContaining({
            allowance: {
              scope: "inFlight",
              remaining: 0.5,
              resetsAt: expect.any(String),
            },
          }),
        }),
      );
      expect(release).toHaveBeenCalledWith(reservationId, loop.p.logger);
      expect(replay).not.toHaveBeenCalled();
      expect(deduction).not.toHaveBeenCalled();
      expect(result).toBeDefined();
      if (result) {
        expect(httpFailureSource(result)).toMatchObject({
          stage: "handler-result",
          denialCode: "ai-stream-credit-pool-hold",
        });
        const response = wrapErrorResponse(result, loop.p.logger, locale);
        expect(response.status).toBe(402);
        expect(await response.json()).toMatchObject({
          success: false,
          allowance: { scope: "inFlight", remaining: 0.5 },
        });
      }
      const warning =
        "[AI Stream] Request refused - pool credits held by another in-flight reply";
      if (expected) {
        expect(info).toHaveBeenCalledWith(
          OperationalOutcome.CONCURRENT_CHAT_CREDIT_HOLD,
          expect.objectContaining({ refusalDetail: expect.anything() }),
        );
        expect(warn).not.toHaveBeenCalledWith(warning, expect.anything());
      } else {
        expect(warn).toHaveBeenCalledWith(
          warning,
          expect.objectContaining({ refusalDetail: expect.anything() }),
        );
        expect(info).not.toHaveBeenCalledWith(
          OperationalOutcome.CONCURRENT_CHAT_CREDIT_HOLD,
          expect.anything(),
        );
      }
      expect(warn).toHaveBeenCalledTimes(expected ? 0 : 1);
      expect(info).not.toHaveBeenCalledWith(
        "[AI Stream] Balance refused prepared model request",
        expect.anything(),
      );
    } finally {
      release.mockRestore();
    }
  },
);

it.each([
  { freshHolderCount: 31, freshHeldCredits: 133.27, expected: true },
  { freshHolderCount: 30, freshHeldCredits: 128.27, expected: false },
])(
  "counts a paid wallet held by fresh holds past the sample cap as concurrency ($freshHolderCount)",
  async ({ freshHolderCount, freshHeldCredits, expected }) => {
    const { loop, replay, reserve } = makeToolLoop({
      model: ChatModelId.KIMI_K3,
      creditBalance: 133.27,
    });
    const info = spyOn(loop.p.logger, "info").mockImplementation(
      () => undefined,
    );
    const warn = spyOn(loop.p.logger, "warn").mockImplementation(
      () => undefined,
    );
    // Prod 12-10 QCOIvw_3: 31 live step holds, only 24 in the sample.
    reserve.mockResolvedValue(
      success({
        holdId: null,
        granted: 0,
        available: 0,
        spendable: 133.27,
        reserved: 133.27,
        activeHolderCount: 31,
        freshHolderCount,
        freshHeldCredits,
        holders: Array.from({ length: 24 }, () => ({
          holdId: crypto.randomUUID(),
          ageMs: 60_000,
          lastRefreshAgeMs: 11_000,
          expiresInMs: 169_000,
          amount: 4.9,
          modelId: ChatModelId.KIMI_K3,
        })),
      }),
    );
    await loop.run();
    expect(replay).not.toHaveBeenCalled();
    const warning =
      "[AI Stream] Request refused - pool credits held by another in-flight reply";
    if (expected) {
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.CONCURRENT_CHAT_CREDIT_HOLD,
        expect.objectContaining({ refusalDetail: expect.anything() }),
      );
      expect(warn).not.toHaveBeenCalledWith(warning, expect.anything());
    } else {
      expect(warn).toHaveBeenCalledWith(
        warning,
        expect.objectContaining({ refusalDetail: expect.anything() }),
      );
    }
  },
);

it("ends the loop when a later request's hold is refused and bills the finished step", async () => {
  const { loop, replay, reserve, deduction } = makeToolLoop({
    turnStepLimit: 5,
    creditBalance: 100_000,
  });
  reserve
    .mockImplementationOnce(async ({ desired }) =>
      success({
        holdId: crypto.randomUUID(),
        granted: desired,
        available: desired,
        spendable: desired,
        reserved: 0,
      }),
    )
    .mockResolvedValue(
      success({
        holdId: null,
        granted: 0,
        available: 0,
        spendable: 10,
        reserved: 10,
      }),
    );
  const info = spyOn(loop.p.logger, "info");

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(1);
  expect(loop.p.ctx.creditBudgetStopped).toBe(true);
  expect(loop.p.ctx.creditBudgetNextStep?.remainingCredits).toBe(0);
  expect(info).toHaveBeenCalledWith(
    "[AI Stream] Turn cut short by the remaining balance",
    expect.objectContaining({
      balanceEvidence: expect.objectContaining({
        gate: "pool-reservation",
        poolSpendableCredits: 10,
        poolReservedCredits: 10,
        poolAvailableCredits: 0,
        turnRemainingCredits: expect.any(Number),
      }),
    }),
  );
  expect(info).toHaveBeenCalledWith(
    "[AI Stream] Credits held by other requests cannot pay another step - ending loop",
    expect.objectContaining({ remainingCredits: 0 }),
  );
  expect(deduction).toHaveBeenCalledTimes(1);
  expect(deduction.mock.calls[0]?.[0].amount).toBeGreaterThan(0);
});

it("validates limits in settings and both relay modes", () => {
  const settings = settingsDefinition.POST.requestSchema;
  const executionContexts =
    streamDefinition.POST.requestSchema.shape.executionContext;
  expect(settings.safeParse({}).success).toBe(true);
  for (const turnStepLimit of [4, 5.5, 501]) {
    expect(settings.safeParse({ turnStepLimit }).success).toBe(false);
    expect(
      executionContexts.safeParse({
        mode: "relay",
        instanceId: "peer",
        threadMirrorMode: "off",
        turnStepLimit,
      }).success,
    ).toBe(false);
  }
  for (const turnStepLimit of [5, 500]) {
    expect(settings.parse({ turnStepLimit }).turnStepLimit).toBe(turnStepLimit);
    expect(
      executionContexts.parse({
        mode: "inference-provider",
        instanceId: "peer",
        turnStepLimit,
      }),
    ).toMatchObject({ turnStepLimit });
    expect(
      executionContexts.parse({
        mode: "relay",
        instanceId: "peer",
        threadMirrorMode: "off",
        turnStepLimit,
      }),
    ).toMatchObject({ turnStepLimit });
  }
});

it("carries the completed tool result into a typed continuation", async () => {
  const threadId = crypto.randomUUID();
  const toolId = crypto.randomUUID();
  const pauseId = crypto.randomUUID();
  const prompt = await toAiSdkMessages(
    [
      buildSseMessageRow({
        id: toolId,
        threadId,
        role: ChatMessageRole.TOOL,
        metadata: {
          toolCall: {
            toolCallId: "fixture-call",
            toolName: "fixture_tool",
            args: {},
            result: { checkpoint: "finished the first part" },
          },
        },
      }),
      buildSseMessageRow({
        id: pauseId,
        threadId,
        parentId: toolId,
        role: ChatMessageRole.ERROR,
        errorType: StreamErrorType.TURN_STEP_LIMIT,
        metadata: { turnStepLimit: 5 },
        content: t("info.turnStepLimit", { steps: "5" }),
      }),
      buildSseMessageRow({
        id: crypto.randomUUID(),
        threadId,
        parentId: pauseId,
        role: ChatMessageRole.USER,
        content: "continue",
      }),
    ],
    createEndpointLogger(false, locale),
    "UTC",
    DefaultFolderId.INCOGNITO,
    undefined,
    false,
    rootlessToolExecutionContext(),
  );

  expect(prompt.find((message) => message.role === "tool")).toMatchObject({
    content: [{ type: "tool-result", toolCallId: "fixture-call" }],
  });
  expect(JSON.stringify(prompt)).toContain("finished the first part");
  expect(prompt.at(-1)).toMatchObject({
    role: "user",
    content: [{ type: "text", text: "continue" }],
  });
});

it("preserves the pause count on valid history and tolerates malformed metadata", () => {
  expect(messageMetadataSchema.parse({ turnStepLimit: 75 }).turnStepLimit).toBe(
    75,
  );
  expect(
    messageMetadataSchema.parse({ turnStepLimit: "75" }).turnStepLimit,
  ).toBeUndefined();
});

it.each([
  ["en-US", "Continue"],
  ["de-DE", "Mach hier weiter"],
  ["pl-PL", "Kontynuuj"],
  ["fr-FR", "Continue"],
  ["it-IT", "Continua"],
  ["es-ES", "Continúa"],
  ["sk-SK", "Pokračuj"],
] as const)(
  "renders the pause and settings keys in %s",
  (language, continueWord) => {
    const { t: streamT } = scopedTranslation.scopedT(language);
    const { t: settingsT } = settingsTranslation.scopedT(language);
    const notice = streamT("info.turnStepLimit", { steps: "75" });
    expect(notice).toContain("75");
    expect(notice).toContain(continueWord);
    expect(notice).not.toContain("{{");
    expect(streamT("info.raiseTurnStepLimit")).not.toContain("info.");
    expect(settingsT("post.turnStepLimit.label")).not.toContain("post.");
    if (language !== locale) {
      expect(notice).not.toBe(t("info.turnStepLimit", { steps: "75" }));
      expect(streamT("info.raiseTurnStepLimit")).not.toBe(
        t("info.raiseTurnStepLimit"),
      );
    }
  },
);

it("runs to the step limit when the credit limit is 0 (no limit)", async () => {
  const { loop, replay, notice } = makeToolLoop({
    turnStepLimit: 5,
    turnCreditLimit: 0,
    creditBalance: 100_000,
    toolFinishReason: "stop",
  });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(5);
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({ errorType: StreamErrorType.TURN_STEP_LIMIT }),
  );
});

it("applies raised turn credit and step limits mid-turn without restarting", async () => {
  const unlimited = makeToolLoop({ turnStepLimit: 5, creditBalance: 100_000 });
  await unlimited.loop.run();
  const perStep =
    TokenAccumulator.spentCredits(
      unlimited.loop.p.ctx,
      unlimited.loop.p.modelConfig,
    ) / 5;
  expect(perStep).toBeGreaterThan(0);
  mock.restore();

  // Start with a credit limit of 3.5 steps and a step limit of 3 (the answer
  // would be step 3), then save unlimited credits (0) and step limit 5 after
  // the second step.
  let savedLimits = { turnStepLimit: 3, turnCreditLimit: perStep * 3.5 };
  let refreshCalls = 0;
  const { loop, replay, execute, notice } = makeToolLoop({
    turnStepLimit: savedLimits.turnStepLimit,
    turnCreditLimit: savedLimits.turnCreditLimit,
    refreshTurnLimits: async () => {
      refreshCalls += 1;
      if (refreshCalls >= 2) {
        savedLimits = { turnStepLimit: 5, turnCreditLimit: 0 };
      }
      return savedLimits;
    },
    creditBalance: 100_000,
    toolFinishReason: "stop",
  });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(5);
  expect(execute).toHaveBeenCalledTimes(4);
  expect(notice).toHaveBeenCalledTimes(1);
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({
      errorType: StreamErrorType.TURN_STEP_LIMIT,
      turnStepLimit: 5,
    }),
  );
});

it("runs repeated identical tool calls until the turn's own step limit, then answers", async () => {
  const { loop, replay, execute, notice, requestBodies } = makeToolLoop({
    turnStepLimit: 8,
    creditBalance: 100_000,
  });
  execute.mockImplementation(async () => "same result");

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(8);
  expect(execute).toHaveBeenCalledTimes(7);
  expect(loop.p.ctx.turnHasAnswerText).toBe(true);
  expect(requestBodies.join("")).not.toContain("identical arguments");
  expect(notice).toHaveBeenCalledTimes(1);
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({ errorType: StreamErrorType.TURN_STEP_LIMIT }),
  );
});

it("applies a lowered turn credit limit mid-turn", async () => {
  const unlimited = makeToolLoop({ turnStepLimit: 5, creditBalance: 100_000 });
  await unlimited.loop.run();
  const perStep =
    TokenAccumulator.spentCredits(
      unlimited.loop.p.ctx,
      unlimited.loop.p.modelConfig,
    ) / 5;
  expect(perStep).toBeGreaterThan(0);
  mock.restore();

  // Start unlimited (0), then lower the credit limit to 1.5 steps before step 2 finishes.
  let refreshCalls = 0;
  const loweredLimit = perStep * 1.5;
  const { loop, replay, notice } = makeToolLoop({
    turnStepLimit: 5,
    turnCreditLimit: 0,
    refreshTurnLimits: async () => {
      refreshCalls += 1;
      return refreshCalls >= 2
        ? { turnStepLimit: 5, turnCreditLimit: loweredLimit }
        : { turnStepLimit: 5, turnCreditLimit: 0 };
    },
    creditBalance: 100_000,
    toolFinishReason: "stop",
  });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(2);
  expect(notice).toHaveBeenCalledTimes(1);
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({
      errorType: StreamErrorType.TURN_CREDIT_LIMIT,
    }),
  );
});

// A document cut at the output limit mid tool call (prod 2026-12-08: GLM 5.3
// Uncensored steps of exactly 16,384 tokens re-sending the same cortex-write).
const CUT_DOCUMENT =
  '{"content": "# Chapter One\\n\\nTHE-CUT-PAYLOAD rain fell on the';

it("returns a corrective validation error without echoing malformed arguments", async () => {
  const { loop, replay, execute, requestBodies } = makeToolLoop({
    turnStepLimit: 5,
    creditBalance: 100_000,
    recording: [
      {
        toolName: "fixture_tool",
        args: CUT_DOCUMENT,
      },
    ],
  });

  await loop.run();

  expect(replay).toHaveBeenCalledTimes(2);
  expect(execute).not.toHaveBeenCalled();
  expect(requestBodies[1]).toContain(
    "The tool did not run because its arguments failed validation.",
  );
  expect(requestBodies[1]).toContain(
    "Correct the arguments using the tool schema",
  );
  expect(requestBodies[1]).not.toContain("THE-CUT-PAYLOAD");
});

it("tells the model its tool call was cut at the output limit instead of a parse error", async () => {
  const { loop, replay, execute, notice, requestBodies } = makeToolLoop({
    turnStepLimit: 5,
    creditBalance: 100_000,
    recording: [
      {
        toolName: "fixture_tool",
        args: CUT_DOCUMENT,
        finishReason: "length",
        completionTokens: 16_384,
      },
    ],
  });

  await loop.run();

  // Step 2 is the model's answer after reading the note: no pause.
  expect(replay).toHaveBeenCalledTimes(2);
  expect(execute).not.toHaveBeenCalled();
  const retry = requestBodies[1] ?? "";
  expect(retry).toContain("was cut off");
  expect(retry).toContain("output limit of 16,384 tokens");
  expect(retry).toContain("Split the work into several smaller calls");
  // Neither the cut arguments nor the SDK's parse error ride the next prompt.
  expect(retry).not.toContain("THE-CUT-PAYLOAD");
  expect(retry).not.toContain("Invalid input for tool");
  expect(notice).not.toHaveBeenCalledWith(
    expect.objectContaining({
      errorType: StreamErrorType.TURN_TRUNCATED_TOOL_CALL,
    }),
  );
});

it("pauses the turn when the same tool call is cut at the output limit twice in a row", async () => {
  const cut = {
    toolName: "fixture_tool",
    args: CUT_DOCUMENT,
    finishReason: "length" as const,
    completionTokens: 16_384,
  };
  const { loop, replay, execute, notice, deduction, requestBodies } =
    makeToolLoop({
      turnStepLimit: 5,
      creditBalance: 100_000,
      recording: [cut, cut, cut, cut, cut],
    });

  await loop.run();

  // Two cut steps, then a text-only answer and the pause: not five full
  // output limits.
  expect(replay).toHaveBeenCalledTimes(3);
  expect(execute).not.toHaveBeenCalled();
  expect(requestBodies.at(-1)).toContain('"tool_choice":"none"');
  expect(requestBodies.at(-1)).toContain("cut off at the output limit");
  expect(loop.p.ctx.turnHasAnswerText).toBe(true);
  expect(notice).toHaveBeenCalledTimes(1);
  expect(notice).toHaveBeenCalledWith(
    expect.objectContaining({
      errorType: StreamErrorType.TURN_TRUNCATED_TOOL_CALL,
      content: t("info.truncatedToolCall", { tool: "fixture_tool" }),
    }),
  );
  // The provider produced (and billed) both steps: they are charged, once.
  expect(deduction).toHaveBeenCalledTimes(1);
  expect(deduction.mock.calls[0][0].amount).toBeGreaterThan(0);
});

it("explains how to write a long cortex document in parts", () => {
  const target = truncatedCallTarget(
    "execute-tool",
    '{"toolName": "cortex-write", "input": {"path": "/documents/a.md", "content": "# A',
  );
  expect(target).toBe("cortex-write");
  const note = truncatedToolCallNote(target, 16_384);
  expect(note).toContain("output limit of 16,384 tokens");
  expect(note).toContain("cortex-edit");
  expect(note).not.toContain("—");
  expect(truncatedToolCallNote("web-search", null)).not.toContain("cortex");
});

it("validates the per-turn credit limit in settings and both relay modes", () => {
  const settings = settingsDefinition.POST.requestSchema;
  const executionContexts =
    streamDefinition.POST.requestSchema.shape.executionContext;
  for (const turnCreditLimit of [-1, 2.5, 100_001]) {
    expect(settings.safeParse({ turnCreditLimit }).success).toBe(false);
    expect(
      executionContexts.safeParse({
        mode: "relay",
        instanceId: "peer",
        threadMirrorMode: "off",
        turnCreditLimit,
      }).success,
    ).toBe(false);
  }
  for (const turnCreditLimit of [0, 50, 100_000]) {
    expect(settings.parse({ turnCreditLimit }).turnCreditLimit).toBe(
      turnCreditLimit,
    );
    expect(
      executionContexts.parse({
        mode: "inference-provider",
        instanceId: "peer",
        turnCreditLimit,
      }),
    ).toMatchObject({ turnCreditLimit });
  }
  expect(
    messageMetadataSchema.parse({ turnCreditLimit: { limit: 50, used: 51.2 } })
      .turnCreditLimit,
  ).toEqual({ limit: 50, used: 51.2 });
  expect(
    messageMetadataSchema.parse({ turnCreditLimit: { limit: "50" } })
      .turnCreditLimit,
  ).toBeUndefined();
});

it.each([
  ["en-US", "Continue"],
  ["de-DE", "Mach hier weiter"],
  ["pl-PL", "Kontynuuj"],
  ["fr-FR", "Continue"],
  ["it-IT", "Continua"],
  ["es-ES", "Continúa"],
  ["sk-SK", "Pokračuj"],
] as const)(
  "renders the credit-limit and truncated-call pauses in %s",
  (language, continueWord) => {
    const { t: streamT } = scopedTranslation.scopedT(language);
    const { t: settingsT } = settingsTranslation.scopedT(language);
    const credit = streamT("info.turnCreditLimit", {
      used: "51.2",
      limit: "50",
    });
    const truncated = streamT("info.truncatedToolCall", {
      tool: "cortex-write",
    });
    expect(truncated).toContain("cortex-write");
    for (const notice of [credit, truncated]) {
      expect(notice).toContain(continueWord);
      expect(notice).not.toContain("{{");
      expect(notice).not.toContain("—");
    }
    expect(credit).toContain("51.2");
    expect(streamT("info.raiseTurnCreditLimit")).not.toContain("info.");
    expect(settingsT("post.turnCreditLimit.label")).not.toContain("post.");
    expect(settingsT("post.turnCreditLimit.noLimit")).not.toContain("post.");
    if (language !== locale) {
      expect(credit).not.toBe(
        t("info.turnCreditLimit", { used: "51.2", limit: "50" }),
      );
    }
  },
);

it("sends high reasoning effort on OpenUncensored's flagship GLM route", async () => {
  const modelConfig = chatModelOptionsPool.find(
    (candidate) =>
      candidate.id === ChatModelId.GLM_5_3_UNCENSORED &&
      candidate.apiProvider === ApiProvider.OPENUNCENSORED,
  );
  if (!modelConfig) {
    expect.unreachable("missing OpenUncensored GLM 5.3 route");
  }
  const { loop, notice, requestBodies } = makeToolLoop({
    modelConfig,
    creditBalance: 100_000,
    finalAnswerAfter: 1,
  });

  await loop.run();

  expect(requestBodies).toHaveLength(1);
  expect(JSON.parse(requestBodies[0] ?? "{}")).toMatchObject({
    model: "glm-5.3-uncensored",
    reasoning_effort: "high",
  });
  expect(notice).not.toHaveBeenCalled();
});

it("gives a free reply with few credits the full output limit and its usual effort (5kXJAHw0mNyK7L9i, yOGZU_Vz2yql6HBV)", async () => {
  const cases = [
    {
      modelId: ChatModelId.GLM_5_3_UNCENSORED,
      provider: ApiProvider.OPENUNCENSORED,
      creditBalance: 2,
      expected: { model: "glm-5.3-uncensored", reasoning_effort: "high" },
    },
    {
      modelId: ChatModelId.GEMINI_4_NEON,
      provider: ApiProvider.NANO_GPT,
      creditBalance: 10,
      expected: { model: "google/gemini-4-neon" },
    },
    {
      modelId: ChatModelId.KIMI_K3,
      provider: ApiProvider.OPENROUTER,
      creditBalance: 10,
      expected: { model: "moonshotai/kimi-k3" },
    },
  ] as const;

  for (const entry of cases) {
    const modelConfig = chatModelOptionsPool.find(
      (candidate) =>
        candidate.id === entry.modelId &&
        candidate.apiProvider === entry.provider,
    );
    if (!modelConfig) {
      expect.unreachable(`missing ${entry.provider}:${entry.modelId} route`);
    }
    const { loop, notice, replay, requestBodies } = makeToolLoop({
      modelConfig,
      creditBalance: entry.creditBalance,
      finalAnswerAfter: 1,
    });
    if (entry.provider === ApiProvider.OPENROUTER) {
      const router = createOpenRouter({
        apiKey: "fixture",
        fetch: Object.assign(
          async (
            input: RequestInfo | URL,
            init?: RequestInit,
          ): Promise<Response> =>
            new Response((await replay(input, init)).body, {
              headers: { "content-type": "text/event-stream" },
            }),
          { preconnect: fetch.preconnect },
        ),
      });
      loop.p.provider = {
        chat: (modelId): ReturnType<typeof router.chat> => router.chat(modelId),
      };
    }
    loop.p.freeTierReservationId = crypto.randomUUID();

    await loop.run();

    expect(requestBodies).toHaveLength(1);
    const body = JSON.parse(requestBodies[0] ?? "{}");
    expect(body).toMatchObject(entry.expected);
    expect(body.max_tokens).toBe(modelConfig.maxOutputTokens);
    expect(notice).not.toHaveBeenCalled();
  }
});

it("reserves for the host it pins when the host costs more than the listed OpenUncensored route", async () => {
  const modelConfig = chatModelOptionsPool.find(
    (candidate) =>
      candidate.id === ChatModelId.GLM_5_3_UNCENSORED &&
      candidate.apiProvider === ApiProvider.OPENUNCENSORED,
  );
  if (!modelConfig) {
    expect.unreachable("missing OpenUncensored GLM 5.3 route");
  }
  const creditBalance = 5.2;
  const promptTokens = 12_000;
  const { loop, notice, replay, requestBodies, reserve } = makeToolLoop({
    modelConfig,
    creditBalance,
    finalAnswerAfter: 1,
  });
  const tariff = {
    input_per_mtok: 1.2,
    output_per_mtok: 3,
    cache_read_per_mtok: 0.3,
  };
  const catalog = mock(async (): Promise<Response> =>
    Response.json({
      id: modelConfig.providerModel,
      providers: [
        { name: "priced-fixture", status: "online", pricing: tariff },
      ],
    }),
  );
  loop.p.provider = createOpenUncensored(
    loop.p.logger,
    Object.assign(replay, { preconnect: fetch.preconnect }),
    undefined,
    modelConfig,
    Object.assign(catalog, { preconnect: fetch.preconnect }),
  );
  loop.p.messages = [
    { role: "user", content: "prompt ".repeat(promptTokens / 2) },
  ];
  loop.p.tools = undefined;

  await loop.run();

  expect(notice).not.toHaveBeenCalled();
  expect(catalog).toHaveBeenCalledTimes(1);
  expect(requestBodies).toHaveLength(1);
  const request = z
    .object({ max_tokens: z.number(), routing: z.json() })
    .parse(JSON.parse(requestBodies[0] ?? "{}"));
  expect(request.routing).toEqual({
    only: ["priced-fixture"],
    allow_fallbacks: false,
  });
  // The wallet never caps the output: the route's full limit goes out, even
  // though it could cost more than the balance at this host.
  expect<number | undefined>(request.max_tokens).toBe(
    modelConfig.maxOutputTokens,
  );
  expect(hostCharge(loop, request.max_tokens, tariff)).toBeGreaterThan(
    creditBalance,
  );
  // The gate (input plus a usual answer) is priced at the pinned host, as
  // its invoices are: without the settlement buffer.
  expect(reserve).toHaveBeenCalledTimes(1);
  expect(reserve.mock.calls[0]?.[0].minimum).toBeGreaterThanOrEqual(
    hostCharge(loop, usualOutputTokens(modelConfig), tariff) /
      OPENUNCENSORED_SETTLEMENT_MULTIPLIER -
      1e-4,
  );
  expect(reserve.mock.calls[0]?.[0].desired).toBeLessThanOrEqual(creditBalance);
});

it.each([
  {
    routingPath: "pins the cheapest priced host",
    hasCacheTariffs: true,
  },
  {
    routingPath: "leaves host choice to OpenUncensored without cache tariffs",
    hasCacheTariffs: false,
  },
])(
  "reserves at the serving ceiling when DeepSeek $routingPath",
  async ({ hasCacheTariffs }) => {
    // Prod 2026-12-07 (A0f3rtLMSMghSsnE): the router served a DeepSeek V4.1
    // Flash call listed at $0.12/$0.45 from a $0.28/$1.12 host; the cap at the
    // listed price let a 1.1-credit wallet run up a 1.7-credit charge.
    const modelConfig = {
      ...getChatModelById(ChatModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED),
      apiProvider: ApiProvider.OPENUNCENSORED,
      providerModel: "deepseek-v4.1-flash-uncensored",
      nativeTools: undefined,
      inputs: ["text"],
      creditCost: calculateCreditCost,
      inputTokenCost: 0.27,
      outputTokenCost: 0.95,
      cacheReadTokenCost: 0.06,
    } satisfies ChatModelOption;
    const creditBalance = 1.1;
    const promptTokens = 12_000;
    const { loop, notice, replay, requestBodies, reserve } = makeToolLoop({
      modelConfig,
      creditBalance,
      finalAnswerAfter: 1,
    });
    const pricey = {
      input_per_mtok: 0.28,
      output_per_mtok: 1.12,
      cache_read_per_mtok: hasCacheTariffs ? 0.007 : undefined,
    };
    const catalog = mock(async (): Promise<Response> =>
      Response.json({
        id: modelConfig.providerModel,
        providers: [
          { name: "pricey-fixture", status: "online", pricing: pricey },
          {
            name: "cheap-fixture",
            status: "online",
            pricing: {
              input_per_mtok: 0.12,
              output_per_mtok: 0.45,
              cache_read_per_mtok: hasCacheTariffs ? 0.025 : undefined,
            },
          },
          // The router does not send calls to a host it lists offline.
          {
            name: "offline-fixture",
            status: "offline",
            pricing: {
              input_per_mtok: 5,
              output_per_mtok: 20,
              cache_read_per_mtok: 1,
            },
          },
        ],
      }),
    );
    loop.p.provider = createOpenUncensored(
      loop.p.logger,
      Object.assign(replay, { preconnect: fetch.preconnect }),
      undefined,
      modelConfig,
      Object.assign(catalog, { preconnect: fetch.preconnect }),
    );
    loop.p.messages = [
      { role: "user", content: "prompt ".repeat(promptTokens / 2) },
    ];
    loop.p.tools = undefined;

    await loop.run();

    expect(notice).not.toHaveBeenCalled();
    expect(catalog).toHaveBeenCalledTimes(1);
    expect(requestBodies).toHaveLength(1);
    const request = z
      .object({ max_tokens: z.number(), routing: z.json().optional() })
      .parse(JSON.parse(requestBodies[0] ?? "{}"));
    if (hasCacheTariffs) {
      expect(request.routing).toEqual({
        only: ["cheap-fixture"],
        allow_fallbacks: false,
      });
    } else {
      expect(request.routing).toBeUndefined();
    }
    expect<number | undefined>(request.max_tokens).toBe(
      modelConfig.maxOutputTokens,
    );
    expect(hostCharge(loop, request.max_tokens, pricey)).toBeGreaterThan(
      creditBalance,
    );
    // Admission uses the serving ceiling before dispatch chooses a host.
    expect(reserve).toHaveBeenCalledTimes(1);
    expect(reserve.mock.calls[0]?.[0].minimum).toBeGreaterThanOrEqual(
      hostCharge(loop, usualOutputTokens(modelConfig), pricey) /
      OPENUNCENSORED_SETTLEMENT_MULTIPLIER -
      1e-4,
    );
    expect(reserve.mock.calls[0]?.[0].desired).toBeLessThanOrEqual(creditBalance);
  },
);

/** Credits one OpenUncensored call costs at `host` with the loop's own prompt estimate. */
function hostCharge(
  loop: StreamLoop,
  outputTokens: number,
  host: { input_per_mtok: number; output_per_mtok: number },
): number {
  const inputTokens = estimateInputTokens(
    loop.p.messages,
    loop.p.systemPrompt,
    loop.p.tools,
  );
  return upstreamCostToCredits(
    ((inputTokens * host.input_per_mtok + outputTokens * host.output_per_mtok) *
      OPENUNCENSORED_SETTLEMENT_MULTIPLIER) /
      1_000_000,
  );
}

it.each([
  { headless: false, relayReceiver: false, expectedEffort: "high" },
  { headless: true, relayReceiver: true, expectedEffort: "high" },
  { headless: true, relayReceiver: false, expectedEffort: undefined },
])(
  "sets GLM Flash reasoning effort for headless=$headless relay=$relayReceiver",
  async ({ headless, relayReceiver, expectedEffort }) => {
    const modelConfig = historicalOpenUncensoredGlmFlash;
    const { loop, notice, requestBodies } = makeToolLoop({
      modelConfig,
      creditBalance: 100_000,
      finalAnswerAfter: 1,
    });
    loop.p.toolExecutionContext.headless = headless;
    loop.p.toolExecutionContext.relayReceiver = relayReceiver;

    await loop.run();

    expect(requestBodies).toHaveLength(1);
    const request = JSON.parse(requestBodies[0] ?? "{}");
    expect(request).toMatchObject({ model: "glm-5.3-flash-uncensored" });
    if (expectedEffort) {
      expect(request).toMatchObject({ reasoning_effort: expectedEffort });
    } else {
      expect(request).not.toHaveProperty("reasoning_effort");
    }
    expect(notice).not.toHaveBeenCalled();
  },
);

// Prod 2026-12-08 10:18-10:24 UTC: GLM 5.3 Uncensored on OpenUncensored sent
// no max_tokens; host uncensuredai cut three cortex-write tool calls at its
// 16,384 default. Every step now carries the route's own full output limit.
it.each([
  [
    ApiProvider.OPENUNCENSORED,
    ChatModelId.GLM_5_3_UNCENSORED,
    "glm-5.3-uncensored",
    131_072,
  ],
  [
    ApiProvider.NANO_GPT,
    ChatModelId.GLM_5_3_UNCENSORED,
    "z-ai/glm-5.3-uncensored",
    131_072,
  ],
  [
    ApiProvider.VENICE_AI,
    ChatModelId.GLM_5_3_FLASH_UNCENSORED,
    "glm-5-3-flash-uncensored",
    131_072,
  ],
  [
    ApiProvider.NANO_GPT,
    ChatModelId.QWEN_4_35B_UNCENSORED,
    "qwen/qwen4-35b-a3b-uncensored",
    32_768,
  ],
] as const)(
  "sends the route's full output limit on every step (%s %s)",
  async (apiProvider, id, providerModel, expected) => {
    const modelConfig = chatModelOptionsPool.find(
      (option) =>
        option.id === id &&
        option.apiProvider === apiProvider &&
        option.providerModel === providerModel,
    );
    if (!modelConfig) {
      expect.unreachable(`missing ${apiProvider} ${providerModel} route`);
    }
    const { loop, requestBodies } = makeToolLoop({
      modelConfig,
      creditBalance: 100_000,
      finalAnswerAfter: 3,
    });

    await loop.run();

    expect(requestBodies).toHaveLength(3);
    for (const body of requestBodies) {
      const request = z
        .object({ max_tokens: z.number() })
        .parse(JSON.parse(body));
      expect(request.max_tokens).toBe(expected);
      expect(request.max_tokens).toBeGreaterThan(16_384);
    }
  },
);

/** Both Obliteratus routes on one replay; `nanoGPT` false leaves Venice alone. */
async function stubObliteratusRoutes(nanoGPT: boolean): Promise<void> {
  const available = await getEnvAvailability();
  spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
    ...available,
    veniceAI: true,
    nanoGPT,
  });
}

it.each([
  ["after reasoning", "I should explain the result clearly.", 388],
  // Prod n2JStfd_lW6WxvB9: GLM 5.3 Flash on Venice, no text and no reasoning.
  ["with nothing at all", undefined, 0],
])(
  "asks the model's next route for the answer when a route stops %s",
  async (...[, reasoning, reasoningTokens]) => {
    // Prod 2026-12-23 (H4g9I5BKynq7WET3 / n2JStfd_lW6WxvB9): Obliteratus on
    // Venice ended with finishReason "stop", reasoning tokens, and 0 content.
    const veniceObliteratus = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.KIMI_K3_1_PRO_OBLITERATUS &&
        option.apiProvider === ApiProvider.VENICE_AI,
    );
    if (!veniceObliteratus) {
      expect.unreachable("missing Venice Kimi K3.1 Pro Obliteratus route");
    }
    const { loop, replay, requestBodies, warnings } = makeRenameReplay(
      [
        {
          finalAnswer: [],
          reasoning,
          reasoningTokens,
          args: {},
        },
        {
          finalAnswer: ["Here is the visible answer."],
          args: {},
        },
      ],
      false,
      veniceObliteratus,
    );
    await stubObliteratusRoutes(true);
    const { provider } = loop.p;
    const routed = spyOn(
      ProviderFactory,
      "getProviderForModel",
    ).mockReturnValue(provider);

    await loop.run();

    expect(routed).toHaveBeenCalledTimes(1);
    expect(
      requestBodies.map(
        (body) => z.object({ model: z.string() }).parse(JSON.parse(body)).model,
      ),
    ).toEqual([
      "obliteratus-kimi-k3-1-pro",
      "obliteratus/kimi-k3.1-pro-obliterated",
    ]);
    expect(loop.p.modelConfig.apiProvider).toBe(ApiProvider.NANO_GPT);
    expect(
      warnings.mock.calls.filter(
        ([message]) =>
          message === "[AI Stream] Route ended the turn without an answer",
      ),
    ).toEqual([
      [
        expect.any(String),
        expect.objectContaining({
          apiProvider: ApiProvider.VENICE_AI,
          providerModel: "obliteratus-kimi-k3-1-pro",
          recovered: true,
          answerRoute: {
            apiProvider: ApiProvider.NANO_GPT,
            providerModel: "obliteratus/kimi-k3.1-pro-obliterated",
          },
          occurrenceEvidence: {
            runId: null,
            apiProvider: ApiProvider.VENICE_AI,
            providerModel: "obliteratus-kimi-k3-1-pro",
            providerRequestId: "fixture-1",
            finishReason: "stop",
            reasoningTokens,
            outputTokens: expect.any(Number),
            streamedOutputChars: expect.any(Number),
            recovered: true,
            answerApiProvider: ApiProvider.NANO_GPT,
            answerProviderModel: "obliteratus/kimi-k3.1-pro-obliterated",
            answerProviderRequestId: "fixture-2",
          },
        }),
      ],
    ]);

    expect(
      warnings.mock.calls.filter(
        ([message]) => message === "[AI Stream] Turn ended without answer text",
      ),
    ).toEqual([]);
    expect(replay).toHaveBeenCalledTimes(2);
    expect(loop.p.ctx.forcedAnswerStepUsed).toBe(false);
    expect(loop.p.ctx.turnHasAnswerText).toBe(true);
    expect(loop.p.ctx.emptyModelSteps).toBe(1);
    expect(requestBodies[1]).toContain(
      "Your previous response stopped without a visible reply or a tool call",
    );
    const recoveryBody = z
      .object({ tools: z.array(z.json()).optional() })
      .parse(JSON.parse(requestBodies[1] ?? "{}"));
    expect(recoveryBody.tools).toHaveLength(1);
    expect(
      warnings.mock.calls.some(
        ([message]) => message === "[AI Stream] Turn ended without answer text",
      ),
    ).toBe(false);
  },
);

it("lets the turn use its tools after a stop that brought only reasoning", async () => {
  // Bench 2027-01-01: K3.2 Flash on Venice planned a call and stopped. Asked
  // again without tools, it told the person they were switched off, 11 of 11.
  const search = { toolName: "web-search", input: { query: "trip plans" } };
  const { loop, replay, dispatch, requestBodies, warnings } = makeRenameReplay([
    {
      finalAnswer: [],
      reasoning: "I should search for it.",
      reasoningTokens: 359,
      args: {},
    },
    { args: search },
    { finalAnswer: ["Here is what I found."], args: {} },
  ]);
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(3);
  expect(dispatch.mock.calls.map(([data]) => data)).toEqual([
    { ...search, callbackMode: "wait" },
  ]);
  for (const body of requestBodies) {
    expect(body).toContain('"tools":');
    expect(body).not.toContain('"tool_choice":"none"');
  }
  expect(loop.p.ctx.turnHasAnswerText).toBe(true);
  expect(
    warnings.mock.calls.some(
      ([message]) => message === "[AI Stream] Turn ended without answer text",
    ),
  ).toBe(false);
});

it.each([
  ["the run's last step", { maxToolCalls: 2 }],
  ["the person's last step", { turnStepLimit: 2 }],
])("asks for the answer only when the retry is %s", async (...[, limits]) => {
  const { loop, replay, requestBodies } = makeRenameReplay([
    {
      finalAnswer: [],
      reasoning: "I should search for it.",
      reasoningTokens: 359,
      args: {},
    },
    { finalAnswer: ["Here is the visible answer."], args: {} },
  ]);
  Object.assign(loop.p, limits);
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(2);
  expect(requestBodies[1]).not.toContain('"tools":');
  expect(requestBodies[1]).toContain(
    "Your previous response stopped without any visible reply",
  );
  expect(loop.p.ctx.turnHasAnswerText).toBe(true);
});

it("counts the steps before the retry towards the step limit", async () => {
  const search = { toolName: "web-search", input: { query: "trip plans" } };
  const { loop, replay, requestBodies } = makeRenameReplay([
    { finalAnswer: [], reasoning: "First.", reasoningTokens: 9, args: {} },
    { args: search },
    { finalAnswer: ["Here is what I found."], args: {} },
  ]);
  loop.p.turnStepLimit = 3;
  await loop.run();
  expect(replay).toHaveBeenCalledTimes(3);
  expect(requestBodies[2]).toContain('"tool_choice":"none"');
});

it("stops after one reasoning-only recovery attempt and does not retry length stops", async () => {
  const veniceObliteratus = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.KIMI_K3_1_PRO_OBLITERATUS &&
      option.apiProvider === ApiProvider.VENICE_AI,
  );
  if (!veniceObliteratus) {
    expect.unreachable("missing Venice Kimi K3.1 Pro Obliteratus route");
  }
  const repeated = makeRenameReplay(
    [
      {
        finalAnswer: [],
        reasoning: "First thought.",
        reasoningTokens: 120,
        args: {},
      },
      {
        finalAnswer: [],
        reasoning: "Second thought without answer.",
        reasoningTokens: 80,
        args: {},
      },
    ],
    false,
    veniceObliteratus,
  );
  await stubObliteratusRoutes(false);
  await repeated.loop.run();
  // No other route: the same one is asked once more, and the turn's own row reports it.
  expect(repeated.loop.p.modelConfig.apiProvider).toBe(ApiProvider.VENICE_AI);
  expect(repeated.replay).toHaveBeenCalledTimes(2);
  expect(repeated.loop.p.ctx.forcedAnswerStepUsed).toBe(false);
  expect(
    repeated.warnings.mock.calls.some(
      ([message]) => message === "[AI Stream] Turn ended without answer text",
    ),
  ).toBe(true);

  const lengthStop = makeRenameReplay(
    [
      {
        finalAnswer: [],
        reasoning: "Ran out of output tokens.",
        reasoningTokens: 2500,
        finishReason: "length",
        args: {},
      },
    ],
    false,
    veniceObliteratus,
  );
  await lengthStop.loop.run();
  expect(lengthStop.replay).toHaveBeenCalledTimes(1);
  expect(lengthStop.loop.p.ctx.forcedAnswerStepUsed).toBe(false);
});
