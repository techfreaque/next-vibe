/**
 * How to join probed clips: stream copy when every clip already matches
 * (same codecs, resolution, pixel format, frame rate and audio layout, all
 * MP4), otherwise one re-encode to the first clip's frame (H.264 + AAC).
 * Pure: builds the ffmpeg arguments, runs nothing.
 */

import type { MediaProbe } from "../shared/ffmpeg";
import { VIDEO_CONCAT_MAX_DIMENSION } from "./constants";

export interface ConcatClipProbe {
  /** Workspace path of the clip. */
  file: string;
  probe: MediaProbe;
}

export type VideoConcatPlan =
  | { mode: "copy" }
  | {
      mode: "reencode";
      width: number;
      height: number;
      fps: number;
      withAudio: boolean;
      /** Why stream copy was not possible (for logs). */
      reason: string;
    };

const FPS_TOLERANCE = 0.01;
const VFR_TOLERANCE = 0.5;
const MIN_FPS = 24;
const DEFAULT_FPS = 30;
const MAX_FPS = 60;
export const CONCAT_KEYFRAME_SECONDS = 2;
const STREAM_DURATION_PAD_THRESHOLD_SECONDS = 0.05;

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
 * Target constant frame rate for a re-encoded join. Prefers avgFps so VFR
 * containers with inflated r_frame_rate values do not overshoot, and lifts
 * low/still frame rates (< 24 fps) to DEFAULT_FPS so mobile decoders never
 * inherit irregular or sparse timing.
 */
function targetFps(video: MediaProbe["video"]): number {
  if (!video) {
    return DEFAULT_FPS;
  }
  const candidate = video.avgFps > 0 ? video.avgFps : video.fps;
  const rounded = Math.round(candidate);
  if (rounded < MIN_FPS) {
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
    if (Math.round(probe.video.fps) < MIN_FPS) {
      return `${at} frame rate is below ${String(MIN_FPS)} fps`;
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
  reencode = false,
): VideoConcatPlan {
  const blocker = reencode ? "re-encode requested" : copyBlocker(clips);
  if (blocker === null) {
    return { mode: "copy" };
  }
  const first = clips[0]?.probe;
  const { width, height } = first
    ? targetFrame(first)
    : { width: 1280, height: 720 };
  const fps = targetFps(first?.video ?? null);
  return {
    mode: "reencode",
    width,
    height,
    fps,
    withAudio: clips.some((clip) => clip.probe.audio !== null),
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
  crf = 23,
): string[] {
  const { width, height, fps, withAudio } = plan;
  const timescale = fps * 1000;
  const gopFrames = fps * CONCAT_KEYFRAME_SECONDS;
  const inputs = clips.flatMap((clip) => ["-i", clip.file]);
  const filters: string[] = [];
  const labels: string[] = [];
  for (const [index, clip] of clips.entries()) {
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
      const audioPadFilter =
        audioWholeDur > 0 ? `,apad=whole_dur=${audioWholeDur.toFixed(3)}` : "";
      filters.push(
        clip.probe.audio
          ? `[${String(index)}:a:0]asetpts=PTS-STARTPTS,aresample=48000:async=1:first_pts=0,aformat=sample_fmts=fltp:channel_layouts=stereo${audioPadFilter}[a${String(index)}]`
          : `aevalsrc=0:c=stereo:s=48000:d=${clip.probe.durationSeconds.toFixed(3)},aformat=sample_fmts=fltp:channel_layouts=stereo[a${String(index)}]`,
      );
      labels.push(`[a${String(index)}]`);
    }
  }
  filters.push(
    `${labels.join("")}concat=n=${String(clips.length)}:v=1:a=${withAudio ? "1" : "0"}[vout]${withAudio ? "[aout]" : ""}`,
  );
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
    "veryfast",
    "-crf",
    String(crf),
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
    String(fps),
    "-x264-params",
    "open-gop=0",
    ...(withAudio
      ? ["-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "192k"]
      : []),
    "-movflags",
    "+faststart",
    output,
  ];
}
