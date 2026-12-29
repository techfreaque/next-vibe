/**
 * Video trim planning: decide between exact stream copy (only when start and
 * end align on keyframes of a clean B-frame-free MP4) and frame-accurate
 * re-encode, and build the ffmpeg arguments. Pure functions, no I/O.
 */

import type { MediaProbe } from "../shared/ffmpeg";
import { VIDEO_TRIM_MAX_DIMENSION, VIDEO_TRIM_MAX_SECONDS } from "./constants";

const MIN_SAFE_FPS = 5;
const MIN_MOTION_FPS = 24;
const DEFAULT_FPS = 30;
const MAX_FPS = 60;
const VFR_TOLERANCE = 0.5;
/** Container/rounding slack when endMs matches the very end of the file. */
const END_CLAMP_TOLERANCE_MS = 100;

export type VideoTrimPlanResult =
  | {
      ok: true;
      mode: "copy" | "reencode";
      startMs: number;
      endMs: number;
      width: number;
      height: number;
      fps: number;
      hasAudio: boolean;
      reason: string;
    }
  | {
      ok: false;
      error:
        | "bounds-missing"
        | "end-before-start"
        | "start-past-end"
        | "end-past-end"
        | "too-long";
      durationMs: number;
    };

function even(value: number): number {
  return Math.max(2, Math.floor(value / 2) * 2);
}

function targetFrame(
  width: number,
  height: number,
): { width: number; height: number } {
  const scale = Math.min(1, VIDEO_TRIM_MAX_DIMENSION / Math.max(width, height));
  return { width: even(width * scale), height: even(height * scale) };
}

function targetFps(video: NonNullable<MediaProbe["video"]>): number {
  const isCfr =
    video.avgFps > 0 && Math.abs(video.fps - video.avgFps) <= VFR_TOLERANCE;
  const candidate = video.avgFps > 0 ? video.avgFps : video.fps;
  const rounded = Math.round(candidate);
  if (rounded < MIN_SAFE_FPS || (!isCfr && rounded < MIN_MOTION_FPS)) {
    return DEFAULT_FPS;
  }
  return Math.min(MAX_FPS, rounded);
}

/**
 * Format milliseconds as "m:ss.mmm" for error messages and UI badges.
 */
