/**
 * How to join probed clips: stream copy when every clip already matches
 * (same codecs, resolution, pixel format, safe CFR frame rate and audio
 * layout, all MP4), otherwise one re-encode to the first clip's frame
 * (H.264 + AAC). Pure: builds the ffmpeg arguments, runs nothing.
 */

import type { MediaProbe } from "../shared/ffmpeg";
import {
  VIDEO_CONCAT_DEFAULT_TRANSITION,
  VIDEO_CONCAT_DEFAULT_TRANSITION_DURATION,
  VIDEO_CONCAT_MAX_DIMENSION,
  VIDEO_CONCAT_MAX_FPS,
  VIDEO_CONCAT_MAX_TRANSITION_DURATION,
  VIDEO_CONCAT_MIN_FPS,
  VIDEO_CONCAT_MIN_TRANSITION_DURATION,
  type VideoConcatQuality,
  type VideoConcatTransition,
} from "./constants";

export interface ConcatClipProbe {
  /** Workspace path of the clip. */
  file: string;
  probe: MediaProbe;
}

export interface ConcatQualityPreset {
  readonly crf: number;
  readonly keyframeSeconds: number;
  readonly preset: "medium";
  readonly stillImage: boolean;
  readonly maxFps: number | null;
  readonly maxrateKbps: number | null;
  readonly bufsizeKbps: number | null;
  readonly audioBitrateKbps: number;
}

export const CONCAT_DEFAULT_QUALITY: VideoConcatQuality = "balanced";

export const CONCAT_QUALITY_PRESETS: Readonly<
  Record<VideoConcatQuality, ConcatQualityPreset>
> = {
  compact: {
    crf: 30,
    keyframeSeconds: 5,
    preset: "medium",
    stillImage: true,
    maxFps: 10,
    maxrateKbps: 80,
    bufsizeKbps: 400,
    audioBitrateKbps: 128,
  },
  balanced: {
    crf: 23,
    keyframeSeconds: 4,
    preset: "medium",
    stillImage: false,
    maxFps: null,
    maxrateKbps: null,
    bufsizeKbps: null,
    audioBitrateKbps: 128,
  },
  high: {
    crf: 18,
    keyframeSeconds: 2,
    preset: "medium",
    stillImage: false,
    maxFps: null,
    maxrateKbps: null,
    bufsizeKbps: null,
    audioBitrateKbps: 192,
  },
};

export const CONCAT_KEYFRAME_SECONDS =
  CONCAT_QUALITY_PRESETS[CONCAT_DEFAULT_QUALITY].keyframeSeconds;

export interface VideoConcatOptions {
  reencode?: boolean;
  quality?: VideoConcatQuality;
  crf?: number;
  fps?: number;
  transition?: VideoConcatTransition;
  transitionDuration?: number;
}

export interface ResolvedConcatEncodingOptions {
  quality: VideoConcatQuality;
  crf: number;
  qpmin: number;
  keyframeSeconds: number;
  preset: ConcatQualityPreset["preset"];
  stillImage: boolean;
  maxrateKbps: number | null;
  bufsizeKbps: number | null;
  audioBitrateKbps: number;
}

export function resolveConcatEncodingOptions(options?: {
  quality?: VideoConcatQuality;
  crf?: number;
}): ResolvedConcatEncodingOptions {
  const quality = options?.quality ?? CONCAT_DEFAULT_QUALITY;
  const presetConfig = CONCAT_QUALITY_PRESETS[quality];
  const crf = options?.crf ?? presetConfig.crf;
  // Prevent x264's complexity-based CRF ratecontrol + MB-tree from plunging
  // I-frame QP 8-12 points below CRF on still or near-still video. Has
  // negligible effect on full-motion video while keeping CRF scaling monotonic
  // on still-image clips.
  const qpmin = Math.max(0, crf - 2);
  const applyVbvCap =
    presetConfig.maxrateKbps !== null &&
    presetConfig.bufsizeKbps !== null &&
    (options?.crf === undefined || options.crf >= presetConfig.crf);
  return {
    quality,
    crf,
    qpmin,
    keyframeSeconds: presetConfig.keyframeSeconds,
    preset: presetConfig.preset,
    stillImage: presetConfig.stillImage,
    maxrateKbps: applyVbvCap ? presetConfig.maxrateKbps : null,
    bufsizeKbps: applyVbvCap ? presetConfig.bufsizeKbps : null,
    audioBitrateKbps: presetConfig.audioBitrateKbps,
  };
}

