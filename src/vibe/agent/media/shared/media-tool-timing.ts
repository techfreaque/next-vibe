import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";

import {
  extractHeaderRequestId,
  readProviderResponseDate,
} from "./provider-job-id";

export function mediaToolProgress(
  context: ToolExecutionContext,
): ((phase: string) => void) | undefined {
  const { callerToolCallId, reportToolProgress } = context;
  return callerToolCallId && reportToolProgress
    ? (phase) => reportToolProgress(callerToolCallId, phase)
    : undefined;
}

export type MediaProviderAttempt = {
  provider: string;
  model: string;
  elapsedMs: number;
  /**
   * content-refusal: the provider refused the prompt. failed: the attempt
   * failed and the provider client (or the route failover) logged that
   * failure as its error row.
   */
  outcome?: "content-refusal" | "failed";
  requestId?: string;
  upstreamProvider?: string;
  requestStartedAt?: string;
  providerResponseDate?: string;
  edgeRequestId?: string;
  requestCount?: number;
  responseHeadersMs?: number;
  firstBodyMs?: number;
  /** Usage of an answered model call (attachment bridges). */
  inputTokens?: number;
  outputTokens?: number;
  reasoningTokens?: number;
  imageInput?: { delivery: "url" | "inline"; bytes: number };
  /** Requested clip of a video job: its length and resolution decide how
   *  long a render normally takes (turn-timing expectedMediaAttemptMs). */
  clip?: { seconds: number; resolution?: string };
  jobTiming?: {
    submitMs: number;
    pollDelayMs: number;
    pollRequestMs: number;
    pollCount: number;
    failedPollCount: number;
    initialEtaSeconds: number | null;
    providerGenerationTime: number | null;
    lastPollRequestId?: string;
    deliveryRequestId?: string;
  };
};

export function mediaResponseReceipt(
  responseHeaders: Headers | Readonly<Record<string, string>> | undefined,
): Pick<MediaProviderAttempt, "providerResponseDate" | "edgeRequestId"> {
  if (!responseHeaders) {
    return {};
  }
  const headers =
    responseHeaders instanceof Headers
      ? responseHeaders
      : new Headers(responseHeaders);
  const providerResponseDate = readProviderResponseDate(headers);
  const edgeRequestId = extractHeaderRequestId(headers, [
    "cf-ray",
    "x-edge-request-id",
  ])?.match(/^[a-z0-9._:-]{1,128}$/i)?.[0];
  return {
    ...(providerResponseDate && { providerResponseDate }),
    ...(edgeRequestId && { edgeRequestId }),
  };
}

export type MediaReferenceTiming = {
  resolveMs?: number;
  fetchMs?: number;
  normalizeMs?: number;
  validateMs?: number;
};

export async function timeMediaReference<T>(
  timing: MediaReferenceTiming | undefined,
  stage: keyof MediaReferenceTiming,
  run: () => Promise<T>,
): Promise<T> {
  const startedAt = performance.now();
  try {
    return await run();
  } finally {
    if (timing) {
      timing[stage] =
        (timing[stage] ?? 0) + Math.round(performance.now() - startedAt);
    }
  }
}

