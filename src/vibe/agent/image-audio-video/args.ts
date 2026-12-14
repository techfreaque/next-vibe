/**
 * ffmpeg arguments for a still image + audio MP4. Pure: runs nothing.
 *
 * Encode two closed GOPs of the still image at CFR so mobile hardware
 * decoders (Android ExoPlayer/MediaCodec) get steady frame cadence, regular
 * keyframes, alternating idr_pic_id values and tight audio/video
 * interleaving. Stream-copy that short segment over 48 kHz stereo AAC audio
 * so picture encoding stays fast and independent of audio duration.
 *
 * Default preset ("compact") keeps an 18-minute 1080p still-image video track
 * well under 15 MB (typically 2-12 MB depending on image detail) by pairing
 * 10 fps CFR and 5 s closed GOPs with -tune stillimage, a qpmin floor that
 * stops x264's zero-motion ratecontrol from dropping QP into near-lossless
 * territory, and a VBV cap sized to one GOP window.
 */

import {
  IMAGE_AUDIO_VIDEO_MAX_DIMENSION,
  type ImageAudioVideoQuality,
} from "./constants";

export interface StillQualityPreset {
  readonly fps: number;
  readonly keyframeSeconds: number;
  readonly crf: number;
  readonly preset: "medium";
  readonly maxrateKbps: number;
  readonly bufsizeKbps: number;
  readonly audioBitrateKbps: number;
}

export const STILL_DEFAULT_QUALITY: ImageAudioVideoQuality = "compact";

export const STILL_QUALITY_PRESETS: Readonly<
  Record<ImageAudioVideoQuality, StillQualityPreset>
> = {
  compact: {
    fps: 10,
    keyframeSeconds: 5,
    crf: 30,
    preset: "medium",
    maxrateKbps: 80,
    bufsizeKbps: 400,
    audioBitrateKbps: 128,
  },
  balanced: {
    fps: 12,
    keyframeSeconds: 4,
    crf: 26,
    preset: "medium",
    maxrateKbps: 180,
    bufsizeKbps: 720,
    audioBitrateKbps: 160,
  },
  high: {
    fps: 25,
    keyframeSeconds: 2,
    crf: 22,
    preset: "medium",
    maxrateKbps: 400,
    bufsizeKbps: 800,
    audioBitrateKbps: 192,
  },
};

export const STILL_FPS = STILL_QUALITY_PRESETS[STILL_DEFAULT_QUALITY].fps;
export const STILL_KEYFRAME_SECONDS =
  STILL_QUALITY_PRESETS[STILL_DEFAULT_QUALITY].keyframeSeconds;
export const STILL_AUDIO_BITRATE_KBPS =
  STILL_QUALITY_PRESETS[STILL_DEFAULT_QUALITY].audioBitrateKbps;

const STILL_SEGMENT_GOPS = 2;

export interface ResolvedStillEncodingOptions {
  quality: ImageAudioVideoQuality;
  fps: number;
  keyframeSeconds: number;
  crf: number;
  qpmin: number;
  preset: StillQualityPreset["preset"];
  maxrateKbps: number | null;
  bufsizeKbps: number | null;
  audioBitrateKbps: number;
}

export function resolveStillEncodingOptions(options?: {
  quality?: ImageAudioVideoQuality;
  crf?: number;
  fps?: number;
}): ResolvedStillEncodingOptions {
  const quality = options?.quality ?? STILL_DEFAULT_QUALITY;
  const presetConfig = STILL_QUALITY_PRESETS[quality];
  const fps = options?.fps ?? presetConfig.fps;
  const crf = options?.crf ?? presetConfig.crf;
  // Prevent x264's complexity-based CRF ratecontrol from plunging I-frame QP
  // 8-12 points below CRF on zero-motion frames.
  const qpmin = Math.max(0, crf - 2);
  // Keep the preset's VBV bitrate cap unless the caller explicitly requested a
  // lower (higher-quality) CRF than the preset default.
  const applyVbvCap =
    options?.crf === undefined || options.crf >= presetConfig.crf;
  return {
    quality,
    fps,
    keyframeSeconds: presetConfig.keyframeSeconds,
    crf,
    qpmin,
    preset: presetConfig.preset,
    maxrateKbps: applyVbvCap ? presetConfig.maxrateKbps : null,
    bufsizeKbps: applyVbvCap ? presetConfig.bufsizeKbps : null,
    audioBitrateKbps: presetConfig.audioBitrateKbps,
  };
}

/** Output frame size for an image: fitted into the cap, even sides. */
export function stillFrameSize(
  width: number,
  height: number,
): { width: number; height: number } {
  const scale = Math.min(
    1,
    IMAGE_AUDIO_VIDEO_MAX_DIMENSION / Math.max(width, height),
  );
  const even = (value: number): number =>
    Math.max(2, Math.floor((value * scale) / 2) * 2);
  return { width: even(width), height: even(height) };
}

export function buildStillVideoArgs(params: {
  image: string;
  output: string;
  width: number;
  height: number;
  encoding?: ResolvedStillEncodingOptions;
}): string[] {
  const { image, output, width, height } = params;
  const encoding = params.encoding ?? resolveStillEncodingOptions();
  const keyframeFrames = String(encoding.fps * encoding.keyframeSeconds);
  const segmentFrames = String(
    encoding.fps * encoding.keyframeSeconds * STILL_SEGMENT_GOPS,
  );
  const timescale = String(encoding.fps * 1000);
  const x264Params = `open-gop=0:qpmin=${String(encoding.qpmin)}`;
  return [
    "-framerate",
    String(encoding.fps),
    "-i",
    image,
    "-an",
    "-vf",
    `scale=${String(width)}:${String(height)},setsar=1,format=yuv420p,loop=loop=-1:size=1,fps=${String(encoding.fps)}`,
    "-c:v",
    "libx264",
    "-preset",
    encoding.preset,
    "-tune",
    "stillimage",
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
    "-g",
    keyframeFrames,
    "-keyint_min",
    keyframeFrames,
    "-sc_threshold",
    "0",
    "-x264-params",
    x264Params,
    "-bf",
    "0",
    "-fps_mode",
    "cfr",
    "-r",
    String(encoding.fps),
    "-video_track_timescale",
    timescale,
    "-frames:v",
    segmentFrames,
    "-pix_fmt",
    "yuv420p",
    output,
  ];
}

export function buildImageAudioArgs(params: {
  video: string;
  audio: string;
  output: string;
  durationSeconds: number;
  audioBitrateKbps?: number;
}): string[] {
  const {
    video,
    audio,
    output,
    durationSeconds,
    audioBitrateKbps = STILL_AUDIO_BITRATE_KBPS,
  } = params;
  const duration = durationSeconds.toFixed(3);
  return [
    "-stream_loop",
    "-1",
    "-i",
    video,
    "-i",
    audio,
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-c:v",
    "copy",
    "-af",
    "asetpts=PTS-STARTPTS",
    "-c:a",
    "aac",
    "-ar",
    "48000",
    "-ac",
    "2",
    "-b:a",
    `${String(audioBitrateKbps)}k`,
    "-t",
    duration,
    "-shortest",
    "-movflags",
    "+faststart",
    output,
  ];
}
