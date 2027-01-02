/**
 * Video Frame Repository
 * Saves one frame of the caller's own video as an image with ffmpeg on this
 * server (no provider): the first frame, the last frame (the start frame for
 * the next clip) or the frame at a timestamp. Stored like any generated
 * image, so it works as a generate_video start frame. Charges nothing.
 */

import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import {
  type FfmpegRunResult,
  probeMedia,
  withFfmpegWorkspace,
} from "../shared/ffmpeg";
import {
  DEFAULT_IMAGE_OUTPUT_FORMAT,
  IMAGE_OUTPUT_MIME,
} from "../shared/image-format";
import { encodeImage, openImage } from "../shared/image-ops";
import { collectMediaFailure } from "../shared/media-generation";
import {
  type MediaToolTiming,
  recordMediaToolTiming,
} from "../shared/media-tool-timing";
import { loadOwnMediaFile, storeOwnToolMedia } from "../shared/own-media-file";
import { VIDEO_FRAME_ALIAS, VIDEO_FRAME_MAX_BYTES } from "./constants";
import type {
  VideoFramePostRequestOutput,
  VideoFramePostResponseOutput,
} from "./definition";
import type { VideoFrameT } from "./i18n";
import {
  buildFrameArgs,
  formatFrameTimestamp,
  parseFrameTimestamp,
  planVideoFrame,
} from "./plan";

const BYTES_PER_MB = 1024 * 1024;
const LOG_TAG = "[VideoFrame]";
const FRAME_FILE = "frame.png";

