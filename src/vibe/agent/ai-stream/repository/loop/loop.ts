/**
 * StreamLoop — THE agent loop. One class instance per stream owns the whole
 * AI SDK lifecycle: streamText configuration (stopWhen / prepareStep /
 * onStepFinish), the fullStream part pump, abort handling, token accounting,
 * and completion.
 *
 * Design: the loop is a single stateful object instead of a dozen static
 * handler classes threading 15-param objects. Per-step state that used to be
 * closure variables (lastStepInputTokens, tokenAccumulator, watchdog) are
 * instance fields; the prepareStep pipeline (mid-stream compacting → wakeUp
 * injection → queued-message injection → cortex refresh) lives in
 * loop/steps.ts. Part-type processing lives in onPart() which dispatches over
 * part types to per-part handlers in loop/{text,media,tool}-parts.ts; abort +
 * completion live in loop/finalize.ts. The handlers share the loop's mutable
 * instance state via the StreamLoopState facade (loop/state.ts) — this class
 * implements it and passes itself as the state argument. toolExecutionContext
 * remains the shared state store readable by the registry and the
 * orchestrator (index.ts).
 */

import "server-only";

import type {
  GeneratedFile,
  GenerateTextEndEvent,
  JSONValue,
  LanguageModel,
  ModelMessage,
  ProviderMetadata,
  StepResult,
  StopCondition,
  SystemModelMessage,
  TextStreamPart,
  ToolSet,
} from "ai";
import {
  APICallError,
  InvalidToolInputError,
  NoOutputGeneratedError,
  RetryError,
  streamText as aiStreamText,
} from "ai";
import { hasSomeoneToAsk } from "next-vibe/core/execution-context";
import { errorResponseSchema } from "next-vibe/core/route/error-response.schema";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { WidgetDataSchema } from "next-vibe/core/utils/json";
import {
  CallbackMode,
  EXECUTE_TOOL_ALIAS,
} from "next-vibe/execute-tool/constants";
import {
  isAgentAccessSuspended,
  watchForAccessRevocation,
} from "next-vibe/identity/auth/account-access";
import { scopedTranslation as authTranslation } from "next-vibe/identity/auth/i18n";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { isDrainRequested } from "next-vibe/platforms/web/drain";

import { scopedTranslation as publicCapTranslation } from "@/credits/public-cap/i18n";
import { PublicCapRepository } from "@/credits/public-cap/repository";
import { CREDIT_HOLD_KEEPALIVE_MS } from "@/credits/repository";
import { formatCreditAmount, formatCreditPrice } from "@/products/credit-money";

import { ChatMessageRole } from "../../../chat/enum";
import { DEFAULT_TURN_STEP_LIMIT } from "../../../chat/settings/constants";
import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import { ApiProvider, calculateCreditCost } from "../../../models/models";
import { type ChatModelOption, settlesOnWireReceipt } from "../../models";
import {
  nanoGptRouteFailoverCredits,
  nanoGptRouteFailoversStarted,
  takeNanoGptRouteFailoverCharges,
} from "../../providers/nano-gpt/nano-gpt";
import { checkNativeTurnAdmission } from "../../providers/native-agent/billing/native-admission";
import { takeNativeWireCharge } from "../../providers/native-agent/billing/native-run-meter";
import { NativeGatewayPump } from "../../providers/native-agent/gateway-pump";
import {
  ATTEMPT_REPLACE_HEADER,
  ATTEMPT_REPLACED_MARKER_KEY,
  attemptReplacedMarkerSchema,
  MALFORMED_TOOL_CALL_RETRY_RULE,
  PROVIDER_BUSY_RETRY_RULE,
  ROUTE_FAILOVER_RULE,
  UPSTREAM_BODY_READ_RETRY_RULE,
} from "../../providers/openrouter/replacement-attempts";
import {
  getOpenUncensoredBudgetModel,
  type OpenUncensoredCharge,
  openUncensoredRouteFailoverCredits,
  takeOpenUncensoredCharge,
} from "../../providers/openuncensored/openuncensored";
import type { RouteFailoverCharge } from "../../providers/routing/route-failover";
import {
  activeProviderAccountHold,
  activeProviderFamilyHold,
  activeProviderModelHold,
} from "../../providers/routing/route-stall-breaker";
import { openCancellableStreamReader } from "../../providers/wire/cancellable-reader";
import { readThoughtSignature } from "../../providers/wire/gemini-thought-signature";
import {
  isProviderFailureLogged,
  isProviderRequestFailureLogged,
  takeStreamFailureReceipt,
} from "../../providers/wire/provider-failure-receipt";
import { withSdkImageFileParts } from "../../providers/wire/sdk-image-parts";
import {
  surfaceMissingToolCall,
  toolInputPreviewSchema,
} from "../../providers/wire/tool-call-delta-buffer";
import {
  readNanoGptRouteFailover,
  readNanoGptStreamReceiptId,
} from "../../providers/wire/upstream-cost";
import { createFixtureFetch } from "../../testing/fetch-cache";
import {
  type NativeGrantStop,
  type RequestHoldOutcome,
  TurnCreditHolds,
} from "../billing/credit-holds";
import { minimumInputCredits } from "../billing/input-cost-gate";
import { computeOutputCap, type OutputCap } from "../billing/output-cost-cap";
import {
  estimatedContextOutputRoom,
  stepOutputTokenLimit,
} from "../billing/output-token-limit";
import { estimateStepInputTokens } from "../billing/step-input-estimate";
import { TokenAccumulator } from "../billing/token-accumulator";
import { turnCreditsUsed } from "../billing/turn-meter";
import type { InlineThinkEvent } from "../context/inline-think-splitter";
import { rememberAnnouncedImageLimit } from "../context/media-limits";
import { nameStepMedia } from "../context/step-media-names";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
} from "../context/token-budget";
import {
  liveExecuteToolOutput,
  toolOutputForModel,
} from "../context/tool-output";
import { toolResultCharLimit } from "../context/tool-result-bound";
import { abortInterruptionMessage } from "../errors/abort-message";
import {
  readOpenRouterGenerationId,
  readRawStreamResponseId,
} from "../errors/cut-off-cost";
import {
  upstreamConnectionCodes,
  upstreamHttpAttempt,
} from "../errors/error-utils";
import {
  explicitUpstreamHttpStatus,
  providerErrorTranslationKey,
} from "../errors/provider-error-key";
import { isTransientErrorText } from "../errors/transient";
import { buildSseMessageRow } from "../messages/db-writer/sse-row";
import { settleInterruptedToolMessages } from "../messages/db-writer/tools";
import { ProviderFactory } from "../model-choice/infra";
import {
  hasRouteRefusalFailover,
  isLoggedUncensoredRouteFilter,
  nextRouteAfter,
  nextWiderContextRoute,
  withRouteRefusalFailover,
} from "../model-choice/route-refusal-failover";
import {
  chatReasoningEffort,
  conciseReasoningEffort,
} from "../reasoning-effort";
import {
  AbortReason,
  StreamAbortError,
  StreamErrorType,
} from "../run-state/constants";
import { LocalStreamRuns } from "../run-state/local-stream-runs";
import {
  claimResultToolCallId,
  type PendingToolData,
  QueueRegistry,
  type ToolExecutionContextImpl,
} from "../run-state/stream";
import { modelDispatchControls } from "../tools/execute-tool-args";
import { FallbackToolOutputs } from "../tools/fallback-tool-outputs";
import { extractMediaPrompt, onFilePart } from "../tools/media-parts";
import { searchProgressNote } from "../tools/search-progress";
import { parseToolResultOutput } from "../tools/tool-failure-log";
import {
  answerMissingToolResults,
  findUnansweredToolCalls,
} from "../tools/tool-pairing";
import {
  onToolCall,
  onToolError,
  onToolResult,
  type ToolCallResult,
} from "../tools/tool-parts";
import {
  toolValidationIssues,
  TruncatedToolCalls,
} from "../tools/truncated-tool-calls";
import {
  type ActiveLoopPhase,
  formatPendingToolLabel,
  trackActiveLoop,
} from "./active-loops";
import { reportMissingFileLinks } from "./answer-file-links";
import { ConsumedSteps } from "./consumed-steps";
import { consumerEndLoopStops, endLoopVerdict } from "./end-loop";
import {
  abortReasonAsError,
  accruedModelCreditsForTask,
  billCompletedSteps,
  complete,
  finalizeAssistant,
  runAbortHandler,
} from "./finalize";
import {
  chatSamplingParams,
  classifySdkOutputChunk,
  EMPTY_ANSWER_INSTRUCTIONS,
  endLoopNeedsAnswerStep,
  isAnswerHousekeepingCall,
  isThreadRenameCall,
  needsAnswerRetry,
} from "./helpers";
import {
  isContextOverflowText,
  summarizePromptImages,
  summarizePromptSize,
  summarizePromptToolHistory,
} from "./prompt-size";
import { ReplacedAttempts, stepRequestSettings } from "./replaced-attempts";
import type {
  AssistantPrepResult,
  ServedRouteSwitch,
  StreamLoopParams,
  StreamLoopState,
} from "./state";
import type { FinishedCall } from "./step-outcome";
import {
  onFinishStep,
  onStepFinish,
  prepareStep,
  sanitizeStepMessages,
  type StepReport,
} from "./steps";
import {
  advanceTip,
  ensureAssistantMessage,
  onReasoningDelta,
  onReasoningEnd,
  onReasoningStart,
  onTextDelta,
  type ReasoningProviderMetadata,
} from "./text-parts";
import {
  afterToolStep,
  beforeNextStep,
  estimatedStepCredits,
  expectedStepOutputTokens,
  measuredInputShare,
  type NextStepBudgetFacts,
  stepCredits,
  type TurnLimit,
  type TurnStopReason,
} from "./turn-end";

/** What differs between the tool loop and the text-only answer step. */
interface ModelRunInput {
  model: Exclude<LanguageModel, string>;
  messages: ModelMessage[];
  system: string;
  maxOutputTokens: number | undefined;
  providerOptions: Record<string, Record<string, JSONValue>>;
  samplingParams: ReturnType<typeof chatSamplingParams>;
  /** Steps the turn's earlier runs already took. */
  stepOffset: number;
  tools?: ToolSet;
  stopWhen?: StopCondition<ToolSet>;
  prepareStep?: () => PreparedStep;
}

interface ModelRun {
  result: ReturnType<typeof aiStreamText>;
  /** The SDK's end event; unset while the run lives or after a cut. */
  completion: GenerateTextEndEvent | undefined;
  stepCount: number;
}

/** A finished model call whose step the SDK has not reported yet. */
export interface FinishedModelCall {
  usage: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
    inputTokenDetails: {
      cacheReadTokens?: number;
      cacheWriteTokens?: number;
    };
    raw?: JSONValue;
  };
  finishReason: string;
  providerMetadata: ProviderMetadata | undefined;
  responseId: string;
  text: string;
  toolCalls: readonly Pick<
    StepResult<ToolSet>["toolCalls"][number],
    "toolName" | "input"
  >[];
  files: Array<{ mediaType: string }>;
}

interface PreparedStep {
  model?: LanguageModel;
  messages?: ModelMessage[];
  toolChoice?: "none";
  maxOutputTokens?: number;
  instructions?: SystemModelMessage[];
}

function messagesHaveImageInput(messages: readonly ModelMessage[]): boolean {
  for (const message of messages) {
    if (message.role === "user" && Array.isArray(message.content)) {
      for (const part of message.content) {
        if (
          part.type === "image" ||
          (part.type === "file" &&
            part.mediaType.toLowerCase().startsWith("image/"))
        ) {
          return true;
        }
      }
    } else if (message.role === "tool" && Array.isArray(message.content)) {
      for (const part of message.content) {
        if (part.type === "tool-result" && part.output.type === "content") {
          for (const entry of part.output.value) {
            if (
              entry.type === "image-data" ||
              entry.type === "image-url" ||
              entry.type === "image-file-id" ||
              ("mediaType" in entry &&
                typeof entry.mediaType === "string" &&
                entry.mediaType.toLowerCase().startsWith("image/"))
            ) {
              return true;
            }
          }
        }
      }
    }
  }
  return false;
}

function cachedSystemInstructions(systemPrompt: string): SystemModelMessage[] {
  return systemPrompt
    ? [
        {
          role: "system",
          content: systemPrompt,
          providerOptions: {
            openrouter: {
              cacheControl: { type: "ephemeral", ttl: "1h" },
            },
          },
        },
      ]
    : [];
}

function validationRejectedToolCalls(step: StepResult<ToolSet>): Set<string> {
  return new Set(
    step.toolResults
      .filter(
        (result) =>
          errorResponseSchema.safeParse(result.output).data?.errorType
            .errorKey === ErrorResponseTypes.VALIDATION_ERROR.errorKey,
      )
      .map((result) => result.toolCallId),
  );
}

/** Calls answered with an error, whatever its kind. */
function failedToolCalls(step: StepResult<ToolSet>): Set<string> {
  return new Set([
    ...step.toolResults
      .filter((result) => errorResponseSchema.safeParse(result.output).success)
      .map((result) => result.toolCallId),
    ...step.content.flatMap((part) =>
      part.type === "tool-error" ? [part.toolCallId] : [],
    ),
  ]);
}

function onlyRejectedRenames(step: StepResult<ToolSet>): boolean {
  const rejected = validationRejectedToolCalls(step);
  return (
    step.toolCalls.length > 0 &&
    step.toolCalls.every((call) => {
      const { wrappedToolName } = modelDispatchControls(
        call.toolName,
        WidgetDataSchema.safeParse(call.input).data,
      );
      return (
        isThreadRenameCall(call.toolName, wrappedToolName) &&
        (rejected.has(call.toolCallId) ||
          InvalidToolInputError.isInstance(call.error))
      );
    })
  );
}

/**
 * OpenRouter: an attempt whose body failed is replaced on another host
 * mid-step; NanoGPT / OpenUncensored: a busy or malformed-tool-call attempt is
 * re-sent once. Either in-band marker arrives as a `raw` part. UncensoredAI:
 * an attempt closed mid-answer is re-sent once (raw chunks also let
 * `readRawStreamResponseId` capture the SSE completion id).
 */
function replacementParamsFor({ apiProvider }: ChatModelOption): {
  includeRawChunks?: boolean;
  headers?: Record<string, string>;
} {
  return apiProvider === ApiProvider.OPENROUTER ||
    apiProvider === ApiProvider.NANO_GPT ||
    apiProvider === ApiProvider.OPENUNCENSORED ||
    apiProvider === ApiProvider.GAB_AI ||
    apiProvider === ApiProvider.UNCENSORED_AI
    ? {
        includeRawChunks: true,
        headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
      }
    : {};
}

export class StreamLoop implements StreamLoopState {
  constructor(readonly p: StreamLoopParams) {
    p.ctx.shownPrice = p.toolExecutionContext.ownerUsageRun
      ? undefined
      : p.shownPrice;
  }

  private readonly toolInputPreviews = new Map<
    string,
    {
      messageId: string;
      callId: string | null;
      name: string | null;
      createdAt: Date;
    }
  >();

  private showToolInput(
    key: string,
    callId: string | null,
    name: string | null,
  ): void {
    const { ctx, threadId, model, skill } = this.p;
    const existing = this.toolInputPreviews.get(key);
    if (existing && existing.name === name && existing.callId === callId) {
      return;
    }
    const messageId = existing?.messageId ?? crypto.randomUUID();
    const createdAt = existing?.createdAt ?? new Date();
    this.toolInputPreviews.set(key, { messageId, callId, name, createdAt });
    const previous = [...this.toolInputPreviews.values()];
    const index = previous.findIndex((entry) => entry.messageId === messageId);
    ctx.dbWriter.wsEmit("tool-input-preview", {
      clientEventVersion: 2,
      responseData: {
        messages: [
          buildSseMessageRow({
            id: messageId,
            threadId,
            role: ChatMessageRole.TOOL,
            isAI: true,
            parentId:
              previous[index - 1]?.messageId ??
              ctx.currentAssistantMessageId ??
              ctx.currentParentId,
            sequenceId: ctx.sequenceId,
            model,
            skill,
            createdAt,
            metadata: {
              toolCall: {
                toolCallId: callId ?? messageId,
                toolName: name ?? "",
                args: {},
                isInputStreaming: true,
              },
            },
          }),
        ],
      },
    });
  }

  private takeToolInput(callId: string): string | undefined {
    for (const [key, preview] of this.toolInputPreviews) {
      if (preview.callId === callId) {
        this.toolInputPreviews.delete(key);
        return preview.messageId;
      }
    }
    return undefined;
  }

  private discardToolInputs(): void {
    if (this.toolInputPreviews.size === 0) {
      return;
    }
    this.p.ctx.dbWriter.wsEmit("tool-input-discarded", {
      clientEventVersion: 2,
      responseData: {
        messages: [...this.toolInputPreviews.values()].map(({ messageId }) => ({
          id: messageId,
        })),
      },
    });
    this.toolInputPreviews.clear();
  }

  private wireBillingModel?: LanguageModel;
  private wireCharge?: Promise<OpenUncensoredCharge | null>;
  /** Step-billed model whose mid-stream failovers are their own rows. */
  private failoverBillingModel?: LanguageModel;
  private failoverCharges?: RouteFailoverCharge[];
  /** Failovers the step-billed model had started when this step began. */
  private failoversAtStepStart = 0;
  /** Routes a refusal failover moved this turn off (state.ts). */
  readonly servedRouteSwitches: ServedRouteSwitch[] = [];

  cutOffStepFailedOver(): boolean {
    return (
      nanoGptRouteFailoversStarted(this.failoverBillingModel) >
      this.failoversAtStepStart
    );
  }

  /**
   * The model call of the step in flight finished (usage known) and its
   * tools were running: the SDK reports the step only after the tools, so a
   * stop in between left a fully generated request off the debit.
   */
  private finishedModelCall: FinishedModelCall | null = null;

  /** The step in flight's model call finished; its tools run next. */
  noteFinishedModelCall(call: FinishedModelCall): void {
    this.finishedModelCall = call;
  }

