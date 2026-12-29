/**
 * AI Stream Constants
 * Shared constants for AI streaming functionality
 */

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";

/**
 * Default token threshold for triggering history compacting.
 * When estimated input tokens (the whole prompt: system prompt, tools, memories and conversation)
 * exceed this, older messages are summarized before the next AI call.
 * 90K since 2026-12-26 (T-243): at 32K, accounts with a large fixed prompt were over the trigger
 * before their first message and compacted again after nearly every reply.
 * Overridable per skill or favorite (cascade: favorite → skill → this default).
 * The effective trigger is Math.min(COMPACT_TRIGGER, floor(contextWindow * COMPACT_TRIGGER_PERCENTAGE))
 * so the percentage cap always wins for small-context models.
 */
export const COMPACT_TRIGGER = 90_000;

/**
 * Compact trigger for coding skills. Code is only useful verbatim: a summary
 * of a 30 KB source file or of the model's own 30K-token answer cannot be
 * edited or patched. One uploaded firmware file (~10K tokens) plus one full
 * answer (up to ~32K tokens) already passed the 32K default of that time, so
 * every follow-up turn of a coding thread replaced the code the model
 * had just written with a summary (support report 2026-12-19: 322 compactions
 * in 334 turns, prompts of 60-68K tokens on 1M-context models). Still capped
 * per model at floor(contextWindow * COMPACT_TRIGGER_PERCENTAGE).
 */
export const CODING_COMPACT_TRIGGER = 200_000;

/**
 * Maximum fraction of the model's context window allowed before compacting is forced.
 * Acts as a ceiling on the effective trigger: even if COMPACT_TRIGGER is set higher,
 * compacting will fire once input tokens reach this fraction of the model's context window.
 * Ensures at least (1 - COMPACT_TRIGGER_PERCENTAGE) of the window is reserved for the response.
 */
export const COMPACT_TRIGGER_PERCENTAGE = 0.7;

/**
 * Prompt size from which a summary runs however little it frees: the prompt
 * must fit the context window (planMidStreamCompacting).
 */
export function getMustFitTokens(contextWindow: number): number {
  return Math.floor(contextWindow * 0.85);
}

/** Lowest compact trigger a skill or favorite may store. */
export const COMPACT_TRIGGER_MIN = 1_000;

/**
 * Highest compact trigger the runtime will actually use for a model:
 * floor(contextWindow * COMPACT_TRIGGER_PERCENTAGE). Any configured value above
 * this is clamped down, so UI sliders use it as their max.
 */
export function getCompactTriggerCap(contextWindow: number): number {
  return Math.floor(contextWindow * COMPACT_TRIGGER_PERCENTAGE);
}

/**
 * Compact trigger ceiling for slow single-lane NanoGPT routes whose TTFT climbs
 * steeply with prompt size (NanoGPT vendor evidence 2026-12-14:
 * dealignai/qwen4-35b-a3b-abliterated single lane had ~52 s TTFT and 60 s 503
 * timeouts at 114k–131k prompts; TEE Qwen4 enclave hits 52–91 s TTFT on large
 * prompts; MiMo 2.6 Flash Abliterated single lane has a 45 s initial-response
 * timeout on NanoGPT). Caps both pre-stream and mid-stream compaction even when
 * a favorite/skill sets a higher trigger, while honoring any lower user setting.
 */
export const SLOW_SINGLE_LANE_COMPACT_TRIGGER_CAPS: Readonly<
  Record<string, number>
> = {
  "nano-gpt:dealignai/qwen4-35b-a3b-abliterated": 24_000,
  "nano-gpt:TEE/qwen4-35b-a3b-uncensored": 24_000,
  "nano-gpt:xiaomi/mimo-v2.6-flash-abliterated": 32_000,
};

/** The trigger cap of a slow route, undefined for every other route. */
export function getSlowRouteCap(model: {
  readonly apiProvider?: string;
  readonly providerModel?: string;
}): number | undefined {
  return SLOW_SINGLE_LANE_COMPACT_TRIGGER_CAPS[
    `${model.apiProvider}:${model.providerModel}`
  ];
}

