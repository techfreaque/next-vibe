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
  SystemModelMessage,
  TextStreamPart,
  ToolSet,
} from "ai";
import {
  APICallError,
  InvalidToolInputError,
  modelMessageSchema,
  NoOutputGeneratedError,
  RetryError,
  streamText as aiStreamText,
} from "ai";
import { WEB_SEARCH_ALIAS } from "next-vibe/agent/web-search/constants";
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
import { z } from "zod";

import { scopedTranslation as publicCapTranslation } from "@/credits/public-cap/i18n";
import { PublicCapRepository } from "@/credits/public-cap/repository";
import { CREDIT_HOLD_KEEPALIVE_MS } from "@/credits/repository";
import { formatCreditAmount } from "@/products/credit-money";

import { ChatMessageRole } from "../../../chat/enum";
import { DEFAULT_TURN_STEP_LIMIT } from "../../../chat/settings/constants";
import { findTrailingRepetitionLoop } from "../../../chat/threads/[threadId]/messages/repetition-loop";
import { ApiProvider, calculateCreditCost } from "../../../models/models";
import { type ChatModelOption, settlesOnWireReceipt } from "../../models";
import {
  nanoGptRouteFailoverCredits,
  nanoGptRouteFailoversStarted,
  takeNanoGptRouteFailoverCharges,
} from "../../providers/nano-gpt";
import { NativeGatewayPump } from "../../providers/native-agent/gateway-pump";
import {
  GARBLED_REPLACE_HEADER,
  GARBLED_RETRY_MARKER_KEY,
  garbledRetryMarkerSchema,
  MALFORMED_TOOL_CALL_RETRY_RULE,
  PROVIDER_BUSY_RETRY_RULE,
  ROUTE_FAILOVER_RULE,
  UPSTREAM_BODY_READ_RETRY_RULE,
} from "../../providers/openrouter/garbled-guard";
import {
  getOpenUncensoredBudgetModel,
  type OpenUncensoredCharge,
  openUncensoredRouteFailoverCredits,
  takeOpenUncensoredCharge,
} from "../../providers/openuncensored";
import type { RouteFailoverCharge } from "../../providers/route-failover";
import {
  activeProviderAccountHold,
  activeProviderFamilyHold,
  activeProviderModelHold,
} from "../../providers/route-stall-breaker";
import { openCancellableStreamReader } from "../../providers/shared/cancellable-reader";
import { TOOL_ARGUMENT_REPETITION } from "../../providers/shared/file-tool-repetition";
import { readThoughtSignature } from "../../providers/shared/gemini-thought-signature";
import {
  isProviderFailureLogged,
  isProviderRequestFailureLogged,
} from "../../providers/shared/provider-failure-receipt";
import { withSdkImageFileParts } from "../../providers/shared/sdk-image-parts";
import { toolInputPreviewSchema } from "../../providers/shared/tool-call-delta-buffer";
import {
  readNanoGptRouteFailover,
  readNanoGptStreamReceiptId,
} from "../../providers/shared/upstream-cost";
import {
  capModelMessageImages,
  rememberAnnouncedImageCap,
} from "../context/attachments";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
} from "../context/token-budget";
import { liveExecuteToolOutput } from "../context/tool-output";
import {
  boundToolResultForModel,
  toolResultCharLimit,
} from "../context/tool-result-bound";
import {
  AbortReason,
  StreamAbortError,
  StreamErrorType,
} from "../core/constants";
import { buildSseMessageRow } from "../core/db-writer/sse-row";
import { settleInterruptedToolMessages } from "../core/db-writer/tools";
import { ProviderFactory } from "../core/infra";
import type { InlineThinkEvent } from "../core/inline-think-splitter";
import { takeNativeWireCharge } from "../core/native-run-meter";
import { computeOutputCap, type OutputCap } from "../core/output-cost-cap";
import {
  estimatedContextOutputRoom,
  stepOutputTokenLimit,
} from "../core/output-token-limit";
import {
  isLoggedUncensoredRouteFilter,
  nextWiderContextRoute,
  withRouteRefusalFailover,
} from "../core/route-refusal-failover";
import {
  claimResultToolCallId,
  type PendingToolData,
  QueueRegistry,
} from "../core/stream";
import { parseToolResultOutput } from "../core/tool-failure-log";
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
import {
  type ActiveLoopPhase,
  formatPendingToolLabel,
  trackActiveLoop,
} from "./active-loops";
import {
  type NativeGrantStop,
  type RequestHoldOutcome,
  TurnCreditHolds,
} from "./credit-holds";
import { modelDispatchControls } from "./execute-tool-args";
import { FallbackToolOutputs } from "./fallback-tool-outputs";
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
  endLoopNeedsAnswerStep,
  isAnswerHousekeepingCall,
  isThreadRenameCall,
  needsReasoningOnlyAnswerRetry,
  REASONING_ONLY_ANSWER_INSTRUCTIONS,
} from "./helpers";
import { extractMediaPrompt, onFilePart } from "./media-parts";
import { checkNativeTurnAdmission } from "./native-admission";
import {
  isContextOverflowText,
  summarizePromptImages,
  summarizePromptSize,
  summarizePromptToolHistory,
} from "./prompt-size";
import { repetitionDeliveredShare } from "./repetition-billing";
import { searchProgressNote } from "./search-progress";
import type {
  AssistantPrepResult,
  ServedRouteSwitch,
  StreamLoopParams,
  StreamLoopState,
} from "./state";
import { estimateStepInputTokens } from "./step-input-estimate";
import { onFinishStep, onStepFinish, prepareStep } from "./steps";
import {
  advanceTip,
  ensureAssistantMessage,
  onReasoningDelta,
  onReasoningEnd,
  onReasoningStart,
  onTextDelta,
  type ReasoningProviderMetadata,
} from "./text-parts";
import { TokenAccumulator } from "./token-accumulator";
import {
  answerMissingToolResults,
  findUnansweredToolCalls,
} from "./tool-pairing";
import {
  noteStepRejectedWork,
  onToolCall,
  onToolError,
  onToolResult,
  type ToolCallResult,
} from "./tool-parts";
import {
  recordStepToolCalls,
  REPEATED_TOOL_CALL_STOP_AT,
  REPEATED_TOOL_CALL_WARN_AT,
  REPEATED_TOOL_CALLS_TURN_STOP_AT,
  REPEATED_TOOL_CALLS_TURN_WARN_AT,
  type RepeatedToolCall,
  repeatedToolCallEcho,
  repeatedToolCallNote,
  repeatedToolCallsNote,
  turnRepeatTotals,
} from "./tool-repetition";
import {
  toolValidationIssues,
  TruncatedToolCalls,
} from "./truncated-tool-calls";
import { turnCreditsUsed } from "./turn-meter";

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
  toolCallCount: number;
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

/**
 * The step called a non-rename tool whose input was refused (validation
 * error result, invalid input, or a discovered tool's rejected input).
 */
