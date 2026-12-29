/**
 * Still frames of a video for image vision models.
 *
 * Every video-capable vision route we can send video to is a mainstream
 * model behind provider moderation (prod 2026-12-18 Gq0FSzaO2QXSvLfs:
 * qwen-3.8-flash blocked by the content filter, mimo-v2.6-flash refused, the
 * user got no description). Image vision has uncensored routes, so a refused
 * video is described from evenly spaced frames instead.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import { probeMedia, withFfmpegWorkspace } from "../shared/ffmpeg";

/** Enough frames to follow a short clip, few enough for one vision request. */
export const VIDEO_FRAME_COUNT = 6;

/** Longest side of a frame; vision models downscale larger images anyway. */
const FRAME_MAX_DIMENSION = 768;

export interface VideoFrame {
  /** Position in the video, seconds from the start. */
  atSeconds: number;
  bytes: Buffer;
  mimeType: "image/jpeg";
}

export type VideoFramesResult =
  | { ok: true; frames: VideoFrame[]; durationSeconds: number }
  | {
      ok: false;
      reason: "unreadable" | "no-picture" | "extract-failed" | "cancelled";
      detail?: string;
    };

/** Evenly spaced sample points, each in the middle of its segment. */
export function frameTimestamps(
  durationSeconds: number,
  count: number = VIDEO_FRAME_COUNT,
): number[] {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return [0];
  }
  return [...Array(count).keys()].map(
    (index) =>
      Math.round(((durationSeconds * (index + 0.5)) / count) * 1000) / 1000,
  );
}

export function extractVideoFrames(
  videoBytes: Buffer,
  logger: EndpointLogger,
  signal?: AbortSignal,
  onProgress?: (phase: string) => void,
): Promise<VideoFramesResult> {
  const cancelled: VideoFramesResult = {
    ok: false,
    reason: "cancelled",
  };
  onProgress?.("video-frames-queued");
  return withFfmpegWorkspace<VideoFramesResult>(
    logger,
    async (workspace) => {
      onProgress?.("video-frames-probe");
      const inputPath = await workspace.writeInput("input.media", videoBytes);
      const probed = await probeMedia(inputPath, logger, signal);
      if (signal?.aborted) {
        return cancelled;
      }
      if (!probed.probe) {
        return {
          ok: false,
          reason: "unreadable",
          detail: probed.failure.ok ? undefined : probed.failure.reason,
        };
      }
      const { video } = probed.probe;
      if (!video) {
        return { ok: false, reason: "no-picture" };
      }
      const durationSeconds =
        video.durationSeconds > 0
          ? video.durationSeconds
          : probed.probe.durationSeconds;
      const frames: VideoFrame[] = [];
      for (const [index, atSeconds] of frameTimestamps(
        durationSeconds,
      ).entries()) {
        const name = `frame-${index}.jpg`;
        onProgress?.("video-frame-extraction");
        const run = await workspace.ffmpeg(
          [
            "-ss",
            String(atSeconds),
            "-i",
            inputPath,
            "-frames:v",
            "1",
            "-vf",
            `scale='min(${FRAME_MAX_DIMENSION},iw)':'min(${FRAME_MAX_DIMENSION},ih)':force_original_aspect_ratio=decrease`,
            "-q:v",
            "4",
            workspace.file(name),
          ],
          onProgress && {
            onProgress: (): void => onProgress("video-frame-extraction"),
          },
        );
        if (signal?.aborted) {
          return cancelled;
        }
        if (!run.ok) {
          // A seek past the last decodable frame (a duration the container
          // over-reports) leaves the frames before it usable.
          logger.debug("[DescribeVideo] Frame extraction stopped", {
            atSeconds,
            reason: run.reason,
            exitCode: run.exitCode,
          });
          continue;
        }
        const bytes = await workspace.readOutput(name).catch(() => null);
        if (bytes && bytes.byteLength > 0) {
          frames.push({ atSeconds, bytes, mimeType: "image/jpeg" });
        }
      }
      return frames.length > 0
        ? { ok: true, frames, durationSeconds }
        : { ok: false, reason: "extract-failed" };
    },
    { signal, cancelled: () => cancelled },
  );
}
