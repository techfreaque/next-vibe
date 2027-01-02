/**
 * Downscale oversized videos before sending them inline to video-vision models.
 *
 * Prod 2026-12-14 (6XvCqkLFlG6AD5jn, vPeDwO3zYc0wOldz, 0-pXvD1Q-7OAdEd6):
 * sending raw high-res/high-fps videos straight to OpenRouter caused primary
 * `glm-5.3-flash` to reject with `decoded video RGB payload would be
 * 6985958400 bytes, exceeding SMG_VIDEO_MAX_DECODED_BYTES=1073741824` and
 * fallback `qwen-3.8-flash` (Featherless) to reject with HTTP 413 Request
 * body is too large after 106 s.
 *
 * Small clips are only probed (no encode slot). Oversized clips are re-encoded
 * to a compact 480p low-fps H.264 MP4 whose decoded RGB footprint and HTTP
 * payload fit comfortably inside provider limits.
 *
 * Prod 2026-12-15 (nE5_CQsC27avd2qp, 3hRj_ViwgRmScioG, ycZsspulj256f12b): an
 * MP4 with no picture stream (ten WebP stills joined into zero frames) went to
 * both vision models; `glm-5.3-flash` answered "Output file does not contain
 * any stream", `qwen-3.8-flash` "Invalid video file". A file without a
 * decodable picture is reported as `unplayable`, so the caller refuses it
 * before any paid call.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import {
  isStillImageProbe,
  type MediaProbe,
  probeKeyframeTimes,
  probeMedia,
  probeMediaBytes,
  withFfmpegWorkspace,
} from "../shared/ffmpeg";
import {
  mediaContentKey,
  PreparedMediaCache,
} from "../shared/prepared-media-cache";

/** Size at which the chat attachment converter prepares inline video files. */
export const DESCRIBE_VIDEO_PROBE_THRESHOLD_BYTES = 1 * 1024 * 1024;

/** Raw byte ceiling (~10.7 MiB base64) to stay under upstream 413 limits. */
export const DESCRIBE_VIDEO_MAX_RAW_BYTES = 8 * 1024 * 1024;

/**
 * Decoded RGB ceiling (512 MiB), leaving 2x headroom below upstream vision
 * backends' 1 GiB `SMG_VIDEO_MAX_DECODED_BYTES=1073741824` cap.
 */
export const DESCRIBE_VIDEO_MAX_DECODED_RGB_BYTES = 512 * 1024 * 1024;

export const DESCRIBE_VIDEO_MAX_DIMENSION = 480;
const DESCRIBE_VIDEO_MIN_FPS = 0.5;
const DESCRIBE_VIDEO_MAX_FPS = 2;
const DESCRIBE_VIDEO_LONG_CLIP_FPS = 1;
const FALLBACK_ASSUMED_FPS = 24;

/**
 * From this many source frames per kept frame, frames no other frame needs are
 * not decoded: reference frames are still closer together than the kept ones.
 */
const SKIP_DECODE_MIN_FRAME_RATIO = 12;

/**
 * Keyframes this much further apart than the kept frames still count as dense
 * enough: a 1 s camera interval at 29.97 fps is 1.001 s.
 */
const KEYFRAME_GAP_TOLERANCE_SECONDS = 0.05;

/**
 * True when every kept frame has a keyframe at most one kept interval old, so
 * all other frames need no decoding (a tenth of the encode time on 1080p30).
 */
export function keyframesCoverRate(
  keyframesSeconds: readonly number[],
  durationSeconds: number,
  targetFps: number,
): boolean {
  const first = keyframesSeconds[0];
  if (first === undefined || !(durationSeconds > 0) || !(targetFps > 0)) {
    return false;
  }
  const maxGap = 1 / targetFps + KEYFRAME_GAP_TOLERANCE_SECONDS;
  return [...keyframesSeconds.slice(1), first + durationSeconds].every(
    (next, index) => next - (keyframesSeconds[index] ?? first) <= maxGap,
  );
}

const NATIVE_WEB_VIDEO_MIMES: ReadonlySet<string> = new Set([
  "video/mp4",
  "video/webm",
]);

