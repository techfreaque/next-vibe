/**
 * Video Trim Repository
 * Cuts one of the caller's own videos to millisecond-accurate startMs..endMs
 * bounds using ffmpeg on this server: stream copy when exact on keyframes,
 * frame-accurate H.264 + AAC re-encode otherwise. Stored like any generated
 * media, charges nothing.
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
import type { EndpointLogger } from "next-vibe/logger/types";

import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import {
  type FfmpegRunResult,
  isStillImageProbe,
  probeKeyframeTimes,
  probeMedia,
  withFfmpegWorkspace,
} from "../shared/ffmpeg";
import { collectMediaFailure } from "../shared/media-generation";
import { recordMediaToolTiming } from "../shared/media-tool-timing";
import { loadOwnMediaFile, storeOwnToolMedia } from "../shared/own-media-file";
import { VIDEO_TRIM_MAX_BYTES, VIDEO_TRIM_MAX_SECONDS } from "./constants";
import type {
  VideoTrimPostRequestOutput,
  VideoTrimPostResponseOutput,
} from "./definition";
import type { VideoTrimT } from "./i18n";
import { buildTrimArgs, formatTrimMs, planVideoTrim } from "./plan";

export class VideoTrimRepository {
  private static readonly BYTES_PER_MB = 1024 * 1024;
  private static readonly LOG_TAG = "[VideoTrim]";

  private static encodeFailure(
    run: Extract<FfmpegRunResult, { ok: false }>,
    t: VideoTrimT,
    logger: EndpointLogger,
    step: string,
  ): ErrorResponseType {
    if (run.reason === "missing-binary") {
      logger.error(
        `${VideoTrimRepository.LOG_TAG} ffmpeg is not installed on this server`,
        { step },
      );
      return fail({
        message: t("post.errors.ffmpegMissing"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    logger.error(`${VideoTrimRepository.LOG_TAG} ffmpeg failed`, {
      step,
      reason: run.reason,
      exitCode: run.exitCode,
      stderrTail: run.stderrTail,
    });
    return fail({
      message: t("post.errors.trimFailed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  static async trim(
    data: VideoTrimPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: VideoTrimT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<VideoTrimPostResponseOutput>> {
    if (data.startMs === undefined && data.endMs === undefined) {
      return fail({
        message: t("post.errors.boundsMissing"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (
      data.startMs !== undefined &&
      data.endMs !== undefined &&
      data.endMs <= data.startMs
    ) {
      return fail({
        message: t("post.errors.endBeforeStart"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const loadStartedAt = performance.now();
    const loadedMissing = collectMediaFailure();
    const loaded = await loadOwnMediaFile({
      url: data.inputVideoUrl,
      position: 1,
      user,
      locale,
      logger,
      logTag: VideoTrimRepository.LOG_TAG,
      publicUrl: {
        maxBytes: VIDEO_TRIM_MAX_BYTES,
        fetchImpl: createFixtureFetch(toolExecutionContext, logger),
      },
      onFailure: loadedMissing.onFailure,
    });
    if (!loaded) {
      return loadedMissing.refusal(
        fail({
          message: loadedMissing.withHint(
            t("post.errors.videoUnavailable"),
            locale,
          ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "video-trim-source-unavailable",
      );
    }
    if (loaded.bytes.length > VIDEO_TRIM_MAX_BYTES) {
      return fail({
        message: t("post.errors.tooLarge", {
          limit: Math.round(
            VIDEO_TRIM_MAX_BYTES / VideoTrimRepository.BYTES_PER_MB,
          ),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const loadMs = Math.round(performance.now() - loadStartedAt);

    let probeMs = 0;
    let encodeMs = 0;
    let outputMs = 0;
    const trimmed = await withFfmpegWorkspace(
      logger,
      async (
        workspace,
      ): Promise<
        ResponseType<{
          bytes: Buffer;
          durationSeconds: number;
          durationMs: number;
          startMs: number;
          endMs: number;
          width: number;
          height: number;
          reencoded: boolean;
        }>
      > => {
        const probeStartedAt = performance.now();
        const input = await workspace.writeInput("source.media", loaded.bytes);
        const probed = await probeMedia(input, logger);
        if (!probed.probe) {
          if (
            !probed.failure.ok &&
            probed.failure.reason === "missing-binary"
          ) {
            return VideoTrimRepository.encodeFailure(
              probed.failure,
              t,
              logger,
              "probe",
            );
          }
          return fail({
            message: t("post.errors.notVideo"),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
          });
        }
        if (!probed.probe.video || isStillImageProbe(probed.probe)) {
          return fail({
            message: t("post.errors.notVideo"),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
          });
        }

        const keyframes = data.reencode
          ? { keyframesSeconds: [] }
          : await probeKeyframeTimes(input, logger);
        const keyframesSeconds = keyframes.keyframesSeconds ?? [];
        probeMs = Math.round(performance.now() - probeStartedAt);

        const plan = planVideoTrim({
          probe: probed.probe,
          keyframesSeconds,
          startMs: data.startMs,
          endMs: data.endMs,
          reencode: data.reencode,
        });
        if (!plan.ok) {
          if (plan.error === "bounds-missing") {
            return fail({
              message: t("post.errors.boundsMissing"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          if (plan.error === "end-before-start") {
            return fail({
              message: t("post.errors.endBeforeStart"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          if (plan.error === "start-past-end") {
            return fail({
              message: t("post.errors.startPastEnd", {
                start: formatTrimMs(data.startMs ?? 0),
                duration: formatTrimMs(plan.durationMs),
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          if (plan.error === "end-past-end") {
            return fail({
              message: t("post.errors.endPastEnd", {
                end: formatTrimMs(data.endMs ?? 0),
                duration: formatTrimMs(plan.durationMs),
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          return fail({
            message: t("post.errors.tooLong", {
              minutes: Math.ceil(plan.durationMs / 60_000),
              limit: VIDEO_TRIM_MAX_SECONDS / 60,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const output = workspace.file("trimmed.mp4");
        const encodeStartedAt = performance.now();
        const run = await workspace.ffmpeg(buildTrimArgs(plan, input, output));
        encodeMs = Math.round(performance.now() - encodeStartedAt);
        if (!run.ok) {
          return VideoTrimRepository.encodeFailure(run, t, logger, plan.mode);
        }

        const outputStartedAt = performance.now();
        const outputProbe = await probeMedia(output, logger);
        const bytes = await workspace.readOutput("trimmed.mp4");
        outputMs = Math.round(performance.now() - outputStartedAt);
        if (!outputProbe.probe?.video || bytes.byteLength === 0) {
          logger.error(
            `${VideoTrimRepository.LOG_TAG} ffmpeg wrote no video frames`,
            {
              mode: plan.mode,
              startMs: plan.startMs,
              endMs: plan.endMs,
              outputBytes: bytes.byteLength,
            },
          );
          return fail({
            message: t("post.errors.trimFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        const outDurationSeconds =
          outputProbe.probe.video.durationSeconds > 0
            ? outputProbe.probe.video.durationSeconds
            : outputProbe.probe.durationSeconds;
        return success({
          bytes,
          durationSeconds: outDurationSeconds,
          durationMs: Math.round(outDurationSeconds * 1000),
          startMs: plan.startMs,
          endMs: plan.endMs,
          width: outputProbe.probe.video.width,
          height: outputProbe.probe.video.height,
          reencoded: plan.mode === "reencode",
        });
      },
    );
    if (!trimmed.success) {
      return trimmed;
    }

    const storeStartedAt = performance.now();
    const videoUrl = await storeOwnToolMedia({
      bytes: trimmed.data.bytes,
      filename: `trimmed-video-${Date.now()}.mp4`,
      mimeType: "video/mp4",
      user,
      toolExecutionContext,
      logger,
      logTag: VideoTrimRepository.LOG_TAG,
    });
    recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
      tool: "trim_video",
      loadMs,
      probeMs,
      encodeMs,
      outputMs,
      storeMs: Math.round(performance.now() - storeStartedAt),
      reencoded: trimmed.data.reencoded,
      durationSeconds: trimmed.data.durationSeconds,
    });
    if (!videoUrl) {
      return fail({
        message: t("post.errors.storeFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const durationSeconds =
      Math.round(trimmed.data.durationSeconds * 1000) / 1000;
    logger.info(`${VideoTrimRepository.LOG_TAG} Clip trimmed`, {
      startMs: trimmed.data.startMs,
      endMs: trimmed.data.endMs,
      durationSeconds,
      reencoded: trimmed.data.reencoded,
      bytes: trimmed.data.bytes.byteLength,
    });
    return success({
      videoUrl,
      durationSeconds,
      durationMs: trimmed.data.durationMs,
      trimmedStartMs: trimmed.data.startMs,
      trimmedEndMs: trimmed.data.endMs,
      width: trimmed.data.width,
      height: trimmed.data.height,
      reencoded: trimmed.data.reencoded,
    });
  }
}
