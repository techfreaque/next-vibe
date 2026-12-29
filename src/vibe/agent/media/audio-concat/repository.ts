/**
 * Audio Concat Repository
 * Joins the caller's own MP3 clips frame by frame (pure JS, no ffmpeg, no
 * provider), stores the result like any generated media and charges nothing.
 */

import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { collectMediaFailure } from "../shared/media-generation";
import { loadOwnMediaFile, storeOwnToolMedia } from "../shared/own-media-file";
import {
  AUDIO_CONCAT_MAX_BYTES,
  AUDIO_CONCAT_MAX_CLIPS,
  AUDIO_CONCAT_MAX_SECONDS,
} from "./constants";
import type {
  AudioConcatPostRequestOutput,
  AudioConcatPostResponseOutput,
} from "./definition";
import type { AudioConcatT } from "./i18n";
import { concatMp3, type Mp3Clip, parseMp3 } from "./mp3";

const BYTES_PER_MB = 1024 * 1024;

function describeFormat(
  format: { sampleRate: number; channels: 1 | 2 },
  t: AudioConcatT,
): string {
  return t("widget.format", {
    rate: String(format.sampleRate),
    channels: format.channels === 1 ? t("widget.mono") : t("widget.stereo"),
  });
}

export class AudioConcatRepository {
  static async concat(
    data: AudioConcatPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: AudioConcatT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<AudioConcatPostResponseOutput>> {
    const urls = data.audioUrls.slice(0, AUDIO_CONCAT_MAX_CLIPS);
    const clips: Mp3Clip[] = [];
    let totalBytes = 0;
    let totalSeconds = 0;
    for (const [index, url] of urls.entries()) {
      const position = index + 1;
      const loadedMissing = collectMediaFailure();
      const loaded = await loadOwnMediaFile({
        url,
        position,
        user,
        locale,
        logger,
        logTag: "[AudioConcat]",
        publicUrl: {
          maxBytes: AUDIO_CONCAT_MAX_BYTES,
          fetchImpl: createFixtureFetch(toolExecutionContext, logger),
        },
        onFailure: loadedMissing.onFailure,
      });
      if (!loaded) {
        return loadedMissing.refusal(
          fail({
            message: loadedMissing.withHint(
              t("post.errors.clipUnavailable", { position }),
              locale,
            ),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "audio-concat-source-unavailable",
        );
      }
      totalBytes += loaded.bytes.length;
      if (totalBytes > AUDIO_CONCAT_MAX_BYTES) {
        return fail({
          message: t("post.errors.tooLarge", {
            limit: Math.round(AUDIO_CONCAT_MAX_BYTES / BYTES_PER_MB),
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const clip = parseMp3(loaded.bytes);
      if (!clip) {
        return fail({
          message: t("post.errors.notMp3", { position }),
          errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
        });
      }
      totalSeconds += clip.durationSeconds;
      if (totalSeconds > AUDIO_CONCAT_MAX_SECONDS) {
        return fail({
          message: t("post.errors.tooLong", {
            minutes: Math.ceil(totalSeconds / 60),
            limit: AUDIO_CONCAT_MAX_SECONDS / 60,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      clips.push(clip);
    }

    const joined = concatMp3(clips);
    if (!joined.ok) {
      return fail({
        message: t("post.errors.formatMismatch", {
          position: joined.clip,
          expected: describeFormat(joined.expected, t),
          found: describeFormat(joined.found, t),
        }),
        errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
      });
    }

    const audioUrl = await storeOwnToolMedia({
      bytes: Buffer.from(
        joined.bytes.buffer,
        joined.bytes.byteOffset,
        joined.bytes.byteLength,
      ),
      filename: `joined-audio-${Date.now()}.mp3`,
      mimeType: "audio/mpeg",
      user,
      toolExecutionContext,
      logger,
      logTag: "[AudioConcat]",
    });
    if (!audioUrl) {
      return fail({
        message: t("post.errors.storeFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const durationSeconds = Math.round(joined.durationSeconds * 10) / 10;
    logger.info("[AudioConcat] Clips joined", {
      clipCount: clips.length,
      durationSeconds,
      bytes: joined.bytes.byteLength,
    });
    return success({
      audioUrl,
      durationSeconds,
      clipCount: clips.length,
    });
  }
}