/** True for container MIME types broadly accepted by vision providers as-is. */
export function isNativeWebVideoMime(mimeType: string | undefined): boolean {
  const normalized = mimeType?.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  return normalized === "" || NATIVE_WEB_VIDEO_MIMES.has(normalized);
}

/**
 * Rate and decode mode of an encode. A clip too long for the full rate drops to
 * one frame a second when the file's own keyframes can supply it.
 */
export function chooseKeptFrames(
  keyframesSeconds: readonly number[],
  durationSeconds: number,
  targetFps: number,
): { fps: number; keyframesOnly: boolean } {
  const reducedFps = Math.min(targetFps, DESCRIBE_VIDEO_LONG_CLIP_FPS);
  return targetFps < DESCRIBE_VIDEO_MAX_FPS &&
    keyframesCoverRate(keyframesSeconds, durationSeconds, reducedFps)
    ? { fps: reducedFps, keyframesOnly: true }
    : {
        fps: targetFps,
        keyframesOnly: keyframesCoverRate(
          keyframesSeconds,
          durationSeconds,
          targetFps,
        ),
      };
}

export type VideoCompactionPlan =
  | {
      readonly shouldCompact: false;
      readonly estimatedDecodedRgbBytes: number;
    }
  | {
      readonly shouldCompact: true;
      readonly reason:
        | "decoded-rgb-limit"
        | "payload-size-limit"
        | "container-compatibility";
      readonly maxDimension: number;
      readonly targetFps: number;
      readonly estimatedDecodedRgbBytes: number;
    };

export function estimateDecodedVideoRgbBytes(probe: MediaProbe | null): number {
  const video = probe?.video;
  if (!probe || !video) {
    return 0;
  }
  const durationSeconds =
    video.durationSeconds > 0 ? video.durationSeconds : probe.durationSeconds;
  if (!(durationSeconds > 0)) {
    return 0;
  }
  const effectiveFps =
    Math.max(video.fps, video.avgFps) > 0
      ? Math.max(video.fps, video.avgFps)
      : FALLBACK_ASSUMED_FPS;
  return Math.round(
    video.width * video.height * 3 * effectiveFps * durationSeconds,
  );
}

export function planVideoCompaction(
  rawBytes: number,
  probe: MediaProbe | null,
  mimeType?: string,
): VideoCompactionPlan {
  const estimatedDecodedRgbBytes = estimateDecodedVideoRgbBytes(probe);
  const exceedsDecodedRgb =
    estimatedDecodedRgbBytes > DESCRIBE_VIDEO_MAX_DECODED_RGB_BYTES;
  const exceedsPayloadSize = rawBytes > DESCRIBE_VIDEO_MAX_RAW_BYTES;
  const needsContainerNormalize =
    !isNativeWebVideoMime(mimeType) && Boolean(probe?.video);
  if (!exceedsDecodedRgb && !exceedsPayloadSize && !needsContainerNormalize) {
    return { shouldCompact: false, estimatedDecodedRgbBytes };
  }
  const video = probe?.video;
  const durationSeconds =
    video && video.durationSeconds > 0
      ? video.durationSeconds
      : (probe?.durationSeconds ?? 0);
  const frameBytesAtMaxDim =
    DESCRIBE_VIDEO_MAX_DIMENSION * DESCRIBE_VIDEO_MAX_DIMENSION * 3;
  const targetBudgetBytes = DESCRIBE_VIDEO_MAX_DECODED_RGB_BYTES * 0.8;
  const rawFps =
    durationSeconds > 0
      ? targetBudgetBytes / (frameBytesAtMaxDim * durationSeconds)
      : DESCRIBE_VIDEO_MAX_FPS;
  const clampedFps = Math.max(
    DESCRIBE_VIDEO_MIN_FPS,
    Math.min(DESCRIBE_VIDEO_MAX_FPS, Math.floor(rawFps * 10) / 10),
  );
  return {
    shouldCompact: true,
    reason: exceedsDecodedRgb
      ? "decoded-rgb-limit"
      : exceedsPayloadSize
        ? "payload-size-limit"
        : "container-compatibility",
    maxDimension: DESCRIBE_VIDEO_MAX_DIMENSION,
    targetFps: clampedFps,
    estimatedDecodedRgbBytes,
  };
}