  settleFinishedModelCall(): boolean {
    const call = this.finishedModelCall;
    if (call === null || this.p.nativeMeter) {
      return false;
    }
    this.finishedModelCall = null;
    const onlyRenameCalls =
      call.toolCalls.length > 0 &&
      call.toolCalls.every(({ toolName, input }) =>
        isThreadRenameCall(
          toolName,
          modelDispatchControls(
            toolName,
            WidgetDataSchema.safeParse(input).data,
          ).wrappedToolName,
        ),
      );
    // Its output is billed from the real usage below, not as a cut-off step.
    this.p.ctx.stepStreamedOutputChars = 0;
    const requestId = this.p.ctx.activeProviderRequestId;
    this.p.logger.info(
      "[AI Stream] Turn ended while the step's tools ran - settling its finished model call",
      {
        model: this.p.modelConfig.id,
        apiProvider: this.p.modelConfig.apiProvider,
        finishReason: call.finishReason,
        inputTokens: call.usage.inputTokens ?? null,
        outputTokens: call.usage.outputTokens ?? null,
        toolCallCount: call.toolCalls.length,
      },
    );
    // Pending tool results cannot classify this step as rejected.
    void this.onStepFinish({
      usage: call.usage,
      finishReason: call.finishReason,
      providerMetadata: call.providerMetadata,
      response: {
        id: call.responseId,
        ...(requestId ? { headers: { "x-generation-id": requestId } } : {}),
      },
      files: call.files,
      text: this.replacedAttempts.keptText(call.text),
      providerTextPresent: call.text.length > 0,
      toolCallCount: call.toolCalls.length,
      onlyRenameCalls,
      onlyHousekeepingCalls: onlyRenameCalls,
    });
    return true;
  }

  private turnRequestType(): "cron-turn" | "headless-turn" | "chat-turn" {
    const { toolExecutionContext } = this.p;
    return toolExecutionContext.cronTaskId
      ? "cron-turn"
      : toolExecutionContext.headless
        ? "headless-turn"
        : "chat-turn";
  }

  takeRouteFailoverCharges(): Promise<RouteFailoverCharge[]> {
    if (!this.failoverBillingModel) {
      return Promise.resolve([]);
    }
    this.failoverCharges ??= takeNanoGptRouteFailoverCharges(
      this.failoverBillingModel,
      this.turnRequestType(),
      this.p.ctx.unchargedRequests,
      this.p.ctx.shownPrice,
    );
    return Promise.resolve(this.failoverCharges);
  }

  takeWireCharge(): Promise<OpenUncensoredCharge | null> {
    const { nativeMeter } = this.p;
    const requestType = this.turnRequestType();
    if (nativeMeter) {
      // A native turn bills what its CLI measured, finished or not.
      this.wireCharge ??= nativeMeter.endLiveTurn().then(async () => {
        const reserved = await this.creditHolds.settleNativeRun();
        return takeNativeWireCharge(nativeMeter, requestType, reserved);
      });
      return this.wireCharge;
    }
    // A wire receipt belongs to one route. Finished steps from earlier routes
    // are settled by the route split using their recorded step costs.
    if (
      !this.wireBillingModel ||
      this.servedRouteSwitches.some(
        ({ counters }) => counters.tokenStepCount > 0,
      )
    ) {
      return Promise.resolve(null);
    }
    this.wireCharge ??= takeOpenUncensoredCharge(
      this.wireBillingModel,
      requestType,
      this.p.ctx.measuredPrompt,
      this.p.ctx.unchargedRequests,
      this.p.ctx.shownPrice,
    );
    return this.wireCharge;
  }

  /** Per-request credit holds of this run (see ../billing/credit-holds.ts). */
  private readonly creditHolds = new TurnCreditHolds(this);

  /** Outcomes of discovered tools the loop runs itself (../tools/fallback-tool-outputs.ts). */
  readonly fallbackToolOutputs = new FallbackToolOutputs();

  /** Steps whose rows the consumer has written (./consumed-steps.ts). */
  private readonly consumedSteps = new ConsumedSteps();

  /** Attempts a wrapper replaced mid-step (./replaced-attempts.ts). */
  private readonly replacedAttempts = new ReplacedAttempts();

  /** Tool calls cut off at the output limit (./truncated-tool-calls.ts). */
  readonly truncatedToolCalls = new TruncatedToolCalls();

  /**
   * Assistant state at the current step's start, restored when an
   * OpenRouter attempt is replaced by its retry.
   */
  private stepStart: { content: string; messageId: string | null } = {
    content: "",
    messageId: null,
  };
  /** The provider's text part started this step (its reasoning is closed). */
  private stepSawText = false;
  private stepFailoverRoute: string | undefined;
  private taskDispatchStop: StreamAbortError | null = null;
  taskModelAdmission?: StreamLoopState["taskModelAdmission"];
  private inferenceRefusal: ErrorResponseType | undefined;

  /** Messages of the most recent model request (initial, then each
   *  prepareStep result) - sized in the log on a context-length overflow. */
  private lastPromptMessages: readonly ModelMessage[] = [];
  private lastPromptStep = 0;
  private lastPromptSystem = "";
  private lastProviderHttpError: APICallError | RetryError | null = null;
  private receivedStreamFailureReceipt = false;

  /** Credits left for the next step: turn-start balance minus what this turn
   *  already spent (tools + compacting are deducted as they run; model steps
   *  are billed at turn end, so their charge so far is added here). */
  private remainingCredits(): number {
    const { ctx, creditBalance } = this.p;
    return (
      creditBalance -
      ctx.dbWriter.totalCreditsDeducted -
      accruedModelCreditsForTask(this) -
      this.finishedFailoverCredits()
    );
  }

  /** Credits this turn has spent so far: tools + compacting (deducted as
   *  they run) plus the model steps' charge (billed at turn end). */
  private turnCreditsUsed(): number {
    return turnCreditsUsed(
      this.p.ctx,
      this.p.modelConfig,
      this.finishedFailoverCredits(),
      accruedModelCreditsForTask(this),
    );
  }

