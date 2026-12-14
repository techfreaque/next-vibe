/**
 * ffmpeg arguments for a still image + audio MP4. Pure: runs nothing.
 *
 * Encode two closed 2-second GOPs (4 seconds) of the still image at 25 fps
 * CFR so Android hardware decoders (ExoPlayer/MediaCodec) get normal frame
 * cadence, regular keyframes every 2 s, alternating idr_pic_id values and
 * tight audio/video interleaving. Stream-copy that segment over the 48 kHz
 * stereo AAC audio so picture encoding stays independent of audio duration.
 */

import { IMAGE_AUDIO_VIDEO_MAX_DIMENSION } from "./constants";

export const STILL_FPS = 25;
export const STILL_KEYFRAME_SECONDS = 2;
const STILL_SEGMENT_GOPS = 2;
const STILL_VIDEO_TIMESCALE = STILL_FPS * 1000;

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
}): string[] {
  const { image, output, width, height } = params;
  const keyframeFrames = String(STILL_FPS * STILL_KEYFRAME_SECONDS);
  const segmentFrames = String(
    STILL_FPS * STILL_KEYFRAME_SECONDS * STILL_SEGMENT_GOPS,
  );
  return [
    "-framerate",
    String(STILL_FPS),
    "-i",
    image,
    "-an",
    "-vf",
    `scale=${String(width)}:${String(height)},setsar=1,format=yuv420p,loop=loop=-1:size=1,fps=${String(STILL_FPS)}`,
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-tune",
    "stillimage",
    "-g",
    keyframeFrames,
    "-keyint_min",
    keyframeFrames,
    "-sc_threshold",
    "0",
    "-x264-params",
    "open-gop=0",
    "-bf",
    "0",
    "-fps_mode",
    "cfr",
    "-r",
    String(STILL_FPS),
    "-video_track_timescale",
    String(STILL_VIDEO_TIMESCALE),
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
}): string[] {
  const { video, audio, output, durationSeconds } = params;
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
    "192k",
    "-t",
    duration,
    "-shortest",
    "-movflags",
    "+faststart",
    output,
  ];
}