export interface CompactVideoResult {
  readonly bytes: Buffer;
  readonly mimeType: string;
  readonly compacted: boolean;
  readonly transcodeMs: number;
  readonly videoProbeMs?: number;
  readonly workspaceWaitMs?: number;
  /** Probed video duration in seconds, when ffprobe reported one. */
  readonly durationSeconds?: number;
  /** What an encode read and decoded, so a slow one explains itself. */
  readonly encodeSource?: string;
  /** The returned video is known to exceed the inline vision budget. */
  readonly inlineLimitExceeded?: true;
  /** The encoder stopped at the byte limit: this video never fits. */
  readonly encodeOverLimit?: true;
  /**
   * Set when ffprobe proves the file holds no playable picture: no vision
   * model can describe it, so callers refuse it instead of paying for a call.
   */
  readonly unplayable?: UnplayableVideoReason;
}

/**
 * Alibaba / Qwen video-vision endpoints reject clips shorter than 2 seconds
 * with HTTP 400 ("The video file is too short.") — prod 2026-12-23 oOrAS5MAg8cAgKw2.
 */
export const QWEN_VIDEO_MIN_DURATION_SECONDS = 2;

/**
 * True when the probed clip is shorter than the picked video model's
 * documented minimum duration, so sending the raw video would fail with a
 * guaranteed HTTP 400 before falling back to still frames.
 */
export function isVideoTooShortForModel(
  model: { readonly providerModel: string },
  durationSeconds: number | undefined,
): boolean {
  if (
    durationSeconds === undefined ||
    !Number.isFinite(durationSeconds) ||
    durationSeconds <= 0
  ) {
    return false;
  }
  return (
    durationSeconds < QWEN_VIDEO_MIN_DURATION_SECONDS &&
    /\bqwen/i.test(model.providerModel)
  );
}

/** Reason string for frame fallback when a clip is shorter than the video model's minimum. */
export function shortVideoFramesReason(
  modelId: string,
  durationSeconds: number | undefined,
): string {
  const durationText =
    durationSeconds !== undefined && Number.isFinite(durationSeconds)
      ? `${durationSeconds.toFixed(2)}s`
      : "unknown";
  return `video duration ${durationText} is below ${QWEN_VIDEO_MIN_DURATION_SECONDS}s minimum for ${modelId}`;
}

export type UnplayableVideoReason =
  | "undecodable"
  | "no-video-stream"
  | "still-image";

/**
 * Why a probed file cannot be watched, or null when it can (or when this
 * server cannot tell: no ffprobe, probe timed out).
 */
export function unplayableVideoReason(
  probed: Awaited<ReturnType<typeof probeMedia>>,
): UnplayableVideoReason | null {
  if (!probed.probe) {
    return !probed.failure.ok && probed.failure.reason === "failed"
      ? "undecodable"
      : null;
  }
  if (!probed.probe.video) {
    return "no-video-stream";
  }
  return isStillImageProbe(probed.probe) ? "still-image" : null;
}

/** An encode result without the caller's own bytes (null = send them as they are). */
type PreparedVideo = Omit<CompactVideoResult, "bytes"> & {
  readonly bytes: Buffer | null;
};

const preparedVideos = new PreparedMediaCache<PreparedVideo>();

/**
 * Prepare a video for a vision model. Small clips are only probed; an encode
 * runs once per video, however many steps and turns of a chat send it.
 */
