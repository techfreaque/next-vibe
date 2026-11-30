/**
 * Per-provider stream timeout budgets and StreamLoop watchdog.
 *
 * Two layers protect a user turn from hanging for minutes:
 *   1. Fetch/SSE layer (`providers/shared/stream-timeout-guard.ts`): enforces
 *      `firstTokenMs` (with one automatic retry where `retryFirstToken`) and
 *      `stallMs` on the raw HTTP SSE stream of the chat loop's streaming
 *      requests. Reasoning and tool-call deltas count as progress; SSE
 *      keepalive comments and empty role frames do not.
 *   2. StreamLoop outer first-part watchdog (`FirstPartWatchdog` below): a
 *      backstop for non-HTTP providers (Claude Code Agent SDK) and transform
 *      hangs. For HTTP providers it sits above the fetch layer's full
 *      first-token window, so the fetch-layer retry always runs first.
 *
 * Tool execution is never timed: tools run between model requests, and the
 * outer watchdog is cleared by tool-call / tool-result / finish-step parts.
 */

import "server-only";

import { ApiProvider, type ModelOptionBase } from "../../../models/models";
import type { ToolExecutionContextImpl } from "../core/stream";

export interface ProviderStreamTimeouts {
  /** Max wait for the first meaningful SSE event after a request is sent. */
  readonly firstTokenMs: number;
  /** Max silence between meaningful SSE events once output started. */
  readonly stallMs: number;
  /**
   * Re-send the request once when the first-token budget expires before any
   * meaningful output. Off where a re-send would restart a long legitimate
   * wait (hidden reasoning) or pay for a second media render.
   */
  readonly retryFirstToken: boolean;
}

/**
 * Budgets checked against prod (30 days to 2026-11-30, first output row of a
 * step minus its user message, so setup time included):
 * - Direct text providers (OpenUncensored, NanoGPT, Venice, ...): p95 <= 45 s
 *   for every model; above 90 s only GLM 5.3 Uncensored (10 of 562 steps,
 *   upstream queueing). Venice/DeepSeek/Uncensored LM never passed 71 s.
 *   Retrying once lands on a fresh upstream slot.
 * - OpenRouter: hidden-reasoning models answered after 157 s and 187 s
 *   (Grok 4.7), so 240 s and no retry (a re-send would think again from zero).
 * - Mid-stream stalls: real hangs ran 262-789 s before the upstream gave up
 *   (OpenUncensored ReadTimeout, error log 2026-11-19..30); 120 s ends them
 *   while leaving room for slow tool-argument streaming.
 */
const DIRECT_TEXT_TIMEOUTS: ProviderStreamTimeouts = {
  firstTokenMs: 90_000,
  stallMs: 120_000,
  retryFirstToken: true,
};

const OPENROUTER_TIMEOUTS: ProviderStreamTimeouts = {
  firstTokenMs: 240_000,
  stallMs: 120_000,
  retryFirstToken: false,
};

const MEDIA_OUTPUT_TIMEOUTS: ProviderStreamTimeouts = {
  // Image / audio / video output arrives as one part when rendering finishes.
  firstTokenMs: 300_000,
  stallMs: 300_000,
  retryFirstToken: false,
};

const MEDIA_PROVIDERS: ReadonlySet<ApiProvider> = new Set([
  ApiProvider.OPENAI_IMAGES,
  ApiProvider.REPLICATE,
  ApiProvider.FAL_AI,
  ApiProvider.MODELSLAB,
  ApiProvider.EDEN_AI_TTS,
  ApiProvider.ELEVENLABS,
  ApiProvider.OPENAI_TTS,
  ApiProvider.OPENAI_STT,
  ApiProvider.DEEPGRAM,
]);

/** Claude Code (Agent SDK, no HTTP guard): the pre-existing 180 s first part. */
const CLAUDE_CODE_FIRST_PART_MS = 180_000;

/** Outer watchdog margin above the fetch layer's full first-token window. */
const OUTER_FIRST_PART_MARGIN_MS = 30_000;

/** Resolve the fetch-layer first-token and stall budgets for a model route. */
export function resolveProviderStreamTimeouts(
  modelConfig: Pick<ModelOptionBase, "apiProvider" | "outputs">,
): ProviderStreamTimeouts {
  const producesMedia =
    MEDIA_PROVIDERS.has(modelConfig.apiProvider) ||
    modelConfig.outputs.some(
      (output) =>
        output === "image" || output === "audio" || output === "video",
    );
  if (producesMedia) {
    return MEDIA_OUTPUT_TIMEOUTS;
  }
  if (modelConfig.apiProvider === ApiProvider.OPENROUTER) {
    return OPENROUTER_TIMEOUTS;
  }
  return DIRECT_TEXT_TIMEOUTS;
}

/**
 * Outer first-part budget per model step. HTTP providers: the fetch layer's
 * whole first-token window (both attempts when it retries) plus a margin, so
 * this only fires when the fetch layer could not (a transform hang).
 */
export function resolveOuterFirstPartMs(
  modelConfig: Pick<ModelOptionBase, "apiProvider" | "outputs">,
): number {
  if (modelConfig.apiProvider === ApiProvider.CLAUDE_CODE) {
    return CLAUDE_CODE_FIRST_PART_MS;
  }
  const inner = resolveProviderStreamTimeouts(modelConfig);
  const attempts = inner.retryFirstToken ? 2 : 1;
  return inner.firstTokenMs * attempts + OUTER_FIRST_PART_MARGIN_MS;
}

/**
 * Outer first-part watchdog: armed when a model call starts (start-step),
 * cleared by that call's first output part. Tool execution cannot trip it:
 * the tool-call parts that precede execution clear the timer, and the next
 * arm happens only when the following model call starts. Mid-stream stalls
 * are the fetch layer's job (it sees tool-call deltas the loop does not).
 */
export class FirstPartWatchdog {
  static arm(
    ctx: ToolExecutionContextImpl,
    onTimeout: () => void,
    timeoutMs: number,
  ): void {
    FirstPartWatchdog.clear(ctx);
    ctx.firstPartWatchdogTimer = setTimeout(onTimeout, timeoutMs);
  }

  static clear(ctx: ToolExecutionContextImpl): void {
    if (ctx.firstPartWatchdogTimer) {
      clearTimeout(ctx.firstPartWatchdogTimer);
      ctx.firstPartWatchdogTimer = null;
    }
  }
}
