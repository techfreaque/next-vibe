/**
 * Audio Trim Repository
 * Cuts one of the caller's own audio files (or the sound track of a video)
 * to startMs..endMs with ffmpeg on this server: stream copy for AAC / MP3
 * (cut to the nearest audio frame), sample-accurate re-encode otherwise.
 * Stored like any generated media, charges nothing.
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
import { formatTrimMs } from "../video-trim/plan";
import { AUDIO_TRIM_MAX_BYTES, AUDIO_TRIM_MAX_SECONDS } from "./constants";
import type {
  AudioTrimPostRequestOutput,
  AudioTrimPostResponseOutput,
} from "./definition";
import type { AudioTrimT } from "./i18n";
import { planAudioTrim } from "./plan";

export class AudioTrimRepository {
  private static readonly BYTES_PER_MB = 1024 * 1024;
  private static readonly LOG_TAG = "[AudioTrim]";

  private static encodeFailure(
    run: Extract<FfmpegRunResult, { ok: false }>,
    t: AudioTrimT,
    logger: EndpointLogger,
    step: string,
  ): ErrorResponseType {
    if (run.reason === "missing-binary") {
      logger.error(
        `${AudioTrimRepository.LOG_TAG} ffmpeg is not installed on this server`,
        { step },
      );
      return fail({
        message: t("post.errors.ffmpegMissing"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    logger.error(`${AudioTrimRepository.LOG_TAG} ffmpeg failed`, {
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
    data: AudioTrimPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: AudioTrimT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<AudioTrimPostResponseOutput>> {
    const formatSpecified = data.format === "mp3" || data.format === "m4a";
    if (
      data.startMs === undefined &&
      data.endMs === undefined &&
      !formatSpecified
    ) {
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
      url: data.inputAudioUrl,
      position: 1,
      user,
      locale,
      logger,
      logTag: AudioTrimRepository.LOG_TAG,
      publicUrl: {
        maxBytes: AUDIO_TRIM_MAX_BYTES,
        fetchImpl: createFixtureFetch(toolExecutionContext, logger),
      },
      onFailure: loadedMissing.onFailure,
    });
    if (!loaded) {
      return loadedMissing.refusal(
        fail({
          message: loadedMissing.withHint(
            t("post.errors.audioUnavailable"),
            locale,
          ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "audio-trim-source-unavailable",
      );
    }
    if (loaded.bytes.length > AUDIO_TRIM_MAX_BYTES) {
      return fail({
        message: t("post.errors.tooLarge", {
          limit: Math.round(
            AUDIO_TRIM_MAX_BYTES / AudioTrimRepository.BYTES_PER_MB,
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
          startMs: number;
          endMs: number;
          plan: AudioOutputPlan;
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
            return AudioTrimRepository.encodeFailure(
              probed.failure,
              t,
              logger,
              "probe",
            );
          }
          return withAudioTrackFailure(
            fail({
              message: t("post.errors.notAudio"),
              errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
            }),
            probed.probe,
          );
        }
        const sourceAudio = probed.probe.audio;
        if (!sourceAudio) {
          return withAudioTrackFailure(
            fail({
              message: t("post.errors.notAudio"),
              errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
            }),
            probed.probe,
          );
        }
        const sourceSeconds =
          sourceAudio.durationSeconds > 0
            ? sourceAudio.durationSeconds
            : probed.probe.durationSeconds;

        const range = planAudioTrim({
          sourceDurationMs: sourceSeconds * 1000,
          startMs: data.startMs ?? (formatSpecified ? 0 : undefined),
          endMs: data.endMs,
        });
        if (!range.ok) {
          if (range.error === "bounds-missing") {
            return fail({
              message: t("post.errors.boundsMissing"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          if (range.error === "end-before-start") {
            return fail({
              message: t("post.errors.endBeforeStart"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          if (range.error === "start-past-end") {
            return fail({
              message: t("post.errors.startPastEnd", {
                start: formatTrimMs(data.startMs ?? 0),
                duration: formatTrimMs(range.durationMs),
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          if (range.error === "end-past-end") {
            return fail({
              message: t("post.errors.endPastEnd", {
                end: formatTrimMs(data.endMs ?? 0),
                duration: formatTrimMs(range.durationMs),
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          return fail({
            message: t("post.errors.tooLong", {
              minutes: Math.ceil(range.durationMs / 60_000),
              limit: AUDIO_TRIM_MAX_SECONDS / 60,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const plan = planAudioOutput({
          sourceCodec: sourceAudio.codec,
          format: data.format,
          reencode: data.reencode,
        });
        const outputName = `trimmed.${plan.extension}`;
        const output = workspace.file(outputName);
        const encodeStartedAt = performance.now();
        const run = await workspace.ffmpeg(
          buildAudioOutputArgs({
            input,
            output,
            plan,
            startMs: range.startMs,
            endMs: range.endMs,
          }),
        );
        encodeMs = Math.round(performance.now() - encodeStartedAt);
        if (!run.ok) {
          return AudioTrimRepository.encodeFailure(run, t, logger, plan.mode);
        }

        const outputStartedAt = performance.now();
        const outputProbe = await probeMedia(output, logger);
        const bytes = await workspace.readOutput(outputName);
        outputMs = Math.round(performance.now() - outputStartedAt);
        if (!outputProbe.probe?.audio || bytes.byteLength === 0) {
          logger.error(`${AudioTrimRepository.LOG_TAG} ffmpeg wrote no audio`, {
            mode: plan.mode,
            sourceCodec: sourceAudio.codec,
            startMs: range.startMs,
            endMs: range.endMs,
            outputBytes: bytes.byteLength,
          });
          return fail({
            message: t("post.errors.trimFailed"),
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
          startMs: range.startMs,
          endMs: range.endMs,
          plan,
        });
      },
    );
    if (!trimmed.success) {
      return trimmed;
    }

    const { plan } = trimmed.data;
    const storeStartedAt = performance.now();
    const audioUrl = await storeOwnToolMedia({
      bytes: trimmed.data.bytes,
      filename: `trimmed-audio-${Date.now()}.${plan.extension}`,
      mimeType: plan.mimeType,
      user,
      toolExecutionContext,
      logger,
      logTag: AudioTrimRepository.LOG_TAG,
    });
    recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
      tool: "trim_audio",
      loadMs,
      probeMs,
      encodeMs,
      outputMs,
      storeMs: Math.round(performance.now() - storeStartedAt),
      reencoded: plan.mode === "reencode",
      durationSeconds: trimmed.data.durationSeconds,
    });
    if (!audioUrl) {
      return fail({
        message: t("post.errors.storeFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const durationSeconds =
      Math.round(trimmed.data.durationSeconds * 1000) / 1000;
    logger.info(`${AudioTrimRepository.LOG_TAG} Audio trimmed`, {
      startMs: trimmed.data.startMs,
      endMs: trimmed.data.endMs,
      durationSeconds,
      codec: plan.codec,
      reencoded: plan.mode === "reencode",
      bytes: trimmed.data.bytes.byteLength,
    });
    return success({
      audioUrl,
      durationSeconds,
      durationMs: Math.round(trimmed.data.durationSeconds * 1000),
      trimmedStartMs: trimmed.data.startMs,
      trimmedEndMs: trimmed.data.endMs,
      codec: plan.codec,
      reencoded: plan.mode === "reencode",
    });
  }
}