export async function compactVideoForVision(
  rawBytes: Buffer,
  mimeType: string,
  logger: EndpointLogger,
  signal?: AbortSignal,
  onProgress?: (phase: string) => void,
): Promise<CompactVideoResult> {
  const unchanged = {
    bytes: rawBytes,
    mimeType,
    compacted: false,
    transcodeMs: 0,
  };
  if (signal?.aborted) {
    return unchanged;
  }
  const startedAt = performance.now();
  const own: { result?: CompactVideoResult } = {};
  const prepared = preparedVideos.get(
    mediaContentKey(rawBytes, mimeType),
    async () => {
      const result = await encodeVideoForVision(
        rawBytes,
        mimeType,
        logger,
        signal,
        onProgress,
      );
      own.result = result;
      // Reuse only what the bytes decide: an encoded clip, or a clip whose
      // encode does not fit the byte limit. A probe alone is cheap, and a
      // cancelled or failed run says nothing about the next one.
      return !signal?.aborted && (result.compacted || result.encodeOverLimit)
        ? {
            value: {
              ...result,
              bytes: result.compacted ? result.bytes : null,
            },
            size: result.compacted ? result.bytes.byteLength : 0,
          }
        : null;
    },
  );
  // A stopped caller must not wait for an encode another caller started.
  const stopped = Promise.withResolvers<null>();
  const onAbort = (): void => stopped.resolve(null);
  signal?.addEventListener("abort", onAbort, { once: true });
  const shared = await Promise.race([prepared, stopped.promise]);
  signal?.removeEventListener("abort", onAbort);
  if (own.result) {
    return own.result;
  }
  return shared
    ? {
        ...shared,
        bytes: shared.bytes ?? rawBytes,
        transcodeMs: Math.round(performance.now() - startedAt),
        videoProbeMs: 0,
        workspaceWaitMs: 0,
      }
    : unchanged;
}

