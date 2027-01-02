/**
 * AI Stream core state — live-stream mutable state (ToolExecutionContextImpl), the
 * in-memory stream/queue registries with streaming-state transitions, and
 * abort-controller wiring.
 */

import "server-only";

import type { FinishReason } from "ai";
import { and, eq, isNull, like, ne, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { repeatDatabaseCall } from "next-vibe/database/repeat-call";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { CronTaskStatus } from "next-vibe/tasks/enum";

import type { CreditsT as ModuleT } from "@/credits/i18n";

import type {
  DefaultFolderId,
  ToolExecutionContext,
} from "../../../../core/execution-context";
import {
  type ChatMessage,
  chatThreads,
  type MessageMetadata,
  type ToolCall,
} from "../../../chat/db";
import { ThreadStreamingState } from "../../../chat/enum";
import { bubbleFolderActivity } from "../../../chat/folders/bubble-folder-activity";
import type { MessagesWsEmit } from "../../../chat/threads/[threadId]/messages/emitter";
import type { ChatModelOption } from "../../models";
import type { UnchargedRequest } from "../../providers/routing/route-failover";
import { AiRunOutcome, type AiRunOutcomeValue } from "../../run/enum";
import type { AiStreamTranslationKey } from "../../stream/i18n";
import { InlineThinkSplitter } from "../context/inline-think-splitter";
import type { MeasuredPrompt } from "../loop/cut-off-prompt";
import { EndLoopLedger } from "../loop/end-loop";
import type { EmptyStepAfterTools } from "../loop/helpers";
import type { FinishedStep } from "../loop/step-outcome";
import type { TurnLimit } from "../loop/turn-end";
import {
  type EmitThreadTitleFn,
  MessageDbWriter,
} from "../messages/message-db-writer";
import type { WakeUpPayload } from "../revival/revival";
import type { TurnTiming } from "../timing/turn-timing";
import { SearchProgressTracker } from "../tools/search-progress";
import { registerOwnedRun, releaseOwnedRun } from "./run-heartbeat";
import { emitStreamingState } from "./streaming-state";

/**
 * Stream Context - Manages mutable state during streaming
 * Replaces scattered closure variables to prevent memory leaks
 */

export interface PendingToolData {
  messageId: string;
  /** Set by tools-loader after this call's execute() returned: true when it
   *  parked a remote WAIT/END_LOOP task (see onToolResult). */
  remoteWait?: boolean;
  validationIssues?: string;
  toolCallData: {
    toolCall: ToolCall;
    parentId: string | null;
  };
}

/**
 * ToolExecutionContextImpl - Encapsulates all mutable state during a stream
 * MUST call cleanup() when stream ends to prevent memory leaks
 */
export class ToolExecutionContextImpl {
  /** Centralised, throttled DB writer for all assistant message writes */
  readonly dbWriter: MessageDbWriter;
  /**
   * Tell the deploy drain this run is making progress without a phase change
   * (pre-stream compaction: every summarizer part). Without it a live
   * summary looked like a leak to the drain (idle since the run started).
   */
  reportRunProgress: () => void = () => undefined;
  /** Typed WS emitter for this thread's messages channel. Use this from all stream handlers. */
  readonly wsEmit: MessagesWsEmit;
  /** Shared with compaction, which runs outside the SDK chat step timeline. */
  turnTiming?: TurnTiming;
  private readonly logger: EndpointLogger;
  // Pre-generated ASSISTANT message ID (for cache stability)
  // Used only for the FIRST assistant message in a stream
  private readonly initialAssistantMessageId: string;
  private hasUsedInitialAssistantId = false;

  // Current ASSISTANT message
  currentAssistantMessageId: string | null = null;
  currentAssistantContent = "";
  /** The kept text of a taken-over answer until its first new word (loop/resume-answer). */
  resumedPrefix: string | null = null;
  /** How much of the current text another run wrote and settled. */
  resumedChars = 0;

  // Last ASSISTANT message ID (not cleared by finish-step, used for final token reporting)
  lastAssistantMessageId: string | null = null;

  // Reasoning state
  isInReasoningBlock = false;
  /** Splits inline `<think>…</think>` markup in text deltas into reasoning
   *  events (models that stream reasoning inside the answer text). */
  readonly inlineThink = new InlineThinkSplitter();
  /** Provider-issued reasoning replay data for the CURRENT reasoning block
   *  (e.g. Anthropic's signature_delta / redacted_thinking, carried on a
   *  reasoning-delta part's providerMetadata, not on reasoning-end). Reset
   *  when a new reasoning block starts; read at finalize time. */
  currentReasoningSignature: string | null = null;
  currentReasoningRedactedData: string | null = null;

  // Tool tracking
  pendingToolMessages = new Map<string, PendingToolData>();
  /** All toolCallIds seen so far in the CURRENT step - reset every step (see
   *  onFinishStep) - prevents duplicate DB rows within one step when a
   *  provider's synthetic id (e.g. Gemini's "functions.<tool>:<index>") is
   *  positionally scoped and can repeat for two genuinely different calls. */
  allSeenToolCallIds = new Set<string>();
  /**
   * When the SAME raw toolCallId appears more than once within a step (a
   * provider-side id collision, not an actual retry), each repeat occurrence
   * beyond the first gets its own de-duplicated key here instead of being
   * dropped - pendingToolMessages/DB rows for occurrence 2+ live under this
   * key. Consumed in call order by executeClaimCount / resultClaimCount
   * below. This is a best-effort FIFO match (occurrence N's execute() call
   * and occurrence N's result are assumed to be the Nth of each kind for
   * this raw id) - correct whenever completion order matches call order,
   * which holds for same-tool same-step calls in practice.
   */
  duplicateToolCallKeys = new Map<string, string[]>();
  /** How many times tools-loader's execute() wrapper has resolved a pending
   *  entry for a given raw toolCallId - 0 = next claim uses the raw id
   *  (primary), 1+ = next claim uses duplicateToolCallKeys[n-1]. */
  executeClaimCount = new Map<string, number>();
  /** Same as executeClaimCount, but for tool-result/tool-error part matching
   *  in onToolResult - tracked separately since it's a different consumer. */
  resultClaimCount = new Map<string, number>();
  /** Set when any approve-mode tool is called. Persists across steps so that
   *  sequential approve tool calls all complete before the stream aborts at
   *  the AI-response turn boundary (finish-step with no pending tools). */
  stepHasToolsAwaitingConfirmation = false;

  /** endLoop as the stream consumer sees the steps (loop/end-loop.ts). */
  consumerEndLoop = new EndLoopLedger();
  /** endLoop as the SDK callbacks see the steps (loop/end-loop.ts). */
  sdkEndLoop = new EndLoopLedger();

  /** Consumer side: true once this turn streamed visible answer text
   *  (non-whitespace text-delta; reasoning does not count). A turn that ends
   *  without it is an empty answer: see finalize.complete(). */
  turnHasAnswerText = false;
  /** Content of the message that last showed answer text. */
  answerContent: string | null = null;
  /** Consumer-side step diagnostic, reset after finish-step. */
  stepHasAnswerText = false;
  /** SDK side: a silent endLoop was ignored, the next step is told why. */
  turnStillOpenNote = false;
  /** SDK side: which stopWhen check ended the tool loop (turn-end evidence
   *  for a model mistake the model never read back). */
  sdkStopReason: string | null = null;

  toolLoopFailureEvidence(): {
    sdkStopReason: string | null;
    sdkLastStepOwesToolAnswer: boolean;
    endLoopStopped: boolean;
    turnOwesAnswer: boolean;
  } {
    return {
      sdkStopReason: this.sdkStopReason,
      sdkLastStepOwesToolAnswer: this.sdkLastStepCalledTools,
      endLoopStopped: this.sdkStopReason === "end-loop",
      turnOwesAnswer: this.sdkEndLoop.owesAnswer(),
    };
  }

  drainHandoffBudget?: { remainingSteps: number; remainingCredits: number };
  /** SDK callbacks run independently of the stream consumer. */
  sdkTurnHasAnswerText = false;
  /** SDK side: model steps finished this stream (onStepFinish). */
  sdkStepCount = 0;
  /** SDK side: the latest finished step left tool results to answer
   *  (a rename-only call riding the answer text leaves none). */
  sdkLastStepCalledTools = false;
  /** SDK side: the latest finished step wrote visible answer text (alongside
   *  any tool calls). Its tool results then owe no further answer. */
  sdkLastStepWroteAnswer = false;
  /** SDK side: the tools the latest finished step called (names only). */
  sdkLastStepToolNames: readonly string[] = [];
  /** SDK side: the latest step wrote answer text and called only read-only
   *  housekeeping tools (their names); an empty next step completes the turn. */
  sdkLastStepHousekeepingAfterAnswer: readonly string[] | null = null;
  /**
   * SDK side: the latest step answered tool results with nothing (no text,
   * no tool call, no file); a later step with output clears it. A turn that
   * ends on it never gave its final answer, even when an earlier step wrote
   * text (prod 2026-12-15: GPT-6.1 Terra on AI/ML API, Gemini 4 Argon).
   */
  emptyStepAfterTools: EmptyStepAfterTools | null = null;
  readonly unchargedRequests: UnchargedRequest[] = [];
  /** SDK side: the next step is a forced text-only answer step. Consumed by
   *  prepareStep. */
  forceAnswerNextStep = false;
  /** SDK side: the forced answer step was already granted once this turn. */
  forcedAnswerStepUsed = false;
  /** The limit whose text-only answer step the turn-end owner granted
   *  (turn-end.ts). Its pause follows the answer. */
  limitAnswer: TurnLimit | null = null;
  /** SDK side: stopWhen ended the turn after the answer because the model's
   *  silent rename was rejected on two steps in a row (its last rejection is
   *  never sent back). The thread keeps its previous title. */
  renameRepairsExhausted = false;
  /** Output budget (the route's limit) sent for the most recent model request. */
  creditBudgetOutputTokens: number | null = null;
  /**
   * Why the most recent request got that budget (prod 12-14 yOGZU_: a
   * 156k-token prompt on a 128k-output route ran with 4,096 and reasoned
   * past it): the route limit or the context room left by the prompt
   * ESTIMATE.
   */
  outputBudgetSource: {
    inputTokensEstimate: number;
    routeLimit: number | null;
    contextRoom: number;
  } | null = null;
  /** stopWhen ended the tool loop: the wallet cannot pay another step. */
  creditBudgetStopped = false;
  /** The SDK would have started another tool round at this limit. */
  reachedTurnStepLimit: number | null = null;
  /** Completed SDK steps before a queued user message started a new turn. */
  turnStepOffset = 0;
  /** stopWhen paused the loop: this turn's credit spend reached the user's
   *  per-turn credit limit. `used` is the turn's spend at that point. */
  reachedTurnCreditLimit: { limit: number; used: number } | null = null;
  /** Credits this stream spent before a queued user message started a new turn. */
  turnCreditOffset = 0;
  /** stopWhen ended the loop because the next step's credit hold could not be
   *  taken (a failed hold, not a short balance). Finalize pauses the turn. */
  nextStepUnavailable = false;
  /** Searches and page reads of this turn (search-progress.ts). */
  searchProgress = new SearchProgressTracker();
  /** SDK steps already counted into searchProgress. */
  searchProgressStepsCounted = 0;
  /** Nudge for the next step's prompt after many lookups. */
  pendingSearchProgressNote: string | null = null;
  /** stopWhen paused the loop: the output limit cut the same tool's call in
   *  two consecutive steps (truncated-tool-calls.ts). */
  reachedTruncatedToolCall: {
    toolName: string;
    outputTokens: number | null;
  } | null = null;
  /** Affordability calculation for the step that the budget stopped. */
  creditBudgetNextStep: {
    /** The locked pool snapshot when the turn estimate allowed another call. */
    poolRefusal?: {
      turnRemainingCredits: number;
      poolSpendableCredits: number;
      poolReservedCredits: number;
      poolAvailableCredits: number;
    };
    inputTokens: number;
    requiredCredits: number;
    remainingCredits: number;
  } | null = null;

  /** Text of the last provider `error` stream part (already logged, classified
   *  transient/real, where it arrived). finalize uses it to avoid re-logging a
   *  finishReason=error that carries no detail of its own. */
  lastProviderErrorText: string | null = null;
  lastProviderErrorKey: AiStreamTranslationKey | null = null;
  /** Whether the last provider error part has an error row for this run. */
  lastProviderErrorRecorded = false;
  /** Normalized finish reason when the loop reached its completion handler. */
  providerFinishReason: FinishReason | null = null;
  /** How the turn's last step ended, set where the turn ends. */
  answerOutcome: AiRunOutcomeValue = AiRunOutcome.NO_FINAL_ANSWER;
  /** Terminal provider failure, including a finish with no separate error part. */
  providerFailureFinishReason: "error" | "content-filter" | null = null;

  /** Set to true when prepareStep injects a queued message mid-stream.
   *  Prevents processNextQueuedMessage from double-processing in the finally block. */
  queueInjectedInStream = false;

  /** Rows an incognito run can name: the sent history plus what it wrote. */
  readIncognitoRows: (() => ChatMessage[]) | null = null;

  /** wakeUp payloads that arrived via pub/sub while this stream is LIVE.
   *  Drained by prepareStep (wakeup-injection): the deferred result is written
   *  at the live chain tip and injected into the in-flight ModelMessages so
   *  the model sees it as the natural next step — no separate revival turn.
   *  Payloads left undrained when the loop ends fall through to the
   *  post-stream revival batch (dead-stream fallback). */
  pendingWakeUpInjections: WakeUpPayload[] = [];

  // Idempotency guard: set to true after AbortErrorHandler runs
  // Prevents double-execution if both inner and outer catch blocks fire
  abortHandled = false;

  /** Callbacks registered by setup code (e.g. pub/sub unsubscribe).
   *  All are called in cleanup(). */
  private cleanupCallbacks: Array<() => void> = [];

  // Timing: requestStartTime set just before AI model call;
  // firstPartTime set on first meaningful model part (text, reasoning, tool-call, file);
  // streamStartTime set on first visible text token.
  requestStartTime: number | null = null;
  firstPartTime: number | null = null;
  stepPricingStartedAt?: number;
  activeProviderRequestId: string | null = null;
  streamStartTime: number | null = null;

  /**
   * Tracks how many chars were present when we last emitted an estimated token count.
   * Reset to 0 when a new assistant message starts (currentAssistantMessageId changes).
   * Allows throttled estimated token emission every ~200 chars during streaming.
   */
  lastEstimatedTokenEmitLength = 0;

  /**
   * Pre-calculated input token estimate from compactingCheck.totalTokens.
   * Set once after the compacting check so we don't recalculate during streaming.
   */
  estimatedInputTokens = 0;

  /** Most recent real input token count (full prompt size that step).
   *  onStepFinish is synchronous and fires before prepareStep on the next
   *  step, so there is no race. Used for the mid-stream compacting threshold. */
  lastStepInputTokens = 0;
  /** A summary just failed: the next step runs without trying another one. */
  skipNextSummary = false;
  /** What the provider counted for the latest finished request of this chat
   *  next to our own estimate of it: prices a later request that is cut off. */
  measuredPrompt: MeasuredPrompt | null = null;
  /** True once a queued user message was injected mid-stream — lifts the
   *  revival text-only constraint (the stream now carries a real user turn). */
  queuedMessageInjected = false;
  /** Prompt text used for generated media metadata (image/audio models). */
  mediaPrompt = "";
  /** Credit cost for the current model (used for generatedMedia metadata). */
  mediaCreditCost = 0;

  // Per-step token accounting (see TokenAccumulator static ops).
  tokenUncachedInput = 0;
  tokenCachedInput = 0;
  tokenCacheWrite = 0;
  tokenOutput = 0;
  /** IMAGE part of tokenOutput (image-output models, see readImageOutputTokens). */
  tokenImageOutput = 0;
  /** Images delivered (file parts) in the in-flight step, reset when the step
   *  finishes and is billed. A cut-off step bills them as estimated image
   *  tokens (see estimateCutOffStepCost). */
  stepImageCount = 0;
  /** Output characters (text, reasoning, tool input) the in-flight provider
   *  attempt streamed. Visible content is reset once a tool result lands, so
   *  a step cut off while its tools ran (or while it streamed only tool
   *  input) is still known to have produced billed output. Reset when a step
   *  starts, finishes or its attempt is replaced. */
  stepStreamedOutputChars = 0;
  /** Full prompt size on the last step — for display/threshold purposes. */
  tokenLastInput = 0;
  /** True once this turn's tokens were billed (complete() or the abort path),
   *  so the two can never both charge the same steps. */
  tokensBilled = false;
  /** Steps that reported finishing (onStepFinish), even with empty usage:
   *  flat-priced models can report no tokens and still cost per request. */
  tokenStepCount = 0;
  /** Finished provider requests that delivered nothing (no visible text, no
   *  tool call, no file): kept OUT of the token counters, so they are never
   *  billed (see step-outcome.ts). */
  emptyModelSteps = 0;
  /** What the latest finished step was; null before the first one finished. */
  lastStep: FinishedStep | null = null;
  gabQuotaCredits?: number[];
  /** Sum of the REAL upstream USD cost the provider reported per finished
   *  step (OpenRouter usage.cost). Billed instead of listed token prices. */
  upstreamCostUsd = 0;
  /** Listed-token-price USD of finished steps that reported NO real cost
   *  (stream cut, provider omitted it): the per-step fallback. */
  upstreamFallbackCostUsd = 0;
  /** Finished steps that reported a real upstream cost. */
  upstreamCostSteps = 0;
  /** Finished steps of an actual-cost model that reported none. */
  upstreamCostMissingSteps = 0;
  /** Upstream endpoint that served the last costed step (e.g. "Parasail"). */
  upstreamProvider: string | null = null;
  /** Credits of finished steps above the price shown for the model
   *  (shown-price.ts): not charged. */
  shownPriceWaivedCredits?: number;
  /** The selected tariff before health-based routing. */
  shownPrice?: ChatModelOption;
  /** Provider USD of those credits, before the markup. */
  shownPriceCarriedUsd?: number;
  /** Provider request/generation IDs seen across finished steps of this turn. */
  providerJobIds: string[] = [];

  // Parent chain
  currentParentId: string | null;

  // Sequence ID (links messages in same AI response)
  // Mutable: reset when a queued user message is injected mid-stream so
  // the next assistant response gets a fresh sequence separate from the
  // tool-loop steps that preceded it.
  sequenceId: string;

  // For error handling
  lastParentId: string | null;
  lastSequenceId: string | null;

  // Locale for translations
  readonly locale: CountryLanguage;

  /** Ownership token for this stream's 'streaming' claim (see
   *  ToolExecutionContext.streamRunId) — error/abort handlers pass it to
   *  clearStreamingState so a superseded stream's cleanup never clobbers
   *  the successor's claim. Undefined for incognito (no DB state). */
  readonly streamRunId: string | undefined;

  constructor(params: {
    sequenceId: string;
    initialParentId: string | null;
    /** true = the turn parent's row is known to exist when the run starts
     *  (this request inserted it); null = not verified here. */
    initialParentLanded?: true | null;
    initialAssistantMessageId: string;
    isIncognito: boolean;
    logger: EndpointLogger;
    creditsT: ModuleT;
    locale: CountryLanguage;
    wsEmit: MessagesWsEmit;
    emitTitle: EmitThreadTitleFn;
    streamRunId: string | undefined;
    /** Fixture chain of the stream — bound onto the dbWriter so embedding-sync
     *  API calls record/replay like every other AI/media call. */
    toolExecutionContext: ToolExecutionContext;
  }) {
    this.streamRunId = params.streamRunId;
    this.sequenceId = params.sequenceId;
    this.currentParentId = params.initialParentId;
    this.lastParentId = params.initialParentId;
    this.lastSequenceId = params.sequenceId;
    this.locale = params.locale;
    this.logger = params.logger;
    this.initialAssistantMessageId = params.initialAssistantMessageId;
    this.wsEmit = params.wsEmit;
    this.dbWriter = new MessageDbWriter(
      params.isIncognito,
      params.logger,
      params.creditsT,
      params.locale,
      this.wsEmit,
      params.emitTitle,
      params.toolExecutionContext,
    );
    // The run hangs its first message off this parent: a later miss on it
    // names the turn parent instead of an unknown id.
    if (params.initialParentId) {
      this.dbWriter.runMessages.set(params.initialParentId, {
        kind: "turn-parent",
        parentId: null,
        landed: params.initialParentLanded ?? null,
      });
    }
  }

  /**
   * The pre-generated ID for the first ASSISTANT message in this stream.
   * Used as a fallback messageId when the stream aborts before any content is generated.
   */
  get preGeneratedAssistantMessageId(): string {
    return this.initialAssistantMessageId;
  }

  /**
   * Get the next assistant message ID
   *
   * For cache stability, the FIRST assistant message uses the pre-generated ID
   * (which matches the metadata injected in message context).
   * Subsequent assistant messages (in tool loops) get new UUIDs.
   */
  getNextAssistantMessageId(): string {
    if (!this.hasUsedInitialAssistantId) {
      this.hasUsedInitialAssistantId = true;
      return this.initialAssistantMessageId;
    }
    return crypto.randomUUID();
  }

  /**
   * Register a callback to run when the stream ends.
   * Used to unsubscribe from pub/sub channels set up during stream initialization.
   */
  onCleanup(cb: () => void): void {
    this.cleanupCallbacks.push(cb);
  }

  /**
   * Update error tracking
   */
  updateErrorTracking(): void {
    this.lastParentId = this.currentParentId;
    this.lastSequenceId = this.sequenceId;
  }

  /**
   * Cleanup - MUST be called when stream ends
   * Flushes any pending DB writes before clearing state.
   */
  cleanup(): void {
    // Flush any remaining throttled writes - log if it fails so we know messages were lost
    void this.dbWriter.flushAll().catch((err: Error) => {
      this.logger.warn(
        "[ToolExecutionContextImpl] flushAll failed during cleanup - some writes may be lost",
        {
          error: err.message,
        },
      );
    });
    this.currentAssistantContent = "";
    this.currentAssistantMessageId = null;
    this.lastEstimatedTokenEmitLength = 0;
    this.pendingToolMessages.clear();
    // Run registered cleanup callbacks (e.g. pub/sub unsubscribe)
    for (const cb of this.cleanupCallbacks) {
      try {
        cb();
      } catch {
        // non-fatal
      }
    }
    this.cleanupCallbacks = [];
  }
}

/**
 * Resolve the effective (possibly de-duplicated) key for a RAW toolCallId,
 * consuming one "claim" from the given counter map. Shared by
 * claimExecuteToolCallId/claimResultToolCallId below - split into two
 * functions (rather than one taking a ToolExecutionContextImpl) so each caller's
 * minimal structural type only needs the one counter it actually uses:
 * tools-loader's execute() wrapper only ever sees ToolExecutionContext
 * (chat/config.ts), which doesn't carry resultClaimCount.
 */
function claim(
  duplicateToolCallKeys: Map<string, string[]> | undefined,
  claimCount: Map<string, number> | undefined,
  rawToolCallId: string,
): string {
  if (!claimCount) {
    return rawToolCallId;
  }
  const claimIndex = claimCount.get(rawToolCallId) ?? 0;
  claimCount.set(rawToolCallId, claimIndex + 1);
  if (claimIndex === 0) {
    return rawToolCallId;
  }
  return (
    duplicateToolCallKeys?.get(rawToolCallId)?.[claimIndex - 1] ?? rawToolCallId
  );
}

/**
 * Resolve the effective (possibly de-duplicated) toolCallId for THIS
 * execute() invocation - see ToolExecutionContextImpl.duplicateToolCallKeys for why a
 * provider-side id collision within one step needs this. Used by
 * tools-loader's execute() wrapper, which only has ToolExecutionContext
 * (not the full ToolExecutionContextImpl) - a no-op (returns rawToolCallId unchanged)
 * outside a streaming context where these maps aren't wired up.
 */
export function claimExecuteToolCallId(
  ctx: {
    duplicateToolCallKeys: Map<string, string[]> | undefined;
    executeClaimCount: Map<string, number> | undefined;
  },
  rawToolCallId: string,
): string {
  return claim(ctx.duplicateToolCallKeys, ctx.executeClaimCount, rawToolCallId);
}

/**
 * Same as claimExecuteToolCallId, but for tool-result/tool-error part
 * matching in the loop (a separate counter - a different consumer than
 * execute()). Always called with the full ToolExecutionContextImpl.
 */
export function claimResultToolCallId(
  ctx: ToolExecutionContextImpl,
  rawToolCallId: string,
): string {
  return claim(ctx.duplicateToolCallKeys, ctx.resultClaimCount, rawToolCallId);
}

// StreamRegistry (in-memory per-process Map) was REMOVED. Stream cancellation is
// now a pub/sub `stream-control` signal (StreamControl in stream-control.ts) that
// reaches the stream in whatever process/instance runs it; "is a stream live?"
// is answered by the thread's DB streamingState (cross-process truth). See
// stream-cancel-pubsub plan.

// ─── Queue Registry ───────────────────────────────────────────────────────────
// In-memory list of queued text messages per thread. When a user message is
// queued while a stream is active, it's registered here so the running
// stream's prepareStep injects it as the next user turn at its next step (a
// step after tool calls; a text-only step ends the turn). A message no step
// took runs as its own turn via the finally-block queue processor.
interface QueuedMessageEntry {
  id: string;
  content: string;
  metadata: MessageMetadata;
  createdAt: Date;
}

const queuedMessages = new Map<string, QueuedMessageEntry[]>();

export const QueueRegistry = {
  /** Register a queued message for a thread. */
  push(threadId: string, entry: QueuedMessageEntry): void {
    const existing = queuedMessages.get(threadId) ?? [];
    existing.push(entry);
    queuedMessages.set(threadId, existing);
  },

  /** Returns true if there are queued messages for this thread (sync, for stopWhen). */
  hasQueued(threadId: string): boolean {
    const q = queuedMessages.get(threadId);
    return q !== undefined && q.length > 0;
  },

  /** Pop the oldest queued message. Returns undefined if none. */
  shift(threadId: string): QueuedMessageEntry | undefined {
    const q = queuedMessages.get(threadId);
    if (!q || q.length === 0) {
      return undefined;
    }
    const entry = q.shift();
    if (q.length === 0) {
      queuedMessages.delete(threadId);
    }
    return entry;
  },

  /** Remove a specific queued message (e.g. deleted before injection). */
  remove(threadId: string, messageId: string): boolean {
    const q = queuedMessages.get(threadId);
    if (!q || q.length === 0) {
      return false;
    }
    const idx = q.findIndex((entry) => entry.id === messageId);
    if (idx === -1) {
      return false;
    }
    q.splice(idx, 1);
    if (q.length === 0) {
      queuedMessages.delete(threadId);
    }
    return true;
  },

  /** Clear all queued messages for a thread (on stream abort/error). */
  clear(threadId: string): void {
    queuedMessages.delete(threadId);
  },
};

/**
 * Clear streaming state: unregister from in-memory map + set isStreaming=false in DB.
 * Also updates thread updatedAt and bubbles activity to parent folder.
 * Called from ALL stream exit paths (completion, abort, error, compacting failure).
 */
export async function setStreamingStateAborting(
  threadId: string,
  logger: EndpointLogger,
  user: JwtPayloadType,
  /** The claim the cancel read: ABORTING is written only while it still holds. */
  expected: { state: ThreadStreamingState; runId: string | null },
): Promise<boolean> {
  // The cancel aborts a local run before this write, and an aborted run may
  // settle its claim at once. Writing ABORTING over that IDLE would leave the
  // thread ABORTING with no run (the orphan reap keys on the old run id), so
  // the write is a compare-and-set against what the cancel read.
  const [row] = await db
    .update(chatThreads)
    .set({
      streamingState: ThreadStreamingState.ABORTING,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(chatThreads.id, threadId),
        eq(chatThreads.streamingState, expected.state),
        expected.runId === null
          ? isNull(chatThreads.streamingRunId)
          : eq(chatThreads.streamingRunId, expected.runId),
      ),
    )
    .returning({
      rootFolderId: chatThreads.rootFolderId,
      folderId: chatThreads.folderId,
      updatedAt: chatThreads.updatedAt,
    });
  if (!row) {
    logger.debug("[Cancel] Run settled before the aborting write", {
      threadId,
      runId: expected.runId,
    });
    return false;
  }
  // Fan ABORTING out on all three channels: the cancel path relies on this
  // for immediate "cancelling..." feedback in every view.
  await emitStreamingState({
    threadId,
    state: ThreadStreamingState.ABORTING,
    logger,
    user,
    rootFolderId: row.rootFolderId,
    subFolderId: row.folderId,
    updatedAt: row.updatedAt,
  });
  return true;
}

export interface ClearStreamingResult {
  state: ThreadStreamingState.IDLE | ThreadStreamingState.WAITING;
  updatedAt: Date;
  /** True when another stream now owns the claim — nothing was cleared and the
   *  caller must NOT emit STREAM_FINISHED (the owner will emit its own). */
  superseded?: boolean;
}

export function clearStreamingState(
  threadId: string,
  logger: EndpointLogger,
  user: JwtPayloadType,
  /**
   * Ownership token of the finishing stream (ToolExecutionContextImpl.streamRunId).
   * When provided, the clear only applies while chat_threads.streamingRunId
   * still matches — a stale finalizer whose claim was superseded by a newer
   * stream (queued turn, revival) becomes a no-op instead of clobbering it.
   * undefined = unowned clear (external reconcilers, user cancel).
   */
  ownerRunId: string | undefined,
): Promise<ClearStreamingResult> {
  const settle = (): Promise<ClearStreamingResult> =>
    settleStreamingState(threadId, logger, user, ownerRunId);
  // Bound to its run it can be repeated. Unowned, it could end a newer run.
  return ownerRunId === undefined
    ? settle()
    : repeatDatabaseCall("end of run", settle, logger, { threadId });
}

async function settleStreamingState(
  threadId: string,
  logger: EndpointLogger,
  user: JwtPayloadType,
  ownerRunId: string | undefined,
): Promise<ClearStreamingResult> {
  const now = new Date();
  // The finishing owner stops beating for its claim, cleared or superseded.
  if (ownerRunId !== undefined) {
    releaseOwnedRun(ownerRunId);
  }

  // Fetch rootFolderId for WS channel routing — needed to match the client's
  // includeInCacheKey subscription channel. streamingRunId rides along for
  // the ownership check below.
  const [threadMeta] = await db
    .select({
      rootFolderId: chatThreads.rootFolderId,
      streamingRunId: chatThreads.streamingRunId,
    })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  const rootFolderId = threadMeta?.rootFolderId;

  // Ownership check: if a DIFFERENT stream now owns the claim, this finalizer
  // is stale — do not unregister (that would evict the owner's registry entry)
  // and do not touch the state.
  if (
    ownerRunId !== undefined &&
    threadMeta?.streamingRunId !== null &&
    threadMeta?.streamingRunId !== undefined &&
    threadMeta.streamingRunId !== ownerRunId
  ) {
    logger.debug(
      "[clearStreamingState] claim superseded by another stream - skipping",
      {
        threadId,
        ownerRunId,
        currentRunId: threadMeta.streamingRunId,
      },
    );
    return {
      state: ThreadStreamingState.WAITING,
      updatedAt: now,
      superseded: true,
    };
  }

  // Check for active work tied to this thread - if any is still running,
  // set "waiting" instead of "idle" so the stop button stays visible.
  // Two sources: local cron tasks (this instance's own background work) and
  // in-flight remote calls (no task rows — see remote-call/spec.md).
  // DETACH tasks run fire-and-forget — they never revive the thread, so a
  // still-running DETACH goroutine must NOT keep the thread in "waiting".
  // Drain tasks use the parked owner token instead. Their cron execution may
  // still be acknowledging the claim when the resumed stream finishes.
  const [activeTask] = await db
    .select({ id: cronTasks.id })
    .from(cronTasks)
    .where(
      and(
        sql`${cronTasks.taskInput}->>'threadId' = ${threadId}`,
        sql`${cronTasks.taskInput}->>'drainHandoff' IS NULL`,
        eq(cronTasks.lastExecutionStatus, CronTaskStatus.RUNNING),
      ),
    )
    .limit(1);

  // A scheduled-but-not-yet-finished revival (resume-stream row, possibly
  // direct-firing in ANOTHER process) means the thread is about to stream —
  // an idle verdict here would let the revival turn leak into whatever the
  // caller does next.
  const [resumePending] = await db
    .select({ id: cronTasks.id })
    .from(cronTasks)
    .where(
      and(
        eq(cronTasks.enabled, true),
        like(cronTasks.routeId, "resume-stream%"),
        sql`${cronTasks.taskInput}->>'threadId' = ${threadId}`,
        sql`${cronTasks.taskInput}->>'drainHandoff' IS NULL`,
        // Only shows a file, no answer follows.
        sql`${cronTasks.taskInput}->>'turnStopped' IS NULL`,
      ),
    )
    .limit(1);

  const { PendingCalls } =
    await import("next-vibe/execute-tool/repository/pending-calls");
  const { waitsForMediaJob } =
    await import("../../../media/media-studio/call-jobs/park");

  const nextState: ThreadStreamingState.IDLE | ThreadStreamingState.WAITING =
    activeTask ||
    resumePending ||
    (await PendingCalls.hasForThread(threadId)) ||
    (await waitsForMediaJob(threadId))
      ? ThreadStreamingState.WAITING
      : ThreadStreamingState.IDLE;

  // Ownership re-check inside the WHERE closes the read→write race: a claim
  // taken between the select above and this update still wins.
  const ownerGuard =
    ownerRunId !== undefined
      ? or(
          isNull(chatThreads.streamingRunId),
          eq(chatThreads.streamingRunId, ownerRunId),
        )
      : undefined;
  const [thread] = await db
    .update(chatThreads)
    .set({
      streamingState: nextState,
      streamingRunId: null,
      streamingHeartbeatAt: null,
      streamingHeartbeatRunId: null,
      updatedAt: now,
    })
    .where(
      nextState === ThreadStreamingState.IDLE
        ? // Positively idle: rows + registry (cross-process reconciled) show
          // no pending work — clearing an earlier 'waiting' is correct, and
          // nothing else would ever transition it back.
          and(eq(chatThreads.id, threadId), ownerGuard)
        : and(
            eq(chatThreads.id, threadId),
            ne(chatThreads.streamingState, ThreadStreamingState.WAITING),
            ownerGuard,
          ),
    )
    .returning({ folderId: chatThreads.folderId });

  // Bubble last-activity up the full ancestor chain so nested folders sort correctly in sidebar
  if (thread?.folderId) {
    await bubbleFolderActivity(thread.folderId, now, logger, user);
  }

  // Fan the terminal transition out on ALL three channels, routed to the
  // thread's REAL folder — for BOTH outcomes:
  //   - IDLE:    clears the sidebar spinner (previously emitted NOTHING here,
  //              so finished subfolder threads span forever on the list).
  //   - WAITING: shows the stop button (a task/remote call is still in flight;
  //              escalateToTask may have already written 'waiting', skipping
  //              the update above — the event must fire regardless).
  await emitStreamingState({
    threadId,
    state: nextState,
    logger,
    user,
    rootFolderId,
    subFolderId: thread?.folderId ?? null,
    updatedAt: now,
  });

  return { state: nextState, updatedAt: now };
}

/**
 * Set streaming state to "waiting": unregister from in-memory map + set streamingState="waiting" in DB.
 * Used when the stream aborts but a task is still in flight (REMOTE_TOOL_WAIT, STREAM_TIMEOUT).
 * Revival (via handleTaskCompletion) will set the state back to idle/streaming when the task completes.
 */
export async function setStreamingStateWaiting(
  threadId: string,
  logger: EndpointLogger,
  user: JwtPayloadType,
): Promise<void> {
  const now = new Date();
  const [thread] = await db
    .update(chatThreads)
    .set({
      streamingState: ThreadStreamingState.WAITING,
      // Parking releases the stream's ownership claim — whoever revives next
      // (resume-stream claim or a fresh turn) takes a new one.
      streamingRunId: null,
      updatedAt: now,
    })
    .where(eq(chatThreads.id, threadId))
    .returning({
      folderId: chatThreads.folderId,
      rootFolderId: chatThreads.rootFolderId,
    });

  // Bubble last-activity up the full ancestor chain so nested folders sort correctly in sidebar
  if (thread?.folderId) {
    await bubbleFolderActivity(thread.folderId, now, logger, user);
  }

  // Fan the WAITING transition out so the sidebar shows the stop button — this
  // previously emitted nothing, leaving the list stuck on the prior state.
  await emitStreamingState({
    threadId,
    state: ThreadStreamingState.WAITING,
    logger,
    user,
    rootFolderId: thread?.rootFolderId ?? null,
    subFolderId: thread?.folderId ?? null,
    updatedAt: now,
  });
}
/**
 * Atomically claim a thread's revival slot: flip streamingState idle|waiting →
 * streaming, stamping the given ownership run id. Returns true iff THIS call won
 * the claim (0 rows updated ⇒ another resume/turn already holds it). The
 * ownership token lets a stale finalizer no-op instead of clobbering the winner.
 * Used by resume-stream to serialize parallel wakeUp/WAIT revivals per thread.
 */
export async function claimRevivalSlot(
  threadId: string,
  claimRunId: string,
  logger: EndpointLogger,
  user: JwtPayloadType,
  handoff?: { runId: string; userId: string },
): Promise<boolean> {
  const [claimed] = await db
    .update(chatThreads)
    .set({
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: claimRunId,
      streamingHeartbeatAt: new Date(),
      streamingHeartbeatRunId: claimRunId,
    })
    .where(
      and(
        eq(chatThreads.id, threadId),
        handoff
          ? and(
              eq(chatThreads.streamingState, ThreadStreamingState.WAITING),
              eq(chatThreads.streamingRunId, handoff.runId),
              eq(chatThreads.userId, handoff.userId),
            )
          : or(
              eq(chatThreads.streamingState, ThreadStreamingState.IDLE),
              and(
                eq(chatThreads.streamingState, ThreadStreamingState.WAITING),
                isNull(chatThreads.streamingRunId),
              ),
            ),
      ),
    )
    .returning({
      rootFolderId: chatThreads.rootFolderId,
      folderId: chatThreads.folderId,
    });
  if (!claimed) {
    return false;
  }
  registerOwnedRun(claimRunId, threadId, logger);
  // Won the claim → fan the STREAMING transition out so the sidebar shows the
  // spinner during the revival (previously emitted nothing).
  await emitStreamingState({
    threadId,
    state: ThreadStreamingState.STREAMING,
    logger,
    user,
    rootFolderId: claimed.rootFolderId,
    subFolderId: claimed.folderId,
  });
  return true;
}

/** Release a reservation the revival never handed off to a running stream. */
export async function releaseRevivalSlot(
  threadId: string,
  claimRunId: string,
  logger: EndpointLogger,
  user: JwtPayloadType,
): Promise<Date | null> {
  releaseOwnedRun(claimRunId);
  const updatedAt = new Date();
  const [released] = await db
    .update(chatThreads)
    .set({
      streamingState: ThreadStreamingState.IDLE,
      streamingRunId: null,
      streamingHeartbeatAt: null,
      updatedAt,
    })
    .where(
      and(
        eq(chatThreads.id, threadId),
        eq(chatThreads.streamingRunId, claimRunId),
        // A resumed turn may itself have parked during the next node drain.
        // Its token is now the next worker's permit to claim the checkpoint.
        ne(chatThreads.streamingState, ThreadStreamingState.WAITING),
      ),
    )
    .returning({
      rootFolderId: chatThreads.rootFolderId,
      folderId: chatThreads.folderId,
    });
  if (!released) {
    return null;
  }
  await emitStreamingState({
    threadId,
    state: ThreadStreamingState.IDLE,
    logger,
    user,
    rootFolderId: released.rootFolderId,
    subFolderId: released.folderId,
    updatedAt,
  });
  return updatedAt;
}

/**
 * Flip a thread's streamingState back to idle, guarded on the expected current
 * state so a concurrent claim's 'streaming' (or a fresh turn) is never
 * clobbered. The streaming-state-changed WS emit ALWAYS fires (even when the
 * guarded DB update is a no-op) so clients never hang on a stale spinner; DB
 * errors propagate to the caller. Used by resume-stream's reset/idempotency paths.
 */
export async function resetStreamingToIdle(
  threadId: string,
  guardState: ThreadStreamingState.STREAMING | ThreadStreamingState.WAITING,
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
  user: JwtPayloadType,
): Promise<void> {
  try {
    await db
      .update(chatThreads)
      .set({
        streamingState: ThreadStreamingState.IDLE,
        streamingRunId: null,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(chatThreads.id, threadId),
          eq(chatThreads.streamingState, guardState),
        ),
      );
  } finally {
    // Emit ALWAYS (even when the guarded update was a no-op) so clients never
    // hang on a stale spinner — on all three channels, routed to the thread's
    // real folder (subFolderId loaded from the row).
    await emitStreamingState({
      threadId,
      state: ThreadStreamingState.IDLE,
      logger,
      user,
      rootFolderId,
    });
  }
}

/**
 * Sets up a stream controller that follows parent cancellation.
 */
export class AbortControllerSetup {
  /**
   * A page refresh must leave the stream running. Headless sub-streams
   * follow the parent stream's abort signal.
   */
  static setupAbortController(parentSignal?: AbortSignal): AbortController {
    const streamAbortController = new AbortController();

    // Propagate parent cancellation (e.g. parent AI stream cancelled while sub-agent runs)
    if (parentSignal) {
      if (parentSignal.aborted) {
        streamAbortController.abort(parentSignal.reason);
      } else {
        parentSignal.addEventListener(
          "abort",
          () => {
            streamAbortController.abort(parentSignal.reason);
          },
          { once: true },
        );
      }
    }

    return streamAbortController;
  }
}
