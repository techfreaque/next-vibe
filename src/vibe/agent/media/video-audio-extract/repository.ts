/**
 * Video Audio Extract Repository
 * Writes the first sound track of one of the caller's own videos to an audio
 * file with ffmpeg on this server: stream copy for AAC / MP3 tracks, AAC
 * .m4a (or MP3 on request) otherwise. Stored like any generated media,
 * charges nothing.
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
  type AudioOutputPlan,
  buildAudioOutputArgs,
  planAudioOutput,
} from "../shared/audio-output";
import {
  type FfmpegRunResult,
  probeMedia,
  withAudioTrackFailure,
  withFfmpegWorkspace,
} from "../shared/ffmpeg";
import { collectMediaFailure } from "../shared/media-generation";
import { recordMediaToolTiming } from "../shared/media-tool-timing";
import { loadOwnMediaFile, storeOwnToolMedia } from "../shared/own-media-file";
import {
  VIDEO_AUDIO_EXTRACT_MAX_BYTES,
  VIDEO_AUDIO_EXTRACT_MAX_SECONDS,
} from "./constants";
import type {
  VideoAudioExtractPostRequestOutput,
  VideoAudioExtractPostResponseOutput,
} from "./definition";
import type { VideoAudioExtractT } from "./i18n";

export class VideoAudioExtractRepository {
  private static readonly BYTES_PER_MB = 1024 * 1024;
  private static readonly LOG_TAG = "[VideoAudioExtract]";

  private static encodeFailure(
    run: Extract<FfmpegRunResult, { ok: false }>,
    t: VideoAudioExtractT,
    logger: EndpointLogger,
    step: string,
  ): ErrorResponseType {
    if (run.reason === "missing-binary") {
      logger.error(
        `${VideoAudioExtractRepository.LOG_TAG} ffmpeg is not installed on this server`,
        { step },
      );
      return fail({
        message: t("post.errors.ffmpegMissing"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    logger.error(`${VideoAudioExtractRepository.LOG_TAG} ffmpeg failed`, {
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

  static async extract(
    data: VideoAudioExtractPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: VideoAudioExtractT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<VideoAudioExtractPostResponseOutput>> {
    const loadStartedAt = performance.now();
    const loadedMissing = collectMediaFailure();
    const loaded = await loadOwnMediaFile({
      url: data.inputVideoUrl,
      position: 1,
      user,
      locale,
      logger,
      logTag: VideoAudioExtractRepository.LOG_TAG,
      publicUrl: {
        maxBytes: VIDEO_AUDIO_EXTRACT_MAX_BYTES,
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
        "video-audio-extract-source-unavailable",
      );
    }
    if (loaded.bytes.length > VIDEO_AUDIO_EXTRACT_MAX_BYTES) {
      return fail({
        message: t("post.errors.tooLarge", {
          limit: Math.round(
            VIDEO_AUDIO_EXTRACT_MAX_BYTES /
              VideoAudioExtractRepository.BYTES_PER_MB,
          ),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const loadMs = Math.round(performance.now() - loadStartedAt);

    let probeMs = 0;
    let encodeMs = 0;
    let outputMs = 0;
    const extracted = await withFfmpegWorkspace(
      logger,
      async (
        workspace,
      ): Promise<
        ResponseType<{
          bytes: Buffer;
          durationSeconds: number;
          plan: AudioOutputPlan;
          sourceCodec: string;
        }>
      > => {
        const probeStartedAt = performance.now();
        const input = await workspace.writeInput("source.media", loaded.bytes);
        const probed = await probeMedia(input, logger);
        probeMs = Math.round(performance.now() - probeStartedAt);
        if (!probed.probe) {
          if (
            !probed.failure.ok &&
            probed.failure.reason === "missing-binary"
          ) {
            return VideoAudioExtractRepository.encodeFailure(
              probed.failure,
              t,
              logger,
              "probe",
            );
          }
          return withAudioTrackFailure(
            fail({
              message: t("post.errors.notVideo"),
              errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
            }),
            probed.probe,
          );
        }
        const sourceAudio = probed.probe.audio;
        if (!sourceAudio) {
          return withAudioTrackFailure(
            fail({
              message: t("post.errors.noAudioTrack"),
              errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
            }),
            probed.probe,
          );
        }
        const sourceSeconds =
          sourceAudio.durationSeconds > 0
            ? sourceAudio.durationSeconds
            : probed.probe.durationSeconds;
        if (sourceSeconds > VIDEO_AUDIO_EXTRACT_MAX_SECONDS) {
          return fail({
            message: t("post.errors.tooLong", {
              minutes: Math.ceil(sourceSeconds / 60),
              limit: VIDEO_AUDIO_EXTRACT_MAX_SECONDS / 60,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const plan = planAudioOutput({
          sourceCodec: sourceAudio.codec,
          format: data.format,
        });
        const outputName = `audio.${plan.extension}`;
        const output = workspace.file(outputName);
        const encodeStartedAt = performance.now();
        const run = await workspace.ffmpeg(
          buildAudioOutputArgs({ input, output, plan }),
        );
        encodeMs = Math.round(performance.now() - encodeStartedAt);
        if (!run.ok) {
          return VideoAudioExtractRepository.encodeFailure(
            run,
            t,
            logger,
            plan.mode,
          );
        }

        const outputStartedAt = performance.now();
        const outputProbe = await probeMedia(output, logger);
        const bytes = await workspace.readOutput(outputName);
        outputMs = Math.round(performance.now() - outputStartedAt);
        if (!outputProbe.probe?.audio || bytes.byteLength === 0) {
          logger.error(
            `${VideoAudioExtractRepository.LOG_TAG} ffmpeg wrote no audio`,
            {
              mode: plan.mode,
              sourceCodec: sourceAudio.codec,
              outputBytes: bytes.byteLength,
            },
          );
          return fail({
            message: t("post.errors.extractFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        const durationSeconds =
          outputProbe.probe.audio.durationSeconds > 0
            ? outputProbe.probe.audio.durationSeconds
            : outputProbe.probe.durationSeconds;
        return success({
          bytes,
          durationSeconds,
          plan,
          sourceCodec: sourceAudio.codec,
        });
      },
    );
    if (!extracted.success) {
      return extracted;
    }

    const { plan } = extracted.data;
    const storeStartedAt = performance.now();
    const audioUrl = await storeOwnToolMedia({
      bytes: extracted.data.bytes,
      filename: `video-audio-${Date.now()}.${plan.extension}`,
      mimeType: plan.mimeType,
      user,
      toolExecutionContext,
      logger,
      logTag: VideoAudioExtractRepository.LOG_TAG,
    });
    recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
      tool: "extract_video_audio",
      loadMs,
      probeMs,
      encodeMs,
      outputMs,
      storeMs: Math.round(performance.now() - storeStartedAt),
      reencoded: plan.mode === "reencode",
      durationSeconds: extracted.data.durationSeconds,
    });
    if (!audioUrl) {
      return fail({
        message: t("post.errors.storeFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const durationSeconds =
      Math.round(extracted.data.durationSeconds * 10) / 10;
    logger.info(`${VideoAudioExtractRepository.LOG_TAG} Sound track saved`, {
      sourceCodec: extracted.data.sourceCodec,
      codec: plan.codec,
      reencoded: plan.mode === "reencode",
      durationSeconds,
      bytes: extracted.data.bytes.byteLength,
    });
    return success({
      audioUrl,
      durationSeconds,
      codec: plan.codec,
      sourceCodec: extracted.data.sourceCodec,
      reencoded: plan.mode === "reencode",
    });
  }
}
