/**
 * Video frame planning: parse the requested timestamp and build the ffmpeg
 * arguments that write exactly one PNG frame. Pure functions, no I/O.
 */

import {
  DEFAULT_VIDEO_FRAME_POSITION,
  VIDEO_FRAME_TIMESTAMP_PATTERN,
  type VideoFramePosition,
} from "./constants";

/** Seconds from "14.9", "0:14.9", "0:14,9" or "1:02:03.5"; null = unreadable. */
export function parseFrameTimestamp(value: string): number | null {
  const match = VIDEO_FRAME_TIMESTAMP_PATTERN.exec(value);
  if (!match) {
    return null;
  }
  const hours = Number(match[1] ?? "0");
  const minutes = Number(match[2] ?? "0");
  const seconds = Number((match[3] ?? "").replace(",", "."));
  if (match[2] !== undefined && seconds >= 60) {
    return null;
  }
  if (match[1] !== undefined && minutes >= 60) {
    return null;
  }
  const total = hours * 3600 + minutes * 60 + seconds;
  return Number.isFinite(total) ? total : null;
}

/**
 * "m:ss.s" for messages and the widget (14.96 -> "0:14.9"). Tenths are cut,
 * never rounded up: a last frame at 3.96 s of a 4 s clip reads "0:03.9".
 */
export function formatFrameTimestamp(seconds: number): string {
  const rounded = Math.max(0, Math.floor(seconds * 10 + 1e-6) / 10);
  const minutes = Math.floor(rounded / 60);
  const rest = rounded - minutes * 60;
  const [whole, tenth] = rest.toFixed(1).split(".");
  return `${String(minutes)}:${(whole ?? "0").padStart(2, "0")}.${tenth ?? "0"}`;
}

export type FramePlan =
  | { kind: "first"; seconds: 0 }
  | { kind: "last"; seconds: number }
  | { kind: "at"; seconds: number };

/**
 * What to extract. A timestamp inside the last frame's span (or at the very
 * end) reads the last frame: seeking there finds no frame to decode.
 * null = the timestamp lies past the end of the video.
 */
export function planVideoFrame(params: {
  position: VideoFramePosition | undefined;
  timestampSeconds: number | undefined;
  durationSeconds: number;
  fps: number;
}): FramePlan | null {
  const { durationSeconds, timestampSeconds } = params;
  const frameSpan = params.fps > 0 ? 1 / params.fps : 0.04;
  const lastFrameAt = Math.max(0, durationSeconds - frameSpan);
  const position =
    params.position ??
    (timestampSeconds !== undefined
      ? "timestamp"
      : DEFAULT_VIDEO_FRAME_POSITION);
  if (position === "first") {
    return { kind: "first", seconds: 0 };
  }
  if (position === "last" || timestampSeconds === undefined) {
    return { kind: "last", seconds: lastFrameAt };
  }
  if (timestampSeconds > durationSeconds + 0.001) {
    return null;
  }
  if (timestampSeconds >= lastFrameAt) {
    return { kind: "last", seconds: lastFrameAt };
  }
  return { kind: "at", seconds: timestampSeconds };
}

/** ffmpeg arguments writing the planned frame as one PNG to `output`. */
export function buildFrameArgs(
  plan: FramePlan,
  input: string,
  output: string,
): string[] {
  const singleImage = ["-an", "-update", "1", "-c:v", "png", output];
  if (plan.kind === "first") {
    return ["-i", input, "-frames:v", "1", ...singleImage];
  }
  if (plan.kind === "at") {
    return [
      "-ss",
      plan.seconds.toFixed(3),
      "-i",
      input,
      "-frames:v",
      "1",
      ...singleImage,
    ];
  }
  // Decode the final second and keep overwriting: the file ends as the last
  // decoded frame, whatever the container's duration claims.
  return ["-sseof", "-1", "-i", input, ...singleImage];
}