export type MediaToolTiming =
  | {
      tool: "concat_video";
      loadMs: number;
      probeMs: number;
      encodeMs: number;
      outputMs: number;
      storeMs: number;
      reencoded: boolean;
      clipCount: number;
      /** Length of the joined video (sizes the slow-turn allowance). */
      durationSeconds?: number;
    }
  | {
      tool: "trim_video";
      loadMs: number;
      probeMs: number;
      encodeMs: number;
      outputMs: number;
      storeMs: number;
      reencoded: boolean;
      durationSeconds: number;
    }
  | {
      /** Our own ffmpeg audio tools: sound track out of a video, audio cut. */
      tool: "extract_video_audio" | "trim_audio";
      loadMs: number;
      probeMs: number;
      encodeMs: number;
      outputMs: number;
      storeMs: number;
      reencoded: boolean;
      durationSeconds: number;
    }
  | {
      tool: "mux_video_audio";
      loadMs: number;
      probeMs: number;
      encodeMs: number;
      outputMs: number;
      storeMs: number;
      reencodedVideo: boolean;
      mixedExistingAudio: boolean;
      durationSeconds: number;
    }
  | {
      tool: "extract_video_frame";
      loadMs?: number;
      workspaceWaitMs?: number;
      probeMs?: number;
      encodeMs?: number;
      outputMs?: number;
      storeMs?: number;
    }
  | {
      tool: "concat_image";
      imageCount: number;
      loadMs?: number;
      encodeMs?: number;
      storeMs?: number;
    }
  | {
      tool: "describe_audio" | "describe_image";
      resolveMs: number;
      downloadMs: number;
      attempts: MediaProviderAttempt[];
    }
  | {
      tool: "describe_video";
      resolveMs: number;
      downloadMs: number;
      transcodeMs?: number;
      videoProbeMs?: number;
      workspaceWaitMs?: number;
      attempts: MediaProviderAttempt[];
    }
  | {
      tool: "image_audio_to_video";
      loadMs: number;
      workspaceWaitMs: number;
      probeMs: number;
      encodeMs: number;
      outputMs: number;
      storeMs: number;
      width: number;
      height: number;
      durationSeconds: number;
    }
  | {
      tool: "generate_music";
      attempts: MediaProviderAttempt[];
    }
  | {
      tool: "generate_sound_effect" | "upscale_image" | "upscale_video";
      attempts: MediaProviderAttempt[];
    }
  | {
      tool: "text-to-speech";
      storeMs: number;
      attempts: MediaProviderAttempt[];
    }
  | {
      tool: "generate_image";
      referenceMs: number;
      referenceTiming?: MediaReferenceTiming;
      deliveryMs: number;
      downloadMs?: number;
      imageProcessingMs?: number;
      storageMs?: number;
      attempts: MediaProviderAttempt[];
    }
  | {
      tool: "generate_video";
      referenceMs: number;
      referenceTiming?: MediaReferenceTiming;
      deliveryMs: number;
      downloadMs?: number;
      storageMs?: number;
      attempts: MediaProviderAttempt[];
    };

/**
 * Failed media results whose provider client already wrote the error row
 * for the failure (e.g. "[AIMLAPI Images] API error"). The tool records the
 * attempt with outcome "failed", so the turn timing counts its wait as
 * provider time and raises no "Slow upstream wait" row for the same event
 * (prod 2026-12-18 07:39: one Nano Banana 3 HTTP 500 pair was zaxL plus
 * RHAw).
 */
const loggedMediaFailures = new WeakSet<ErrorResponseType>();

/** Marks a failure whose error row the provider client wrote. */
export function markMediaFailureLogged(
  failure: ErrorResponseType,
): ErrorResponseType {
  loggedMediaFailures.add(failure);
  return failure;
}

export function isMediaFailureLogged(failure: ErrorResponseType): boolean {
  return loggedMediaFailures.has(failure);
}

const timings = new Map<
  string,
  MediaToolTiming | (() => MediaToolTiming) | { handoff: MediaToolTiming }
>();
const MAX_TIMINGS = 256;

export function recordMediaToolTiming(
  toolCallId: string | undefined,
  timing: MediaToolTiming | (() => MediaToolTiming),
): void {
  if (!toolCallId) {
    return;
  }
  const previous = timings.get(toolCallId);
  if (previous && typeof previous !== "function" && "handoff" in previous) {
    return;
  }
  timings.delete(toolCallId);
  timings.set(toolCallId, timing);
  if (timings.size > MAX_TIMINGS) {
    const oldest = timings.keys().next().value;
    if (oldest !== undefined) {
      timings.delete(oldest);
    }
  }
}

/** Freeze the provider wait at the point where an inline call goes to background. */
export function snapshotMediaToolTiming(toolCallId: string | undefined): void {
  if (!toolCallId) {
    return;
  }
  const timing = timings.get(toolCallId);
  if (typeof timing === "function") {
    timings.set(toolCallId, { handoff: timing() });
  }
}

export function takeMediaToolTiming(
  toolCallId: string,
): MediaToolTiming | undefined {
  const timing = timings.get(toolCallId);
  timings.delete(toolCallId);
  if (typeof timing === "function") {
    return timing();
  }
  return timing && "handoff" in timing ? timing.handoff : timing;
}