export type VideoConcatPlan =
  | { mode: "copy" }
  | {
      mode: "reencode";
      width: number;
      height: number;
      fps: number;
      withAudio: boolean;
      transition: VideoConcatTransition;
      transitionDuration: number;
      /** Why stream copy was not possible (for logs). */
      reason: string;
    };

const FPS_TOLERANCE = 0.01;
const VFR_TOLERANCE = 0.5;
const MIN_SAFE_FPS = VIDEO_CONCAT_MIN_FPS;
const MIN_MOTION_FPS = 24;
const DEFAULT_FPS = 30;
const MAX_FPS = VIDEO_CONCAT_MAX_FPS;
const STREAM_DURATION_PAD_THRESHOLD_SECONDS = 0.05;
const MIN_TRANSITION_CLIP_MARGIN_SECONDS = 0.05;
const MIN_EFFECTIVE_TRANSITION_SECONDS = 0.04;

function clampTransitionDuration(seconds: number): number {
  const clamped = Math.max(
    VIDEO_CONCAT_MIN_TRANSITION_DURATION,
    Math.min(VIDEO_CONCAT_MAX_TRANSITION_DURATION, seconds),
  );
  return Math.round(clamped * 1000) / 1000;
}

function effectiveClipDuration(
  clip: ConcatClipProbe,
  withAudio: boolean,
): number {
  const videoDur = clip.probe.video?.durationSeconds ?? 0;
  const audioDur = withAudio ? (clip.probe.audio?.durationSeconds ?? 0) : 0;
  const best = Math.max(videoDur, audioDur);
  return best > 0 ? best : clip.probe.durationSeconds;
}

function xfadeTransitionName(
  transition: Exclude<VideoConcatTransition, "none">,
): "fade" | "fadeblack" {
  return transition === "fadeToBlack" ? "fadeblack" : "fade";
}

/**
 * Bound each boundary's transition duration so adjacent transitions never
 * overlap on a short middle clip or exceed either neighbor's length.
 */
function resolveBoundaryTransitionDurations(
  clipDurations: readonly number[],
  requestedDuration: number,
): number[] | null {
  const count = clipDurations.length;
  if (count < 2) {
    return null;
  }
  const durations: number[] = [];
  for (let boundary = 0; boundary < count - 1; boundary++) {
    const leftDur = clipDurations[boundary] ?? 0;
    const rightDur = clipDurations[boundary + 1] ?? 0;
    const leftMargin = Math.min(
      MIN_TRANSITION_CLIP_MARGIN_SECONDS,
      leftDur * 0.1,
    );
    const rightMargin = Math.min(
      MIN_TRANSITION_CLIP_MARGIN_SECONDS,
      rightDur * 0.1,
    );
    const leftBudget =
      boundary === 0
        ? Math.max(0, leftDur - leftMargin)
        : Math.max(0, (leftDur - leftMargin) / 2);
    const rightBudget =
      boundary + 1 === count - 1
        ? Math.max(0, rightDur - rightMargin)
        : Math.max(0, (rightDur - rightMargin) / 2);
    const bounded =
      Math.round(Math.min(requestedDuration, leftBudget, rightBudget) * 1000) /
      1000;
    if (bounded < MIN_EFFECTIVE_TRANSITION_SECONDS) {
      return null;
    }
    durations.push(bounded);
  }
  return durations;
}

function even(value: number): number {
  return Math.max(2, Math.floor(value / 2) * 2);
}

/** First clip's frame, scaled down to the size cap and made even. */
function targetFrame(probe: MediaProbe): { width: number; height: number } {
  const width = probe.video?.width ?? 1280;
  const height = probe.video?.height ?? 720;
  const scale = Math.min(
    1,
    VIDEO_CONCAT_MAX_DIMENSION / Math.max(width, height),
  );
  return { width: even(width * scale), height: even(height * scale) };
}

