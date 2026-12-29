/**
 * Video + Audio mux planning: combine a video clip with an audio track into
 * an MP4 (H.264 + 48 kHz stereo AAC), stream-copying clean H.264 video and
 * replacing or mixing audio with volume and trim/loop control. Pure, no I/O.
 */

import type { MediaProbe } from "../shared/ffmpeg";
import {
  DEFAULT_VIDEO_AUDIO_MUX_FIT,
  DEFAULT_VIDEO_AUDIO_MUX_MODE,
  VIDEO_AUDIO_MUX_MAX_DIMENSION,
  type VideoAudioMuxFit,
  type VideoAudioMuxMode,
} from "./constants";

const MIN_SAFE_FPS = 5;
const DEFAULT_FPS = 30;
const MAX_FPS = 60;
const LOOP_SLACK_SECONDS = 0.05;

export interface VideoAudioMuxPlan {
  videoDurationSeconds: number;
  width: number;
  height: number;
  fps: number;
  reencodeVideo: boolean;
  audioMode: VideoAudioMuxMode;
  mixedExistingAudio: boolean;
  audioVolume: number;
  videoAudioVolume: number;
  audioFit: VideoAudioMuxFit;
  loopAudioInput: boolean;
}

function even(value: number): number {
  return Math.max(2, Math.floor(value / 2) * 2);
}

function targetFrame(
  width: number,
  height: number,
): { width: number; height: number } {
  const scale = Math.min(
    1,
    VIDEO_AUDIO_MUX_MAX_DIMENSION / Math.max(width, height),
  );
  return { width: even(width * scale), height: even(height * scale) };
}

function targetFps(video: NonNullable<MediaProbe["video"]>): number {
  const candidate = video.avgFps > 0 ? video.avgFps : video.fps;
  const rounded = Math.round(candidate);
  if (rounded < MIN_SAFE_FPS) {
    return DEFAULT_FPS;
  }
  return Math.min(MAX_FPS, rounded);
}

function canCopyVideo(
  probe: MediaProbe,
  video: NonNullable<MediaProbe["video"]>,
): boolean {
  return (
    probe.formatName.includes("mp4") &&
    video.codec === "h264" &&
    video.pixelFormat === "yuv420p" &&
    video.width % 2 === 0 &&
    video.height % 2 === 0
  );
}

export function planVideoAudioMux(params: {
  videoProbe: MediaProbe;
  audioProbe: MediaProbe;
  audioMode?: VideoAudioMuxMode;
  audioVolume?: number;
  videoAudioVolume?: number;
  audioFit?: VideoAudioMuxFit;
}): VideoAudioMuxPlan {
  const { videoProbe, audioProbe } = params;
  const video = videoProbe.video;
  const videoDurationSeconds =
    video && video.durationSeconds > 0
      ? video.durationSeconds
      : videoProbe.durationSeconds;
  const audioDurationSeconds =
    audioProbe.audio && audioProbe.audio.durationSeconds > 0
      ? audioProbe.audio.durationSeconds
      : audioProbe.durationSeconds;

  const requestedMode = params.audioMode ?? DEFAULT_VIDEO_AUDIO_MUX_MODE;
  const mixedExistingAudio =
    requestedMode === "mix" && videoProbe.audio !== null;
  const audioMode: VideoAudioMuxMode = mixedExistingAudio ? "mix" : "replace";
  const audioFit = params.audioFit ?? DEFAULT_VIDEO_AUDIO_MUX_FIT;
  const audioVolume = params.audioVolume ?? 1;
  const videoAudioVolume = params.videoAudioVolume ?? 1;

  const copyVideo = video ? canCopyVideo(videoProbe, video) : false;
  const frame = video
    ? copyVideo
      ? { width: video.width, height: video.height }
      : targetFrame(video.width, video.height)
    : { width: 1280, height: 720 };
  const fps = video ? targetFps(video) : DEFAULT_FPS;

  return {
    videoDurationSeconds,
    width: frame.width,
    height: frame.height,
    fps,
    reencodeVideo: !copyVideo,
    audioMode,
    mixedExistingAudio,
    audioVolume,
    videoAudioVolume,
    audioFit,
    loopAudioInput:
      audioFit === "loop" &&
      audioDurationSeconds > 0 &&
      audioDurationSeconds < videoDurationSeconds - LOOP_SLACK_SECONDS,
  };
}

export function buildVideoAudioMuxArgs(params: {
  videoFile: string;
  audioFile: string;
  outputFile: string;
  plan: VideoAudioMuxPlan;
}): string[] {
  const { videoFile, audioFile, outputFile, plan } = params;
  const dur = plan.videoDurationSeconds.toFixed(3);
  const audioGain = plan.audioVolume.toFixed(3);
  const videoGain = plan.videoAudioVolume.toFixed(3);
  const timescale = plan.fps * 1000;

  const filters: string[] = [];
  if (plan.reencodeVideo) {
    filters.push(
      `[0:v:0]setpts=PTS-STARTPTS,scale=${String(plan.width)}:${String(plan.height)},setsar=1,fps=${String(plan.fps)},settb=1/${String(timescale)},format=yuv420p[vout]`,
    );
  }
  const addedAudioChain =
    `[1:a:0]asetpts=PTS-STARTPTS,aresample=48000:async=1:first_pts=0,` +
    `aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${audioGain},` +
    `apad=whole_dur=${dur},atrim=0:${dur}`;

  if (plan.mixedExistingAudio) {
    const videoAudioChain =
      `[0:a:0]asetpts=PTS-STARTPTS,aresample=48000:async=1:first_pts=0,` +
      `aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${videoGain},` +
      `apad=whole_dur=${dur},atrim=0:${dur}[va]`;
    filters.push(videoAudioChain);
    filters.push(`${addedAudioChain}[aa]`);
    filters.push(
      "[va][aa]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.98[aout]",
    );
  } else {
    filters.push(`${addedAudioChain}[aout]`);
  }

  return [
    "-i",
    videoFile,
    ...(plan.loopAudioInput ? ["-stream_loop", "-1"] : []),
    "-i",
    audioFile,
    "-filter_complex",
    filters.join(";"),
    "-map",
    plan.reencodeVideo ? "[vout]" : "0:v:0",
    "-map",
    "[aout]",
    ...(plan.reencodeVideo
      ? [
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
          String(plan.fps * 2),
          "-keyint_min",
          String(plan.fps),
          "-x264-params",
          "open-gop=0",
        ]
      : ["-c:v", "copy"]),
    "-c:a",
    "aac",
    "-ar",
    "48000",
    "-ac",
    "2",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    outputFile,
  ];
}
