/**
 * Video + Audio Mux Repository
 * Combines one of the caller's own videos with an audio file into an MP4
 * (H.264 + AAC) using ffmpeg on this server: replaces or mixes with existing
 * video audio, adjusts volume, and trims or loops the audio to the video
 * length. Stored like any generated media, charges nothing.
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
  probeMedia,
  withFfmpegWorkspace,
} from "../shared/ffmpeg";
import { collectMediaFailure } from "../shared/media-generation";
import { recordMediaToolTiming } from "../shared/media-tool-timing";
import { loadOwnMediaFile, storeOwnToolMedia } from "../shared/own-media-file";
import {
  VIDEO_AUDIO_MUX_MAX_AUDIO_BYTES,
  VIDEO_AUDIO_MUX_MAX_SECONDS,
  VIDEO_AUDIO_MUX_MAX_VIDEO_BYTES,
  type VideoAudioMuxMode,
} from "./constants";
import type {
  VideoAudioMuxPostRequestOutput,
  VideoAudioMuxPostResponseOutput,
} from "./definition";
import type { VideoAudioMuxT } from "./i18n";
import { buildVideoAudioMuxArgs, planVideoAudioMux } from "./plan";

export class VideoAudioMuxRepository {
  private static readonly BYTES_PER_MB = 1024 * 1024;
  private static readonly LOG_TAG = "[VideoAudioMux]";

  private static encodeFailure(
    run: Extract<FfmpegRunResult, { ok: false }>,
    t: VideoAudioMuxT,
    logger: EndpointLogger,
    step: string,
  ): ErrorResponseType {
    if (run.reason === "missing-binary") {
      logger.error(
        `${VideoAudioMuxRepository.LOG_TAG} ffmpeg is not installed on this server`,
        { step },
      );
      return fail({
        message: t("post.errors.ffmpegMissing"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    logger.error(`${VideoAudioMuxRepository.LOG_TAG} ffmpeg failed`, {
      step,
      reason: run.reason,
      exitCode: run.exitCode,
      stderrTail: run.stderrTail,
    });
    return fail({
      message: t("post.errors.muxFailed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  static async mux(
    data: VideoAudioMuxPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: VideoAudioMuxT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<VideoAudioMuxPostResponseOutput>> {
    const loadStartedAt = performance.now();
    const videoMissing = collectMediaFailure();
    const video = await loadOwnMediaFile({
      url: data.inputVideoUrl,
      position: 1,
      user,
      locale,
      logger,
      logTag: VideoAudioMuxRepository.LOG_TAG,
      publicUrl: {
        maxBytes: VIDEO_AUDIO_MUX_MAX_VIDEO_BYTES,
        fetchImpl: createFixtureFetch(toolExecutionContext, logger),
      },
      onFailure: videoMissing.onFailure,
    });
    if (!video) {
      return videoMissing.refusal(
        fail({
          message: videoMissing.withHint(
            t("post.errors.videoUnavailable"),
            locale,
          ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "video-audio-mux-video-unavailable",
      );
    }
    if (video.bytes.length > VIDEO_AUDIO_MUX_MAX_VIDEO_BYTES) {
      return fail({
        message: t("post.errors.videoTooLarge", {
          limit: Math.round(
            VIDEO_AUDIO_MUX_MAX_VIDEO_BYTES /
              VideoAudioMuxRepository.BYTES_PER_MB,
          ),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const audioMissing = collectMediaFailure();
    const audio = await loadOwnMediaFile({
      url: data.audioUrl,
      position: 2,
      user,
      locale,
      logger,
      logTag: VideoAudioMuxRepository.LOG_TAG,
      publicUrl: {
        maxBytes: VIDEO_AUDIO_MUX_MAX_AUDIO_BYTES,
        fetchImpl: createFixtureFetch(toolExecutionContext, logger),
      },
      onFailure: audioMissing.onFailure,
    });
    if (!audio) {
      return audioMissing.refusal(
        fail({
          message: audioMissing.withHint(
            t("post.errors.audioUnavailable"),
            locale,
          ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "video-audio-mux-audio-unavailable",
      );
    }
    if (audio.bytes.length > VIDEO_AUDIO_MUX_MAX_AUDIO_BYTES) {
      return fail({
        message: t("post.errors.audioTooLarge", {
          limit: Math.round(
            VIDEO_AUDIO_MUX_MAX_AUDIO_BYTES /
              VideoAudioMuxRepository.BYTES_PER_MB,
          ),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const loadMs = Math.round(performance.now() - loadStartedAt);

    let probeMs = 0;
    let encodeMs = 0;
    let outputMs = 0;
    const muxed = await withFfmpegWorkspace(
      logger,
      async (
        workspace,
      ): Promise<
        ResponseType<{
          bytes: Buffer;
          durationSeconds: number;
          width: number;
          height: number;
          audioMode: VideoAudioMuxMode;
          mixedExistingAudio: boolean;
          reencodedVideo: boolean;
        }>
      > => {
        const probeStartedAt = performance.now();
        const videoFile = await workspace.writeInput(
          "video.media",
          video.bytes,
        );
        const audioFile = await workspace.writeInput(
          "audio.media",
          audio.bytes,
        );

        const videoProbe = await probeMedia(videoFile, logger);
        if (!videoProbe.probe) {
          if (
            !videoProbe.failure.ok &&
            videoProbe.failure.reason === "missing-binary"
          ) {
            return VideoAudioMuxRepository.encodeFailure(
              videoProbe.failure,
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
        if (!videoProbe.probe.video || isStillImageProbe(videoProbe.probe)) {
          return fail({
            message: t("post.errors.notVideo"),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
          });
        }
        const videoDurationSeconds =
          videoProbe.probe.video.durationSeconds > 0
            ? videoProbe.probe.video.durationSeconds
            : videoProbe.probe.durationSeconds;
        if (!(videoDurationSeconds > 0)) {
          return fail({
            message: t("post.errors.notVideo"),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
          });
        }
        if (videoDurationSeconds > VIDEO_AUDIO_MUX_MAX_SECONDS) {
          return fail({
            message: t("post.errors.tooLong", {
              minutes: Math.ceil(videoDurationSeconds / 60),
              limit: VIDEO_AUDIO_MUX_MAX_SECONDS / 60,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const audioProbe = await probeMedia(audioFile, logger);
        if (!audioProbe.probe?.audio) {
          if (
            !audioProbe.probe &&
            !audioProbe.failure.ok &&
            audioProbe.failure.reason === "missing-binary"
          ) {
            return VideoAudioMuxRepository.encodeFailure(
              audioProbe.failure,
              t,
              logger,
              "probe",
            );
          }
          return fail({
            message: t("post.errors.notAudio"),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
          });
        }
        const audioDuration =
          audioProbe.probe.audio.durationSeconds > 0
            ? audioProbe.probe.audio.durationSeconds
            : audioProbe.probe.durationSeconds;
        if (!(audioDuration > 0)) {
          return fail({
            message: t("post.errors.notAudio"),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
          });
        }

        const plan = planVideoAudioMux({
          videoProbe: videoProbe.probe,
          audioProbe: audioProbe.probe,
          audioMode: data.audioMode,
          audioVolume: data.audioVolume,
          videoAudioVolume: data.videoAudioVolume,
          audioFit: data.audioFit,
        });
        const encodeStartedAt = performance.now();
        probeMs = Math.round(encodeStartedAt - probeStartedAt);

        const outputFile = workspace.file("muxed.mp4");
        const run = await workspace.ffmpeg(
          buildVideoAudioMuxArgs({
            videoFile,
            audioFile,
            outputFile,
            plan,
          }),
        );
        encodeMs = Math.round(performance.now() - encodeStartedAt);
        if (!run.ok) {
          return VideoAudioMuxRepository.encodeFailure(run, t, logger, "mux");
        }

        const outputStartedAt = performance.now();
        const outputProbe = await probeMedia(outputFile, logger);
        const bytes = await workspace.readOutput("muxed.mp4");
        outputMs = Math.round(performance.now() - outputStartedAt);
        if (
          !outputProbe.probe?.video ||
          !outputProbe.probe.audio ||
          bytes.byteLength === 0
        ) {
          logger.error(
            `${VideoAudioMuxRepository.LOG_TAG} ffmpeg output missing video or audio stream`,
            {
              hasVideo: Boolean(outputProbe.probe?.video),
              hasAudio: Boolean(outputProbe.probe?.audio),
              outputBytes: bytes.byteLength,
            },
          );
          return fail({
            message: t("post.errors.muxFailed"),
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
          width: outputProbe.probe.video.width,
          height: outputProbe.probe.video.height,
          audioMode: plan.audioMode,
          mixedExistingAudio: plan.mixedExistingAudio,
          reencodedVideo: plan.reencodeVideo,
        });
      },
    );
    if (!muxed.success) {
      return muxed;
    }

    const storeStartedAt = performance.now();
    const videoUrl = await storeOwnToolMedia({
      bytes: muxed.data.bytes,
      filename: `video-audio-mux-${Date.now()}.mp4`,
      mimeType: "video/mp4",
      user,
      toolExecutionContext,
      logger,
      logTag: VideoAudioMuxRepository.LOG_TAG,
    });
    recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
      tool: "mux_video_audio",
      loadMs,
      probeMs,
      encodeMs,
      outputMs,
      storeMs: Math.round(performance.now() - storeStartedAt),
      reencodedVideo: muxed.data.reencodedVideo,
      mixedExistingAudio: muxed.data.mixedExistingAudio,
      durationSeconds: muxed.data.durationSeconds,
    });
    if (!videoUrl) {
      return fail({
        message: t("post.errors.storeFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const durationSeconds =
      Math.round(muxed.data.durationSeconds * 1000) / 1000;
    logger.info(`${VideoAudioMuxRepository.LOG_TAG} Video and audio muxed`, {
      durationSeconds,
      width: muxed.data.width,
      height: muxed.data.height,
      audioMode: muxed.data.audioMode,
      mixedExistingAudio: muxed.data.mixedExistingAudio,
      reencodedVideo: muxed.data.reencodedVideo,
      bytes: muxed.data.bytes.byteLength,
    });
    return success({
      videoUrl,
      durationSeconds,
      width: muxed.data.width,
      height: muxed.data.height,
      appliedAudioMode: muxed.data.audioMode,
      mixedExistingAudio: muxed.data.mixedExistingAudio,
      reencodedVideo: muxed.data.reencodedVideo,
    });
  }
}