/**
 * Target constant frame rate for a re-encoded join.
 * - Explicit `fps` override wins directly.
 * - `compact` caps output fps at 10 fps (still-image friendly CFR) so
 *   re-encoding a 25/30 fps still-image file makes it compact.
 * - Intentional CFR clips at 5..60 fps (including compact still-image clips)
 *   keep their rate; legacy < 5 fps clips and low-average VFR clips lift to
 *   DEFAULT_FPS (30 fps) so mobile decoders never inherit sparse or uneven
 *   timing.
 */
function targetFps(
  video: MediaProbe["video"],
  options?: { quality?: VideoConcatQuality; fps?: number },
): number {
  if (options?.fps !== undefined) {
    return Math.max(MIN_SAFE_FPS, Math.min(MAX_FPS, Math.round(options.fps)));
  }
  const preset =
    CONCAT_QUALITY_PRESETS[options?.quality ?? CONCAT_DEFAULT_QUALITY];
  if (!video) {
    return preset.maxFps ?? DEFAULT_FPS;
  }
  const isCfr =
    video.avgFps > 0 && Math.abs(video.fps - video.avgFps) <= VFR_TOLERANCE;
  const candidate = video.avgFps > 0 ? video.avgFps : video.fps;
  const rounded = Math.round(candidate);
  if (preset.maxFps !== null) {
    if (rounded < MIN_SAFE_FPS || !isCfr) {
      return preset.maxFps;
    }
    return Math.min(preset.maxFps, rounded);
  }
  if (rounded < MIN_SAFE_FPS || (!isCfr && rounded < MIN_MOTION_FPS)) {
    return DEFAULT_FPS;
  }
  return Math.min(MAX_FPS, rounded);
}

function copyBlocker(clips: readonly ConcatClipProbe[]): string | null {
  const [first] = clips;
  if (!first?.probe.video) {
    return "first clip has no video";
  }
  const base = first.probe;
  for (const [index, { probe }] of clips.entries()) {
    const at = `clip ${String(index + 1)}`;
    if (!probe.formatName.includes("mp4")) {
      return `${at} is not MP4`;
    }
    if (!probe.video || probe.video.codec !== "h264") {
      return `${at} video is not H.264`;
    }
    if (
      probe.video.width !== base.video?.width ||
      probe.video.height !== base.video.height
    ) {
      return `${at} resolution differs`;
    }
    if (probe.video.pixelFormat !== base.video.pixelFormat) {
      return `${at} pixel format differs`;
    }
    if (Math.round(probe.video.fps) < MIN_SAFE_FPS) {
      return `${at} frame rate is below ${String(MIN_SAFE_FPS)} fps`;
    }
    if (
      probe.video.avgFps <= 0 ||
      Math.abs(probe.video.fps - probe.video.avgFps) > VFR_TOLERANCE
    ) {
      return `${at} has variable frame rate`;
    }
    if (Math.abs(probe.video.fps - base.video.fps) > FPS_TOLERANCE) {
      return `${at} frame rate differs`;
    }
    if (
      probe.video.timeBase &&
      base.video?.timeBase &&
      probe.video.timeBase !== base.video.timeBase
    ) {
      return `${at} timebase differs`;
    }
    if (Math.abs(probe.video.startTimeSeconds ?? 0) > 0.05) {
      return `${at} has non-zero start time`;
    }
    if (Boolean(probe.audio) !== Boolean(base.audio)) {
      return `${at} audio track presence differs`;
    }
    if (
      probe.audio &&
      (probe.audio.codec !== "aac" ||
        probe.audio.sampleRate !== base.audio?.sampleRate ||
        probe.audio.channels !== base.audio.channels)
    ) {
      return `${at} audio format differs`;
    }
  }
  return null;
}