async function encodeVideoForVision(
  rawBytes: Buffer,
  mimeType: string,
  logger: EndpointLogger,
  signal?: AbortSignal,
  onProgress?: (phase: string) => void,
): Promise<CompactVideoResult> {
  const unchanged = {
    bytes: rawBytes,
    mimeType,
    compacted: false,
    transcodeMs: 0,
  };
  if (signal?.aborted) {
    return unchanged;
  }
  // A clip whose decoded and upload sizes fit never needs an encoder slot,
  // even when a large local encode or frame extraction is already queued.
  const probeStartedAt = performance.now();
  onProgress?.("video-probe");
  const probed = await probeMediaBytes(rawBytes, logger, signal);
  const videoProbeMs = Math.round(performance.now() - probeStartedAt);
  if (signal?.aborted) {
    return { ...unchanged, videoProbeMs };
  }
  const unplayable = unplayableVideoReason(probed);
  const probe = probed.probe;
  const rawDurationSeconds =
    probe?.video && probe.video.durationSeconds > 0
      ? probe.video.durationSeconds
      : probe && probe.durationSeconds > 0
        ? probe.durationSeconds
        : undefined;
  const durationMeta =
    rawDurationSeconds !== undefined
      ? { durationSeconds: rawDurationSeconds }
      : {};
  const plan = planVideoCompaction(rawBytes.byteLength, probe, mimeType);
  if (unplayable || !plan.shouldCompact) {
    return {
      bytes: rawBytes,
      mimeType,
      compacted: false,
      transcodeMs: 0,
      videoProbeMs,
      ...durationMeta,
      ...(unplayable ? { unplayable } : {}),
    };
  }
  const startedAt = performance.now();
  onProgress?.("video-encode-queued");
  return withFfmpegWorkspace<CompactVideoResult>(
    logger,
    async (workspace) => {
      const workspaceWaitMs = Math.round(performance.now() - startedAt);
      onProgress?.("video-encode");
      const inputPath = await workspace.writeInput("input.media", rawBytes);
      const outputPath = workspace.file("compact.mp4");
      const audioArgs = probe?.audio
        ? ["-c:a", "aac", "-b:a", "64k", "-ac", "1"]
        : ["-an"];
      const sourceFps = probe?.video?.avgFps || probe?.video?.fps || 0;
      const keyframes =
        sourceFps > plan.targetFps
          ? await probeKeyframeTimes(inputPath, logger)
          : null;
      const kept = chooseKeptFrames(
        keyframes?.keyframesSeconds ?? [],
        rawDurationSeconds ?? 0,
        plan.targetFps,
      );
      const skipFrame = kept.keyframesOnly
        ? "nokey"
        : sourceFps >= kept.fps * SKIP_DECODE_MIN_FRAME_RATIO
          ? "noref"
          : null;
      const encodeSource = `${probe?.video?.codec ?? "?"} ${String(probe?.video?.width ?? 0)}x${String(probe?.video?.height ?? 0)} ${String(Math.round(sourceFps))}fps ${String(Math.round(rawDurationSeconds ?? 0))}s, kept ${String(kept.fps)}fps, skip ${skipFrame ?? "none"}, keyframes ${String(keyframes?.keyframesSeconds?.length ?? "unread")}`;
      // Drop frames before scaling so only frames sent to vision are resized.
      const videoFilter = `fps=${String(kept.fps)},scale='min(${String(plan.maxDimension)},iw)':'min(${String(plan.maxDimension)},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2`;
      const run = await workspace.ffmpeg(
        [
          ...(skipFrame ? ["-skip_frame", skipFrame] : []),
          "-i",
          inputPath,
          "-vf",
          videoFilter,
          "-c:v",
          "libx264",
          "-preset",
          "ultrafast",
          "-crf",
          "28",
          "-pix_fmt",
          "yuv420p",
          ...audioArgs,
          "-movflags",
          "+faststart",
          outputPath,
        ],
        {
          onProgress: (): void => onProgress?.("video-encode"),
          outputByteLimit: DESCRIBE_VIDEO_MAX_RAW_BYTES,
        },
      );
      const transcodeMs = Math.round(performance.now() - startedAt);
      if (signal?.aborted) {
        return { ...unchanged, transcodeMs, videoProbeMs, workspaceWaitMs };
      }
      const originalOverBudget =
        plan.reason === "decoded-rgb-limit" ||
        plan.reason === "payload-size-limit";
      if (!run.ok) {
        if (run.reason === "output-limit") {
          logger.info(
            "[DescribeVideo] Encoder reached inline video byte limit",
            {
              originalBytes: rawBytes.byteLength,
              outputBytes: run.outputBytes,
              byteLimit: DESCRIBE_VIDEO_MAX_RAW_BYTES,
              transcodeMs,
              workspaceWaitMs,
            },
          );
          return {
            ...unchanged,
            transcodeMs,
            videoProbeMs,
            workspaceWaitMs,
            ...durationMeta,
            encodeSource,
            inlineLimitExceeded: true,
            encodeOverLimit: true,
          };
        }
        logger.warn("[DescribeVideo] Could not downscale oversized video", {
          reason: run.reason,
          exitCode: run.exitCode,
          originalBytes: rawBytes.byteLength,
          estimatedDecodedRgbBytes: plan.estimatedDecodedRgbBytes,
          transcodeMs,
        });
        return {
          bytes: rawBytes,
          mimeType,
          compacted: false,
          transcodeMs,
          videoProbeMs,
          workspaceWaitMs,
          ...durationMeta,
          encodeSource,
          ...(originalOverBudget && { inlineLimitExceeded: true }),
        };
      }
      const compactBytes = await workspace.readOutput("compact.mp4");
      if (compactBytes.byteLength === 0) {
        return {
          bytes: rawBytes,
          mimeType,
          compacted: false,
          transcodeMs,
          videoProbeMs,
          workspaceWaitMs,
          ...durationMeta,
          encodeSource,
          ...(originalOverBudget && { inlineLimitExceeded: true }),
        };
      }
      logger.info(
        "[DescribeVideo] Downscaled oversized video for vision model",
        {
          reason: plan.reason,
          originalBytes: rawBytes.byteLength,
          compactBytes: compactBytes.byteLength,
          estimatedDecodedRgbBytes: plan.estimatedDecodedRgbBytes,
          targetFps: kept.fps,
          maxDimension: plan.maxDimension,
          transcodeMs,
          workspaceWaitMs,
          encodeSource,
        },
      );
      const exceedsRawBudget =
        compactBytes.byteLength > DESCRIBE_VIDEO_MAX_RAW_BYTES;
      const exceedsDecodedBudget =
        !exceedsRawBudget &&
        estimateDecodedVideoRgbBytes(
          (await probeMedia(outputPath, logger, signal)).probe,
        ) > DESCRIBE_VIDEO_MAX_DECODED_RGB_BYTES;
      return {
        bytes: compactBytes,
        mimeType: "video/mp4",
        compacted: true,
        transcodeMs,
        videoProbeMs,
        workspaceWaitMs,
        ...durationMeta,
        encodeSource,
        ...((exceedsRawBudget || exceedsDecodedBudget) && {
          inlineLimitExceeded: true,
        }),
      };
    },
    {
      signal,
      cancelled: () => ({
        ...unchanged,
        videoProbeMs,
        workspaceWaitMs: Math.round(performance.now() - startedAt),
      }),
    },
  );
}