/** Highest compact trigger for one resolved model route. */
export function getModelCompactTriggerCap(model: {
  readonly contextWindow: number;
  readonly apiProvider?: string;
  readonly providerModel?: string;
}): number {
  const windowCap = getCompactTriggerCap(model.contextWindow);
  const routeCap = getSlowRouteCap(model);
  return routeCap !== undefined ? Math.min(windowCap, routeCap) : windowCap;
}

/**
 * Error type strings written to chatMessages.errorType for stream-generated error messages.
 * Used server-side (emitErrorMessage) and client-side (ErrorMessageBubble) to determine rendering.
 */
/**
 * Stable cause ids of a pre-call context-window refusal (streamError.cause).
 * The server's "[AI Stream] Refused before the provider call" row holds the
 * evidence; the bubble report and that row group by these ids. Client-safe.
 */
export const CONTEXT_REFUSAL_CAUSES = {
  switchModel: "contextRefusal.switchModel",
  splitText: "contextRefusal.splitText",
  removeAttachment: "contextRefusal.removeAttachment",
} as const;

export type ContextRefusalCause =
  (typeof CONTEXT_REFUSAL_CAUSES)[keyof typeof CONTEXT_REFUSAL_CAUSES];

export function isContextRefusalCause(
  cause: string | null | undefined,
): cause is ContextRefusalCause {
  return Object.values(CONTEXT_REFUSAL_CAUSES).some((id) => id === cause);
}

export enum StreamErrorType {
  /** Unhandled/unexpected stream failure - shown as a bug-reportable error */
  STREAM_ERROR = "STREAM_ERROR",
  /** Stream timed out waiting for a response */
  TIMEOUT_ERROR = "TIMEOUT_ERROR",
  /** User explicitly cancelled the generation - shown as a neutral "stopped" indicator */
  STREAM_INTERRUPTED = "STREAM_INTERRUPTED",
  STREAM_OWNER_LOST = "STREAM_OWNER_LOST",
  /** The run ended before it wrote anything: its process died, nobody stopped it. */
  ANSWER_NOT_STARTED = "ANSWER_NOT_STARTED",
  TURN_STEP_LIMIT = "TURN_STEP_LIMIT",
  /** Paused by the step limit this run was started with, not by the saved chat limit. */
  RUN_STEP_LIMIT = "RUN_STEP_LIMIT",
  /** The model ended the loop with completed tool results still to address. */
  TURN_ENDED_AFTER_TOOLS = "TURN_ENDED_AFTER_TOOLS",
  /** Paused: the provider reached its output limit after writing part of an answer. */
  TURN_OUTPUT_LIMIT = "TURN_OUTPUT_LIMIT",
  /** Paused: the turn spent the user's per-turn credit limit. */
  TURN_CREDIT_LIMIT = "TURN_CREDIT_LIMIT",
  /** Stored messages only (written until 2026-12-26): a pause after repeated tool calls. */
  TURN_REPEATED_TOOL_CALL = "TURN_REPEATED_TOOL_CALL",
  /** Paused: the output limit cut the same tool's arguments in two consecutive steps. */
  TURN_TRUNCATED_TOOL_CALL = "TURN_TRUNCATED_TOOL_CALL",
  /** Paused: the credit hold for the next step failed, so the loop ended silently before. */
  TURN_NEXT_STEP_UNAVAILABLE = "TURN_NEXT_STEP_UNAVAILABLE",
  /** Stored messages only (written until 2026-12-26): a pause after an announced action. */
  TURN_ANNOUNCED_ACTION = "TURN_ANNOUNCED_ACTION",
  MEDIA_ROUTE_UNAVAILABLE = "MEDIA_ROUTE_UNAVAILABLE",
  /**
   * The provider's content filter refused the turn. The server logs it once
   * ("[AI Stream] Provider content filter triggered", with provider, model,
   * finish reasons and request ids); the bubble does not re-report it as a fault.
   */
  CONTENT_FILTERED = "CONTENT_FILTERED",
  /** Stored messages only (written until 2026-12-26). Shown as a stopped stream. */
  REPETITION_LOOP = "REPETITION_LOOP",
  /**
   * Our own account at the model's only provider refuses every request for
   * now (spend cap, balance; providers/routing/route-stall-breaker.ts). Nothing ran
   * or was billed; the server counted it, the provider wrapper logged the
   * episode once. Shown as "temporarily unavailable, pick another model".
   */
  PROVIDER_ACCOUNT_HELD = "PROVIDER_ACCOUNT_HELD",
}