export function planVideoConcat(
  clips: readonly ConcatClipProbe[],
  reencodeOrOptions: boolean | VideoConcatOptions = false,
): VideoConcatPlan {
  const options: VideoConcatOptions =
    typeof reencodeOrOptions === "boolean"
      ? { reencode: reencodeOrOptions }
      : reencodeOrOptions;
  const requestedTransition =
    options.transition ?? VIDEO_CONCAT_DEFAULT_TRANSITION;
  const activeTransition: VideoConcatTransition =
    clips.length >= 2 ? requestedTransition : "none";
  const transitionDuration = clampTransitionDuration(
    options.transitionDuration ?? VIDEO_CONCAT_DEFAULT_TRANSITION_DURATION,
  );
  const forceReencode =
    options.reencode === true ||
    options.quality !== undefined ||
    options.crf !== undefined ||
    options.fps !== undefined ||
    activeTransition !== "none";
  const blocker =
    activeTransition !== "none"
      ? `transition requested (${activeTransition})`
      : forceReencode
        ? "re-encode requested"
        : copyBlocker(clips);
  if (blocker === null) {
    return { mode: "copy" };
  }
  const first = clips[0]?.probe;
  const { width, height } = first
    ? targetFrame(first)
    : { width: 1280, height: 720 };
  const fps = targetFps(first?.video ?? null, {
    quality: options.quality,
    fps: options.fps,
  });
  return {
    mode: "reencode",
    width,
    height,
    fps,
    withAudio: clips.some((clip) => clip.probe.audio !== null),
    transition: activeTransition,
    transitionDuration,
    reason: blocker,
  };
}

/** Concat-demuxer list file for a stream copy. */
export function buildConcatList(files: readonly string[]): string {
  return files
    .map((file) => `file '${file.replaceAll("'", String.raw`'\''`)}'`)
    .join("\n");
}

/** ffmpeg arguments for the stream-copy join of `listFile`. */
export function buildCopyArgs(listFile: string, output: string): string[] {
  return [
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    listFile,
    "-c",
    "copy",
    "-movflags",
    "+faststart",
    output,
  ];
}

/**
 * ffmpeg arguments for the re-encoded join: every clip is fitted into the
 * target frame (letterboxed, never stretched), normalized to one constant
 * frame rate and timebase before concat, and clips without sound get silence
 * of their own length so picture and sound stay in step.
 */
