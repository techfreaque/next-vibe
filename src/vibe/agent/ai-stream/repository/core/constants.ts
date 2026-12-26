/**
 * AI Stream Constants
 * Shared constants for AI streaming functionality
 */

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";

/**
 * Default token threshold for triggering history compacting.
 * When estimated input tokens exceed this, older messages are summarized before the next AI call.
 * Overridable per skill or favorite (cascade: favorite → skill → this default).
 * The effective trigger is Math.min(COMPACT_TRIGGER, floor(contextWindow * COMPACT_TRIGGER_PERCENTAGE))
 * so the percentage cap always wins for small-context models.
 */
export const COMPACT_TRIGGER = 32_000;

/**
 * Compact trigger for coding skills. Code is only useful verbatim: a summary
 * of a 30 KB source file or of the model's own 30K-token answer cannot be
 * edited or patched. One uploaded firmware file (~10K tokens) plus one full
 * answer (up to ~32K tokens) already passes COMPACT_TRIGGER, so with the
 * default every follow-up turn of a coding thread replaced the code the model
 * had just written with a summary (support report 2026-12-19: 322 compactions
 * in 334 turns, prompts of 60-68K tokens on 1M-context models). Still capped
 * per model at floor(contextWindow * COMPACT_TRIGGER_PERCENTAGE).
 */
export const CODING_COMPACT_TRIGGER = 200_000;

/**
 * Compact trigger for long work outside the coding skills: the Hacker
 * variants of the companions and long-form fiction. One 12-18K-token reply
 * on top of a 15-20K fixed prompt already passes COMPACT_TRIGGER.
 *
 * Not CODING_COMPACT_TRIGGER, because the user pays for the longer prompt on
 * every step. Replayed on the prod ledger 2026-12-19..26 (per-request input,
 * cached and output tokens; about 60% of chat input is a cache hit and a cached
 * token costs 38% of a fresh one on the GLM route), against the 32K default:
 *
 * | trigger | compactions avoided | credits per conversation |
 * | ------- | ------------------- | ------------------------ |
 * | 48K     | 43-54%              | +7-13%                   |
 * | 64K     | 56-67%              | +10-24%                  |
 * | 100K    | 72-77%              | +19-49%                  |
 * | 200K    | 79-90%              | +31-111%                 |
 */
export const LONG_WORK_COMPACT_TRIGGER = 64_000;

/**
 * Maximum fraction of the model's context window allowed before compacting is forced.
 * Acts as a ceiling on the effective trigger: even if COMPACT_TRIGGER is set higher,
 * compacting will fire once input tokens reach this fraction of the model's context window.
 * Ensures at least (1 - COMPACT_TRIGGER_PERCENTAGE) of the window is reserved for the response.
 */
export const COMPACT_TRIGGER_PERCENTAGE = 0.7;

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

/** Highest compact trigger for one resolved model route. */
export function getModelCompactTriggerCap(model: {
  readonly contextWindow: number;
  readonly apiProvider?: string;
  readonly providerModel?: string;
}): number {
  const windowCap = getCompactTriggerCap(model.contextWindow);
  if (!model.apiProvider || !model.providerModel) {
    return windowCap;
  }
  const routeCap =
    SLOW_SINGLE_LANE_COMPACT_TRIGGER_CAPS[
      `${model.apiProvider}:${model.providerModel}`
    ];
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
  TURN_STEP_LIMIT = "TURN_STEP_LIMIT",
  /** The model ended the loop with completed tool results still to address. */
  TURN_ENDED_AFTER_TOOLS = "TURN_ENDED_AFTER_TOOLS",
  /** Paused: the provider reached its output limit after writing part of an answer. */
  TURN_OUTPUT_LIMIT = "TURN_OUTPUT_LIMIT",
  /** Paused: the turn spent the user's per-turn credit limit. */
  TURN_CREDIT_LIMIT = "TURN_CREDIT_LIMIT",
  /** Paused: the model repeated an identical tool call with an identical outcome. */
  TURN_REPEATED_TOOL_CALL = "TURN_REPEATED_TOOL_CALL",
  /** Paused: the output limit cut the same tool's arguments in two consecutive steps. */
  TURN_TRUNCATED_TOOL_CALL = "TURN_TRUNCATED_TOOL_CALL",
  /** Paused: the credit hold for the next step failed, so the loop ended silently before. */
  TURN_NEXT_STEP_UNAVAILABLE = "TURN_NEXT_STEP_UNAVAILABLE",
  /** Paused: the model ended its turn on a sentence announcing a tool call it never made. */
  TURN_ANNOUNCED_ACTION = "TURN_ANNOUNCED_ACTION",
  MEDIA_ROUTE_UNAVAILABLE = "MEDIA_ROUTE_UNAVAILABLE",
  /**
   * The provider's content filter refused the turn. The server logs it once
   * ("[AI Stream] Provider content filter triggered", with provider, model,
   * finish reasons and request ids); the bubble does not re-report it as a fault.
   */
  CONTENT_FILTERED = "CONTENT_FILTERED",
  /**
   * The model fell into a repetition loop ("Done. Done. ..."): the stream cut
   * the repeated text, stopped the provider request and kept the answer so
   * far. Shown as a neutral "stopped" notice, not a fault.
   */
  REPETITION_LOOP = "REPETITION_LOOP",
  /**
   * Our own account at the model's only provider refuses every request for
   * now (spend cap, balance; providers/route-stall-breaker.ts). Nothing ran
   * or was billed; the server counted it, the provider wrapper logged the
   * episode once. Shown as "temporarily unavailable, pick another model".
   */
  PROVIDER_ACCOUNT_HELD = "PROVIDER_ACCOUNT_HELD",
}

/** Finish reason stored on an answer the repetition-loop guard stopped. */
export const REPETITION_LOOP_FINISH_REASON = "repetition-loop";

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
  /**
   * The model's answer fell into a repetition loop. The provider request is
   * aborted like a user stop so the looping tokens are no longer generated or
   * billed; the delivered answer is kept and the cut step bills what streamed.
   */
  REPETITION_LOOP = "repetition_loop",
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

  /**
   * REPETITION_LOOP only: the share of the stopped step's output the user got
   * (0 = cut while reasoning, no answer). Billing charges only that share
   * (loop/repetition-billing.ts).
   */
  repetitionDeliveredShare?: number;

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
