/** Is an output slow, or only long? */
import { SLOW_PHASE_MS } from "./expected-times";
import type {
  AttachmentBridgeCall,
  CompactionProviderTiming,
} from "./turn-evidence";

/**
 * Output rate (tokens per second after the first output) at or above which a
 * long provider call is the model writing a long answer, not a stall. Prod
 * 2026-12-06: every "slow" provider-stream and compaction sample streamed at
 * 27-200 tok/s with sub-3 s first output and sub-3 s gaps (Kimi 2,657 tokens
 * in 97 s, Sonnet 37,106 tokens in 192 s, a 3,974-token summary in 26 s).
 */
export const STEADY_OUTPUT_TOKENS_PER_SECOND = 10;

/** Streamed chars per output token, for output no usage report covers. */
export const CHARS_PER_OUTPUT_TOKEN = 4;

/**
 * Tokens written over a call whose usage report misses a part: a dropped
 * stream has none, a re-sent one reports the re-send only.
 */
export function writtenOutputTokens(
  reported: number | undefined,
  streamedChars: number,
): number {
  return Math.max(
    reported ?? 0,
    Math.floor(streamedChars / CHARS_PER_OUTPUT_TOKEN),
  );
}

export type SteadyGeneration = {
  phase: "provider-stream" | "compaction" | "step-compaction";
  stepIndex?: number;
  providerMs: number;
  outputTokens: number;
  firstOutputMs: number;
  longestOutputGapMs?: number;
  outputTokensPerSecond: number;
  /** Tool-call arguments flushed at once that explain the longest gap. */
  bufferedToolInputChars?: number;
  /** Reasoning counted but never streamed, written before the first output. */
  hiddenReasoningTokens?: number;
};

/**
 * A bridge model call (attachment description) is not streamed, so its only
 * timing is the whole request. When every measured request to the vendor
 * wrote at a normal model rate over that WHOLE time, first-token wait
 * included, the duration is the description's length, not a stall. Prod
 * 12-15 (qEpnwMyT, u03libfe): glm-5.3-flash described a video in 2,140 and
 * 1,769 output tokens over 40 and 38 s (53 and 46 tok/s), logged as a slow
 * OpenRouter wait.
 */
export type SteadyBridgeGeneration = {
  phase: "attachmentBridge";
  modality: string;
  vendor: string;
  providerMs: number;
  outputTokens: number;
  outputTokensPerSecond: number;
};

export function steadyBridgeVendor(
  call: AttachmentBridgeCall,
  vendor: string,
  providerMs: number,
): SteadyBridgeGeneration | undefined {
  const receipts = (call.providerReceipts ?? []).filter(
    (receipt) => receipt.provider === vendor,
  );
  let receiptMs = 0;
  let outputTokens = 0;
  for (const receipt of receipts) {
    // A request without usage that was shorter than a slow phase only adds
    // to the time the rate is taken over (prod 2026-12-23 AvCdlmip: a 1.3 s
    // HTTP 400 before 2,663 tokens in 60 s).
    if (
      receipt.outputTokens === undefined &&
      receipt.elapsedMs >= SLOW_PHASE_MS
    ) {
      return undefined;
    }
    receiptMs += receipt.elapsedMs;
    outputTokens += receipt.outputTokens ?? 0;
  }
  // The receipts must cover the whole wait: an unreceipted retry is waiting
  // time no output explains.
  if (outputTokens === 0 || receiptMs !== providerMs || providerMs <= 0) {
    return undefined;
  }
  const outputTokensPerSecond =
    Math.round((outputTokens / providerMs) * 10_000) / 10;
  return outputTokensPerSecond >= STEADY_OUTPUT_TOKENS_PER_SECOND
    ? {
        phase: "attachmentBridge",
        modality: call.modality,
        vendor,
        providerMs,
        outputTokens,
        outputTokensPerSecond,
      }
    : undefined;
}

/**
 * The provider answered fast, never paused for a slow-phase interval and kept
 * writing at a normal model rate: the duration is the answer's length.
 */
export function steadyOutput(sample: {
  providerMs: number | undefined;
  outputTokens: number | undefined;
  firstOutputMs: number | undefined;
  longestOutputGapMs?: number;
  finishReason: string | undefined;
  firstOutputThresholdMs: number;
}): Omit<SteadyGeneration, "phase" | "stepIndex"> | undefined {
  const {
    providerMs,
    outputTokens,
    firstOutputMs,
    longestOutputGapMs,
    finishReason,
  } = sample;
  if (
    providerMs === undefined ||
    outputTokens === undefined ||
    firstOutputMs === undefined ||
    (finishReason !== "stop" &&
      finishReason !== "tool-calls" &&
      finishReason !== "length") ||
    firstOutputMs > sample.firstOutputThresholdMs ||
    (longestOutputGapMs ?? 0) >= SLOW_PHASE_MS
  ) {
    return undefined;
  }
  const writingMs = providerMs - firstOutputMs;
  if (writingMs <= 0) {
    return undefined;
  }
  const outputTokensPerSecond =
    Math.round((outputTokens / writingMs) * 10_000) / 10;
  return outputTokensPerSecond >= STEADY_OUTPUT_TOKENS_PER_SECOND
    ? {
        providerMs,
        outputTokens,
        firstOutputMs,
        longestOutputGapMs,
        outputTokensPerSecond,
      }
    : undefined;
}

export function steadyCompaction(
  sample: CompactionProviderTiming | undefined,
  phaseMs: number | undefined,
): Omit<SteadyGeneration, "phase" | "stepIndex"> | undefined {
  if (
    !sample ||
    phaseMs === undefined ||
    sample.sdkProviderMs === undefined ||
    // Time outside the provider call must not hide in the compaction phase.
    phaseMs - sample.sdkProviderMs >= SLOW_PHASE_MS
  ) {
    return undefined;
  }
  const firstOutputs = [sample.firstReasoningMs, sample.firstSummaryMs].filter(
    (ms): ms is number => ms !== undefined,
  );
  return steadyOutput({
    providerMs: sample.sdkProviderMs,
    outputTokens:
      sample.resentWrittenChars === undefined
        ? sample.outputTokens
        : writtenOutputTokens(sample.outputTokens, sample.resentWrittenChars),
    firstOutputMs:
      sample.sdkTimeToFirstOutputMs ??
      (firstOutputs.length ? Math.min(...firstOutputs) : undefined),
    longestOutputGapMs: sample.sdkLongestOutputGapMs,
    finishReason: sample.finishReason,
    firstOutputThresholdMs: SLOW_PHASE_MS,
  });
}