export function stepHasRejectedWork(
  step: StepResult<ToolSet>,
  fallbackRejected: (toolCallId: string) => boolean,
): boolean {
  const rejected = validationRejectedToolCalls(step);
  return step.toolCalls.some((call) => {
    const { wrappedToolName } = modelDispatchControls(
      call.toolName,
      WidgetDataSchema.safeParse(call.input).data,
    );
    return (
      !isThreadRenameCall(call.toolName, wrappedToolName) &&
      (rejected.has(call.toolCallId) ||
        InvalidToolInputError.isInstance(call.error) ||
        fallbackRejected(call.toolCallId))
    );
  });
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

/** Text of the latest user message (loop guard: did they ask for repeats?). */
function latestUserText(messages: readonly ModelMessage[]): string {
  for (let index = messages.length - 1; index >= 0; index--) {
    const message = messages[index];
    if (message?.role !== "user") {
      continue;
    }
    return typeof message.content === "string"
      ? message.content
      : message.content
          .map((part) => (part.type === "text" ? part.text : ""))
          .join("\n");
  }
  return "";
}

export class StreamLoop implements StreamLoopState {
  constructor(readonly p: StreamLoopParams) {}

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
    if (call === null || this.p.nativeMeter || this.stepAnswerLoopCut) {
      return false;
    }
    this.finishedModelCall = null;
    // Its output is billed from the real usage below, not as a cut-off step.
    this.p.ctx.stepStreamedOutputChars = 0;
    const requestId = this.p.ctx.activeProviderRequestId;
    this.p.logger.info(
      "[AI Stream] Turn ended while the step's tools ran - step billed from its finished model call",
      {
        model: this.p.modelConfig.id,
        apiProvider: this.p.modelConfig.apiProvider,
        finishReason: call.finishReason,
        inputTokens: call.usage.inputTokens ?? null,
        outputTokens: call.usage.outputTokens ?? null,
        toolCallCount: call.toolCallCount,
      },
    );
    this.onStepFinish({
      usage: call.usage,
      finishReason: call.finishReason,
      providerMetadata: call.providerMetadata,
      response: {
        id: call.responseId,
        ...(requestId ? { headers: { "x-generation-id": requestId } } : {}),
      },
      files: call.files,
      text: call.text,
      toolCallCount: call.toolCallCount,
      requestedEndLoop: false,
      endLoopOnlyRename: false,
      onlyRenameCalls: false,
      onlyHousekeepingCalls: false,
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
      this.failoverRepetitionDeliveredShare,
    );
    return Promise.resolve(this.failoverCharges);
  }

  takeWireCharge(): Promise<OpenUncensoredCharge | null> {
    const { nativeMeter } = this.p;
    const requestType = this.turnRequestType();
    if (nativeMeter) {
      // A native turn bills what its CLI measured, finished or not.
      this.wireCharge ??= nativeMeter.waitForLiveTurn().then(async () => {
        const reserved = await this.creditHolds.settleNativeRun();
        return takeNativeWireCharge(nativeMeter, requestType, reserved);
      });
      return this.wireCharge;
    }
    if (!this.wireBillingModel) {
      return Promise.resolve(null);
    }
    this.wireCharge ??= takeOpenUncensoredCharge(
      this.wireBillingModel,
      requestType,
      this.directRepetitionCut,
      this.failoverRepetitionDeliveredShare,
    );
    return this.wireCharge;
  }

  /** Per-request credit holds of this run (see ./credit-holds.ts). */
  private readonly creditHolds = new TurnCreditHolds(this);

  /** Outcomes of discovered tools the loop runs itself (./fallback-tool-outputs.ts). */
  readonly fallbackToolOutputs = new FallbackToolOutputs();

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
  /** This step's answer fell into a repetition loop: further text is dropped. */
  private stepAnswerLoopCut = false;
  private stepFailoverRoute: string | undefined;
  private stepUpstreamProvider: string | undefined;
  private failoverRepetitionDeliveredShare: number | undefined;
  private repeatNoteAnswerStart: string | null = "";
  private directRepetitionCut?: { id: string | null; deliveredShare: number };
  /** Content length at the last repetition check (checks every few chars). */
  private answerLoopCheckedAt = 0;
  private answerLoopCheckedMessageId: string | null = null;
  private taskDispatchStop: StreamAbortError | null = null;
  taskModelAdmission?: StreamLoopState["taskModelAdmission"];
  private inferenceRefusal: ErrorResponseType | undefined;

  /** Messages of the most recent model request (initial, then each
   *  prepareStep result) - sized in the log on a context-length overflow. */
  private lastPromptMessages: readonly ModelMessage[] = [];
  private lastPromptStep = 0;
  private lastPromptSystem = "";
  private repetitionRequestSettings: {
    temperature: number | null;
    topP: number | null;
    topK: number | null;
    presencePenalty: number | null;
    frequencyPenalty: number | null;
    maxOutputTokens: number | null;
    reasoning: string | null;
    reasoningEffort: string | null;
    stopSequenceCount: number;
    messageCount: number;
    lastMessageRole: ModelMessage["role"] | null;
    toolCount: number;
  } | null = null;
  private lastProviderHttpError: APICallError | RetryError | null = null;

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
      nanoGptRouteFailoverCredits(this.failoverBillingModel, operation) +
      openUncensoredRouteFailoverCredits(this.wireBillingModel, operation)
    );
  }

  private async taskDispatchRefusal(
    dispatching: boolean,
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
      { taskId, accruedModelCredits, threadId: this.p.threadId },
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

  private async canDispatchFollowup(dispatching: boolean): Promise<boolean> {
    this.taskDispatchStop = await this.taskDispatchRefusal(dispatching);
    return (
      !this.taskDispatchStop && !this.p.streamAbortController.signal.aborted
    );
  }

  /**
   * Count the newest finished step's tool calls (tool-repetition.ts). Queues
   * a note for the next step on a repeat; returns true when the turn must
   * pause because the same call returned the same outcome too often.
   */
  private noteRepeatedToolCalls(steps: Array<StepResult<ToolSet>>): boolean {
    const { ctx, logger, modelConfig, threadId } = this.p;
    let worst: RepeatedToolCall | null = null;
    for (const step of steps.slice(ctx.toolRepeatStepsCounted)) {
      const repeat = recordStepToolCalls(ctx.toolCallRepeats, step);
      if (repeat && (worst === null || repeat.count > worst.count)) {
        worst = repeat;
      }
    }
    ctx.toolRepeatStepsCounted = steps.length;
    if (worst === null || worst.count < REPEATED_TOOL_CALL_WARN_AT) {
      return false;
    }
    // Many different calls repeated two or three times each never reach the
    // per-call limit: count the turn's repeats across all calls too.
    const totals = turnRepeatTotals(ctx.toolCallRepeats);
    const pausesOnCall = worst.count >= REPEATED_TOOL_CALL_STOP_AT;
    const pausesOnTurn =
      !pausesOnCall && totals.repeats >= REPEATED_TOOL_CALLS_TURN_STOP_AT;
    logger.info("[AI Stream] Model repeated an identical tool call", {
      model: modelConfig.id,
      threadId,
      steps: steps.length,
      toolName: worst.toolName,
      repeatCount: worst.count,
      turnRepeats: totals.repeats,
      turnRepeatedCalls: totals.repeatedCalls,
      pauses: pausesOnCall || pausesOnTurn,
    });
    if (pausesOnCall) {
      ctx.reachedRepeatedToolCall = worst;
      return true;
    }
    if (pausesOnTurn) {
      ctx.reachedRepeatedToolCall = {
        toolName: worst.toolName,
        count: totals.repeats,
        repeatedCalls: totals.repeatedCalls,
      };
      return true;
    }
    if (
      worst.toolName === WEB_SEARCH_ALIAS &&
      worst.count === REPEATED_TOOL_CALL_STOP_AT - 1 &&
      !ctx.forcedAnswerStepUsed
    ) {
      // Another identical search adds no evidence. Give the model one
      // tool-free step to synthesize the results it already has.
      ctx.forceAnswerNextStep = true;
      return false;
    }
    ctx.pendingRepeatedToolCallNote =
      totals.repeats >= REPEATED_TOOL_CALLS_TURN_WARN_AT
        ? `${repeatedToolCallNote(worst)} ${repeatedToolCallsNote(totals.repeats)}`
        : repeatedToolCallNote(worst);
    return false;
  }

  /**
   * Count the newest finished steps' searches and fetches (search-progress.ts).
   * Queues a nudge for the next step when they only repeat earlier research.
   * Never stops the turn.
   */
  private noteSearchProgress(steps: Array<StepResult<ToolSet>>): void {
    const { ctx, logger, modelConfig, threadId } = this.p;
    for (const step of steps.slice(ctx.searchProgressStepsCounted)) {
      const nudge = ctx.searchProgress.recordStep(step);
      if (nudge) {
        logger.info("[AI Stream] Research loop is not adding information", {
          model: modelConfig.id,
          threadId,
          steps: steps.length,
          reason: nudge.reason,
          lookups: nudge.lookups,
          staleLookups: nudge.staleLookups,
        });
        ctx.pendingSearchProgressNote = searchProgressNote(nudge);
      }
    }
    ctx.searchProgressStepsCounted = steps.length;
  }

  /**
   * The newest step's tool calls the output limit cut (truncated-tool-calls.ts):
   * the next step reads why and how to split the work. Returns true when the
   * same tool was cut in the step before as well: the turn pauses.
   */
  private noteTruncatedToolCalls(steps: Array<StepResult<ToolSet>>): boolean {
    const step = steps.at(-1);
    if (!step) {
      return false;
    }
    const { truncated, pause } = this.truncatedToolCalls.recordStep(step);
    if (truncated.length === 0) {
      return false;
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
    if (pause === null) {
      return false;
    }
    ctx.reachedTruncatedToolCall = pause;
    return true;
  }

  /** Estimated input of a step that sends `messages` (step-input-estimate.ts). */
  private estimateStepInput(
    messages: ModelMessage[],
    systemPrompt: string = this.p.systemPrompt,
  ): Promise<number> {
    const { modelConfig, tools } = this.p;
    return estimateStepInputTokens(messages, systemPrompt, tools, modelConfig);
  }

  /** Apply the reserved affordable output to free-tier requests. */
  private stepOutputBudget(
    inputTokens: number,
    cap: OutputCap,
  ): number | undefined {
    this.p.ctx.outputBudgetSource = {
      inputTokensEstimate: inputTokens,
      routeLimit: this.p.modelConfig.maxOutputTokens ?? null,
      contextRoom: estimatedContextOutputRoom(
        this.p.modelConfig.contextWindow,
        inputTokens,
      ),
    };
    const routeLimit = stepOutputTokenLimit(this.p.modelConfig, inputTokens);
    if (this.p.freeTierReservationId && cap.kind === "capped") {
      return Math.min(routeLimit ?? cap.maxOutputTokens, cap.maxOutputTokens);
    }
    return routeLimit;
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
    // The SDK uses the previous request plus the tool results after toModelOutput.
    const priorPromptEstimate = await this.estimateStepInput(
      [...this.lastPromptMessages],
      this.lastPromptSystem,
    );
    // A discovered tool the loop ran itself answers with its real outcome,
    // not the SDK's "unavailable tool" error.
    const nextMessages = [
      ...this.lastPromptMessages,
      ...this.truncatedToolCalls.apply(
        this.fallbackToolOutputs.apply(lastStep.response.messages),
      ),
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
          ctx.pendingQueueParentId ?? ctx.lastParentId ?? ctx.currentParentId,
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
      messages = capModelMessageImages(messages, this.p.modelConfig);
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
    if (!(await this.canDispatchFollowup(true))) {
      return null;
    }
    const maxOutputTokens = this.stepOutputBudget(inputTokens, held.cap);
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
    const cleaned =
      z
        .array(modelMessageSchema)
        .safeParse(JSON.parse(JSON.stringify(this.p.messages))).data ??
      this.p.messages;
    const baseMessages = this.p.tools
      ? this.answerUnansweredToolCalls({ messages: cleaned }, cleaned, 0)
          .messages
      : cleaned;
    let messages = capModelMessageImages(baseMessages, this.p.modelConfig);
    let inputTokens = await this.estimateStepInput(messages);
    const switchedInitialModel = await this.trySwitchToWiderContextRoute(
      inputTokens,
      messages,
      false,
    );
    if (switchedInitialModel) {
      messages = capModelMessageImages(baseMessages, this.p.modelConfig);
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
        : await this.creditHolds.reserve({ inputTokens, cap, budgetModel });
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
          cost: formatCreditAmount(cap.requiredCredits, locale),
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
    const taskRefusal = await this.taskDispatchRefusal(true);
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
      this.stepOutputBudget(inputTokens, cap),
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
    const resultCharLimit = toolResultCharLimit(modelConfig.contextWindow);
    const tools: ToolSet | undefined = loadedTools
      ? Object.fromEntries(
          Object.entries(loadedTools).map(([name, loadedTool]) => [
            name,
            loadedTool.toModelOutput
              ? loadedTool
              : {
                  ...loadedTool,
                  toModelOutput: async ({ output }: { output: WidgetData }) =>
                    boundToolResultForModel(
                      await liveExecuteToolOutput(output, modelConfig, logger),
                      resultCharLimit,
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

    const providerOptions: Record<string, Record<string, JSONValue>> = {};
    if (hasGenerationSettings) {
      providerOptions["generation"] = generationSettings;
    }
    if (modelConfig.outputs?.includes("image")) {
      providerOptions["openrouter"] = {
        modalities: ["text", "image"] as JSONValue,
      };
    }

    const tightOutputBudget =
      initialMaxOutputTokens !== undefined && initialMaxOutputTokens <= 16_384;

    if (
      modelConfig.apiProvider === ApiProvider.OPENUNCENSORED &&
      modelConfig.providerModel === "glm-5.3-uncensored"
    ) {
      // GLM defaults to max effort. Production length finishes contained
      // reasoning but no answer. Use its balanced effort mode on this route,
      // and drop to low when a tight credit/context cap would otherwise be
      // spent entirely on hidden reasoning (prod 2026-12-22 5kXJAHw0mNyK7L9i).
      providerOptions["openaiCompatible"] = {
        reasoningEffort: tightOutputBudget ? "low" : "high",
      };
    }

    if (
      tightOutputBudget &&
      modelConfig.apiProvider === ApiProvider.NANO_GPT &&
      modelConfig.providerModel === "google/gemini-4-neon"
    ) {
      // Tight free-tier output caps on Gemini 4 Neon were consumed entirely
      // by hidden reasoning with finishReason "length" and 0 answer chars
      // (prod 2026-12-22 yOGZU_Vz2yql6HBV).
      providerOptions["openaiCompatible"] = { reasoningEffort: "low" };
    }

    if (
      tightOutputBudget &&
      modelConfig.apiProvider === ApiProvider.OPENROUTER &&
      modelConfig.providerModel === "moonshotai/kimi-k3"
    ) {
      // Tight free-tier output caps on Kimi K3 were consumed entirely by
      // hidden reasoning with finishReason "length" and 0 answer chars
      // (prod 2026-12-22 HKT1MFg07Ek0EjzT).
      providerOptions["openrouter"] = {
        ...providerOptions["openrouter"],
        reasoning: { effort: "low" },
      };
    }

    // Record the time the request is sent to the model - used for true TTFT calculation
    ctx.requestStartTime = Date.now();
    ctx.stepPricingStartedAt = ctx.requestStartTime;
    ctx.activeProviderRequestId = null;
    ctx.lastProviderErrorRecorded = false;

    // The vendor's sampling (GLM 5, MiMo V2: a colder default made their
    // reasoning loop); none for models that reject temperature.
    const temperatureParam = chatSamplingParams(modelConfig.features);

    this.lastPromptMessages = messages;
    this.lastPromptSystem = systemPrompt;
    let nextStep: PreparedStep | null = null;
    // OpenRouter: the garbled-output guard may replace a broken attempt with
    // a retry mid-step; NanoGPT / OpenUncensored: a busy or malformed-tool-call
    // attempt is re-sent once. Either in-band marker arrives as a `raw` part.
    // UncensoredAI: an attempt closed mid-answer is re-sent once (raw chunks
    // also let `readRawStreamResponseId` capture the SSE completion id).
    const garbledGuardParams =
      modelConfig.apiProvider === ApiProvider.OPENROUTER ||
      modelConfig.apiProvider === ApiProvider.NANO_GPT ||
      modelConfig.apiProvider === ApiProvider.OPENUNCENSORED ||
      modelConfig.apiProvider === ApiProvider.GAB_AI ||
      modelConfig.apiProvider === ApiProvider.UNCENSORED_AI
        ? {
            includeRawChunks: true,
            headers: { [GARBLED_REPLACE_HEADER]: "1" },
          }
        : {};
    const { headless, relayReceiver } = this.p.toolExecutionContext;
    if (
      modelConfig.apiProvider === ApiProvider.OPENUNCENSORED &&
      modelConfig.providerModel === "glm-5.3-flash-uncensored" &&
      (!headless || relayReceiver === true)
    ) {
      // Flash defaults to max effort. Use high in interactive chat to
      // reduce the time this route spends reasoning before answering, and
      // low when a tight output cap leaves little room for reasoning.
      providerOptions["openaiCompatible"] = {
        reasoningEffort: tightOutputBudget ? "low" : "high",
      };
    }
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
    let completion: GenerateTextEndEvent | undefined;
    let primaryLastStep:
      | {
          finishReason: string;
          toolCallCount: number;
          fileCount: number;
          reasoningTokens: number;
          reasoningText: string | undefined;
          stepCount: number;
          usage: StepResult<ToolSet>["usage"];
          providerMetadata: StepResult<ToolSet>["providerMetadata"];
          response: StepResult<ToolSet>["response"];
          files: StepResult<ToolSet>["files"];
          text: StepResult<ToolSet>["text"];
        }
      | undefined;
    const streamResult = aiStreamText({
      model: languageModel,
      messages: withSdkImageFileParts(messages),
      onStepStart: ({ stepNumber }): void => {
        this.repetitionRequestSettings = null;
        this.finishedModelCall = null;
        this.failoversAtStepStart = nanoGptRouteFailoversStarted(
          this.failoverBillingModel,
        );
        this.p.timing?.startStep(stepNumber);
      },
      onChunk: ({ chunk }): void => {
        const isToolOutput = classifySdkOutputChunk(chunk);
        if (isToolOutput !== null) {
          this.p.timing?.recordSdkOutput(isToolOutput);
        }
      },
      onLanguageModelCallStart: ({
        temperature,
        topP,
        topK,
        presencePenalty,
        frequencyPenalty,
        maxOutputTokens,
        reasoning,
        stopSequences,
        messages: callMessages,
        tools: callTools,
      }): void => {
        // Keep only settings and structural counts. Stop strings and prompt
        // messages can contain private text.
        this.repetitionRequestSettings = {
          temperature: temperature ?? null,
          topP: topP ?? null,
          topK: topK ?? null,
          presencePenalty: presencePenalty ?? null,
          frequencyPenalty: frequencyPenalty ?? null,
          maxOutputTokens: maxOutputTokens ?? null,
          reasoning: reasoning ?? null,
          reasoningEffort:
            typeof providerOptions["openaiCompatible"]?.["reasoningEffort"] ===
            "string"
              ? providerOptions["openaiCompatible"]["reasoningEffort"]
              : null,
          stopSequenceCount: stopSequences?.length ?? 0,
          messageCount: callMessages.length,
          lastMessageRole: callMessages.at(-1)?.role ?? null,
          toolCount: callTools?.length ?? 0,
        };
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
          toolCallCount: content.filter((part) => part.type === "tool-call")
            .length,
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
      onStepEnd: (stepResult): void => {
        const { performance: step, stepNumber } = stepResult;
        this.p.timing?.sdkStepEnded(
          stepNumber,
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
              hasText: stepResult.content.some(
                (part) => part.type === "text" && part.text.trim().length > 0,
              ),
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
        primaryLastStep = {
          finishReason: stepResult.finishReason,
          toolCallCount: stepResult.toolCalls.length,
          fileCount: stepResult.files.length,
          reasoningTokens:
            stepResult.usage.outputTokenDetails.reasoningTokens ?? 0,
          reasoningText: stepResult.reasoningText,
          stepCount: stepNumber + 1,
          usage: stepResult.usage,
          providerMetadata: stepResult.providerMetadata,
          response: stepResult.response,
          files: stepResult.files,
          text: stepResult.text,
        };
        if (
          !tools &&
          !(
            this.p.modelConfig.apiProvider === ApiProvider.GAB_AI &&
            stepResult.finishReason === "content-filter"
          )
        ) {
          const { usage } = stepResult;
          this.p.nativeMeter?.observeStepUsage({
            inputTokens: usage.inputTokens ?? 0,
            outputTokens: usage.outputTokens ?? 0,
            cachedInputTokens: usage.inputTokenDetails.cacheReadTokens ?? 0,
            cacheWriteTokens: usage.inputTokenDetails.cacheWriteTokens ?? 0,
            hourWriteTokens: 0,
          });
          return;
        }
        // Read here (SDK-typed) so steps.ts stays free of the SDK's
        // untyped tool input: which calls of this step asked endLoop,
        // and were they all the silent rename?
        const rejected = validationRejectedToolCalls(stepResult);
        let rejectedWork = false;
        let onlyRenameCalls = stepResult.toolCalls.length > 0;
        let onlyHousekeepingCalls = onlyRenameCalls;
        const toolNames: string[] = [];
        const endLoopRequests = stepResult.toolCalls.flatMap((call) => {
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
          if (
            rejected.has(call.toolCallId) ||
            InvalidToolInputError.isInstance(call.error)
          ) {
            rejectedWork ||= !rename;
            return [];
          }
          return controls.callbackMode === CallbackMode.END_LOOP
            ? [rename]
            : [];
        });
        const endLoopCalls = rejectedWork
          ? endLoopRequests.filter((rename) => !rename)
          : endLoopRequests;
        // Explicit fields, never a spread: the SDK's step result is a
        // class whose usage/text/files are prototype getters.
        this.onStepFinish({
          usage: stepResult.usage,
          finishReason: stepResult.finishReason,
          providerMetadata: stepResult.providerMetadata,
          response: stepResult.response,
          files: stepResult.files,
          text: stepResult.text,
          toolCallCount: stepResult.toolCalls.length,
          toolNames,
          requestedEndLoop: endLoopCalls.length > 0,
          endLoopOnlyRename:
            endLoopCalls.length > 0 &&
            endLoopCalls.every((isRename) => isRename),
          onlyRenameCalls,
          onlyHousekeepingCalls,
        });
      },
      onEnd: (event): void => {
        completion = event;
      },
      ...garbledGuardParams,
      ...temperatureParam,
      ...(initialMaxOutputTokens !== undefined
        ? { maxOutputTokens: initialMaxOutputTokens }
        : {}),
      abortSignal: streamAbortController.signal,
      system: systemPrompt ? cachedSystemInstructions(systemPrompt) : undefined,
      allowSystemInMessages: true,
      ...(Object.keys(providerOptions).length > 0 ? { providerOptions } : {}),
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
              // The consumer may not have reached this step's refused
              // result yet: decide from the step itself, so a rename's
              // endLoop cannot end a turn whose work was refused.
              const lastStep = steps.at(-1);
              if (
                lastStep &&
                stepHasRejectedWork(lastStep, (id) =>
                  this.fallbackToolOutputs.rejectedInput(id),
                )
              ) {
                noteStepRejectedWork(ctx);
              }
              if (
                ctx.sdkEndLoopOnlyRename &&
                fallbackCalls.some((id) =>
                  this.fallbackToolOutputs.rejectedInput(id),
                )
              ) {
                ctx.sdkEndLoopStop = false;
                ctx.forceAnswerNextStep = false;
              }
              // endLoop / approve / wait: stop before the next AI turn starts.
              // The current step (tool calls + results) finishes naturally;
              // this predicate prevents the AI SDK from making another API
              // request. (wakeUp results do NOT stop the loop — they are
              // injected into the next step by prepareStep so the model
              // acknowledges them in-context.)
              const { maxToolCalls, toolExecutionContext } = this.p;
              if (
                streamAbortController.signal.aborted ||
                ctx.shouldStopLoop ||
                ctx.sdkEndLoopStop ||
                ctx.stepHasToolsAwaitingConfirmation ||
                toolExecutionContext.stepHasToolsAwaitingConfirmation ===
                  true ||
                toolExecutionContext.waitingForRemoteResult === true
              ) {
                ctx.sdkStopReason = streamAbortController.signal.aborted
                  ? "aborted"
                  : ctx.shouldStopLoop
                    ? "end-loop"
                    : ctx.sdkEndLoopStop
                      ? "sdk-end-loop"
                      : toolExecutionContext.waitingForRemoteResult === true
                        ? "remote-wait"
                        : "awaiting-confirmation";
                return true;
              }
              // One repair attempt is enough for a housekeeping rename. If
              // this turn still owes a reply, spend the next step on that.
              // Pending user input and completed tools take precedence.
              if (
                steps.length - ctx.turnStepOffset >= 2 &&
                ctx.pendingWakeUpInjections.length === 0 &&
                !QueueRegistry.hasQueued(this.p.threadId) &&
                steps.slice(-2).every(onlyRejectedRenames)
              ) {
                if (
                  !endLoopNeedsAnswerStep(toolExecutionContext) ||
                  ctx.sdkTurnHasAnswerText ||
                  ctx.forcedAnswerStepUsed
                ) {
                  ctx.renameRepairsExhausted = true;
                  ctx.sdkStopReason = "rename-repairs-exhausted";
                  return true;
                }
                ctx.forceAnswerNextStep = true;
              }
              // Tool arguments cut at the output limit: explain it to the
              // model, pause when the same tool is cut twice in a row.
              if (this.noteTruncatedToolCalls(steps)) {
                ctx.sdkStopReason = "truncated-tool-calls";
                return true;
              }
              // Same call, same outcome again: tell the model once, pause
              // the turn on the next repeat (tool-repetition.ts).
              if (this.noteRepeatedToolCalls(steps)) {
                ctx.sdkStopReason = "repeated-tool-calls";
                return true;
              }
              this.noteSearchProgress(steps);
              if (maxToolCalls !== undefined) {
                // The text-only answer owed after the silent rename does not
                // count against an explicit maxTurns: with maxTurns 1 the
                // rename in step 0 used the whole budget and the run ended
                // without an answer (prod 2026-12-18). The forced step has
                // tools disabled, so it cannot extend the run further.
                if (
                  steps.length >= maxToolCalls &&
                  !(ctx.forceAnswerNextStep && !ctx.forcedAnswerStepUsed)
                ) {
                  ctx.sdkStopReason = "max-tool-calls";
                  return true;
                }
              } else {
                await this.refreshLiveTurnLimits();
                const limit = this.p.turnStepLimit ?? DEFAULT_TURN_STEP_LIMIT;
                if (steps.length - ctx.turnStepOffset >= limit) {
                  ctx.reachedTurnStepLimit = limit;
                  ctx.sdkStopReason = "turn-step-limit";
                  return true;
                }
                // Per-turn credit limit: pause exactly like the step limit
                // once this turn's spend (model steps + tools + compacting)
                // reaches it.
                const creditLimit = this.p.turnCreditLimit;
                if (creditLimit !== undefined && creditLimit > 0) {
                  const used = this.turnCreditsUsed();
                  if (used >= creditLimit) {
                    ctx.reachedTurnCreditLimit = { limit: creditLimit, used };
                    logger.info("[AI Stream] Turn credit limit reached", {
                      model: modelConfig.id,
                      threadId: this.p.threadId,
                      steps: steps.length,
                      creditLimit,
                      creditsUsed: used,
                    });
                    ctx.sdkStopReason = "turn-credit-limit";
                    return true;
                  }
                }
              }
              if (
                this.p.canCheckpointForDrain &&
                maxToolCalls === undefined &&
                lastStep?.finishReason === "tool-calls" &&
                lastStep.content.some(
                  (part) =>
                    part.type === "tool-result" || part.type === "tool-error",
                ) &&
                !ctx.forceAnswerNextStep &&
                !ctx.endLoopAwaitingAnswer &&
                ctx.pendingWakeUpInjections.length === 0 &&
                !QueueRegistry.hasQueued(this.p.threadId) &&
                isDrainRequested()
              ) {
                const creditLimit = this.p.turnCreditLimit ?? 0;
                ctx.drainHandoffBudget = {
                  remainingSteps:
                    (this.p.turnStepLimit ?? DEFAULT_TURN_STEP_LIMIT) -
                    (steps.length - ctx.turnStepOffset),
                  remainingCredits:
                    creditLimit > 0 ? creditLimit - this.turnCreditsUsed() : 0,
                };
                ctx.sdkStopReason = "drain-checkpoint";
                return true;
              }
              nextStep = await this.prepareAffordableNextStep(steps);
              if (nextStep === null || streamAbortController.signal.aborted) {
                ctx.sdkStopReason = streamAbortController.signal.aborted
                  ? "aborted"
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

    const primaryPump = await this.pumpStreamResult(streamResult, setPhase);
    if (primaryPump.terminated) {
      return;
    }

    let finalStreamResult = streamResult;
    let finalSawFinish = primaryPump.sawFinish;
    let finalCompletion = completion;

    if (
      primaryPump.sawFinish &&
      !streamAbortController.signal.aborted &&
      !this.taskDispatchStop &&
      primaryLastStep !== undefined &&
      needsReasoningOnlyAnswerRetry({
        finishReason: primaryLastStep.finishReason,
        finalStepToolCallCount: primaryLastStep.toolCallCount,
        finalStepFileCount: primaryLastStep.fileCount,
        finalStepReasoningTokens: primaryLastStep.reasoningTokens,
        finalStepReasoningText: primaryLastStep.reasoningText,
        turnHasAnswerText: ctx.turnHasAnswerText,
        producedMedia:
          primaryLastStep.fileCount > 0 ||
          Boolean(ctx.dbWriter.lastGeneratedMediaUrl),
        emptyStepAfterTools: ctx.emptyStepAfterTools,
        needsAnswer: endLoopNeedsAnswerStep(this.p.toolExecutionContext),
        forcedAnswerStepUsed: ctx.forcedAnswerStepUsed,
        hasProviderError:
          ctx.lastProviderErrorRecorded || ctx.lastProviderErrorText !== null,
        isNativeSession: Boolean(this.p.nativeSession),
        pausedOrStopped: Boolean(
          ctx.reachedTurnStepLimit ||
          ctx.reachedTurnCreditLimit ||
          ctx.reachedRepeatedToolCall ||
          ctx.reachedTruncatedToolCall ||
          ctx.renameRepairsExhausted ||
          ctx.drainHandoffBudget ||
          ctx.sdkEndLoopStop,
        ),
      })
    ) {
      const recoveryStepOffset = primaryLastStep.stepCount;
      const recoveryMessages: ModelMessage[] = [
        ...this.lastPromptMessages,
        { role: "system", content: REASONING_ONLY_ANSWER_INSTRUCTIONS },
      ];
      const recoveryBudget = await this.prepareReasoningOnlyRecoveryBudget(
        recoveryMessages,
        recoveryStepOffset,
      );
      if (recoveryBudget !== null) {
        // Tool-free primary runs skipped onStepFinish; record the reasoning-only
        // empty step now so its provider cost is absorbed and step accounting
        // stays consistent across both runs.
        if (
          !tools &&
          ctx.tokenStepCount === 0 &&
          ctx.emptyModelSteps === 0 &&
          ctx.providerCutSteps === 0
        ) {
          this.onStepFinish({
            usage: primaryLastStep.usage,
            finishReason: primaryLastStep.finishReason,
            providerMetadata: primaryLastStep.providerMetadata,
            response: primaryLastStep.response,
            files: primaryLastStep.files,
            text: primaryLastStep.text,
            toolCallCount: 0,
            toolNames: [],
            requestedEndLoop: false,
            endLoopOnlyRename: false,
            onlyRenameCalls: false,
            onlyHousekeepingCalls: false,
          });
        }
        ctx.forcedAnswerStepUsed = true;
        ctx.emptyStepAfterTools = null;
        ctx.stepPricingStartedAt = Date.now();
        ctx.activeProviderRequestId = null;
        ctx.lastProviderErrorRecorded = false;
        ctx.creditBudgetOutputTokens = recoveryBudget.maxOutputTokens ?? null;
        this.lastPromptMessages = recoveryMessages;
        ctx.estimatedInputTokens = recoveryBudget.inputTokens;
        logger.info(
          "[AI Stream] Retrying once with a text-only answer step after reasoning-only stop",
          {
            model: this.p.model,
            apiProvider: modelConfig.apiProvider,
            providerModel: modelConfig.providerModel,
            threadId: this.p.threadId,
            reasoningTokens: primaryLastStep.reasoningTokens,
            steps: ctx.tokenStepCount,
          },
        );
        let recoveryCompletion: GenerateTextEndEvent | undefined;
        const recoveryStreamResult = aiStreamText({
          model: languageModel,
          messages: withSdkImageFileParts(recoveryMessages),
          onStepStart: ({ stepNumber }): void => {
            this.repetitionRequestSettings = null;
            this.finishedModelCall = null;
            this.failoversAtStepStart = nanoGptRouteFailoversStarted(
              this.failoverBillingModel,
            );
            this.p.timing?.startStep(recoveryStepOffset + stepNumber);
          },
          onChunk: ({ chunk }): void => {
            const isToolOutput = classifySdkOutputChunk(chunk);
            if (isToolOutput !== null) {
              this.p.timing?.recordSdkOutput(isToolOutput);
            }
          },
          onLanguageModelCallStart: ({
            temperature,
            topP,
            topK,
            presencePenalty,
            frequencyPenalty,
            maxOutputTokens,
            reasoning,
            stopSequences,
            messages: callMessages,
            tools: callTools,
          }): void => {
            this.repetitionRequestSettings = {
              temperature: temperature ?? null,
              topP: topP ?? null,
              topK: topK ?? null,
              presencePenalty: presencePenalty ?? null,
              frequencyPenalty: frequencyPenalty ?? null,
              maxOutputTokens: maxOutputTokens ?? null,
              reasoning: reasoning ?? null,
              reasoningEffort:
                typeof providerOptions["openaiCompatible"]?.[
                  "reasoningEffort"
                ] === "string"
                  ? providerOptions["openaiCompatible"]["reasoningEffort"]
                  : null,
              stopSequenceCount: stopSequences?.length ?? 0,
              messageCount: callMessages.length,
              lastMessageRole: callMessages.at(-1)?.role ?? null,
              toolCount: callTools?.length ?? 0,
            };
          },
          onLanguageModelCallEnd: ({
            content,
            finishReason,
            usage,
            responseId,
            providerMetadata,
          }): void => {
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
              toolCallCount: content.filter((part) => part.type === "tool-call")
                .length,
              files: content.flatMap((part) =>
                part.type === "file"
                  ? [{ mediaType: part.file.mediaType }]
                  : [],
              ),
            });
          },
          onStepEnd: (stepResult): void => {
            const { performance: step, stepNumber } = stepResult;
            this.p.timing?.sdkStepEnded(
              recoveryStepOffset + stepNumber,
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
                  hasText: stepResult.content.some(
                    (part) =>
                      part.type === "text" && part.text.trim().length > 0,
                  ),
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
            this.onStepFinish({
              usage: stepResult.usage,
              finishReason: stepResult.finishReason,
              providerMetadata: stepResult.providerMetadata,
              response: stepResult.response,
              files: stepResult.files,
              text: stepResult.text,
              toolCallCount: 0,
              toolNames: [],
              requestedEndLoop: false,
              endLoopOnlyRename: false,
              onlyRenameCalls: false,
              onlyHousekeepingCalls: false,
            });
          },
          onEnd: (event): void => {
            recoveryCompletion = event;
          },
          ...garbledGuardParams,
          ...temperatureParam,
          ...(recoveryBudget.maxOutputTokens !== undefined
            ? { maxOutputTokens: recoveryBudget.maxOutputTokens }
            : {}),
          abortSignal: streamAbortController.signal,
          system: this.lastPromptSystem
            ? cachedSystemInstructions(this.lastPromptSystem)
            : undefined,
          allowSystemInMessages: true,
          ...(Object.keys(providerOptions).length > 0
            ? { providerOptions }
            : {}),
        });
        const recoveryPump = await this.pumpStreamResult(
          recoveryStreamResult,
          setPhase,
        );
        if (recoveryPump.terminated) {
          return;
        }
        finalStreamResult = recoveryStreamResult;
        finalSawFinish = recoveryPump.sawFinish;
        finalCompletion = recoveryCompletion;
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
      finalStreamResult,
      finalSawFinish ? finalCompletion : undefined,
    );
  }

  private async prepareReasoningOnlyRecoveryBudget(
    recoveryMessages: ModelMessage[],
    stepNumber: number,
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
    const budgetModel = this.wireBillingModel
      ? await getOpenUncensoredBudgetModel(
          this.wireBillingModel,
          this.p.modelConfig,
          this.p.streamAbortController.signal,
        )
      : this.p.modelConfig;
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
    if (
      !promptFitsContextWindow(inputTokens, this.p.modelConfig.contextWindow)
    ) {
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
    if (!(await this.canDispatchFollowup(true))) {
      return null;
    }
    return {
      maxOutputTokens: this.stepOutputBudget(inputTokens, held.cap),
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
      const upstreamProvider = metadata?.["upstreamProvider"];
      if (typeof upstreamProvider === "string") {
        this.stepUpstreamProvider = upstreamProvider;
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
      const retry = garbledRetryMarkerSchema.safeParse(part.rawValue);
      if (retry.success) {
        this.onProviderRetry(retry.data[GARBLED_RETRY_MARKER_KEY].rule);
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
      this.stepStart = {
        content: ctx.currentAssistantContent,
        messageId: ctx.currentAssistantMessageId,
      };
      this.stepSawText = false;
      this.stepAnswerLoopCut = false;
      this.stepFailoverRoute = undefined;
      this.stepUpstreamProvider = undefined;
      this.repeatNoteAnswerStart = "";
      ctx.stepLoopCutText = "";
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

    if (part.type === "text-end" || part.type === "finish-step") {
      const pendingText = this.repeatNoteAnswerStart;
      if (pendingText) {
        this.repeatNoteAnswerStart = null;
        await this.handleTextDelta(pendingText);
      }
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

        this.advanceTip(result.pendingToolMessage.messageId, {
          clearPendingQueueParent: false,
        });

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
        endPersistence?.();
        if (result) {
          // Same tip-rewind guard as tool-result below: a matched pending
          // entry means the chain already advanced at tool-call time.
          if (!pending) {
            this.advanceTip(result.currentParentId, {
              clearPendingQueueParent: false,
            });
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
        ctx.shouldStopLoop ||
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
          this.advanceTip(result.currentParentId, {
            clearPendingQueueParent: false,
          });
        }
        ctx.pendingToolMessages.delete(effectiveToolCallId);

        // Finalize and reset assistant message state so the next turn creates
        // a fresh message. This is critical for provider-executed tool loops
        // (e.g. Agent SDK) where the entire multi-turn conversation arrives
        // in a single stream without finish-step between turns.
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

        // endLoop: defer abort to finish-step (same as approve).
        // The step must fully complete (all parallel tool results received) before
        // aborting - otherwise the abort fires mid-step and kills sibling tools.
        // finish-step fires after all tool results in the step, before the AI SDK
        // makes the next API call, so deferring there is always safe.
        if (ctx.shouldStopLoop) {
          logger.debug(
            "[AI Stream] endLoop tool result received - deferring abort to finish-step",
            {
              toolName: part.toolName,
              toolCallId: part.toolCallId,
              pendingTools: ctx.pendingToolMessages.size,
            },
          );
        }
      }

      return { shouldAbort: false };
    }

    if (part.type === "error") {
      const rawError = "error" in part ? part.error : undefined;
      if (
        z
          .object({ message: z.literal(TOOL_ARGUMENT_REPETITION) })
          .safeParse(rawError).success
      ) {
        this.handleReasoningEnd();
        streamAbortController.abort(
          new StreamAbortError(AbortReason.REPETITION_LOOP),
        );
        return { shouldAbort: true };
      }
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
      const upstreamReason = providerErrorTranslationKey(
        errorText,
        upstreamError?.statusCode ?? explicitUpstreamHttpStatus(errorText),
      );
      // The route named its image cap in the rejection: later requests of
      // this process keep the newest images within it (context/attachments).
      const announcedImageCap =
        upstreamReason === "errors.tooManyImages"
          ? rememberAnnouncedImageCap(this.p.modelConfig, errorText)
          : null;
      const lastHttpAttempt = upstreamError
        ? upstreamHttpAttempt(upstreamError)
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
        ...(upstreamReason === "errors.providerBillingUncertain"
          ? {
              occurrenceEvidence: {
                providerRequestId,
                providerModel: this.p.modelConfig.providerModel,
              },
            }
          : {}),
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
      if (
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

  /** See loop/text-parts.ts (advanceTip) for the full contract. */
  advanceTip(
    messageId: string | null,
    opts: { clearPendingQueueParent: boolean },
  ): void {
    return advanceTip(this, messageId, opts);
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
    this.stepUpstreamProvider = undefined;
    ctx.lastProviderErrorRecorded = false;
    // Discard a half-parsed inline <think> of the dropped attempt.
    ctx.inlineThink.flush();
    this.repeatNoteAnswerStart = "";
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
    this.answerLoopCheckedAt = ctx.currentAssistantContent.length;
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
              : "[AI Stream] Garbled provider attempt replaced by retry",
      {
        messageId,
        keptChars: ctx.currentAssistantContent.length,
      },
    );
  }

  /**
   * A model stuck repeating one phrase ("Done. Done. ..." thousands of times,
   * prod 2026-12-06) floods the chat. Cut the answer back to one occurrence
   * and stop the provider request: left running, the loop kept generating
   * (and billing) thousands of tokens nobody sees. The abort takes the same
   * path as a user stop (AbortErrorHandler): the kept answer is saved, the
   * cut step bills what streamed up to here, and the thread shows a
   * "repeated itself" notice. Local and relayed runs share this loop.
   */
  private cutOutputRepetitionLoop(kind: "answer" | "reasoning"): void {
    const { ctx, streamAbortController } = this.p;
    const messageId = ctx.currentAssistantMessageId;
    const content = ctx.currentAssistantContent;
    if (
      messageId !== this.answerLoopCheckedMessageId ||
      content.length < this.answerLoopCheckedAt
    ) {
      this.answerLoopCheckedMessageId = messageId;
      this.answerLoopCheckedAt = 0;
    }
    if (!messageId || content.length - this.answerLoopCheckedAt < 32) {
      return;
    }
    this.answerLoopCheckedAt = content.length;
    const loop = findTrailingRepetitionLoop(
      content,
      latestUserText(this.p.messages),
    );
    if (!loop) {
      return;
    }
    this.stepAnswerLoopCut = true;
    ctx.stepLoopCutText += content.slice(loop.keepLength);
    ctx.currentAssistantContent = content.slice(0, loop.keepLength);
    this.answerLoopCheckedAt = ctx.currentAssistantContent.length;
    ctx.lastEstimatedTokenEmitLength = 0;
    ctx.dbWriter.emitContentReplaced(messageId, ctx.currentAssistantContent);
    const keptChars = ctx.currentAssistantContent.length;
    const cutChars = ctx.stepLoopCutText.length;
    const deliveredShare = repetitionDeliveredShare(
      ctx.currentAssistantContent,
      cutChars,
    );
    this.logRepetitionCut({
      messageId,
      kind,
      loopKind: loop.kind ?? "repeat",
      unitLength: loop.unitLength,
      repeats: loop.repeats,
      keptChars,
      cutChars,
      deliveredShare,
    });
    if (!streamAbortController.signal.aborted) {
      this.stopRepetition(deliveredShare);
    }
  }

  private stopRepetition(deliveredShare: number): void {
    if (this.stepFailoverRoute) {
      this.failoverRepetitionDeliveredShare = deliveredShare;
    } else {
      this.directRepetitionCut = {
        id: this.p.ctx.activeProviderRequestId,
        deliveredShare,
      };
    }
    const stop = new StreamAbortError(AbortReason.REPETITION_LOOP);
    stop.repetitionDeliveredShare = deliveredShare;
    this.p.streamAbortController.abort(stop);
  }

  private logRepetitionCut(cut: {
    messageId: string | null;
    kind: "answer" | "reasoning";
    loopKind: string;
    unitLength: number | null;
    repeats: number | null;
    keptChars: number;
    cutChars: number;
    deliveredShare: number;
  }): void {
    const { ctx, logger, modelConfig, skill } = this.p;
    const { messageId, ...cutEvidence } = cut;
    const occurrenceEvidence = {
      ...cutEvidence,
      model: modelConfig.id,
      apiProvider: modelConfig.apiProvider,
      providerModel: modelConfig.providerModel,
      servingRoute:
        this.stepFailoverRoute ??
        `${modelConfig.apiProvider}:${modelConfig.providerModel}`,
      upstreamProvider: this.stepFailoverRoute
        ? null
        : (this.stepUpstreamProvider ?? null),
      skill,
      estimatedInputTokens: ctx.estimatedInputTokens ?? null,
      stepIndex: ctx.sdkStepCount,
      providerAttempt: ctx.dbWriter.stepAttempt,
      stepOutputChars: ctx.stepStreamedOutputChars,
      finishReason: this.finishedModelCall?.finishReason ?? null,
      ...this.repetitionRequestSettings,
    };
    logger.error("[AI Stream] Model output looped - repeated text cut", {
      ...cutEvidence,
      model: occurrenceEvidence.model,
      apiProvider: occurrenceEvidence.apiProvider,
      providerModel: occurrenceEvidence.providerModel,
      servingRoute: occurrenceEvidence.servingRoute,
      upstreamProvider: occurrenceEvidence.upstreamProvider,
      messageId,
      providerRequestId: ctx.activeProviderRequestId,
      streamFailureEvidence: {
        stepIndex: occurrenceEvidence.stepIndex,
        providerAttempt: occurrenceEvidence.providerAttempt,
        stepOutputChars: occurrenceEvidence.stepOutputChars,
        sdkRequestSettings: this.repetitionRequestSettings,
        outputBudget: ctx.outputBudgetSource ?? null,
      },
      occurrenceEvidence,
    });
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
    if (this.stepAnswerLoopCut) {
      return;
    }
    if (this.repeatNoteAnswerStart !== null) {
      textContent = this.repeatNoteAnswerStart + textContent;
      const verdict = repeatedToolCallEcho(textContent);
      if (verdict === "pending") {
        this.repeatNoteAnswerStart = textContent;
        return;
      }
      this.repeatNoteAnswerStart = null;
      if (verdict === "echo") {
        this.stepAnswerLoopCut = true;
        ctx.stepLoopCutText = textContent;
        this.logRepetitionCut({
          messageId: ctx.currentAssistantMessageId,
          kind: "answer",
          loopKind: "tool-instruction-echo",
          unitLength: null,
          repeats: null,
          keptChars: 0,
          cutChars: textContent.length,
          deliveredShare: 0,
        });
        this.stopRepetition(0);
        return;
      }
    }
    const result = await this.onTextDelta(textContent);
    ctx.currentAssistantMessageId = result.currentAssistantMessageId;
    ctx.currentAssistantContent = result.currentAssistantContent;
    if (result.currentAssistantMessageId) {
      ctx.lastAssistantMessageId = result.currentAssistantMessageId;
    }
    this.cutOutputRepetitionLoop("answer");

    if (result.wasCreated) {
      // If pendingQueueParentId was the parent for this new message, the chain
      // has advanced past the compacting point - advanceTip clears it so
      // finish-step and onToolCall don't re-apply the compacting ID as parent.
      this.advanceTip(result.currentAssistantMessageId, {
        clearPendingQueueParent: true,
      });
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
      // Chain advanced past the compacting point — clear deferred override.
      this.advanceTip(result.currentAssistantMessageId, {
        clearPendingQueueParent: true,
      });
      // Notify TTS handler of the new message ID so subsequent text-deltas
      // can be processed. Reasoning content is inside <think> tags and will
      // be automatically skipped by ttsHandler.addDelta(), but the messageId
      // must be set so text-deltas that follow reasoning are not silently dropped.
      if (ttsHandler) {
        ttsHandler.setMessageId(result.currentAssistantMessageId);
      }
    }
  }

  /** Apply the same repetition check to plain reasoning streamed as text. */
  private handleReasoningDelta(
    text: string,
    providerMetadata?: Parameters<StreamLoop["onReasoningDelta"]>[1],
  ): void {
    const { ctx } = this.p;
    if (this.stepAnswerLoopCut) {
      return;
    }
    ctx.currentAssistantContent = this.onReasoningDelta(text, providerMetadata);
    if (!ctx.currentReasoningSignature && !ctx.currentReasoningRedactedData) {
      this.cutOutputRepetitionLoop("reasoning");
    }
    if (this.stepAnswerLoopCut) {
      this.handleReasoningEnd();
    }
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
    return finalizeAssistant(this, params);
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

  private onStepFinish(stepResult: {
    usage: {
      inputTokens?: number;
      outputTokens?: number;
      cachedInputTokens?: number;
      totalTokens?: number;
      inputTokenDetails?: {
        cacheReadTokens?: number;
        cacheWriteTokens?: number;
      };
      raw?: JSONValue;
    };
    finishReason?: string;
    providerMetadata?: ProviderMetadata;
    response?: {
      id?: string;
      headers?: Readonly<Record<string, string>>;
    };
    files?: ReadonlyArray<{ mediaType: string }>;
    text: string;
    toolCallCount: number;
    toolNames?: readonly string[];
    requestedEndLoop: boolean;
    endLoopOnlyRename: boolean;
    onlyRenameCalls: boolean;
    onlyHousekeepingCalls: boolean;
  }): void {
    // The step is reported (billed or counted empty): no finished call waits.
    this.finishedModelCall = null;
    if (this.stepAnswerLoopCut) {
      // The abort path settles only the share the guard kept.
      return;
    }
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