  /** Re-read saved per-turn limits so mid-turn Settings changes take effect immediately. */
  private async refreshLiveTurnLimits(): Promise<void> {
    const refresh = this.p.refreshTurnLimits;
    if (!refresh) {
      return;
    }
    try {
      const latest = await refresh();
      if (!latest) {
        return;
      }
      if (latest.turnStepLimit !== undefined) {
        this.p.turnStepLimit = latest.turnStepLimit;
      }
      if (latest.turnCreditLimit !== undefined) {
        this.p.turnCreditLimit = latest.turnCreditLimit;
      }
    } catch (error) {
      this.p.logger.warn("[AI Stream] Failed to refresh turn limits mid-turn", {
        threadId: this.p.threadId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /** Mid-stream route failover requests finished so far, not yet settled. */
  private finishedFailoverCredits(): number {
    const operation = this.turnRequestType();
    return (
      nanoGptRouteFailoverCredits(
        this.failoverBillingModel,
        operation,
        this.p.ctx.unchargedRequests,
        this.p.ctx.shownPrice,
      ) +
      openUncensoredRouteFailoverCredits(
        this.wireBillingModel,
        operation,
        this.p.ctx.unchargedRequests,
        this.p.ctx.shownPrice,
      )
    );
  }

  private async taskDispatchRefusal(
    dispatching: boolean,
    /** Prompt size of the step about to be sent, once it is prepared. */
    next?: { inputTokens: number; model: ChatModelOption },
  ): Promise<StreamAbortError | null> {
    const { ctx, logger, streamAbortController, toolExecutionContext } = this.p;
    const taskId = toolExecutionContext.cronTaskId;
    if (!taskId || streamAbortController.signal.aborted) {
      return null;
    }
    const { TaskGuard } = await import("next-vibe/tasks/watchdog/guard");
    // Compaction and tool spend is already in the watchdog ledger.
    const accruedModelCredits = accruedModelCreditsForTask(this);
    const verdict = await TaskGuard.beforeModelDispatch(
      {
        taskId,
        accruedModelCredits,
        threadId: this.p.threadId,
        nextStepMinCredits: next
          ? minimumInputCredits(next.model, this.p.modelCost, next.inputTokens)
          : 0,
      },
      logger,
    );
    if (dispatching && verdict.ok && !streamAbortController.signal.aborted) {
      this.taskModelAdmission = {
        completedModelSteps: ctx.tokenStepCount,
        accruedModelCredits,
      };
    }
    return verdict.ok || streamAbortController.signal.aborted
      ? null
      : new StreamAbortError(verdict.abortReason);
  }

  private async canDispatchFollowup(
    dispatching: boolean,
    next?: { inputTokens: number; model: ChatModelOption },
  ): Promise<boolean> {
    this.taskDispatchStop = await this.taskDispatchRefusal(dispatching, next);
    return (
      !this.taskDispatchStop && !this.p.streamAbortController.signal.aborted
    );
  }

  /**
   * Count the newest finished steps' searches and fetches (search-progress.ts).
   * Queues a cost note for the next step after many of them.
   * Never stops the turn.
   */
  private noteSearchProgress(steps: Array<StepResult<ToolSet>>): void {
    const { ctx, logger, modelConfig, threadId } = this.p;
    for (const step of steps.slice(ctx.searchProgressStepsCounted)) {
      const lookups = ctx.searchProgress.recordStep(step);
      if (lookups !== null) {
        logger.info("[AI Stream] Many research lookups in one turn", {
          model: modelConfig.id,
          threadId,
          steps: steps.length,
          lookups,
        });
        ctx.pendingSearchProgressNote = searchProgressNote(lookups);
      }
    }
    ctx.searchProgressStepsCounted = steps.length;
  }

  /**
   * The newest step's tool calls the output limit cut (truncated-tool-calls.ts):
   * the next step reads why and how to split the work. Returns the pause when
   * the same tool was cut in the step before as well, else null.
   */
  private noteTruncatedToolCalls(
    steps: Array<StepResult<ToolSet>>,
  ): ToolExecutionContextImpl["reachedTruncatedToolCall"] {
    const step = steps.at(-1);
    if (!step) {
      return null;
    }
    const { truncated, pause } = this.truncatedToolCalls.recordStep(step);
    if (truncated.length === 0) {
      return null;
    }
    const { ctx, logger, modelConfig, threadId } = this.p;
    logger.info("[AI Stream] Tool call cut off at the output limit", {
      model: modelConfig.id,
      apiProvider: modelConfig.apiProvider,
      threadId,
      steps: steps.length,
      toolNames: truncated.map((call) => call.toolName),
      outputTokens: step.usage.outputTokens ?? null,
      reasoningTokens: step.usage.outputTokenDetails.reasoningTokens ?? null,
      outputTokenCap: ctx.creditBudgetOutputTokens,
      pauses: pause !== null,
    });
    return pause;
  }

  /** The turn-end owner ended the tool loop (turn-end.ts afterToolStep). */
  private applyTurnStop(reason: TurnStopReason, steps: number): void {
    const { ctx } = this.p;
    if (reason === "aborted") {
      // The consumer may have ended the loop on an endLoop already: its abort
      // keeps that reason.
      ctx.sdkStopReason ??= "aborted";
      return;
    }
    ctx.sdkStopReason = reason;
    if (ctx.forceAnswerNextStep) {
      // A granted answer step that never went out.
      ctx.forceAnswerNextStep = false;
      ctx.limitAnswer = null;
    }
    if (reason === "rename-repairs-exhausted") {
      ctx.renameRepairsExhausted = true;
    } else if (reason === "drain-checkpoint") {
      const creditLimit = this.p.turnCreditLimit ?? 0;
      ctx.drainHandoffBudget = {
        remainingSteps:
          (this.p.turnStepLimit ?? DEFAULT_TURN_STEP_LIMIT) -
          (steps - ctx.turnStepOffset),
        remainingCredits:
          creditLimit > 0 ? creditLimit - this.turnCreditsUsed() : 0,
      };
    } else {
      this.recordLimitPause(reason, steps);
    }
  }

  /** The pause a limit shows below the turn (turn-pause.ts). */
  private recordLimitPause(
    reason: TurnStopReason | TurnLimit,
    steps: number,
  ): void {
    const { ctx, logger, modelConfig, threadId } = this.p;
    if (
      (reason === "turn-step-limit" || reason === "steps") &&
      ctx.reachedTurnStepLimit === null
    ) {
      ctx.reachedTurnStepLimit =
        this.p.turnStepLimit ?? DEFAULT_TURN_STEP_LIMIT;
    } else if (
      (reason === "turn-credit-limit" || reason === "credits") &&
      ctx.reachedTurnCreditLimit === null
    ) {
      const limit = this.p.turnCreditLimit ?? 0;
      const used = this.turnCreditsUsed();
      ctx.reachedTurnCreditLimit = { limit, used };
      logger.info("[AI Stream] Turn credit limit reached", {
        model: modelConfig.id,
        threadId,
        steps,
        creditLimit: limit,
        creditsUsed: used,
        answerStep: reason === "credits",
      });
    }
  }

  /**
   * The next step is the turn's last: tools off, the answer from the work so
   * far (turn-end.ts). `limit` null: the turn owes its answer after silent calls.
   */
  private grantAnswerStep(
    limit: TurnLimit | null,
    steps: number,
    truncated?: ToolExecutionContextImpl["reachedTruncatedToolCall"],
  ): void {
    const { ctx } = this.p;
    ctx.forceAnswerNextStep = true;
    if (limit === null) {
      return;
    }
    ctx.limitAnswer = limit;
    if (limit === "truncated-tool-calls") {
      ctx.reachedTruncatedToolCall = truncated ?? null;
    } else {
      this.recordLimitPause(limit, steps);
    }
    this.p.logger.info("[AI Stream] Limit reached: the next step answers", {
      model: this.p.modelConfig.id,
      threadId: this.p.threadId,
      limit,
      steps,
    });
  }

  /** Estimated input of a step that sends `messages` (step-input-estimate.ts). */
  private estimateStepInput(
    messages: ModelMessage[],
    systemPrompt: string = this.p.systemPrompt,
  ): Promise<number> {
    const { modelConfig, tools } = this.p;
    return estimateStepInputTokens(messages, systemPrompt, tools, modelConfig);
  }

  /**
   * Every step carries the route's full output limit. Balances (paid and
   * free) only gate admission: a free reply runs to completion, and what its
   * allowance did not cover is absorbed at settlement as free-tier-overshoot
   * (owner decision 2026-12-11 and 2026-12-18). A cap derived from the
   * allowance ends reasoning models before their answer: 5056d7f6bd brought
   * it back on 2026-12-22 and free replies stopped at 2,360 to 13,366 tokens
   * with no text. Spend limits belong in the admission gate, not here.
   */
  private stepOutputBudget(
    inputTokens: number,
    route: ChatModelOption = this.p.modelConfig,
  ): number | undefined {
    this.p.ctx.outputBudgetSource = {
      inputTokensEstimate: inputTokens,
      routeLimit: route.maxOutputTokens ?? null,
      contextRoom: estimatedContextOutputRoom(route.contextWindow, inputTokens),
    };
    return stepOutputTokenLimit(route, inputTokens);
  }

  private buildLanguageModel(): ReturnType<
    StreamLoop["p"]["provider"]["chat"]
  > {
    const { modelConfig, user, threadId } = this.p;
    const routeModel = this.p.provider.chat(modelConfig.providerModel);
    if (modelConfig.apiProvider === ApiProvider.NANO_GPT) {
      // The route model itself, never the refusal-failover wrapper below: its
      // mid-stream failover requests (and their count) live on the NanoGPT
      // model class, which the wrapper hides. Prod 2026-12-15: every
      // NanoGPT -> OpenUncensored failover request went unbilled.
      this.failoverBillingModel = routeModel;
    }
    // A NanoGPT refusal before any output (content-policy 400, paused model
    // family 403) sends the request once to the model's next route
    // (core/route-refusal-failover.ts, shared with compaction).
    return routeModel.specificationVersion === "v4"
      ? withRouteRefusalFailover(
          routeModel,
          modelConfig,
          {
            user,
            logger: this.p.logger,
            toolExecutionContext: this.p.toolExecutionContext,
            threadId,
            source: "chat",
            timing: this.p.timing,
          },
          (next, provider) => {
            // The steps so far were served (and are billed) by the route
            // this request leaves; finalize gives each route its own row.
            this.servedRouteSwitches.push({
              modelConfig: this.p.modelConfig,
              counters: TokenAccumulator.snapshot(this.p.ctx),
              providerJobCount: this.p.ctx.providerJobIds.length,
            });
            this.p.modelConfig = next;
            this.p.provider = provider;
          },
        )
      : routeModel;
  }

  private async trySwitchToWiderContextRoute(
    inputTokens: number,
    messages: readonly ModelMessage[],
    recordSwitch: boolean,
  ): Promise<ReturnType<StreamLoop["buildLanguageModel"]> | undefined> {
    const prev = this.p.modelConfig;
    const reservedOutputTokens = minimumOutputTokens(prev.maxOutputTokens);
    if (
      promptFitsContextWindow(
        inputTokens,
        prev.contextWindow,
        reservedOutputTokens,
      )
    ) {
      return undefined;
    }
    const next = await nextWiderContextRoute(
      prev,
      inputTokens,
      this.p.user,
      this.p.threadId,
      messagesHaveImageInput(messages),
    );
    if (!next) {
      return undefined;
    }
    if (recordSwitch) {
      this.servedRouteSwitches.push({
        modelConfig: prev,
        counters: TokenAccumulator.snapshot(this.p.ctx),
        providerJobCount: this.p.ctx.providerJobIds.length,
      });
    }
    this.p.modelConfig = next;
    this.p.provider = ProviderFactory.getProviderForModel(
      next,
      this.p.logger,
      this.p.toolExecutionContext,
    );
    this.p.logger.info(
      "[AI Stream] Switched to wider-context route of the same model",
      {
        threadId: this.p.threadId,
        model: next.id,
        fromProvider: prev.apiProvider,
        fromProviderModel: prev.providerModel,
        fromContextWindow: prev.contextWindow,
        toProvider: next.apiProvider,
        toProviderModel: next.providerModel,
        toContextWindow: next.contextWindow,
        inputTokens,
      },
    );
    const switchedModel = this.buildLanguageModel();
    if (this.wireBillingModel) {
      this.wireBillingModel = switchedModel;
    }
    return switchedModel;
  }

  /**
   * The route of the one answer step after a route ended the turn with
   * `stop` and no answer. That route just failed this prompt, so the step goes
   * to the model's next route. Prod 2026-12-17..26: Kimi K3.1 Pro Obliteratus
   * on Venice stopped after reasoning, was asked again on Venice and stopped
   * again (H4g9I5BKynq7WET3, VPXiqxNfI8YP_hTH, Se5kQs-3iAK_iNAv) while its
   * NanoGPT route was free. Undefined keeps the current route: no other one,
   * the turn already left a route, or the balance or context does not fit it.
   */
  private async answerRecoveryRoute(
    messages: ModelMessage[],
  ): Promise<ChatModelOption | undefined> {
    const { modelConfig: current, modelCost, user, threadId } = this.p;
    if (
      !hasRouteRefusalFailover(current) ||
      this.servedRouteSwitches.length > 0
    ) {
      return undefined;
    }
    const next = await nextRouteAfter(
      current,
      user,
      threadId,
      messagesHaveImageInput(messages),
    );
    if (!next) {
      return undefined;
    }
    const inputTokens = await this.estimateStepInput(
      messages,
      this.lastPromptSystem,
    );
    const affordable =
      computeOutputCap({
        model: next,
        modelCost,
        remainingCredits: this.remainingCredits(),
        inputTokens,
      }).kind !== "unaffordable";
    return affordable &&
      promptFitsContextWindow(
        inputTokens,
        next.contextWindow,
        minimumOutputTokens(next.maxOutputTokens),
      )
      ? next
      : undefined;
  }

  /** Serve the rest of the turn on `next`; finished steps stay billed to the route that served them. */
  private switchToRoute(
    next: ChatModelOption,
  ): ReturnType<StreamLoop["buildLanguageModel"]> {
    this.servedRouteSwitches.push({
      modelConfig: this.p.modelConfig,
      counters: TokenAccumulator.snapshot(this.p.ctx),
      providerJobCount: this.p.ctx.providerJobIds.length,
    });
    this.p.modelConfig = next;
    this.p.provider = ProviderFactory.getProviderForModel(
      next,
      this.p.logger,
      this.p.toolExecutionContext,
      undefined,
      "chat-stream",
      this.p.timing,
    );
    return this.buildLanguageModel();
  }

  private async refuseOversizedStep(
    inputTokens: number,
  ): Promise<ErrorResponseType | undefined> {
    const { ctx, logger, modelConfig, threadId, user, t } = this.p;
    const reservedOutputTokens = minimumOutputTokens(
      modelConfig.maxOutputTokens,
    );
    if (
      promptFitsContextWindow(
        inputTokens,
        modelConfig.contextWindow,
        reservedOutputTokens,
      )
    ) {
      return undefined;
    }
    const error = fail({
      message: t("errors.contextTooLong"),
      errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
    });
    logger.warn(
      "[AI Stream] Prepared prompt exceeds the route context window",
      {
        threadId,
        model: modelConfig.id,
        apiProvider: modelConfig.apiProvider,
        inputTokens,
        contextWindow: modelConfig.contextWindow,
        reservedOutputTokens,
        providerRequestSent: false,
      },
    );
    await ctx.dbWriter.emitErrorMessage({
      threadId,
      user,
      content: error.message,
      error,
      errorType: StreamErrorType.STREAM_ERROR,
      parentId: ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
      causeKey: "errors.contextTooLong",
    });
    return error;
  }

  /** Price a follow-up using the last reported prompt size to correct underestimates. */
  private async checkNextStepBudget(
    messages: ModelMessage[],
    systemPrompt: string,
    priorPromptEstimate: number,
    stepNumber: number,
    budgetModel: ChatModelOption,
  ): Promise<{ cap: OutputCap; inputTokens: number }> {
    const { modelConfig, modelCost, ctx, logger } = this.p;
    const inputTokens =
      (await this.estimateStepInput(messages, systemPrompt)) +
      Math.max(0, ctx.lastStepInputTokens - priorPromptEstimate);
    const remainingCredits = this.remainingCredits();
    const cap = computeOutputCap({
      model: budgetModel,
      modelCost,
      remainingCredits,
      inputTokens,
    });
    if (cap.kind === "unaffordable") {
      ctx.creditBudgetStopped = true;
      ctx.creditBudgetNextStep = {
        inputTokens,
        requiredCredits: cap.requiredCredits,
        remainingCredits,
      };
      logger.info("[AI Stream] Balance cannot pay another step - ending loop", {
        model: modelConfig.id,
        threadId: this.p.threadId,
        steps: stepNumber,
        remainingCredits,
        nextInputTokens: inputTokens,
        requiredCredits: cap.requiredCredits,
      });
    }
    return { cap, inputTokens };
  }

  /** The model meter at the last budget decision (nextStepBudget). */
  private lastBudgetReading: { steps: number; modelCredits: number } | null =
    null;

  /**
   * Model credits the last finished step was charged: the meter's growth
   * since the decision before it. null when that decision did not read it
   * (or the turn's tokens were billed already).
   */
  private lastStepModelCredits(stepCount: number): number | null {
    if (this.p.ctx.tokensBilled) {
      return null;
    }
    const modelCredits = accruedModelCreditsForTask(this);
    const previous = this.lastBudgetReading;
    this.lastBudgetReading = { steps: stepCount, modelCredits };
    if (stepCount === 1) {
      return modelCredits;
    }
    return previous?.steps === stepCount - 1
      ? modelCredits - previous.modelCredits
      : null;
  }

  /** What the next request and an answer after it would cost (turn-end.ts). */
  private nextStepBudget(
    steps: Array<StepResult<ToolSet>>,
    inputTokens: number,
    previousInputTokens: number,
    budgetModel: ChatModelOption,
  ): NextStepBudgetFacts {
    const { ctx, maxToolCalls, modelCost } = this.p;
    const outputTokens = expectedStepOutputTokens(
      budgetModel,
      steps
        .slice(ctx.turnStepOffset)
        .map((step) => step.usage.outputTokens ?? 0),
    );
    // The answer after the next step also reads that step's results: assume
    // they grow the prompt as much as the last step's did.
    const growth = Math.max(0, inputTokens - previousInputTokens);
    const answerInputTokens = inputTokens + growth;
    const measured = this.lastStepModelCredits(steps.length);
    const creditLimit =
      maxToolCalls === undefined ? this.p.turnCreditLimit : undefined;
    const lastUsage = steps.at(-1)?.usage;
    const readTokens = lastUsage?.inputTokens ?? 0;
    // The credit limit counts what steps are charged: the prompt the last
    // step read costs what it cost, only the new tokens the worst case.
    const share = measuredInputShare(budgetModel, {
      credits: measured,
      inputTokens: readTokens,
      outputTokens: lastUsage?.outputTokens ?? 0,
    });
    return {
      creditLimit:
        creditLimit !== undefined && creditLimit > 0
          ? {
              room: creditLimit - this.turnCreditsUsed(),
              nextStep: estimatedStepCredits(
                budgetModel,
                share,
                readTokens,
                inputTokens,
                outputTokens,
              ),
              answerAfter: estimatedStepCredits(
                budgetModel,
                share,
                readTokens,
                answerInputTokens,
                outputTokens,
              ),
            }
          : null,
      // modelCost 0: no wallet pays this turn (the wallet gate is open too).
      // The wallet gate admits at the worst case, so the balance does too.
      balance:
        modelCost === 0
          ? null
          : {
              room: this.remainingCredits(),
              nextStep: stepCredits(budgetModel, inputTokens, outputTokens),
              answerAfter: stepCredits(
                budgetModel,
                answerInputTokens,
                outputTokens,
              ),
            },
      answering: ctx.forceAnswerNextStep,
    };
  }

  /**
   * The SDK invokes stopWhen after recording the step and before requesting
   * the next one. Prepare here so a late budget refusal can finish normally.
   */
  private async prepareAffordableNextStep(
    steps: Array<StepResult<ToolSet>>,
  ): Promise<PreparedStep | null> {
    const lastStep = steps.at(-1);
    if (!lastStep) {
      return null;
    }
    // Preparation can itself dispatch a paid compaction request.
    if (!(await this.canDispatchFollowup(false))) {
      return null;
    }
    const stepNumber = steps.length;
    // Preparation writes at the chain tip (summary, wakeUp result, queued
    // message): the finished step's rows must be there first.
    const stepWritten = await this.consumedSteps.written(
      stepNumber,
      this.p.streamAbortController.signal,
    );
    if (!stepWritten) {
      return null;
    }
    // The SDK uses the previous request plus the tool results after toModelOutput.
    const priorPromptEstimate = await this.estimateStepInput(
      [...this.lastPromptMessages],
      this.lastPromptSystem,
    );
    // A discovered tool the loop ran itself answers with its real outcome,
    // not the SDK's "unavailable tool" error.
    const nextMessages = [
      ...this.lastPromptMessages,
      ...(await nameStepMedia(
        this.truncatedToolCalls.apply(
          this.fallbackToolOutputs.apply(
            this.replacedAttempts.apply(lastStep.response.messages),
          ),
        ),
        chatMediaNames(this.p.toolExecutionContext),
      )),
    ];
    const budgetModel = this.wireBillingModel
      ? await getOpenUncensoredBudgetModel(
          this.wireBillingModel,
          this.p.modelConfig,
          this.p.streamAbortController.signal,
        )
      : this.p.modelConfig;
    const project = this.p.systemPromptParams?.projectPromptRefresh;
    const beforePrep = await this.checkNextStepBudget(
      nextMessages,
      // Project changes may remove the previous instructions or excerpts.
      // Charge for the current authorized fragment at final admission below.
      project?.withoutProject ?? this.lastPromptSystem,
      priorPromptEstimate,
      stepNumber,
      budgetModel,
    );
    if (beforePrep.cap.kind === "unaffordable") {
      return null;
    }
    // A step starts only when the room left covers it, and a tool step only
    // when the answer after it still fits (turn-end.ts).
    const budgetDecision = beforeNextStep(
      this.nextStepBudget(
        steps,
        beforePrep.inputTokens,
        Math.max(priorPromptEstimate, this.p.ctx.lastStepInputTokens),
        budgetModel,
      ),
    );
    if (budgetDecision?.kind === "stop") {
      this.applyTurnStop(budgetDecision.reason, stepNumber);
      return null;
    }
    if (budgetDecision?.kind === "answer") {
      this.grantAnswerStep(budgetDecision.limit, stepNumber);
    }
    const endPrepare = this.p.timing?.stepPreparation(stepNumber, "prepareMs");
    const next = await this.prepareStep(nextMessages, stepNumber).finally(() =>
      endPrepare?.(),
    );
    const prepared = this.answerUnansweredToolCalls(
      next,
      nextMessages,
      stepNumber,
    );
    let messages = prepared.messages ?? nextMessages;
    const { ctx } = this.p;
    const systemPrompt = project
      ? await project.refresh(
          ctx.lastParentId ?? ctx.currentParentId,
          messages,
          ctx.dbWriter.assistantEmbedPromise ?? undefined,
        )
      : this.lastPromptSystem;
    let effectiveBudgetModel = budgetModel;
    let { cap, inputTokens } = await this.checkNextStepBudget(
      messages,
      systemPrompt,
      priorPromptEstimate,
      stepNumber,
      effectiveBudgetModel,
    );
    const switchedModel = await this.trySwitchToWiderContextRoute(
      inputTokens,
      messages,
      true,
    );
    if (switchedModel) {
      effectiveBudgetModel = await getOpenUncensoredBudgetModel(
        switchedModel,
        this.p.modelConfig,
        this.p.streamAbortController.signal,
      );
      ({ cap, inputTokens } = await this.checkNextStepBudget(
        messages,
        systemPrompt,
        priorPromptEstimate,
        stepNumber,
        effectiveBudgetModel,
      ));
    }
    const contextRefusal = await this.refuseOversizedStep(inputTokens);
    if (contextRefusal) {
      this.inferenceRefusal = contextRefusal;
      return null;
    }
    if (cap.kind === "unaffordable") {
      return null;
    }
    // Reserve this request before it is sent: other in-flight requests of the
    // pool (parallel turns, sub-agents) must not be able to spend its credits.
    const endHold = this.p.timing?.stepPreparation(stepNumber, "creditHoldMs");
    const held = await this.creditHolds
      .reserve({ inputTokens, cap, budgetModel: effectiveBudgetModel })
      .finally(() => endHold?.());
    if (held.kind !== "granted") {
      const { logger, modelConfig, threadId, user } = this.p;
      if (held.kind === "failed") {
        if (held.error.inferenceAccess) {
          this.inferenceRefusal = held.error;
          await ctx.dbWriter.emitErrorMessage({
            threadId,
            user,
            content: held.error.message,
            error: held.error,
            errorType: StreamErrorType.STREAM_ERROR,
            parentId: ctx.lastParentId,
            sequenceId: ctx.lastSequenceId,
          });
          return null;
        }
        const errorType = held.error.errorType.errorKey;
        // The turn must not end silently: finalize pauses it with Continue.
        ctx.nextStepUnavailable = true;
        logger.warn("[AI Stream] Credit hold unavailable - ending loop", {
          model: modelConfig.id,
          steps: stepNumber,
          errorType,
          ...(errorType !== ErrorResponseTypes.NOT_FOUND.errorKey && {
            threadId,
          }),
        });
        return null;
      }
      const turnRemainingCredits = this.remainingCredits();
      const remainingCredits = Math.min(
        turnRemainingCredits,
        held.availableCredits,
      );
      ctx.creditBudgetStopped = true;
      ctx.creditBudgetNextStep = {
        inputTokens,
        requiredCredits: held.requiredCredits,
        remainingCredits,
        poolRefusal: {
          turnRemainingCredits,
          poolSpendableCredits: held.spendable,
          poolReservedCredits: held.reserved,
          poolAvailableCredits: held.availableCredits,
        },
      };
      logger.info(
        "[AI Stream] Credits held by other requests cannot pay another step - ending loop",
        {
          model: modelConfig.id,
          threadId,
          steps: stepNumber,
          remainingCredits,
          nextInputTokens: inputTokens,
          requiredCredits: held.requiredCredits,
        },
      );
      return null;
    }
    // Preparation may have posted new tool or compaction spend.
    if (
      !(await this.canDispatchFollowup(true, {
        inputTokens,
        model: effectiveBudgetModel,
      }))
    ) {
      return null;
    }
    const maxOutputTokens = this.stepOutputBudget(inputTokens);
    this.lastPromptStep = stepNumber;
    this.lastPromptMessages = messages;
    this.lastPromptSystem = systemPrompt;
    ctx.estimatedInputTokens = inputTokens;
    return {
      ...prepared,
      ...(switchedModel ? { model: switchedModel } : {}),
      messages,
      maxOutputTokens,
      ...(project
        ? { instructions: cachedSystemInstructions(systemPrompt) }
        : {}),
    };
  }

  /**
   * Run the loop to completion: configure streamText, pump every part,
   * handle aborts/errors, finalize tokens + credits, complete the stream.
   *
   * Keep the drain registration until preparation, streaming and settlement
   * have all returned, including refusals and failures before dispatch.
   */
  async run(): Promise<ErrorResponseType | void> {
    const {
      ctx,
      logger,
      streamAbortController,
      freeTierReservationId,
      user,
      locale,
    } = this.p;
    const id = ctx.streamRunId ?? ctx.preGeneratedAssistantMessageId;
    // Paid tools of this turn tell its own holds from other requests'.
    this.p.toolExecutionContext.turnCreditHoldIds = ctx.dbWriter.creditHoldIds;
    // Cortex answers with how much of the files this conversation has read.
    this.p.toolExecutionContext.cortexLedger ??= {
      branchTipId: ctx.lastParentId,
      resultCharLimit: toolResultCharLimit(this.p.modelConfig.contextWindow),
      files: new Map(),
    };
    // The prompt before each step names the check this run works on.
    if (this.p.systemPromptParams) {
      this.p.systemPromptParams.toolExecutionContext.cortexLedger =
        this.p.toolExecutionContext.cortexLedger;
    }
    const toolProgress = new Map<string, { phase: string; at: number }>();
    this.p.toolExecutionContext.reportToolProgress = (
      toolCallId,
      phase,
    ): void => {
      toolProgress.set(toolCallId, { phase, at: performance.now() });
    };
    return await trackActiveLoop(
      {
        id,
        threadId: this.p.threadId,
        userId: this.p.userId,
        leadId: this.p.user.leadId,
        creditHoldIds: () => ctx.dbWriter.creditHoldIds,
        pendingTools: (now) =>
          Array.from(ctx.pendingToolMessages, ([toolCallId, pending]) => {
            const label = formatPendingToolLabel(
              pending.toolCallData.toolCall.toolName,
              pending.toolCallData.toolCall.args,
            );
            const progress = toolProgress.get(toolCallId);
            return progress
              ? {
                  label,
                  phase: progress.phase,
                  idleMs: Math.round(now - progress.at),
                }
              : { label };
          }),
        abort: (reason) => {
          if (!streamAbortController.signal.aborted) {
            streamAbortController.abort(
              new StreamAbortError(AbortReason.SERVER_SHUTDOWN),
            );
          }
          logger.warn(
            "[AI Stream] Loop aborted by shutdown drain (timed out waiting to finish)",
            {
              reason,
              threadId: this.p.threadId,
              runId: id,
            },
          );
        },
      },
      async (setPhase) => {
        const stopWatching = watchForAccessRevocation(
          () => isAgentAccessSuspended(user),
          () => {
            if (!streamAbortController.signal.aborted) {
              streamAbortController.abort(
                new StreamAbortError(AbortReason.USER_CANCELLED),
              );
            }
          },
          logger,
        );
        try {
          const { t: authT } = authTranslation.scopedT(locale);
          const refusal = (await isAgentAccessSuspended(user))
            ? fail({
                message: authT("errors.invalid_session"),
                errorType: ErrorResponseTypes.UNAUTHORIZED,
              })
            : await this.runPrepared(setPhase);
          if (refusal && freeTierReservationId) {
            // These early refusals come before the first provider call or debit.
            await PublicCapRepository.releaseUnusedReservation(
              freeTierReservationId,
              logger,
            );
          }
          return refusal;
        } catch (error) {
          // The SDK can append a no-output wrapper after a concrete HTTP
          // failure. Keep the provider's status, headers and retry evidence.
          return await Promise.reject(
            NoOutputGeneratedError.isInstance(error) &&
              this.lastProviderHttpError
              ? this.lastProviderHttpError
              : error,
          );
        } finally {
          stopWatching();
          setPhase("settling");
          try {
            if (!ctx.abortHandled && ctx.pendingToolMessages.size > 0) {
              await settleInterruptedToolMessages({
                ctx,
                threadId: this.p.threadId,
                userId: this.p.userId,
                model: this.p.model,
                logger,
                isIncognito: this.p.isIncognito,
                abortReason: this.abortReasonAsError(
                  this.p.streamAbortController.signal.reason,
                ),
                error: fail({
                  message: this.p.t("errors.toolExecutionFailed"),
                  errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
                }),
              });
            }
            if (
              (this.wireBillingModel || this.p.nativeMeter) &&
              !ctx.tokensBilled
            ) {
              await billCompletedSteps(this);
            }
          } finally {
            await this.creditHolds.releaseAll();
            const taskId = this.p.toolExecutionContext.cronTaskId;
            if (taskId) {
              // Settled or not, this turn's accrual stops counting for the
              // task's other running turns (in-flight-model-spend.ts).
              const { TaskGuard } =
                await import("next-vibe/tasks/watchdog/guard");
              TaskGuard.endModelAccrual(taskId, this.p.threadId);
            }
          }
        }
      },
    );
  }

  private async runPrepared(
    setPhase: (phase: ActiveLoopPhase) => void,
  ): Promise<ErrorResponseType | void> {
    // Compaction and attachment bridges can spend credits after setup. Recheck
    // before dispatch so a short wallet never buys just the model's minimum.
    const {
      modelConfig,
      modelCost,
      ctx,
      threadId,
      user,
      locale,
      t,
      dailyLimitMessage,
      streamAbortController,
    } = this.p;
    // Attachment work may finish by observing the parent stop. Settle that
    // stop before estimating, reserving credits or starting a model attempt.
    if (streamAbortController.signal.aborted) {
      setPhase("terminal");
      await this.runAbortHandler(
        this.abortReasonAsError(streamAbortController.signal.reason),
      );
      ctx.abortHandled = true;
      return;
    }
    // JSON-reparse sanitizes tool results containing Drizzle dates before the
    // SDK validates messages. Price the same prompt we will actually send.
    const cleaned = sanitizeStepMessages(this.p.messages, (phase) =>
      this.p.timing?.phase(phase),
    );
    const messages = this.p.tools
      ? this.answerUnansweredToolCalls({ messages: cleaned }, cleaned, 0)
          .messages
      : cleaned;
    let inputTokens = await this.estimateStepInput(messages);
    const switchedInitialModel = await this.trySwitchToWiderContextRoute(
      inputTokens,
      messages,
      false,
    );
    if (switchedInitialModel) {
      inputTokens = await this.estimateStepInput(messages);
    }
    const languageModel = switchedInitialModel ?? this.buildLanguageModel();
    const budgetModel = await getOpenUncensoredBudgetModel(
      languageModel,
      this.p.modelConfig,
      this.p.streamAbortController.signal,
    );
    const remainingCredits = this.remainingCredits();
    ctx.estimatedInputTokens = inputTokens;
    const contextRefusal = await this.refuseOversizedStep(inputTokens);
    if (contextRefusal) {
      return contextRefusal;
    }
    let cap = computeOutputCap({
      model: budgetModel,
      modelCost,
      remainingCredits,
      inputTokens,
      initialChatRequest: !this.p.nativeMeter,
    });
    // What the refusal below reports: the turn budget, or less when other
    // in-flight requests of the pool hold part of it.
    let spendableCredits = remainingCredits;
    let poolRefusal:
      | Extract<RequestHoldOutcome, { kind: "refused" }>
      | undefined;
    const { nativeMeter } = this.p;
    if (nativeMeter) {
      const quotaRefusal = await checkNativeTurnAdmission(this.p);
      if (quotaRefusal) {
        return quotaRefusal;
      }
    }
    if (cap.kind !== "unaffordable") {
      // The first request reserves like every later one (TurnCreditHolds).
      // A native turn hides many requests in one: a turn-wide grant instead.
      const endHold = this.p.timing?.phase("initialCreditHold");
      const turnLimit = this.p.turnCreditLimit;
      const turnCreditsRemaining =
        turnLimit && turnLimit > 0
          ? Math.max(0, turnLimit - this.turnCreditsUsed())
          : undefined;
      const { maxToolCalls } = this.p;
      if (nativeMeter && maxToolCalls) {
        nativeMeter.enforceStepLimit(maxToolCalls, () => {
          ctx.reachedTurnStepLimit = maxToolCalls;
        });
      }
      const held = nativeMeter
        ? await this.creditHolds.reserveNativeRun({
            meter: nativeMeter,
            inputTokens,
            ceilingCredits: Math.min(
              remainingCredits,
              turnCreditsRemaining ?? remainingCredits,
            ),
            ownerTurnCredits: turnCreditsRemaining,
            onStop: (stop) => this.stopNativeRun(stop, inputTokens),
          })
        : await this.creditHolds.reserve({
            inputTokens,
            cap,
            budgetModel,
            initialChatRequest: true,
          });
      endHold?.();
      if (held.kind === "failed") {
        await ctx.dbWriter.emitErrorMessage({
          threadId,
          user,
          content: held.error.message,
          error: held.error,
          errorType: StreamErrorType.STREAM_ERROR,
          parentId: ctx.lastParentId,
          sequenceId: ctx.lastSequenceId,
        });
        return held.error;
      }
      if (held.kind === "refused") {
        poolRefusal = held;
        cap = { kind: "unaffordable", requiredCredits: held.requiredCredits };
        spendableCredits = Math.min(remainingCredits, held.availableCredits);
      } else {
        cap = held.cap;
      }
    }
    if (cap.kind === "unaffordable") {
      // Setup may have narrowed the turn's budget to today's allowance. If
      // the wallet lock rejected this call, that earlier ceiling did not stop it.
      // The pool HAS the credits; other in-flight requests hold them. Not a
      // balance problem: "costs 0.2, your balance is 0" misled a user with
      // 20 credits (prod 2026-11-28/29), for paid and free pools alike.
      const heldByOtherReply = Boolean(
        poolRefusal &&
        poolRefusal.spendable >= cap.requiredCredits &&
        poolRefusal.reserved > 0,
      );
      const isInFlightHold =
        heldByOtherReply && Boolean(this.p.freeTierReservationId);
      const limitingMessage = poolRefusal
        ? heldByOtherReply
          ? publicCapTranslation
              .scopedT(locale)
              .t(
                isInFlightHold
                  ? "repository.reservedByRunningReply"
                  : "repository.heldByRunningReply",
              )
          : undefined
        : dailyLimitMessage;
      const message =
        limitingMessage ??
        t("route.errors.insufficientCredits", {
          cost: formatCreditPrice(cap.requiredCredits, locale),
          balance: formatCreditAmount(Math.max(0, spendableCredits), locale),
        });
      const error = fail({
        message,
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        ...(isInFlightHold
          ? {
              allowance: {
                scope: "inFlight" as const,
                remaining: Math.max(0, spendableCredits),
                resetsAt: PublicCapRepository.nextReset().toISOString(),
              },
            }
          : {}),
      });
      await ctx.dbWriter.emitErrorMessage({
        threadId,
        user,
        content: message,
        error,
        errorType: StreamErrorType.STREAM_ERROR,
        parentId: ctx.lastParentId,
        sequenceId: ctx.lastSequenceId,
      });
      if (poolRefusal && heldByOtherReply) {
        const holders = poolRefusal.holders.map((holder) => ({
          ...holder,
          belongsToThisTurn: ctx.dbWriter.creditHoldIds.includes(holder.holdId),
        }));
        const freshConcurrentHolds = holders.filter(
          (holder) =>
            !holder.belongsToThisTurn &&
            holder.lastRefreshAgeMs >= 0 &&
            holder.lastRefreshAgeMs < CREDIT_HOLD_KEEPALIVE_MS &&
            holder.expiresInMs > 0,
        );
        const freshHeldCredits = freshConcurrentHolds.reduce(
          (total, holder) => total + holder.amount,
          0,
        );
        // A running reply can keep its hold across many renewals. The latest
        // refresh and the complete locked snapshot establish concurrency.
        // Paid wallets too (prod 12-10 QCOIvw_3: a paid user's long GLM run
        // kept 31 fresh step holds = the whole 133-credit balance; a second
        // thread was refused correctly). The repository counts fresh holds
        // over ALL rows, so a sample capped at 24 no longer reads as stale.
        const allHoldsFresh =
          poolRefusal.freshHolderCount !== undefined &&
          poolRefusal.freshHeldCredits !== undefined
            ? poolRefusal.freshHolderCount === poolRefusal.activeHolderCount &&
              Math.abs(poolRefusal.freshHeldCredits - poolRefusal.reserved) <
                1e-6
            : holders.length === poolRefusal.activeHolderCount &&
              holders.length === freshConcurrentHolds.length &&
              Math.abs(freshHeldCredits - poolRefusal.reserved) < 1e-9;
        const expectedConcurrency =
          poolRefusal.reservationDecision === "no-hold" &&
          ctx.dbWriter.creditHoldIds.length === 0 &&
          allHoldsFresh;
        const log = expectedConcurrency
          ? this.p.logger.info.bind(this.p.logger)
          : this.p.logger.warn.bind(this.p.logger);
        log(
          expectedConcurrency
            ? OperationalOutcome.CONCURRENT_CHAT_CREDIT_HOLD
            : "[AI Stream] Request refused - pool credits held by another in-flight reply",
          {
            refusalDetail: {
              model: modelConfig.id,
              threadId,
              inputTokens,
              requiredCredits: cap.requiredCredits,
              poolSpendableCredits: poolRefusal.spendable,
              heldCredits: poolRefusal.reserved,
              availableCredits: poolRefusal.availableCredits,
              reservationDecision: poolRefusal.reservationDecision,
              completedModelSteps: ctx.tokenStepCount,
              turnRemainingCredits: remainingCredits,
              ownTurnHoldIds: [...ctx.dbWriter.creditHoldIds],
              activeHolderCount: poolRefusal.activeHolderCount,
              freshHolderCount: poolRefusal.freshHolderCount,
              freshHeldCredits: poolRefusal.freshHeldCredits,
              freshSampledHeldCredits: freshHeldCredits,
              holders,
              freeTier: isInFlightHold,
            },
          },
        );
      }
      this.p.logger.info("[AI Stream] Balance refused prepared model request", {
        // requiredCredits > remainingCredits proves the refusal; the model and
        // amounts are per occurrence (outside the fingerprint).
        refusalDetail: {
          model: modelConfig.id,
          inputTokens,
          requiredCredits: cap.requiredCredits,
          remainingCredits: spendableCredits,
          gate: poolRefusal ? "pool-reservation" : "turn-budget",
          turnRemainingCredits: remainingCredits,
          poolSpendableCredits: poolRefusal?.spendable ?? null,
          heldElsewhereCredits: poolRefusal?.reserved ?? 0,
          preparationCredits: ctx.dbWriter.totalCreditsDeducted,
          threadId,
        },
        dailyLimit: !poolRefusal && dailyLimitMessage !== undefined,
      });
      return error;
    }
    const taskRefusal = await this.taskDispatchRefusal(true, {
      inputTokens,
      model: modelConfig,
    });
    if (taskRefusal) {
      const message = abortInterruptionMessage(taskRefusal, t);
      const error = fail({
        message,
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      });
      await ctx.dbWriter.emitErrorMessage({
        threadId,
        user,
        content: message,
        error,
        errorType: StreamErrorType.STREAM_INTERRUPTED,
        parentId: ctx.lastParentId,
        sequenceId: ctx.lastSequenceId,
      });
      return error;
    }
    setPhase("streaming");
    await this.runInner(
      languageModel,
      messages,
      this.stepOutputBudget(inputTokens),
      setPhase,
    );
    return this.inferenceRefusal;
  }

  /**
   * The native run grant cannot pay another hidden request: record the budget
   * stop (finalize shows it like a stopped tool loop) and end the CLI run.
   * The meter's signal asks the provider to interrupt; an overrun past the
   * turn's ceiling also aborts the stream, so a CLI that ignores the signal
   * cannot keep spending. Either way the measured usage is billed.
   */
  private stopNativeRun(stop: NativeGrantStop, inputTokens: number): void {
    const { ctx, logger, modelConfig, threadId, streamAbortController } =
      this.p;
    ctx.creditBudgetStopped = true;
    ctx.creditBudgetNextStep = {
      inputTokens,
      requiredCredits:
        stop.kind === "overrun" ? stop.ceilingCredits : stop.requiredCredits,
      remainingCredits:
        stop.kind === "refused"
          ? stop.availableCredits
          : stop.kind === "ceiling"
            ? stop.remainingCredits
            : 0,
    };
    logger.info("[AI Stream] Native run credits exhausted - stopping the CLI", {
      model: modelConfig.id,
      threadId,
      ...stop,
    });
    if (stop.kind === "overrun" && !streamAbortController.signal.aborted) {
      streamAbortController.abort(
        new StreamAbortError(AbortReason.BUDGET_EXCEEDED),
      );
    }
  }

  private async runInner(
    languageModel: ReturnType<StreamLoopParams["provider"]["chat"]>,
    messages: ModelMessage[],
    initialMaxOutputTokens: number | undefined,
    setPhase: (phase: ActiveLoopPhase) => void,
  ): Promise<void> {
    const {
      modelConfig,
      streamAbortController,
      systemPrompt,
      tools: loadedTools,
      ctx,
      ttsHandler,
      logger,
    } = this.p;

    // Revival turns are TEXT-ONLY BY CONTRACT (see prepareStep): tools stay
    // loaded (a queued user message may arrive mid-revival and turn the stream
    // into a real turn), but the ack steps run with toolChoice:"none".
    // Every live tool result passes the same bound as history results
    // (context/tool-result-bound.ts): one huge result must not fill the
    // context for every later step of the turn. No loaded tool brings its
    // own toModelOutput today; one that does keeps it unchanged.
    const mediaNames = chatMediaNames(this.p.toolExecutionContext);
    const fetchImpl = createFixtureFetch(this.p.toolExecutionContext, logger);
    const tools: ToolSet | undefined = loadedTools
      ? Object.fromEntries(
          Object.entries(loadedTools).map(([name, loadedTool]) => [
            name,
            loadedTool.toModelOutput
              ? loadedTool
              : {
                  ...loadedTool,
                  toModelOutput: async ({ output }: { output: WidgetData }) =>
                    toolOutputForModel(
                      await liveExecuteToolOutput(
                        output,
                        modelConfig,
                        logger,
                        mediaNames,
                        fetchImpl,
                      ),
                      mediaNames,
                      modelConfig.contextWindow,
                    ),
                },
          ]),
        )
      : undefined;

    // Build generation settings for custom media providers.
    // providerOptions must be Record<string, JSONObject> (provider-keyed
    // objects). We use the "generation" key; custom providers read
    // options.providerOptions?.["generation"].
    const { imageSize, imageQuality, musicDuration } = this.p;
    const generationSettings: Record<string, string> = {};
    if (imageSize) {
      generationSettings["imageSize"] = imageSize;
    }
    if (imageQuality) {
      generationSettings["imageQuality"] = imageQuality;
    }
    if (musicDuration) {
      generationSettings["musicDuration"] = musicDuration;
    }
    const hasGenerationSettings = Object.keys(generationSettings).length > 0;

    this.p.ctx.mediaPrompt = this.extractMediaPrompt();
    this.p.ctx.mediaCreditCost = calculateCreditCost(modelConfig, 0, 0, 0, 0);

    const mediaOptions: Record<string, Record<string, JSONValue>> = {};
    if (hasGenerationSettings) {
      mediaOptions["generation"] = generationSettings;
    }
    if (modelConfig.outputs?.includes("image")) {
      mediaOptions["openrouter"] = {
        modalities: ["text", "image"] as JSONValue,
      };
    }

    const withReasoning = (
      route: ChatModelOption,
      maxOutputTokens: number | undefined,
    ): typeof mediaOptions => {
      const merged = { ...mediaOptions };
      const { toolExecutionContext } = this.p;
      const reasoning = toolExecutionContext.conciseThinking
        ? conciseReasoningEffort(route)
        : chatReasoningEffort(route, {
            maxOutputTokens,
            interactive: hasSomeoneToAsk(toolExecutionContext),
            chosen: this.p.reasoningEffort,
          });
      for (const [provider, options] of Object.entries(
        reasoning?.providerOptions ?? {},
      )) {
        merged[provider] = { ...merged[provider], ...options };
      }
      return merged;
    };
    const providerOptions = withReasoning(modelConfig, initialMaxOutputTokens);

    // Record the time the request is sent to the model - used for true TTFT calculation
    ctx.requestStartTime = Date.now();
    ctx.stepPricingStartedAt = ctx.requestStartTime;
    ctx.activeProviderRequestId = null;
    ctx.lastProviderErrorRecorded = false;

    // The vendor's published sampling; none for models that reject temperature.
    const temperatureParam = chatSamplingParams(modelConfig.features);

    this.lastPromptMessages = messages;
    this.lastPromptSystem = systemPrompt;
    let nextStep: PreparedStep | null = null;
    ctx.creditBudgetOutputTokens = initialMaxOutputTokens ?? null;
    const { nativeSession, tools: nativeTools, activeToolNames } = this.p;
    if (nativeSession && nativeTools) {
      const offeredTools = Object.fromEntries(
        Object.entries(nativeTools)
          // The dispatcher checks the requested inner tool against the same
          // user's whitelist and confirmation settings.
          .filter(
            ([name]) =>
              name === EXECUTE_TOOL_ALIAS ||
              !activeToolNames ||
              activeToolNames.has(name),
          )
          .map(([name, tool]) => [
            name,
            this.creditHolds.wrapNativeGatewayTool(tool),
          ]),
      );
      nativeSession.gateway = new NativeGatewayPump(
        offeredTools,
        messages,
        ctx.sequenceId,
        this.p.t,
      );
    }
    if (settlesOnWireReceipt(modelConfig)) {
      this.wireBillingModel = languageModel;
    }
    const primaryRun = this.startModelRun({
      model: surfaceMissingToolCall(languageModel),
      messages,
      system: systemPrompt,
      maxOutputTokens: initialMaxOutputTokens,
      providerOptions,
      samplingParams: temperatureParam,
      stepOffset: 0,
      ...(tools
        ? {
            tools,
            stopWhen: async ({ steps }): Promise<boolean> => {
              // The SDK does not wait for the stream consumer. Discovered
              // tools run there (tool-parts.ts onToolError): wait for their
              // outcome, which can also stop the loop (confirmation, endLoop).
              const fallbackCalls = (steps.at(-1)?.content ?? []).flatMap(
                (part) =>
                  part.type === "tool-error" &&
                  !Object.hasOwn(loadedTools ?? {}, part.toolName)
                    ? [part.toolCallId]
                    : [],
              );
              await this.fallbackToolOutputs.settled(
                fallbackCalls,
                streamAbortController.signal,
              );
              const lastStep = steps.at(-1);
              for (const id of fallbackCalls) {
                if (this.fallbackToolOutputs.rejectedInput(id)) {
                  ctx.sdkEndLoop.rejectCall(id);
                } else if (this.fallbackToolOutputs.failed(id)) {
                  ctx.sdkEndLoop.failCall(id);
                }
              }
              const endLoop = endLoopVerdict(this, ctx.sdkEndLoop);
              const closedAfterRename =
                ctx.sdkEndLoop.canCloseAfterRename() &&
                ctx.pendingWakeUpInjections.length === 0 &&
                !QueueRegistry.hasQueued(this.p.threadId);
              if (endLoop !== null && endLoop !== "stop") {
                logger.info(
                  "[AI Stream] endLoop ignored: the turn still owes its answer",
                  {
                    threadId: this.p.threadId,
                    model: this.p.model,
                    toolNames: ctx.sdkLastStepToolNames,
                    next: endLoop,
                  },
                );
              }
              ctx.turnStillOpenNote = endLoop === "owes-answer";
              // endLoop / approve / wait: stop before the next AI turn starts.
              // The current step (tool calls + results) finishes naturally;
              // this predicate prevents the AI SDK from making another API
              // request. (wakeUp results do NOT stop the loop — they are
              // injected into the next step by prepareStep so the model
              // acknowledges them in-context.) How the turn ends is decided
              // in one place (turn-end.ts); this collects what it needs.
              const { maxToolCalls, toolExecutionContext } = this.p;
              const turnSteps = steps.length - ctx.turnStepOffset;
              const nothingWaits =
                ctx.pendingWakeUpInjections.length === 0 &&
                !QueueRegistry.hasQueued(this.p.threadId);
              const renameRepairsDue =
                turnSteps >= 2 &&
                nothingWaits &&
                steps.slice(-2).every(onlyRejectedRenames);
              const truncatedPause = streamAbortController.signal.aborted
                ? null
                : this.noteTruncatedToolCalls(steps);
              if (maxToolCalls === undefined) {
                await this.refreshLiveTurnLimits();
              }
              const creditLimit = this.p.turnCreditLimit;
              const decision = afterToolStep({
                aborted: streamAbortController.signal.aborted,
                endLoop,
                closedAfterRename,
                awaitingConfirmation:
                  ctx.stepHasToolsAwaitingConfirmation ||
                  toolExecutionContext.stepHasToolsAwaitingConfirmation ===
                    true,
                waitingForRemoteResult:
                  toolExecutionContext.waitingForRemoteResult === true,
                limitAnswerTaken: ctx.forceAnswerNextStep
                  ? null
                  : ctx.limitAnswer,
                renameRepairsDue,
                renameAnswerAvailable:
                  endLoopNeedsAnswerStep(toolExecutionContext) &&
                  ctx.sdkEndLoop.owesAnswer() &&
                  !ctx.forcedAnswerStepUsed,
                answerStepUsed: ctx.forcedAnswerStepUsed,
                truncatedTwice: truncatedPause !== null,
                explicitCap:
                  maxToolCalls === undefined
                    ? null
                    : { done: steps.length, cap: maxToolCalls },
                stepLimit:
                  maxToolCalls === undefined
                    ? {
                        done: turnSteps,
                        limit: this.p.turnStepLimit ?? DEFAULT_TURN_STEP_LIMIT,
                      }
                    : null,
                creditLimit:
                  maxToolCalls === undefined &&
                  creditLimit !== undefined &&
                  creditLimit > 0
                    ? { used: this.turnCreditsUsed(), limit: creditLimit }
                    : null,
                drainCheckpoint:
                  this.p.canCheckpointForDrain === true &&
                  maxToolCalls === undefined &&
                  lastStep?.finishReason === "tool-calls" &&
                  lastStep.content.some(
                    (part) =>
                      part.type === "tool-result" || part.type === "tool-error",
                  ) &&
                  nothingWaits &&
                  isDrainRequested(),
              });
              if (decision.kind === "stop") {
                this.applyTurnStop(decision.reason, steps.length);
                return true;
              }
              if (decision.kind === "answer") {
                this.grantAnswerStep(
                  decision.limit,
                  steps.length,
                  truncatedPause,
                );
              }
              this.noteSearchProgress(steps);
              nextStep = await this.prepareAffordableNextStep(steps);
              if (nextStep === null || streamAbortController.signal.aborted) {
                ctx.sdkStopReason = streamAbortController.signal.aborted
                  ? "aborted"
                  : ctx.reachedTurnCreditLimit !== null
                    ? "turn-credit-limit"
                    : "next-step-not-prepared";
                return true;
              }
              return false;
            },
            prepareStep: (): PreparedStep => {
              ctx.stepPricingStartedAt = Date.now();
              ctx.activeProviderRequestId = null;
              ctx.lastProviderErrorRecorded = false;
              ctx.creditBudgetOutputTokens =
                nextStep?.maxOutputTokens ?? initialMaxOutputTokens ?? null;
              return nextStep?.messages
                ? {
                    ...nextStep,
                    messages: withSdkImageFileParts(nextStep.messages),
                  }
                : (nextStep ?? {});
            },
          }
        : {}),
    });

    const primaryPump = await this.pumpStreamResult(
      primaryRun.result,
      setPhase,
    );
    if (primaryPump.terminated) {
      return;
    }

    let finalRun = primaryRun;
    let finalSawFinish = primaryPump.sawFinish;
    const primaryLastStep = ctx.lastStep;

    if (
      primaryPump.sawFinish &&
      !streamAbortController.signal.aborted &&
      !this.taskDispatchStop &&
      primaryRun.stepCount > 0 &&
      primaryLastStep !== null &&
      primaryLastStep.finishReason !== null &&
      needsAnswerRetry({
        finishReason: primaryLastStep.finishReason,
        finalStepToolCallCount: primaryLastStep.toolCallCount,
        finalStepFileCount: primaryLastStep.fileCount,
        turnHasAnswerText: ctx.turnHasAnswerText,
        producedMedia:
          primaryLastStep.fileCount > 0 ||
          Boolean(ctx.dbWriter.lastGeneratedMediaUrl),
        emptyStepAfterTools: ctx.emptyStepAfterTools,
        needsAnswer: endLoopNeedsAnswerStep(this.p.toolExecutionContext),
        forcedAnswerStepSpent:
          ctx.forcedAnswerStepUsed &&
          (primaryLastStep.outcome.kind === "billed" ||
            primaryLastStep.reasoningTokens > 0 ||
            // Its receipts are charged whatever they brought.
            this.p.modelConfig.apiProvider === ApiProvider.OPENUNCENSORED),
        hasProviderError:
          ctx.lastProviderErrorRecorded || ctx.lastProviderErrorText !== null,
        isNativeSession: Boolean(this.p.nativeSession),
        pausedOrStopped: Boolean(
          ctx.reachedTurnStepLimit ||
          ctx.reachedTurnCreditLimit ||
          ctx.reachedTruncatedToolCall ||
          ctx.renameRepairsExhausted ||
          ctx.drainHandoffBudget ||
          ctx.sdkStopReason === "end-loop",
        ),
      })
    ) {
      const recoveryStepOffset = primaryRun.stepCount;
      const recoveryMessages: ModelMessage[] = [
        ...this.lastPromptMessages,
        { role: "system", content: EMPTY_ANSWER_INSTRUCTIONS },
      ];
      const emptyRoute = this.p.modelConfig;
      const recoveryRoute = await this.answerRecoveryRoute(recoveryMessages);
      const recoveryBudget = await this.prepareReasoningOnlyRecoveryBudget(
        recoveryMessages,
        recoveryStepOffset,
        recoveryRoute,
      );
      if (recoveryBudget !== null) {
        // After the empty step is on its own route's record.
        const recoveryModel = recoveryRoute
          ? this.switchToRoute(recoveryRoute)
          : languageModel;
        const recoveryOptions = withReasoning(
          this.p.modelConfig,
          recoveryBudget.maxOutputTokens,
        );
        ctx.forcedAnswerStepUsed = true;
        ctx.emptyStepAfterTools = null;
        ctx.stepPricingStartedAt = Date.now();
        ctx.activeProviderRequestId = null;
        ctx.lastProviderErrorRecorded = false;
        ctx.creditBudgetOutputTokens = recoveryBudget.maxOutputTokens ?? null;
        this.lastPromptMessages = recoveryMessages;
        ctx.estimatedInputTokens = recoveryBudget.inputTokens;
        logger.info(
          "[AI Stream] Retrying once with a text-only answer step after a stop without an answer",
          {
            model: this.p.model,
            apiProvider: emptyRoute.apiProvider,
            providerModel: emptyRoute.providerModel,
            answerRoute: this.p.modelConfig.apiProvider,
            threadId: this.p.threadId,
            reasoningTokens: primaryLastStep.reasoningTokens,
            steps: ctx.tokenStepCount,
          },
        );
        finalRun = this.startModelRun({
          model: recoveryModel,
          messages: recoveryMessages,
          system: this.lastPromptSystem,
          maxOutputTokens: recoveryBudget.maxOutputTokens,
          providerOptions: recoveryOptions,
          samplingParams: temperatureParam,
          stepOffset: recoveryStepOffset,
        });
        const recoveryPump = await this.pumpStreamResult(
          finalRun.result,
          setPhase,
        );
        if (recoveryPump.terminated) {
          return;
        }
        finalSawFinish = recoveryPump.sawFinish;
        if (finalRun.completion?.text.trim()) {
          // The answer arrived, but the first route failed the request. A turn
          // that stays empty gets its row in finalize.
          logger.error("[AI Stream] Route ended the turn without an answer", {
            model: this.p.model,
            apiProvider: emptyRoute.apiProvider,
            providerModel: emptyRoute.providerModel,
            finishReason: primaryLastStep.finishReason,
            recovered: true,
            answerRoute: {
              apiProvider: this.p.modelConfig.apiProvider,
              providerModel: this.p.modelConfig.providerModel,
            },
            reasoningTokens: primaryLastStep.reasoningTokens,
            threadId: this.p.threadId,
          });
        }
      }
    }

    setPhase("terminal");
    // A dispatch refusal lets the SDK finish so the pump can consume the
    // completed step before abort cleanup and settlement run.
    if (this.taskDispatchStop && !streamAbortController.signal.aborted) {
      streamAbortController.abort(this.taskDispatchStop);
    }
    if (
      (!finalSawFinish || this.taskDispatchStop) &&
      streamAbortController.signal.aborted
    ) {
      if (ttsHandler) {
        ttsHandler.cancel();
      }
      if (!ctx.abortHandled) {
        await this.runAbortHandler(
          this.abortReasonAsError(streamAbortController.signal.reason),
        );
        ctx.abortHandled = true;
      }
      return;
    }

    // A provider can fail to start another step after completing an earlier
    // one. Without a finish part, the end callback describes the earlier step.
    await complete(
      this,
      finalRun.result,
      finalSawFinish ? finalRun.completion : undefined,
    );
  }

  /**
   * The one way this harness starts a model run: the tool loop and the
   * text-only answer step differ in their input only. Timing, receipts and
   * step accounting hang on it here, with or without tools.
   */
  private startModelRun(input: ModelRunInput): ModelRun {
    const { ctx, streamAbortController } = this.p;
    const { messages, tools, providerOptions, maxOutputTokens } = input;
    const run: Omit<ModelRun, "result"> = {
      completion: undefined,
      stepCount: 0,
    };
    const result = aiStreamText({
      model: input.model,
      messages: withSdkImageFileParts(messages),
      onStepStart: ({ stepNumber }): void => {
        this.finishedModelCall = null;
        this.failoversAtStepStart = nanoGptRouteFailoversStarted(
          this.failoverBillingModel,
        );
        this.p.timing?.startStep(input.stepOffset + stepNumber);
      },
      onChunk: ({ chunk }): void => {
        this.replacedAttempts.observe(chunk);
        const isToolOutput = classifySdkOutputChunk(chunk);
        if (isToolOutput !== null) {
          this.p.timing?.recordSdkOutput(isToolOutput);
        }
      },
      onLanguageModelCallStart: (request): void => {
        this.p.timing?.recordStepRequest(
          stepRequestSettings(request, providerOptions),
        );
      },
      onLanguageModelCallEnd: ({
        content,
        finishReason,
        usage,
        responseId,
        providerMetadata,
      }): Promise<void> | undefined => {
        // Explicit fields: the SDK's usage is read now, before tools run.
        this.noteFinishedModelCall({
          usage: {
            inputTokens: usage.inputTokens,
            outputTokens: usage.outputTokens,
            totalTokens: usage.totalTokens,
            inputTokenDetails: {
              cacheReadTokens: usage.inputTokenDetails.cacheReadTokens,
              cacheWriteTokens: usage.inputTokenDetails.cacheWriteTokens,
            },
            raw: usage.raw,
          },
          finishReason,
          providerMetadata,
          responseId,
          text: content
            .map((part) => (part.type === "text" ? part.text : ""))
            .join(""),
          toolCalls: content.filter((part) => part.type === "tool-call"),
          files: content.flatMap((part) =>
            part.type === "file" ? [{ mediaType: part.file.mediaType }] : [],
          ),
        });
        if (
          !tools ||
          (finishReason !== "stop" && finishReason !== "tool-calls") ||
          !content.some(
            (part) =>
              part.type === "tool-call" &&
              !part.invalid &&
              Object.hasOwn(tools, part.toolName),
          )
        ) {
          return undefined;
        }
        // The SDK awaits this before executing tools, independent of how far
        // the stream consumer got with persisting tool-call messages.
        const outputChars = content.reduce((length, part) => {
          switch (part.type) {
            case "text":
            case "reasoning":
              return length + part.text.length;
            case "tool-call":
              return length + (JSON.stringify(part.input)?.length ?? 0);
            default:
              return length;
          }
        }, 0);
        return this.creditHolds.toolPhaseStarted({
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          outputChars,
        });
      },
      onStepEnd: async (stepResult): Promise<void> => {
        const { performance: step, stepNumber } = stepResult;
        this.p.timing?.sdkStepEnded(
          input.stepOffset + stepNumber,
          step.stepTimeMs,
          step.responseTimeMs,
          step.toolExecutionMs,
          {
            toolCalls: stepResult.toolCalls,
            content: stepResult.content,
            providerCompletion: {
              finishReason: stepResult.finishReason,
              outputTokens: stepResult.usage.outputTokens,
              reasoningTokens:
                stepResult.usage.outputTokenDetails.reasoningTokens,
              hasText:
                this.replacedAttempts.keptText(stepResult.text).trim() !== "",
              firstOutputMs:
                step.timeToFirstOutputMs === undefined
                  ? undefined
                  : Math.round(step.timeToFirstOutputMs),
              longestOutputGapMs:
                step.timeBetweenOutputChunksMs === undefined
                  ? undefined
                  : Math.round(step.timeBetweenOutputChunksMs.max),
            },
          },
        );
        run.stepCount = stepNumber + 1;
        // Read here (SDK-typed) so steps.ts stays free of the SDK's
        // untyped tool input: what each call of this step was and whether
        // it asked endLoop (rule in end-loop.ts).
        const rejected = validationRejectedToolCalls(stepResult);
        const failed = failedToolCalls(stepResult);
        if (stepNumber > 0) {
          ctx.sdkEndLoop.finishStep();
        }
        let onlyRenameCalls = stepResult.toolCalls.length > 0;
        let onlyHousekeepingCalls = onlyRenameCalls;
        const toolNames: string[] = [];
        const completedCalls = new Set(
          stepResult.toolResults.map((toolResult) => toolResult.toolCallId),
        );
        const finishedCalls: Pick<FinishedCall, "succeeded">[] = [];
        for (const call of stepResult.toolCalls) {
          const controls = modelDispatchControls(
            call.toolName,
            WidgetDataSchema.safeParse(call.input).data,
          );
          toolNames.push(controls.wrappedToolName ?? call.toolName);
          const rename = isThreadRenameCall(
            call.toolName,
            controls.wrappedToolName,
          );
          onlyRenameCalls &&= rename;
          onlyHousekeepingCalls &&= isAnswerHousekeepingCall(
            call.toolName,
            controls.wrappedToolName,
          );
          ctx.sdkEndLoop.recordCall(
            call.toolCallId,
            call.toolName,
            controls.wrappedToolName,
          );
          if (controls.callbackMode === CallbackMode.END_LOOP) {
            ctx.sdkEndLoop.requestEndLoop(call.toolCallId);
          }
          const rejectedCall =
            rejected.has(call.toolCallId) ||
            InvalidToolInputError.isInstance(call.error);
          const failedCall = failed.has(call.toolCallId);
          if (rejectedCall) {
            ctx.sdkEndLoop.rejectCall(call.toolCallId);
          } else if (failedCall) {
            ctx.sdkEndLoop.failCall(call.toolCallId);
          }
          if (
            rejectedCall ||
            failedCall ||
            completedCalls.has(call.toolCallId)
          ) {
            finishedCalls.push({
              succeeded: !rejectedCall && !failedCall,
            });
          }
        }
        // Explicit fields, never a spread: the SDK's step result is a
        // class whose usage/text/files are prototype getters.
        await this.onStepFinish({
          usage: stepResult.usage,
          finishReason: stepResult.finishReason,
          providerMetadata: stepResult.providerMetadata,
          response: stepResult.response,
          files: stepResult.files,
          text: this.replacedAttempts.keptText(stepResult.text),
          providerTextPresent: stepResult.text.length > 0,
          toolResultsInPrompt:
            stepNumber === 0 && messages.at(-1)?.role === "tool",
          toolCallCount: stepResult.toolCalls.length,
          toolNames,
          finishedCalls:
            finishedCalls.length === stepResult.toolCalls.length
              ? finishedCalls
              : undefined,
          onlyRenameCalls,
          onlyHousekeepingCalls,
        });
      },
      onEnd: (event): void => {
        run.completion = event;
      },
      ...replacementParamsFor(this.p.modelConfig),
      ...input.samplingParams,
      ...(maxOutputTokens !== undefined ? { maxOutputTokens } : {}),
      abortSignal: streamAbortController.signal,
      system: input.system ? cachedSystemInstructions(input.system) : undefined,
      allowSystemInMessages: true,
      ...(Object.keys(providerOptions).length > 0 ? { providerOptions } : {}),
      ...(tools
        ? {
            tools,
            stopWhen: input.stopWhen,
            prepareStep: input.prepareStep,
          }
        : {}),
    });
    return Object.assign(run, { result });
  }

  private async prepareReasoningOnlyRecoveryBudget(
    recoveryMessages: ModelMessage[],
    stepNumber: number,
    nextRoute: ChatModelOption | undefined,
  ): Promise<{
    maxOutputTokens: number | undefined;
    inputTokens: number;
  } | null> {
    if (!(await this.canDispatchFollowup(false))) {
      return null;
    }
    const priorPromptEstimate = await this.estimateStepInput(
      [...this.lastPromptMessages],
      this.lastPromptSystem,
    );
    const route = nextRoute ?? this.p.modelConfig;
    const budgetModel =
      this.wireBillingModel && !nextRoute
        ? await getOpenUncensoredBudgetModel(
            this.wireBillingModel,
            route,
            this.p.streamAbortController.signal,
          )
        : route;
    const { cap, inputTokens } = await this.checkNextStepBudget(
      recoveryMessages,
      this.lastPromptSystem,
      priorPromptEstimate,
      stepNumber,
      budgetModel,
    );
    if (cap.kind === "unaffordable") {
      return null;
    }
    if (!promptFitsContextWindow(inputTokens, route.contextWindow)) {
      return null;
    }
    const held = await this.creditHolds.reserve({
      inputTokens,
      cap,
      budgetModel,
    });
    if (held.kind !== "granted") {
      return null;
    }
    if (
      !(await this.canDispatchFollowup(true, {
        inputTokens,
        model: budgetModel,
      }))
    ) {
      return null;
    }
    return {
      maxOutputTokens: this.stepOutputBudget(inputTokens, route),
      inputTokens,
    };
  }

  private async pumpStreamResult(
    streamResult: ReturnType<typeof aiStreamText>,
    setPhase: (phase: ActiveLoopPhase) => void,
  ): Promise<{ sawFinish: boolean; terminated: boolean }> {
    const { ctx, logger, streamAbortController, ttsHandler } = this.p;
    const reader = openCancellableStreamReader(
      streamResult.fullStream,
      streamAbortController.signal,
      (error) => {
        logger.warn("[AI Stream] SDK stream cancellation failed", {
          runId: ctx.streamRunId ?? ctx.preGeneratedAssistantMessageId,
          errorName: error instanceof Error ? error.name : typeof error,
        });
      },
    );
    let sawFinish = false;
    this.consumedSteps.start();
    try {
      for (
        let next = await reader.read();
        !next.done;
        next = await reader.read()
      ) {
        const part = next.value;
        // Eagerly bail out if the stream was cancelled — do not drain buffered
        // parts that the AI provider already sent. Without this check the SDK
        // keeps yielding already-buffered tokens even after abort fires.
        if (streamAbortController.signal.aborted) {
          // oxlint-disable-next-line restricted/restricted-syntax -- Throw is required here to escape the for-await loop cleanly and reach the catch block that calls runAbortHandler
          throw new DOMException("Stream aborted", "AbortError");
        }
        sawFinish ||= part.type === "finish";
        if (
          part.type === "text-start" ||
          part.type === "text-delta" ||
          part.type === "reasoning-start" ||
          part.type === "reasoning-delta" ||
          part.type === "tool-input-start" ||
          part.type === "tool-input-delta" ||
          part.type === "tool-call" ||
          part.type === "file"
        ) {
          ctx.firstPartTime ??= Date.now();
          this.p.timing?.receivedPart();
        }
        const { shouldAbort } = await this.onPart(part, setPhase);
        setPhase("streaming");

        if (shouldAbort) {
          // Stream was intentionally aborted (e.g. REMOTE_TOOL_WAIT, endLoop).
          // Run the abort handler now - the loop exits via 'return', not via an
          // exception, so the catch below will NOT fire. The handler sets
          // thread → "waiting" for REMOTE_TOOL_WAIT so clearStreamingState (in
          // the orchestrator's finally) sees the state and skips.
          if (streamAbortController.signal.aborted && !ctx.abortHandled) {
            setPhase("terminal");
            await this.runAbortHandler(
              this.abortReasonAsError(streamAbortController.signal.reason),
            );
            ctx.abortHandled = true;
          }
          return { sawFinish, terminated: true };
        }
      }
    } catch (streamError) {
      setPhase("terminal");
      // Cancel TTS generation immediately to avoid wasting API calls + credits
      if (ttsHandler) {
        ttsHandler.cancel();
      }

      // If the stream was intentionally aborted, run the abort handler for
      // cleanup (save partial content, deduct credits, emit interruption
      // message). Idempotent via ctx.abortHandled.
      if (streamAbortController.signal.aborted) {
        const abortError = this.abortReasonAsError(
          streamAbortController.signal.reason,
        );

        if (!ctx.abortHandled) {
          await this.runAbortHandler(abortError);
          ctx.abortHandled = true;
        } else {
          logger.debug(
            "[AI Stream] Swallowing post-abort error (already handled)",
            {
              abortReason: abortError.message,
              errorName:
                streamError instanceof Error ? streamError.name : "unknown",
              errorMessage:
                streamError instanceof Error
                  ? streamError.message
                  : String(streamError),
            },
          );
        }
        return { sawFinish, terminated: true };
      }

      // Non-abort error: try the abort handler (handles e.g. "Client disconnected")
      if (streamError instanceof Error) {
        const { wasHandled } = await this.runAbortHandler(streamError);
        if (wasHandled) {
          ctx.abortHandled = true;
          return { sawFinish, terminated: true };
        }
      }

      // Not an abort error, re-throw to outer StreamErrorCatchHandler
      // oxlint-disable-next-line restricted/restricted-syntax -- Re-throw is necessary here to propagate to StreamErrorCatchHandler
      throw streamError;
    } finally {
      reader.close();
      this.discardToolInputs();
      this.fallbackToolOutputs.close();
      this.consumedSteps.close();
    }
    return { sawFinish, terminated: false };
  }

  // ─── part pump ──────────────────────────────────────────────────────────────

  /**
   * Process a single stream part and update context
   */
  private async onPart<TOOLS extends ToolSet>(
    part: TextStreamPart<TOOLS>,
    setPhase: (phase: ActiveLoopPhase) => void,
  ): Promise<{ shouldAbort: boolean }> {
    const {
      ctx,
      threadId,
      model,
      streamAbortController,
      ttsHandler,
      logger,
      toolExecutionContext,
    } = this.p;

    if (
      this.p.modelConfig.apiProvider === ApiProvider.OPENUNCENSORED &&
      (part.type === "text-start" ||
        part.type === "reasoning-start" ||
        part.type === "tool-input-start")
    ) {
      const metadata = part.providerMetadata?.[ApiProvider.OPENUNCENSORED];
      const routeFailover = metadata?.["routeFailover"];
      if (typeof routeFailover === "string") {
        this.stepFailoverRoute = routeFailover;
      }
      const requestId = metadata?.["requestId"];
      if (!this.stepFailoverRoute || routeFailover === this.stepFailoverRoute) {
        ctx.activeProviderRequestId =
          typeof requestId === "string" ? requestId : null;
      }
    }

    // Output of the request in flight sizes its hold once tools start
    // running (a nested sub-agent must not find the whole pool held).
    if (part.type === "text-delta" || part.type === "reasoning-delta") {
      ctx.stepStreamedOutputChars += part.text.length;
      this.creditHolds.noteOutput(part.text.length);
      this.p.timing?.recordOutputChars(
        part.type === "text-delta" ? "text" : "reasoning",
        part.text.length,
      );
    } else if (part.type === "tool-input-delta") {
      ctx.stepStreamedOutputChars += part.delta.length;
      this.creditHolds.noteOutput(part.delta.length);
      this.p.timing?.recordOutputChars("toolInput", part.delta.length);
    } else if (
      part.type === "tool-call" &&
      !Object.hasOwn(this.p.tools ?? {}, part.toolName)
    ) {
      // The loop can execute a discovered tool that was not in the SDK's
      // tool set. That fallback does not go through SDK tool execution.
      await this.creditHolds.toolPhaseStarted();
    }

    // Raw chunks carry retry markers and the active provider receipt id.
    // They must not reach the inline-think flush below.
    if (part.type === "raw") {
      if (takeStreamFailureReceipt(part.rawValue)) {
        this.receivedStreamFailureReceipt = true;
      }
      const preview = toolInputPreviewSchema.safeParse(part.rawValue);
      if (preview.success) {
        if (preview.data) {
          this.showToolInput(
            `buffer:${preview.data.index}`,
            preview.data.id,
            preview.data.name,
          );
        } else {
          this.discardToolInputs();
        }
        return { shouldAbort: false };
      }
      // The request in flight's generation id: a step cut off by a stop is
      // priced from OpenRouter's generation stats (AbortErrorHandler).
      if (
        this.p.modelConfig.apiProvider === ApiProvider.OPENROUTER &&
        ctx.activeProviderRequestId === null
      ) {
        ctx.activeProviderRequestId = readOpenRouterGenerationId(part);
      } else if (
        this.p.modelConfig.apiProvider !== ApiProvider.OPENROUTER &&
        this.p.modelConfig.apiProvider !== ApiProvider.OPENUNCENSORED &&
        this.p.modelConfig.apiProvider !== ApiProvider.NANO_GPT &&
        ctx.activeProviderRequestId === null
      ) {
        ctx.activeProviderRequestId = readRawStreamResponseId(part);
      }
      const retry = attemptReplacedMarkerSchema.safeParse(part.rawValue);
      if (retry.success) {
        this.onProviderRetry(retry.data[ATTEMPT_REPLACED_MARKER_KEY].rule);
      }
      this.stepFailoverRoute =
        readNanoGptRouteFailover(part.rawValue) ?? this.stepFailoverRoute;
      if (
        this.p.modelConfig.apiProvider === ApiProvider.NANO_GPT ||
        this.stepFailoverRoute?.startsWith("nano-gpt:")
      ) {
        const receiptId = readNanoGptStreamReceiptId(part.rawValue);
        if (receiptId !== undefined) {
          ctx.activeProviderRequestId = receiptId;
        }
      }
      return { shouldAbort: false };
    }
    if (part.type === "start-step") {
      this.receivedStreamFailureReceipt = false;
      this.stepStart = {
        content: ctx.currentAssistantContent,
        messageId: ctx.currentAssistantMessageId,
      };
      this.stepSawText = false;
      this.stepFailoverRoute = undefined;
      ctx.stepStreamedOutputChars = 0;
    } else if (part.type === "text-start" || part.type === "text-delta") {
      this.stepSawText = true;
    }

    // A text block ended: release a held-back partial "<think" as content.
    // Any other non-text part ends the text run: also close an inline block
    // that the model never closed, before the part is handled.
    if (part.type === "text-end") {
      await this.applyInlineThinkEvents(ctx.inlineThink.flushBuffer());
    } else if (part.type !== "text-delta" && part.type !== "text-start") {
      await this.applyInlineThinkEvents(ctx.inlineThink.flush());
    }

    if (
      part.type === "text-start" ||
      part.type === "reasoning-start" ||
      (part.type === "tool-call" && !ctx.currentAssistantMessageId)
    ) {
      await this.placeNativeSteers();
    }

    if (part.type === "tool-input-start") {
      const alreadyPreviewed = [...this.toolInputPreviews.values()].some(
        (preview) => preview.callId === part.id,
      );
      if (!alreadyPreviewed) {
        this.showToolInput(`sdk:${part.id}`, part.id, part.toolName);
      }
      return { shouldAbort: false };
    }

    if (part.type === "file") {
      await this.onFilePart(part.file);
      return { shouldAbort: false };
    }

    if (part.type === "finish-step") {
      this.discardToolInputs();
      // In stream order with the step's deltas: the step is reported now.
      ctx.stepStreamedOutputChars = 0;
      setPhase("step-finalization");
      const { shouldAbort } = await this.onFinishStep();
      this.consumedSteps.finishStep();

      // Flush and reset TTS between steps so the generationChain doesn't grow
      // unboundedly across a multi-step run. Each step gets a clean chain;
      // audio for step N is fully emitted before step N+1 starts.
      // On abort we skip this - completion (complete()) handles the final flush.
      if (!shouldAbort && ttsHandler) {
        setPhase("speech");
        await ttsHandler.flush();
        ttsHandler.reset();
      }

      return { shouldAbort };
    }

    if (part.type === "text-delta") {
      // Once a tool in this step requires confirmation, discard any subsequent
      // text-deltas in the same step. The AI often emits follow-up text after
      // tool calls (e.g. "Waiting for your approval...") - we don't want this
      // persisted since the stream will stop at finish-step and the confirm flow
      // takes over. Do NOT abort the stream here - let the step finish naturally.
      if (ctx.stepHasToolsAwaitingConfirmation) {
        return { shouldAbort: false };
      }
      // Inline <think>…</think> in answer text becomes reasoning, for any model.
      await this.applyInlineThinkEvents(ctx.inlineThink.push(part.text));
      return { shouldAbort: streamAbortController.signal.aborted };
    }

    if (part.type === "reasoning-start") {
      await this.handleReasoningStart();
      return { shouldAbort: false };
    }

    if (part.type === "reasoning-delta") {
      this.handleReasoningDelta(part.text, part.providerMetadata);
      return { shouldAbort: false };
    }

    if (part.type === "reasoning-end") {
      this.handleReasoningEnd();
      return { shouldAbort: false };
    }

    if (part.type === "tool-call") {
      setPhase("tool-persistence");
      if (
        "toolCallId" in part &&
        "toolName" in part &&
        typeof part.toolCallId === "string" &&
        typeof part.toolName === "string"
      ) {
        // Guard against duplicate toolCallIds within one step. Some providers
        // (e.g. Gemini's OpenAI-compat shim) synthesize ids positionally per
        // response ("functions.<tool>:<index>"), which can collide for two
        // genuinely different parallel calls to the same tool. A second DB
        // row under the SAME toolCallId would violate "tool_use ids must be
        // unique" when history is resent - so the repeat occurrence gets its
        // own de-duplicated key instead of being silently dropped. The AI SDK
        // still runs this call for real regardless of what we do here, so
        // dropping it would lose a real result, not just log noise.
        const isRepeatToolCallId = ctx.allSeenToolCallIds.has(part.toolCallId);
        let effectiveToolCallId = part.toolCallId;
        if (isRepeatToolCallId) {
          const queue = ctx.duplicateToolCallKeys.get(part.toolCallId) ?? [];
          effectiveToolCallId = `${part.toolCallId}::dup${queue.length + 1}`;
          queue.push(effectiveToolCallId);
          ctx.duplicateToolCallKeys.set(part.toolCallId, queue);
          logger.warn(
            "[AI Stream] Duplicate toolCallId from model - disambiguating",
            {
              toolCallId: part.toolCallId,
              effectiveToolCallId,
              toolName: part.toolName,
            },
          );
        }
        ctx.allSeenToolCallIds.add(part.toolCallId);

        // SDK error messages interpolate the entire raw payload. Keep only the
        // schema issues for persistence and telemetry, including malformed JSON.
        const validationIssues = InvalidToolInputError.isInstance(part.error)
          ? toolValidationIssues(part.error)
          : undefined;
        const endPersistence = this.p.timing?.toolPersistence(
          "call",
          part.toolName,
        );
        const result = await this.onToolCall({
          validationIssues,
          type: "tool-call",
          toolCallId: effectiveToolCallId,
          toolName: part.toolName,
          messageId: this.takeToolInput(part.toolCallId),
          input:
            "input" in part
              ? WidgetDataSchema.safeParse(part.input).data
              : undefined,
          thoughtSignature: readThoughtSignature(part.providerMetadata),
        });
        endPersistence?.();
        if (!this.p.isIncognito) {
          this.p.timing?.recordToolMessage(
            part.toolCallId,
            result.pendingToolMessage.messageId,
          );
        }
        ctx.currentAssistantMessageId = result.currentAssistantMessageId;
        ctx.currentAssistantContent = result.currentAssistantContent;
        ctx.isInReasoningBlock = result.isInReasoningBlock;
        if (result.currentAssistantMessageId) {
          ctx.lastAssistantMessageId = result.currentAssistantMessageId;
        }

        this.advanceTip(result.pendingToolMessage.messageId);

        // Expose the current tool message ID to toolExecutionContext.
        // tools-loader execute() wrapper reads from ctx.pendingToolMessages
        // keyed by toolCallId for parallel-safe per-tool lookup.
        toolExecutionContext.currentToolMessageId =
          result.pendingToolMessage.messageId;

        // If escalateToTask() fired BEFORE this TOOL message was created (the common
        // case for interactive tools like claude-code), backfill the correct TOOL message
        // ID onto the escalated task row now that we have it.
        if (toolExecutionContext.pendingEscalatedTaskId) {
          const escalatedId = toolExecutionContext.pendingEscalatedTaskId;
          toolExecutionContext.pendingEscalatedTaskId = undefined; // consume it
          const toolMsgId = result.pendingToolMessage.messageId;
          void (async (): Promise<void> => {
            try {
              const { db: dbInst } = await import("next-vibe/database");
              const { cronTasks: cronTasksTable } =
                await import("next-vibe/tasks/cron/db");
              const { eq: drizzleEq } = await import("drizzle-orm");
              // Backfill wakeUpToolMessageId into the parked resume-stream task's taskInput jsonb.
              const parkedId = `resume-stream-parked-${escalatedId}`;
              const { sql: drizzleSql } = await import("drizzle-orm");
              await dbInst
                .update(cronTasksTable)
                .set({
                  taskInput: drizzleSql`${cronTasksTable.taskInput} || ${JSON.stringify({ wakeUpToolMessageId: toolMsgId })}::jsonb`,
                  updatedAt: new Date(),
                })
                .where(drizzleEq(cronTasksTable.id, parkedId));
              logger.debug(
                "[AI Stream] Backfilled wakeUpToolMessageId on parked resume task",
                {
                  escalatedId,
                  parkedId,
                  toolMsgId,
                },
              );
            } catch (err) {
              logger.warn(
                "[AI Stream] Failed to backfill toolMessageId on parked resume task",
                {
                  escalatedId,
                  toolMsgId,
                  error: err instanceof Error ? err.message : String(err),
                },
              );
            }
          })();
        }

        // Track the branch tip at the time of this tool call.
        // parentId is the assistant message that spawned the tool - this is the
        // correct leaf for deferred result insertion (wakeUp, approve, remote).
        // Updated on every tool-call so it reflects the latest branch tip if
        // multiple sequential tool calls happen in the same step.
        if (result.pendingToolMessage.toolCallData.parentId) {
          toolExecutionContext.leafMessageId =
            result.pendingToolMessage.toolCallData.parentId;
        }

        ctx.pendingToolMessages.set(
          effectiveToolCallId,
          result.pendingToolMessage,
        );
        this.p.nativeSession?.gateway?.acknowledgeCall(
          effectiveToolCallId,
          result.requiresConfirmation,
        );

        // APPROVE: mark that this stream has approve tools - abort deferred to finish-step.
        // stepHasToolsAwaitingConfirmation persists across steps so sequential tool calls
        // all complete before the stream aborts at the AI-response turn boundary.
        if (result.requiresConfirmation) {
          ctx.stepHasToolsAwaitingConfirmation = true;
          logger.debug(
            "[AI Stream] Tool requires confirmation - will abort at finish-step after all tool steps complete",
            {
              toolName: part.toolName,
              messageId: result.pendingToolMessage.messageId,
            },
          );
        }
      }

      return { shouldAbort: false };
    }

    if (part.type === "tool-error") {
      setPhase("tool-persistence");
      if (
        "toolCallId" in part &&
        "toolName" in part &&
        typeof part.toolCallId === "string" &&
        typeof part.toolName === "string"
      ) {
        const { effectiveToolCallId, pending } = this.resolvePendingToolMessage(
          part.toolCallId,
        );
        const endPersistence = this.p.timing?.toolPersistence(
          "error",
          part.toolName,
        );
        const result = await this.onToolError(
          {
            type: "tool-error",
            toolCallId: effectiveToolCallId,
            toolName: part.toolName,
            input: WidgetDataSchema.safeParse(part.input).data,
            providerExecuted: part.providerExecuted,
            error:
              part.error instanceof Error
                ? part.error
                : WidgetDataSchema.safeParse(part.error).data,
          },
          pending,
        ).finally(() => {
          // Release stopWhen for a call that kept the SDK's own error.
          this.fallbackToolOutputs.settle(part.toolCallId, null);
        });
        // A tool called by name runs in here and can wait for the person like
        // any other: the turn ends at its card, not as an empty answer.
        if (toolExecutionContext.stepHasToolsAwaitingConfirmation) {
          ctx.stepHasToolsAwaitingConfirmation = true;
        }
        endPersistence?.();
        if (result) {
          // Same tip-rewind guard as tool-result below: a matched pending
          // entry means the chain already advanced at tool-call time.
          if (!pending) {
            this.advanceTip(result.currentParentId);
          }
          ctx.pendingToolMessages.delete(effectiveToolCallId);
        }
        await this.creditHolds.finishNativeGatewayTool(part.toolCallId, false);
        this.p.nativeSession?.gateway?.acknowledgeResult(
          effectiveToolCallId,
          false,
        );
      }

      return { shouldAbort: false };
    }

    if (
      part.type === "tool-result" &&
      "toolCallId" in part &&
      "toolName" in part &&
      typeof part.toolCallId === "string" &&
      typeof part.toolName === "string"
    ) {
      setPhase("tool-persistence");
      // Wrapped confirmation gate: execute-tool sets the flag on the tool
      // execution context (it has no LoopContext access). Mirror it onto the
      // loop context so stopWhen/finish-step abort before the AI-response turn,
      // exactly like a direct call to a requiresConfirmation tool.
      if (toolExecutionContext.stepHasToolsAwaitingConfirmation) {
        ctx.stepHasToolsAwaitingConfirmation = true;
      }
      const { effectiveToolCallId, pending } = this.resolvePendingToolMessage(
        part.toolCallId,
      );
      const endPersistence = this.p.timing?.toolPersistence(
        "result",
        part.toolName,
      );
      const result = await this.onToolResult(
        {
          type: "tool-result",
          toolCallId: effectiveToolCallId,
          toolName: part.toolName,
          output: parseToolResultOutput(part.output),
          isError: "isError" in part ? Boolean(part.isError) : false,
        },
        pending,
      );
      endPersistence?.();
      const gatewayStopping =
        ctx.stepHasToolsAwaitingConfirmation ||
        consumerEndLoopStops(this) ||
        Boolean(toolExecutionContext.waitingForRemoteResult);
      await this.creditHolds.finishNativeGatewayTool(
        part.toolCallId,
        gatewayStopping,
      );
      const gatewayResult = this.p.nativeSession?.gateway?.acknowledgeResult(
        effectiveToolCallId,
        gatewayStopping,
      );
      if (result) {
        // The chain tip already advanced when the tool-call created its
        // message. Re-assigning from the result would REWIND the tip when a
        // later tool-call has advanced it meanwhile (rapid sequential calls:
        // result N can process after call N+1 created its message, forking
        // the chain). Only advance when the handler created a NEW message
        // (no pending entry - provider-executed tools).
        if (!pending) {
          this.advanceTip(result.currentParentId);
        }
        ctx.pendingToolMessages.delete(effectiveToolCallId);

        // Finalize and reset assistant message state so the next turn creates
        // a fresh message. This is critical for provider-executed tool loops
        // (e.g. Agent SDK) where the entire multi-turn conversation arrives
        // in a single stream without finish-step between turns.
        await this.closeAssistantMessage();

        // APPROVE: once every tool of this step has resolved and one of them
        // awaits confirmation, abort NOW - the provider stream may still be
        // open, and everything it sends past this point is discarded anyway.
        // Waiting for finish-step would hold the thread (and keep billing)
        // until the provider closes the stream on its own.
        if (
          !gatewayResult &&
          ctx.stepHasToolsAwaitingConfirmation &&
          ctx.pendingToolMessages.size === 0 &&
          !toolExecutionContext.waitingForRemoteResult
        ) {
          logger.debug(
            "[AI Stream] APPROVE - all tool results in, aborting provider stream before AI response turn",
            { toolName: part.toolName, toolCallId: part.toolCallId },
          );
          streamAbortController.abort(
            new StreamAbortError(AbortReason.TOOL_CONFIRMATION),
          );
          return { shouldAbort: true };
        }

        // Remote tool with callbackMode=wait: defer abort to finish-step (same as endLoop/approve).
        // finish-step fires after all tool results, before the AI SDK makes the next API call.
        // Aborting here (at tool-result) caused the AI SDK to sometimes initiate call 2 before
        // the abort signal was checked, consuming an extra fetch-cache counter slot and
        // skewing fixture indices. Deferring to finish-step guarantees no call 2.
        // /report backfills the real result and resume-stream wakes the thread.
        if (toolExecutionContext.waitingForRemoteResult) {
          logger.debug(
            "[AI Stream] Remote tool wait mode - deferring abort to finish-step",
            {
              toolName: part.toolName,
              toolCallId: part.toolCallId,
            },
          );
          // Don't clear waitingForRemoteResult yet - onFinishStep reads it.
        }

        // endLoop: decided at finish-step too, once every result is in.
      }

      return { shouldAbort: false };
    }

    if (part.type === "error") {
      const rawError = "error" in part ? part.error : undefined;
      // The SDK may append an empty-output part after a concrete upstream
      // failure. Keep the upstream cause for the error card and the run result.
      if (
        NoOutputGeneratedError.isInstance(rawError) &&
        ctx.lastProviderErrorText !== null
      ) {
        return { shouldAbort: false };
      }
      // After the SDK's own request retries the part is a RetryError whose
      // message only names the last error's class ("Last error:
      // AI_APICallError: <none>", prod 2026-11-27 Uncensored LM): read the
      // status and body from that last APICallError.
      const retryError = RetryError.isInstance(rawError) ? rawError : null;
      const retriedLastError = retryError?.lastError;
      const upstreamError = APICallError.isInstance(rawError)
        ? rawError
        : APICallError.isInstance(retriedLastError)
          ? retriedLastError
          : null;
      // The AI SDK often surfaces only the human-readable `message`, burying the
      // HTTP status and the provider's own error-type (e.g. OpenRouter's
      // `{ code: 502, metadata: { error_type: "provider_unavailable" } }`) in
      // sibling fields. Fold the structured fields into the text so the
      // transient classifier below sees the `502` / `provider_unavailable`
      // signal and treats the outage as the transient upstream failure it is.
      const errorText = upstreamError
        ? [
            retriedLastError === upstreamError && rawError instanceof Error
              ? rawError.message
              : "",
            upstreamError.message,
            upstreamError.statusCode === undefined
              ? ""
              : `HTTP ${upstreamError.statusCode}`,
            typeof upstreamError.responseBody === "string"
              ? upstreamError.responseBody
              : "",
          ]
            .filter(Boolean)
            .join(" ")
        : rawError instanceof Error
          ? rawError.message
          : rawError !== undefined && rawError !== null
            ? JSON.stringify(rawError)
            : "unknown";
      // Keep transient upstream failures identifiable for routing and triage.
      const transient = isTransientErrorText(errorText);
      const lastHttpAttempt = upstreamError
        ? upstreamHttpAttempt(upstreamError)
        : null;
      const failureDetail = this.p.timing?.latestProviderFailure();
      const upstreamReason = providerErrorTranslationKey(
        errorText,
        upstreamError?.statusCode ?? explicitUpstreamHttpStatus(errorText),
        {
          ...failureDetail,
          code: failureDetail?.code ?? lastHttpAttempt?.code?.toString(),
        },
      );
      // The route named its image cap in the rejection: later requests of
      // this process keep the newest images within it (context/media-limits).
      const announcedImageCap =
        upstreamReason === "errors.tooManyImages"
          ? rememberAnnouncedImageLimit(this.p.modelConfig, errorText)
          : null;
      const failedHttpAttempts = retryError?.errors
        .slice(-5)
        .filter((attempt) => APICallError.isInstance(attempt))
        .map(upstreamHttpAttempt);
      const promptImages = summarizePromptImages(this.lastPromptMessages);
      const providerRequestId =
        ctx.activeProviderRequestId ??
        lastHttpAttempt?.providerRequestId ??
        null;
      // Mid-stream error parts are NOT retried (the AI SDK's maxRetries only
      // covers the initial request) - the turn ends with an error bubble.
      // Record which upstream served it and how far the stream got so an
      // idle-timeout / outage is attributable to the provider at a glance.
      const errorMeta = {
        error: errorText,
        promptToolHistory: summarizePromptToolHistory(this.lastPromptMessages),
        // Which call lacked a result (ids/names only, never tool input).
        unansweredToolCalls: findUnansweredToolCalls(this.lastPromptMessages)
          .slice(0, 5)
          .map(({ toolCallId, toolName, closedBy }) => ({
            toolCallId,
            toolName,
            closedBy,
          })),
        promptStep: this.lastPromptStep,
        providerStepEvidence: {
          sawVisibleText: this.p.ctx.stepHasAnswerText,
          waitingToolResults: this.p.ctx.pendingToolMessages.size,
          providerRequestCount: this.p.ctx.providerJobIds.length,
          failedHttpAttempts,
          upstreamConnectionCodes: upstreamConnectionCodes(upstreamError),
          upstreamFailureStage: !upstreamError
            ? "stream-part"
            : upstreamError.statusCode === undefined
              ? "before-http-response"
              : upstreamError.statusCode >= 200 &&
                  upstreamError.statusCode < 300
                ? "response-body"
                : "http-rejection",
          maxOutputTokens: this.p.ctx.creditBudgetOutputTokens,
          stepElapsedMs:
            this.p.ctx.stepPricingStartedAt === undefined
              ? null
              : Date.now() - this.p.ctx.stepPricingStartedAt,
          imageInputs: promptImages.samples,
          requestSize:
            upstreamError?.statusCode === 413 ||
            upstreamReason === "errors.providerRequestTooLarge"
              ? {
                  ...summarizePromptSize(
                    this.lastPromptSystem,
                    this.lastPromptMessages,
                  ),
                }
              : undefined,
        },
        initialPromptToolHistory:
          this.lastPromptStep > 0
            ? summarizePromptToolHistory(this.p.messages)
            : undefined,
        upstreamStatus: upstreamError?.statusCode,
        upstreamErrorCode: lastHttpAttempt?.code,
        upstreamCauseName:
          upstreamError?.cause instanceof Error
            ? upstreamError.cause.name
            : null,
        upstreamContentType: upstreamError?.responseHeaders?.["content-type"],
        upstreamResponseBytes: upstreamError?.responseBody?.length,
        completedTokenSteps: this.p.ctx.tokenStepCount,
        providerRequestId,
        occurrenceEvidence: {
          runId: ctx.streamRunId ?? null,
          providerRequestId,
          providerModel: this.p.modelConfig.providerModel,
          upstreamCode: failureDetail?.code ?? lastHttpAttempt?.code ?? null,
          upstreamStatus:
            failureDetail?.upstreamStatus ?? upstreamError?.statusCode ?? null,
          errorKey: upstreamReason,
          stepIndex: this.lastPromptStep,
        },
        errorPartPhase: this.p.ctx.stepHasAnswerText
          ? "after-answer-text"
          : this.p.ctx.currentAssistantContent.length > 0
            ? "after-reasoning-or-partial-content"
            : "before-output",
        upstreamReason,
        model,
        apiProvider: this.p.modelConfig.apiProvider,
        providerModel: this.p.modelConfig.providerModel,
        offeredToolCount: Object.keys(this.p.tools ?? {}).length,
        promptImageCount: promptImages.count,
        announcedImageCap,
        promptImageUrlCount: promptImages.urlCount,
        threadId,
        // Who the failure hit: the error-log day rows count affected users
        // and leads from these ids (this row is often the event's only one).
        userId: this.p.userId ?? null,
        leadId: this.p.user.leadId,
        transient,
        retried: retryError !== null && retryError.errors.length > 1,
        requestAttempts: retryError?.errors.length,
        retryTermination: retryError?.reason,
        elapsedMs:
          this.p.ctx.requestStartTime === null
            ? null
            : Date.now() - this.p.ctx.requestStartTime,
        partialOutputChars: this.p.ctx.currentAssistantContent.length,
      };
      this.p.ctx.lastProviderErrorText = errorText;
      ctx.lastProviderErrorKey = upstreamReason;
      ctx.lastProviderErrorRecorded = false;
      this.lastProviderHttpError = upstreamError
        ? (retryError ?? upstreamError)
        : null;
      const modelHold = lastHttpAttempt?.code
        ? activeProviderModelHold(
            this.p.modelConfig.apiProvider,
            this.p.modelConfig.providerModel,
          )
        : null;
      const streamFailureRecorded = this.receivedStreamFailureReceipt;
      this.receivedStreamFailureReceipt = false;
      if (
        streamFailureRecorded ||
        isProviderFailureLogged(upstreamError) ||
        (!upstreamError &&
          isProviderRequestFailureLogged(errorMeta.providerRequestId)) ||
        (modelHold && modelHold.code === lastHttpAttempt?.code)
      ) {
        ctx.lastProviderErrorRecorded = true;
        // The wrapper recorded the terminal SSE request or the HTTP refusal.
        // For a held route, the matching refusal code identifies the episode
        // for which the wrapper already wrote the error.
        logger.info(
          "[AI Stream] Provider error part already logged by the provider",
          errorMeta,
        );
      } else if (transient) {
        ctx.lastProviderErrorRecorded = true;
        logger.error(
          "[AI Stream] Provider emitted transient error part",
          errorMeta,
        );
      } else if (
        upstreamReason === "errors.contentFiltered" &&
        errorMeta.errorPartPhase === "before-output" &&
        this.p.ctx.tokenStepCount === 0
      ) {
        // A content refusal before any output: StreamErrorHandler counts it
        // (UNBILLED_CONTENT_FILTER_REFUSAL) and shows the content-filter
        // bubble; this line keeps the provider detail next to it.
        logger.info(
          "[AI Stream] Provider refused the request under its content rules",
          errorMeta,
        );
      } else if (
        upstreamReason === "errors.contentFiltered" &&
        errorMeta.errorPartPhase === "before-output" &&
        isLoggedUncensoredRouteFilter(this.p.modelConfig)
      ) {
        // A safety filter on an uncensored model's route after earlier steps
        // of the turn (prod 2026-12-17 IDDepH8IVg_TdrDO: NanoGPT DealignAI
        // Qwen4, step 2 after a tool call): the refusal failover logged the
        // ERROR per provider and route and sent the request to the next route
        // if the model has one; this line keeps the turn's detail next to it.
        logger.info(
          "[AI Stream] Provider filtered an uncensored route",
          errorMeta,
        );
      } else if (
        errorMeta.errorPartPhase === "before-output" &&
        this.p.ctx.tokenStepCount === 0 &&
        (activeProviderAccountHold(this.p.modelConfig.apiProvider) ||
          activeProviderFamilyHold(
            this.p.modelConfig.apiProvider,
            this.p.modelConfig.providerModel,
          ))
      ) {
        // Our provider account refuses every request (spend cap, balance) or
        // this model's family (paused until a stated time): the provider
        // wrapper and the route-refusal failover logged the failure and hold
        // the route; StreamErrorHandler shows the unbilled "unavailable" /
        // "paused until" bubble.
        logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
          source: "chat-error-part",
          ...errorMeta,
        });
      } else {
        ctx.lastProviderErrorRecorded = true;
        logger.error("[AI Stream] Provider emitted error part", errorMeta);
      }
      // A context-length overflow names only the total: log where the
      // characters are (per role / part type, largest parts) so an inlined
      // payload (e.g. media as base64 text) is identifiable from the log.
      if (isContextOverflowText(errorText)) {
        const promptSize = summarizePromptSize(
          this.lastPromptSystem,
          this.lastPromptMessages,
        );
        logger.error("[AI Stream] Context overflow: prompt size breakdown", {
          model,
          apiProvider: this.p.modelConfig.apiProvider,
          providerModel: this.p.modelConfig.providerModel,
          contextWindow: this.p.modelConfig.contextWindow,
          threadId,
          ...promptSize,
          streamFailureEvidence: {
            ...promptSize.streamFailureEvidence,
            estimatedInputTokens: ctx.estimatedInputTokens,
            upstreamStatus: upstreamError?.statusCode ?? null,
            requestAttempts: retryError?.errors.length ?? null,
            forwardedOutput: this.p.ctx.stepHasAnswerText,
          },
        });
      }
    }

    return { shouldAbort: false };
  }

  // ─── per-part handlers ──────────────────────────────────────────────────────

  /** The next text starts a new assistant message at the chain tip. */
  private async closeAssistantMessage(): Promise<void> {
    const { ctx } = this.p;
    if (ctx.currentAssistantMessageId && ctx.currentAssistantContent) {
      await this.finalizeAssistant({
        currentAssistantMessageId: ctx.currentAssistantMessageId,
        currentAssistantContent: ctx.currentAssistantContent,
        isInReasoningBlock: ctx.isInReasoningBlock,
        finishReason: null,
        totalTokens: null,
        promptTokens: null,
        completionTokens: null,
      });
    }
    ctx.currentAssistantMessageId = null;
    ctx.currentAssistantContent = "";
    ctx.isInReasoningBlock = false;
  }

  /**
   * A message sent while a native run works goes where the run reads it: below
   * what it has written so far, above the text that starts now.
   */
  private async placeNativeSteers(): Promise<void> {
    const { ctx, threadId, user, logger, nativeSession } = this.p;
    const run = nativeSession && LocalStreamRuns.get(threadId);
    if (!run?.native || run.runId !== this.p.toolExecutionContext.streamRunId) {
      return;
    }
    const { flushLocalNativeChatSteers } =
      await import("../../providers/native-agent/chat-lifecycle/steer");
    run.placedSteers ??= new Set();
    const last = await flushLocalNativeChatSteers(
      run.native.key,
      user,
      logger,
      { messageId: ctx.currentParentId, placed: run.placedSteers },
    );
    if (last) {
      await this.closeAssistantMessage();
      this.advanceTip(last);
    }
  }

  /** See loop/text-parts.ts (advanceTip) for the full contract. */
  advanceTip(messageId: string | null): void {
    return advanceTip(this, messageId);
  }

  /**
   * A provider attempt failed after text was shown and the retry on another
   * host follows. Drop what the
   * attempt added to the assistant message and show the step-start content
   * again; the retry's parts then stream in on top. Provider reasoning that
   * was still open stays open (the retry continues it without a new
   * reasoning-start); after text started the provider drops retry reasoning.
   */
  private onProviderRetry(rule: string): void {
    this.discardToolInputs();
    const { ctx, logger } = this.p;
    // The dropped attempt's receipt id no longer identifies the stream in
    // flight; clear it so the replacement attempt's id is captured next.
    ctx.activeProviderRequestId = null;
    ctx.lastProviderErrorRecorded = false;
    // A logged failure belongs to the dropped attempt, not to the next one.
    this.receivedStreamFailureReceipt = false;
    // Discard a half-parsed inline <think> of the dropped attempt.
    ctx.inlineThink.flush();
    // The dropped attempt is absorbed provider cost, not the cut-off step.
    ctx.stepStreamedOutputChars = 0;
    ctx.dbWriter.stepAttempt++;
    const messageId = ctx.currentAssistantMessageId;
    if (!messageId) {
      return;
    }
    const sameMessage = this.stepStart.messageId === messageId;
    const base = sameMessage ? this.stepStart.content : "";
    const providerReasoningOpen = ctx.isInReasoningBlock && !this.stepSawText;
    this.stepSawText = false;
    if (base === "") {
      ctx.stepHasAnswerText = false;
      if (ctx.tokenStepCount === 0) {
        ctx.turnHasAnswerText = false;
      }
    }
    ctx.currentAssistantContent = providerReasoningOpen
      ? `${base}<think>`
      : base;
    ctx.isInReasoningBlock = providerReasoningOpen;
    ctx.lastEstimatedTokenEmitLength = 0;
    ctx.dbWriter.emitContentReplaced(messageId, ctx.currentAssistantContent);
    logger.info(
      rule === UPSTREAM_BODY_READ_RETRY_RULE
        ? "[AI Stream] Interrupted provider attempt replaced by retry"
        : rule === MALFORMED_TOOL_CALL_RETRY_RULE
          ? "[AI Stream] Malformed tool-call attempt replaced by retry"
          : rule === PROVIDER_BUSY_RETRY_RULE
            ? "[AI Stream] Busy provider attempt replaced by retry"
            : rule === ROUTE_FAILOVER_RULE
              ? "[AI Stream] Dropped provider attempt replaced by the model's next route"
              : "[AI Stream] Provider attempt replaced by retry",
      {
        messageId,
        keptChars: ctx.currentAssistantContent.length,
      },
    );
  }

  /** Dispatch the events the inline <think> splitter resolved. */
  private async applyInlineThinkEvents(
    events: InlineThinkEvent[],
  ): Promise<void> {
    for (const event of events) {
      if (event.type === "text") {
        await this.handleTextDelta(event.text);
      } else if (event.type === "reasoning-start") {
        await this.handleReasoningStart();
      } else if (event.type === "reasoning-delta") {
        this.handleReasoningDelta(event.text);
      } else {
        this.handleReasoningEnd();
      }
    }
  }

  /** Answer text: create/extend the assistant message, track TTFT and the
   *  estimated token counter. */
  private async handleTextDelta(textContent: string): Promise<void> {
    const { ctx } = this.p;
    const result = await this.onTextDelta(textContent);
    ctx.currentAssistantMessageId = result.currentAssistantMessageId;
    ctx.currentAssistantContent = result.currentAssistantContent;
    if (result.currentAssistantMessageId) {
      ctx.lastAssistantMessageId = result.currentAssistantMessageId;
    }

    if (result.wasCreated) {
      this.advanceTip(result.currentAssistantMessageId);
      // Reset estimated token counter for the new message
      ctx.lastEstimatedTokenEmitLength = 0;
    }

    // Emit estimated token count every ~200 chars of accumulated content.
    // SSE-only, no DB write. Corrected by real counts from onStepFinish.
    if (ctx.currentAssistantMessageId) {
      const contentLength = ctx.currentAssistantContent.length;
      if (contentLength - ctx.lastEstimatedTokenEmitLength >= 200) {
        ctx.lastEstimatedTokenEmitLength = contentLength;
        ctx.dbWriter.emitEstimatedTokens(
          ctx.currentAssistantMessageId,
          contentLength,
          ctx.estimatedInputTokens || undefined,
        );
      }
    }
  }

  /** Open a reasoning block (provider reasoning-start or inline <think>). */
  private async handleReasoningStart(): Promise<void> {
    const { ctx, ttsHandler } = this.p;
    if (ctx.isInReasoningBlock) {
      // Already open (e.g. inline <think> inside provider reasoning): one block.
      return;
    }
    ctx.isInReasoningBlock = true;
    const result = await this.onReasoningStart();
    ctx.currentAssistantMessageId = result.currentAssistantMessageId;
    ctx.currentAssistantContent = result.currentAssistantContent;
    if (result.currentAssistantMessageId) {
      ctx.lastAssistantMessageId = result.currentAssistantMessageId;
    }

    if (result.wasCreated) {
      this.advanceTip(result.currentAssistantMessageId);
      // Notify TTS handler of the new message ID so subsequent text-deltas
      // can be processed. Reasoning content is inside <think> tags and will
      // be automatically skipped by ttsHandler.addDelta(), but the messageId
      // must be set so text-deltas that follow reasoning are not silently dropped.
      if (ttsHandler) {
        ttsHandler.setMessageId(result.currentAssistantMessageId);
      }
    }
  }

  private handleReasoningDelta(
    text: string,
    providerMetadata?: Parameters<StreamLoop["onReasoningDelta"]>[1],
  ): void {
    const { ctx } = this.p;
    ctx.currentAssistantContent = this.onReasoningDelta(text, providerMetadata);
  }

  /** Close the open reasoning block, if any. */
  private handleReasoningEnd(): void {
    const { ctx } = this.p;
    if (ctx.isInReasoningBlock) {
      ctx.currentAssistantContent = this.onReasoningEnd();
      ctx.isInReasoningBlock = false;
    }
  }

  /** Handle a text-delta part: create the assistant message on first delta,
   *  then emit SSE + throttled DB updates for subsequent deltas. */
  private async onTextDelta(textDelta: string): Promise<{
    currentAssistantMessageId: string;
    currentAssistantContent: string;
    wasCreated: boolean;
  }> {
    return onTextDelta(this, textDelta);
  }

  /** Handle a reasoning-start part (o1-style models): open a <think> block,
   *  creating the assistant message if this is the first content. */
  private async onReasoningStart(): Promise<{
    currentAssistantMessageId: string;
    currentAssistantContent: string;
    wasCreated: boolean;
  }> {
    return onReasoningStart(this);
  }

  /** Handle a reasoning-delta part: append reasoning text inside the open
   *  <think> block. Returns the new accumulated content. */
  private onReasoningDelta(
    reasoningText: string,
    providerMetadata?: ReasoningProviderMetadata,
  ): string {
    return onReasoningDelta(this, reasoningText, providerMetadata);
  }

  /** Handle a reasoning-end part: close the <think> block.
   *  Returns the new accumulated content. */
  private onReasoningEnd(): string {
    return onReasoningEnd(this);
  }

  /**
   * Process a `file` stream part from a media generation provider
   * (openai-images, replicate-image, fal-ai-image, etc. emit a single `file`
   * part instead of text deltas when generation finishes):
   *  1. Determines the media type (image / audio).
   *  2. Uploads the raw base64 bytes to the storage adapter → gets a permanent URL.
   *  3. Creates an ASSISTANT message with `generatedMedia` metadata so the
   *     frontend can render the result immediately.
   *  4. Emits CONTENT_DONE so the completion handler can flush cleanly.
   */
  private async onFilePart(file: GeneratedFile): Promise<void> {
    return onFilePart(this, file);
  }

  /**
   * Ensure an ASSISTANT message exists and finalize any open reasoning block.
   */
  async ensureAssistantMessage(
    initialParentId: string | null,
  ): Promise<AssistantPrepResult> {
    return ensureAssistantMessage(this, initialParentId);
  }

  /**
   * Process tool-call event from stream
   */
  private async onToolCall(part: {
    validationIssues?: string;
    type: "tool-call";
    toolCallId: string;
    toolName: string;
    messageId?: string;
    input?: WidgetData;
    thoughtSignature?: string;
  }): Promise<ToolCallResult> {
    return onToolCall(this, part);
  }

  /**
   * Resolve the pendingToolMessages entry for a RAW toolCallId as emitted by
   * the provider - routing to the correct de-duplicated key when this raw id
   * collided within the step (see duplicateToolCallKeys on toolExecutionContext).
   * Best-effort FIFO: the Nth tool-result/tool-error for a raw id is assumed
   * to correspond to the Nth tool-call for that raw id, which holds whenever
   * completion order matches call order (true for same-tool same-step calls
   * in practice, though not guaranteed by the SDK).
   */
  private resolvePendingToolMessage(rawToolCallId: string): {
    effectiveToolCallId: string;
    pending: PendingToolData | undefined;
  } {
    const ctx = this.p.ctx;
    const effectiveToolCallId = claimResultToolCallId(ctx, rawToolCallId);
    return {
      effectiveToolCallId,
      pending: ctx.pendingToolMessages.get(effectiveToolCallId),
    };
  }

  /**
   * Process tool-result event from stream
   */
  private async onToolResult(
    part: {
      type: "tool-result";
      toolCallId: string;
      toolName: string;
      output?: WidgetData;
      isError?: boolean;
    },
    pendingToolMessage: PendingToolData | undefined,
  ): Promise<{
    currentParentId: string | null;
  } | null> {
    return onToolResult(this, part, pendingToolMessage);
  }

  /** Process tool-error event from stream — see loop/tool-parts.ts for the
   *  full fallback-execution contract. */
  private async onToolError(
    part: Parameters<typeof onToolError>[1],
    pendingToolMessage: PendingToolData | undefined,
  ): Promise<{
    currentParentId: string | null;
  } | null> {
    return onToolError(this, part, pendingToolMessage);
  }

  /**
   * Process finish-step event and handle tool confirmation checks.
   */
  private async onFinishStep(): Promise<{ shouldAbort: boolean }> {
    const finish = this.p.timing?.finishStep();
    try {
      return await onFinishStep(this);
    } finally {
      finish?.();
    }
  }

  /**
   * Finalize ASSISTANT message at stream end.
   *
   * Closes any open reasoning block, emits CONTENT_DONE SSE, flushes + writes
   * final content to DB, and writes token metadata. Pass null for token params
   * when usage is not available (e.g. mid-stream tool-loop step finalization).
   */
  async finalizeAssistant(params: {
    currentAssistantMessageId: string;
    currentAssistantContent: string;
    isInReasoningBlock: boolean;
    finishReason: string | null | undefined;
    totalTokens: number | null | undefined;
    promptTokens: number | null | undefined;
    completionTokens: number | null | undefined;
  }): Promise<void> {
    await finalizeAssistant(this, params);
    await reportMissingFileLinks({
      answer: params.currentAssistantContent,
      promptMessages: this.lastPromptMessages,
      threadId: this.p.threadId,
      isIncognito: this.p.isIncognito,
      modelConfig: this.p.modelConfig,
      logger: this.p.logger,
    });
  }

  // ─── prepareStep pipeline ───────────────────────────────────────────────────
  // (mid-stream compacting → wakeUp injection → queued-message injection →
  //  cortex refresh — see loop/steps.ts)

  /**
   * Last line of defence before the SDK builds the step request: a tool call
   * without a result makes it throw AI_MissingToolResultsError and the whole
   * turn dies. Name the call (and whether the SDK's own step messages already
   * lacked it or our pipeline - compacting / injection - dropped it), then
   * answer it with an error result so the model can re-run it if needed.
   */
  private answerUnansweredToolCalls<T extends { messages?: ModelMessage[] }>(
    prepared: T,
    stepMessages: ModelMessage[],
    stepNumber: number,
  ): T {
    const candidate = prepared.messages ?? stepMessages;
    const unanswered = findUnansweredToolCalls(candidate);
    if (unanswered.length === 0) {
      return prepared;
    }
    const inSdkStepMessages = new Set(
      findUnansweredToolCalls(stepMessages).map((call) => call.toolCallId),
    );
    this.p.logger.error(
      "[prepareStep] Tool call without a result in the step prompt - answered with an error result",
      {
        stepNumber,
        threadId: this.p.threadId,
        model: this.p.model,
        pipelineRewrotePrompt: prepared.messages !== undefined,
        unansweredCount: unanswered.length,
        unansweredToolCalls: unanswered.slice(0, 5).map((call) => ({
          toolCallId: call.toolCallId,
          toolName: call.toolName,
          closedBy: call.closedBy,
          messageIndex: call.messageIndex,
          cause: inSdkStepMessages.has(call.toolCallId)
            ? "missing-in-sdk-step-messages"
            : "dropped-by-prepare-step-pipeline",
        })),
        promptToolHistory: summarizePromptToolHistory(candidate),
      },
    );
    return {
      ...prepared,
      messages: answerMissingToolResults(candidate, unanswered),
    };
  }

  private async prepareStep(
    stepMessages: ModelMessage[],
    stepNumber: number,
  ): Promise<{ messages?: ModelMessage[]; toolChoice?: "none" }> {
    return prepareStep(this, stepMessages, stepNumber);
  }

  // ─── step accounting ────────────────────────────────────────────────────────

  private onStepFinish(stepResult: StepReport): void | Promise<void> {
    // The step is reported (billed or counted empty): no finished call waits.
    this.finishedModelCall = null;
    this.p.onModelStepUsage?.(stepResult, this.p.ctx.stepPricingStartedAt);
    return onStepFinish(this, stepResult);
  }

  // ─── abort + completion ─────────────────────────────────────────────────────
  // (see loop/finalize.ts)

  private abortReasonAsError(reason: JSONValue | Error | undefined): Error {
    return abortReasonAsError(reason);
  }

  /** ONE abort-handler invocation shared by the pump-return and catch paths
   *  (previously duplicated verbatim). */
  private async runAbortHandler(
    error: Error,
  ): Promise<{ wasHandled: boolean }> {
    return runAbortHandler(this, error);
  }

  // ─── helpers ────────────────────────────────────────────────────────────────

  /** Extract the user prompt for generated-media metadata (image/audio models):
   *  walk messages backwards to the last user text part. */
  private extractMediaPrompt(): string {
    return extractMediaPrompt(this);
  }
}