export function buildReencodeArgs(
  clips: readonly ConcatClipProbe[],
  plan: Extract<VideoConcatPlan, { mode: "reencode" }>,
  output: string,
  crfOrOptions?: number | { quality?: VideoConcatQuality; crf?: number },
): string[] {
  const encoding = resolveConcatEncodingOptions(
    typeof crfOrOptions === "number" ? { crf: crfOrOptions } : crfOrOptions,
  );
  const { width, height, fps, withAudio, transition, transitionDuration } =
    plan;
  const timescale = fps * 1000;
  const gopFrames = fps * encoding.keyframeSeconds;
  const keyintMin = encoding.stillImage ? gopFrames : fps;
  const x264Params = `open-gop=0:qpmin=${String(encoding.qpmin)}`;
  const inputs = clips.flatMap((clip) => ["-i", clip.file]);
  const clipDurations = clips.map((clip) =>
    effectiveClipDuration(clip, withAudio),
  );
  const boundaryDurations =
    transition !== "none"
      ? resolveBoundaryTransitionDurations(clipDurations, transitionDuration)
      : null;
  const useTransition = transition !== "none" && boundaryDurations !== null;
  const filters: string[] = [];
  const labels: string[] = [];
  for (const [index, clip] of clips.entries()) {
    const clipDur = clipDurations[index] ?? clip.probe.durationSeconds;
    const videoDur = clip.probe.video?.durationSeconds ?? 0;
    const audioDur = clip.probe.audio?.durationSeconds ?? 0;
    const videoPadSeconds =
      withAudio &&
      videoDur > 0 &&
      audioDur - videoDur > STREAM_DURATION_PAD_THRESHOLD_SECONDS
        ? audioDur - videoDur
        : 0;
    const audioWholeDur =
      withAudio &&
      audioDur > 0 &&
      videoDur - audioDur > STREAM_DURATION_PAD_THRESHOLD_SECONDS
        ? videoDur
        : 0;
    const videoPadFilter =
      videoPadSeconds > 0
        ? `,tpad=stop_mode=clone:stop_duration=${videoPadSeconds.toFixed(3)}`
        : "";
    filters.push(
      `[${String(index)}:v:0]setpts=PTS-STARTPTS,scale=${String(width)}:${String(height)}:force_original_aspect_ratio=decrease,` +
        `pad=${String(width)}:${String(height)}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=${String(fps)}${videoPadFilter},settb=1/${String(timescale)},format=yuv420p[v${String(index)}]`,
    );
    labels.push(`[v${String(index)}]`);
    if (withAudio) {
      const audioLengthFilter = useTransition
        ? `,apad=whole_dur=${clipDur.toFixed(3)},atrim=0:${clipDur.toFixed(3)}`
        : audioWholeDur > 0
          ? `,apad=whole_dur=${audioWholeDur.toFixed(3)}`
          : "";
      filters.push(
        clip.probe.audio
          ? `[${String(index)}:a:0]asetpts=PTS-STARTPTS,aresample=48000:async=1:first_pts=0,aformat=sample_fmts=fltp:channel_layouts=stereo${audioLengthFilter}[a${String(index)}]`
          : `aevalsrc=0:c=stereo:s=48000:d=${clipDur.toFixed(3)},aformat=sample_fmts=fltp:channel_layouts=stereo[a${String(index)}]`,
      );
      labels.push(`[a${String(index)}]`);
    }
  }
  if (transition !== "none" && boundaryDurations !== null) {
    const xfadeName = xfadeTransitionName(transition);
    let currentVideo = "[v0]";
    let currentAudio = "[a0]";
    let cumulativeDuration = clipDurations[0] ?? 0;
    for (let boundary = 0; boundary < clips.length - 1; boundary++) {
      const duration = boundaryDurations[boundary] ?? transitionDuration;
      const offset = Math.max(0, cumulativeDuration - duration);
      const isLast = boundary === clips.length - 2;
      const nextVideo = isLast ? "[vout]" : `[vx${String(boundary)}]`;
      filters.push(
        `${currentVideo}[v${String(boundary + 1)}]xfade=transition=${xfadeName}:duration=${duration.toFixed(3)}:offset=${offset.toFixed(3)}${nextVideo}`,
      );
      currentVideo = nextVideo;
      if (withAudio) {
        const nextAudio = isLast ? "[aout]" : `[ax${String(boundary)}]`;
        filters.push(
          `${currentAudio}[a${String(boundary + 1)}]acrossfade=d=${duration.toFixed(3)}:c1=tri:c2=tri${nextAudio}`,
        );
        currentAudio = nextAudio;
      }
      cumulativeDuration = offset + (clipDurations[boundary + 1] ?? 0);
    }
  } else {
    filters.push(
      `${labels.join("")}concat=n=${String(clips.length)}:v=1:a=${withAudio ? "1" : "0"}[vout]${withAudio ? "[aout]" : ""}`,
    );
  }
  return [
    ...inputs,
    "-filter_complex",
    filters.join(";"),
    "-map",
    "[vout]",
    ...(withAudio ? ["-map", "[aout]"] : []),
    "-c:v",
    "libx264",
    "-preset",
    encoding.preset,
    ...(encoding.stillImage ? ["-tune", "stillimage"] : []),
    "-crf",
    String(encoding.crf),
    ...(encoding.maxrateKbps !== null && encoding.bufsizeKbps !== null
      ? [
          "-maxrate",
          `${String(encoding.maxrateKbps)}k`,
          "-bufsize",
          `${String(encoding.bufsizeKbps)}k`,
        ]
      : []),
    "-pix_fmt",
    "yuv420p",
    "-fps_mode",
    "cfr",
    "-r",
    String(fps),
    "-video_track_timescale",
    String(timescale),
    "-g",
    String(gopFrames),
    "-keyint_min",
    String(keyintMin),
    ...(encoding.stillImage ? ["-sc_threshold", "0", "-bf", "0"] : []),
    "-x264-params",
    x264Params,
    ...(withAudio
      ? [
          "-c:a",
          "aac",
          "-ar",
          "48000",
          "-ac",
          "2",
          "-b:a",
          `${String(encoding.audioBitrateKbps)}k`,
        ]
      : []),
    "-movflags",
    "+faststart",
    output,
  ];
}