function ffmpegFailure(
  run: Extract<FfmpegRunResult, { ok: false }>,
  t: VideoFrameT,
  logger: EndpointLogger,
  step: string,
): ErrorResponseType {
  if (run.reason === "missing-binary") {
    logger.error(`${LOG_TAG} ffmpeg is not installed on this server`, {
      step,
    });
    return fail({
      message: t("post.errors.ffmpegMissing"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
  logger.error(`${LOG_TAG} ffmpeg failed`, {
    step,
    reason: run.reason,
    exitCode: run.exitCode,
    stderrTail: run.stderrTail,
  });
  return fail({
    message: t("post.errors.extractFailed"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}

export class VideoFrameRepository {
  static async extract(
    data: VideoFramePostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: VideoFrameT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<VideoFramePostResponseOutput>> {
    const timestampSeconds =
      data.timestamp === undefined
        ? undefined
        : (parseFrameTimestamp(data.timestamp) ?? undefined);
    if (data.timestamp !== undefined && timestampSeconds === undefined) {
      return fail({
        message: t("post.errors.badTimestamp", { timestamp: data.timestamp }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (data.position === "timestamp" && timestampSeconds === undefined) {
      return fail({
        message: t("post.errors.timestampMissing"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const timing: Extract<MediaToolTiming, { tool: typeof VIDEO_FRAME_ALIAS }> =
      {
        tool: VIDEO_FRAME_ALIAS,
      };
    recordMediaToolTiming(toolExecutionContext, () => ({
      ...timing,
    }));
    const loadStartedAt = performance.now();
    const loadedMissing = collectMediaFailure();
    const loaded = await loadOwnMediaFile({
      url: data.videoUrl,
      position: 1,
      user,
      locale,
      logger,
      logTag: LOG_TAG,
      publicUrl: {
        maxBytes: VIDEO_FRAME_MAX_BYTES,
        fetchImpl: createFixtureFetch(toolExecutionContext, logger),
      },
      onFailure: loadedMissing.onFailure,
    });
    timing.loadMs = Math.round(performance.now() - loadStartedAt);
    if (!loaded) {
      return loadedMissing.refusal(
        fail({
          message: loadedMissing.withHint(
            t("post.errors.videoUnavailable"),
            locale,
          ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "video-frame-source-unavailable",
      );
    }
    timing.sourceBytes = loaded.bytes.length;
    if (loaded.bytes.length > VIDEO_FRAME_MAX_BYTES) {
      return fail({
        message: t("post.errors.tooLarge", {
          limit: Math.round(VIDEO_FRAME_MAX_BYTES / BYTES_PER_MB),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const workspaceRequestedAt = performance.now();
    const frame = await withFfmpegWorkspace(
      logger,
      async (
        workspace,
      ): Promise<
        ResponseType<{
          png: Buffer;
          seconds: number;
          durationSeconds: number;
        }>
      > => {
        const probeStartedAt = performance.now();
        timing.workspaceWaitMs = Math.round(
          probeStartedAt - workspaceRequestedAt,
        );
        const input = await workspace.writeInput("source.media", loaded.bytes);
        const probed = await probeMedia(input, logger);
        timing.probeMs = Math.round(performance.now() - probeStartedAt);
        if (!probed.probe) {
          if (
            !probed.failure.ok &&
            probed.failure.reason === "missing-binary"
          ) {
            return ffmpegFailure(probed.failure, t, logger, "probe");
          }
          return fail({
            message: t("post.errors.notVideo"),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
          });
        }
        const video = probed.probe.video;
        if (!video) {
          return fail({
            message: t("post.errors.notVideo"),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
          });
        }
        const durationSeconds =
          video.durationSeconds > 0
            ? video.durationSeconds
            : probed.probe.durationSeconds;
        const plan = planVideoFrame({
          position: data.position,
          timestampSeconds,
          durationSeconds,
          fps: video.avgFps > 0 ? video.avgFps : video.fps,
        });
        if (!plan) {
          return withRouteFailureSource(
            fail({
              message: t("post.errors.pastEnd", {
                timestamp: formatFrameTimestamp(timestampSeconds ?? 0),
                duration: formatFrameTimestamp(durationSeconds),
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            }),
            "handler-result",
            "video-frame-timestamp-past-end",
          );
        }
        const encodeStartedAt = performance.now();
        const run = await workspace.ffmpeg(
          buildFrameArgs(plan, input, workspace.file(FRAME_FILE)),
        );
        timing.encodeMs = Math.round(performance.now() - encodeStartedAt);
        if (!run.ok) {
          return ffmpegFailure(run, t, logger, plan.kind);
        }
        const outputStartedAt = performance.now();
        const png = await workspace.readOutput(FRAME_FILE).catch(() => null);
        timing.outputMs = Math.round(performance.now() - outputStartedAt);
        if (!png || png.length === 0) {
          logger.error(`${LOG_TAG} ffmpeg wrote no frame`, {
            plan: plan.kind,
            seconds: plan.seconds,
            durationSeconds,
          });
          return fail({
            message: t("post.errors.extractFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        return success({ png, seconds: plan.seconds, durationSeconds });
      },
    );
    if (!frame.success) {
      return frame;
    }

    const format = data.format ?? DEFAULT_IMAGE_OUTPUT_FORMAT;
    const outputStartedAt = performance.now();
    const encoded = await encodeImage(await openImage(frame.data.png), format);
    timing.outputMs =
      (timing.outputMs ?? 0) + Math.round(performance.now() - outputStartedAt);
    const storeStartedAt = performance.now();
    const imageUrl = await storeOwnToolMedia({
      bytes: encoded.bytes,
      filename: `video-frame-${Date.now()}.${format}`,
      mimeType: IMAGE_OUTPUT_MIME[format],
      user,
      toolExecutionContext,
      logger,
      logTag: LOG_TAG,
    });
    timing.storeMs = Math.round(performance.now() - storeStartedAt);
    if (!imageUrl) {
      return fail({
        message: t("post.errors.storeFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const timestamp = Math.round(frame.data.seconds * 100) / 100;
    const videoDurationSeconds =
      Math.round(frame.data.durationSeconds * 100) / 100;
    logger.debug(`${LOG_TAG} Frame saved`, {
      timestamp,
      videoDurationSeconds,
      width: encoded.width,
      height: encoded.height,
      format,
    });
    return success({
      imageUrl,
      timestampSeconds: timestamp,
      videoDurationSeconds,
      width: encoded.width,
      height: encoded.height,
    });
  }
}