export function formatTrimMs(ms: number): string {
  const clamped = Math.max(0, Math.round(ms));
  const totalSeconds = Math.floor(clamped / 1000);
  const millis = String(clamped % 1000).padStart(3, "0");
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${String(minutes)}:${seconds}.${millis}`;
}

function copyBlocker(params: {
  probe: MediaProbe;
  video: NonNullable<MediaProbe["video"]>;
  keyframesSeconds: readonly number[];
  startMs: number;
  endMs: number;
  durationMs: number;
  reencode: boolean;
}): string | null {
  const { probe, video, keyframesSeconds, startMs, endMs, durationMs } = params;
  if (params.reencode) {
    return "re-encode requested";
  }
  if (!probe.formatName.includes("mp4")) {
    return "source is not MP4";
  }
  if (video.codec !== "h264") {
    return "source video is not H.264";
  }
  if (video.pixelFormat !== "yuv420p") {
    return "source pixel format is not yuv420p";
  }
  if (video.hasBFrames !== 0) {
    return "source uses B-frames";
  }
  if (Math.round(video.fps) < MIN_SAFE_FPS) {
    return `source frame rate is below ${String(MIN_SAFE_FPS)} fps`;
  }
  if (video.avgFps <= 0 || Math.abs(video.fps - video.avgFps) > VFR_TOLERANCE) {
    return "source has variable frame rate";
  }
  if (probe.audio && probe.audio.codec !== "aac") {
    return "source audio is not AAC";
  }
  const fps = video.avgFps > 0 ? video.avgFps : video.fps;
  const frameMs = fps > 0 ? 1000 / fps : 40;
  const toleranceMs = Math.min(20, Math.max(5, frameMs * 0.5));
  const onKeyframe = (ms: number): boolean =>
    keyframesSeconds.some((kf) => Math.abs(kf * 1000 - ms) <= toleranceMs);
  const startAligned =
    startMs === 0
      ? keyframesSeconds.length === 0 || onKeyframe(0)
      : onKeyframe(startMs);
  if (!startAligned) {
    return "startMs is not on a keyframe";
  }
  const endAtFileEnd = Math.abs(durationMs - endMs) <= toleranceMs;
  if (!endAtFileEnd && !onKeyframe(endMs)) {
    return "endMs is not on a keyframe";
  }
  return null;
}

export function planVideoTrim(params: {
  probe: MediaProbe;
  keyframesSeconds: readonly number[];
  startMs?: number;
  endMs?: number;
  reencode?: boolean;
}): VideoTrimPlanResult {
  const { probe, keyframesSeconds, startMs, endMs, reencode = false } = params;
  const video = probe.video;
  const durationSeconds =
    video && video.durationSeconds > 0
      ? video.durationSeconds
      : probe.durationSeconds;
  const durationMs = Math.max(0, Math.round(durationSeconds * 1000));

  if (startMs === undefined && endMs === undefined) {
    return { ok: false, error: "bounds-missing", durationMs };
  }
  const effectiveStartMs = startMs ?? 0;
  const rawEndMs = endMs ?? durationMs;
  if (effectiveStartMs >= durationMs) {
    return { ok: false, error: "start-past-end", durationMs };
  }
  if (rawEndMs > durationMs + END_CLAMP_TOLERANCE_MS) {
    return { ok: false, error: "end-past-end", durationMs };
  }
  const effectiveEndMs = Math.min(rawEndMs, durationMs);
  if (effectiveEndMs <= effectiveStartMs) {
    return { ok: false, error: "end-before-start", durationMs };
  }
  const clipDurationMs = effectiveEndMs - effectiveStartMs;
  if (clipDurationMs > VIDEO_TRIM_MAX_SECONDS * 1000) {
    return { ok: false, error: "too-long", durationMs: clipDurationMs };
  }
  if (!video) {
    return { ok: false, error: "bounds-missing", durationMs };
  }

  const blocker = copyBlocker({
    probe,
    video,
    keyframesSeconds,
    startMs: effectiveStartMs,
    endMs: effectiveEndMs,
    durationMs,
    reencode,
  });
  const fps = targetFps(video);
  if (blocker === null) {
    return {
      ok: true,
      mode: "copy",
      startMs: effectiveStartMs,
      endMs: effectiveEndMs,
      width: video.width,
      height: video.height,
      fps,
      hasAudio: probe.audio !== null,
      reason: "exact keyframe boundaries",
    };
  }
  const frame = targetFrame(video.width, video.height);
  return {
    ok: true,
    mode: "reencode",
    startMs: effectiveStartMs,
    endMs: effectiveEndMs,
    width: frame.width,
    height: frame.height,
    fps,
    hasAudio: probe.audio !== null,
    reason: blocker,
  };
}

export function buildTrimArgs(
  plan: Extract<VideoTrimPlanResult, { ok: true }>,
  input: string,
  output: string,
): string[] {
  const startSec = (plan.startMs / 1000).toFixed(3);
  const durSec = ((plan.endMs - plan.startMs) / 1000).toFixed(3);
  if (plan.mode === "copy") {
    return [
      ...(plan.startMs > 0 ? ["-ss", startSec] : []),
      "-i",
      input,
      "-t",
      durSec,
      "-map",
      "0:v:0",
      ...(plan.hasAudio ? ["-map", "0:a:0"] : []),
      "-c",
      "copy",
      "-avoid_negative_ts",
      "make_zero",
      "-movflags",
      "+faststart",
      output,
    ];
  }
  const timescale = plan.fps * 1000;
  const gopFrames = plan.fps * 2;
  const vf = `setpts=PTS-STARTPTS,scale=${String(plan.width)}:${String(plan.height)},setsar=1,fps=${String(plan.fps)},settb=1/${String(timescale)},format=yuv420p`;
  return [
    ...(plan.startMs > 0 ? ["-ss", startSec] : []),
    "-i",
    input,
    "-t",
    durSec,
    "-map",
    "0:v:0",
    ...(plan.hasAudio ? ["-map", "0:a:0"] : []),
    "-vf",
    vf,
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "20",
    "-pix_fmt",
    "yuv420p",
    "-fps_mode",
    "cfr",
    "-r",
    String(plan.fps),
    "-video_track_timescale",
    String(timescale),
    "-g",
    String(gopFrames),
    "-keyint_min",
    String(plan.fps),
    "-x264-params",
    "open-gop=0",
    ...(plan.hasAudio
      ? [
          "-af",
          "asetpts=PTS-STARTPTS,aresample=48000:async=1:first_pts=0,aformat=sample_fmts=fltp:channel_layouts=stereo",
          "-c:a",
          "aac",
          "-ar",
          "48000",
          "-ac",
          "2",
          "-b:a",
          "192k",
        ]
      : ["-an"]),
    "-movflags",
    "+faststart",
    output,
  ];
}