/** The turn was cut off, by a Stop or the end of its process: no fault to report. */
export const CUT_OFF_TURNS: ReadonlySet<string> = new Set<string>([
  StreamErrorType.STREAM_INTERRUPTED,
  StreamErrorType.ANSWER_NOT_STARTED,
  StreamErrorType.REPETITION_LOOP,
]);

/** A limit paused the turn: nothing failed, and the next message goes on. */
export const TURN_PAUSES: ReadonlySet<string> = new Set<string>([
  StreamErrorType.TURN_STEP_LIMIT,
  StreamErrorType.RUN_STEP_LIMIT,
  StreamErrorType.TURN_ENDED_AFTER_TOOLS,
  StreamErrorType.TURN_OUTPUT_LIMIT,
  StreamErrorType.TURN_CREDIT_LIMIT,
  StreamErrorType.TURN_REPEATED_TOOL_CALL,
  StreamErrorType.TURN_TRUNCATED_TOOL_CALL,
  StreamErrorType.TURN_NEXT_STEP_UNAVAILABLE,
  StreamErrorType.TURN_ANNOUNCED_ACTION,
]);

/**
 * Stream abort reasons - typed enum for control flow.
 * Used as the `reason` property on StreamAbortError.
 */
export enum AbortReason {
  CLIENT_DISCONNECTED = "client_disconnected",
  TOOL_CONFIRMATION = "tool_confirmation",
  REMOTE_TOOL_WAIT = "remote_tool_wait",
  LOOP_STOP = "loop_stop",
  USER_CANCELLED = "user_cancelled",
  SUPERSEDED = "superseded",
  STREAM_TIMEOUT = "stream_timeout",
  /** Provider sent no meaningful output within its first-token budget (after auto-retry). */
  PROVIDER_FIRST_TOKEN_TIMEOUT = "provider_first_token_timeout",
  /** Provider stopped sending output mid-stream for longer than its stall budget. */
  PROVIDER_STALL_TIMEOUT = "provider_stall_timeout",
  /**
   * The history could not be compacted (summary request failed, input too
   * large, route paused): the next step would not fit. The abort carries the
   * compaction's own failure as `presentedError`.
   */
  CONTEXT_WINDOW_GUARD = "context_window_guard",
  /** A credit deduction failed after retry — stop before the next billed step */
  BILLING_FAILED = "billing_failed",
  /** A task credit cap (per task / per day / per goal) was reached */
  BUDGET_EXCEEDED = "budget_exceeded",
  /** The task watchdog stopped the run (duration, turn or tool-call ceiling) */
  TASK_WATCHDOG = "task_watchdog",
  /**
   * The node is shutting down (rolling deploy / scale-in) and the graceful
   * drain timed out waiting for this loop to finish. Treated like a user cancel
   * for persistence (partial content saved, credits settled, UI shows a
   * "stopped" indicator) — the client reconnects to a surviving node and can
   * resume/retry.
   */
  SERVER_SHUTDOWN = "server_shutdown",
}

const streamAbortMarker = Symbol.for("next-vibe.agent.StreamAbortError");

/** Structured timing details attached to provider timeout aborts. */
export interface StreamTimeoutDetail {
  readonly kind: "first-token" | "stall";
  readonly timeoutMs: number;
  readonly elapsedMs: number;
  readonly retryAttempted: boolean;
  readonly provider: string;
  readonly model?: string;
}

/**
 * Typed error for stream aborts - no string matching needed.
 * Use `isStreamAbort` to check, then `.reason` for the enum.
 *
 * `name` is "AbortError" on purpose: the AI SDK and provider packages detect
 * aborts by name (`isAbortError`). Any other name makes them wrap our cancel
 * as `AI_APICallError: Failed to process successful response` and take the
 * error path instead of the clean abort path.
 */
export class StreamAbortError extends Error {
  readonly [streamAbortMarker] = true;
  readonly reason: AbortReason;
  readonly detail?: StreamTimeoutDetail;
  constructor(
    reason: AbortReason,
    detail?: StreamTimeoutDetail,
    readonly cancelSource?:
      | "replacement"
      | "cancel-request"
      | "watchdog"
      | "legacy-control"
      | "local-request"
      | "request-signal"
      | "response-body"
      | "thread-gone",
    /**
     * The failure the user is shown for this abort when the code that aborted
     * already knows it (a failed compaction names the provider failure). The
     * abort handler persists it instead of the generic "generation stopped".
     */
    readonly presentedError?: ErrorResponseType,
  ) {
    super(reason);
    this.name = "AbortError";
    this.reason = reason;
    this.detail = detail;
  }

  get isToolPause(): boolean {
    return (
      this.reason === AbortReason.TOOL_CONFIRMATION ||
      this.reason === AbortReason.REMOTE_TOOL_WAIT
    );
  }

  get isLoopStop(): boolean {
    return this.reason === AbortReason.LOOP_STOP;
  }

  /**
   * The person ended this run: Stop, a closed tab, or a newer request of
   * theirs that replaced it. Not a failure on any path (the abort handler
   * writes no error for these; compacting uses the same rule).
   */
  get endedByCaller(): boolean {
    return (
      this.reason === AbortReason.USER_CANCELLED ||
      this.reason === AbortReason.CLIENT_DISCONNECTED ||
      this.reason === AbortReason.SUPERSEDED
    );
  }
}

/**
 * The stored finish of a step that was cut off, next to the finish reasons
 * providers report. "stop" is the model's own end: a reader that waits for a
 * finished answer (background deliveries, a named agent's status) must not take
 * a stopped half for one.
 */
export const STEP_STOPPED_BY_USER = "stopped";
export const STEP_INTERRUPTED = "interrupted";
/** A retry or an edited message of the same person took its place. */
export const STEP_REPLACED = "replaced";

export function cutOffFinish(
  abort: Error | null | undefined,
):
  | typeof STEP_STOPPED_BY_USER
  | typeof STEP_REPLACED
  | typeof STEP_INTERRUPTED {
  if (isReplaced(abort)) {
    return STEP_REPLACED;
  }
  return abort &&
    isStreamAbort(abort) &&
    abort.reason === AbortReason.USER_CANCELLED
    ? STEP_STOPPED_BY_USER
    : STEP_INTERRUPTED;
}

/** The abort of a run that a control signal ends (stream-control.ts). */
export function controlAbort(
  source: NonNullable<StreamAbortError["cancelSource"]>,
): StreamAbortError {
  return new StreamAbortError(
    source === "replacement"
      ? AbortReason.SUPERSEDED
      : AbortReason.USER_CANCELLED,
    undefined,
    source,
  );
}

/** A newer run of the thread took this one's place. */
export function isReplaced(abort: Error | null | undefined): boolean {
  return Boolean(
    abort && isStreamAbort(abort) && abort.reason === AbortReason.SUPERSEDED,
  );
}

/** True when a StreamAbortError came from a provider first-token or stall timeout. */
export function isProviderTimeoutAbort(error: StreamAbortError): boolean {
  return (
    error.reason === AbortReason.PROVIDER_FIRST_TOKEN_TIMEOUT ||
    error.reason === AbortReason.PROVIDER_STALL_TIMEOUT
  );
}

/**
 * Check if an error is a graceful stream abort.
 */
export function isStreamAbort(error: Error): error is StreamAbortError {
  // Cancellation crosses Next.js bundle layers sharing one run registry. Each
  // layer can have its own constructor but shares the process symbol registry.
  return (
    typeof error === "object" &&
    error !== null &&
    streamAbortMarker in error &&
    error[streamAbortMarker] === true
  );
}
