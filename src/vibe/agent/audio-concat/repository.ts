/**
 * Audio Concat Repository
 * Joins the caller's own MP3 clips frame by frame (pure JS, no ffmpeg, no
 * provider), stores the result like any generated media and charges nothing.
 */

import "server-only";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getStorageAdapter } from "../chat/storage/index";
import { parseStorageFileRef } from "../chat/storage/storage-url";
import { ChatFileRepository } from "../chat/threads/files/[threadId]/[filename]/repository";
import {
  parseBase64DataUri,
  resolveMediaReference,
} from "../shared/media-generation";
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
  /**
   * One clip's bytes. Only the caller's own files open: chat/studio storage
   * files pass the same ownership check as the file route (incognito and
   * guest files by leadId), Cortex upload paths resolve to the caller's own
   * attachment. Outside URLs are refused: nothing proves they are the
   * caller's, and fetching them would make this a free download proxy.
   */
  private static async loadClip(
    url: string,
    position: number,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: AudioConcatT,
  ): Promise<ResponseType<Buffer>> {
    const unavailable = fail({
      message: t("post.errors.clipUnavailable", { position }),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const ref = parseStorageFileRef(url);
    if (ref) {
      const file = await ChatFileRepository.getFile(ref, user, logger, locale);
      if (file.buffer.length === 0) {
        logger.info("[AudioConcat] Clip not readable", {
          position,
          reason: file.failure ?? "empty",
        });
        return unavailable;
      }
      return success(file.buffer);
    }
    const reference = await resolveMediaReference(
      url,
      user,
      logger,
      locale,
      (reason) =>
        logger.info("[AudioConcat] Clip not resolvable", { position, reason }),
    );
    const inline = reference ? parseBase64DataUri(reference) : null;
    if (!inline) {
      logger.info("[AudioConcat] Clip refused: not a stored file", {
        position,
        external: reference !== null,
      });
      return unavailable;
    }
    return success(Buffer.from(inline.base64, "base64"));
  }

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
      const loaded = await AudioConcatRepository.loadClip(
        url,
        position,
        user,
        locale,
        logger,
        t,
      );
      if (!loaded.success) {
        return loaded;
      }
      totalBytes += loaded.data.length;
      if (totalBytes > AUDIO_CONCAT_MAX_BYTES) {
        return fail({
          message: t("post.errors.tooLarge", {
            limit: Math.round(AUDIO_CONCAT_MAX_BYTES / BYTES_PER_MB),
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const clip = parseMp3(loaded.data);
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

    // Our own storage, owned like every generated file: incognito chats and
    // guests by lead, everyone else by user id.
    const threadId = toolExecutionContext.threadId ?? crypto.randomUUID();
    const leadOwned = toolExecutionContext.threadId
      ? toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO
      : user.isPublic;
    let audioUrl: string;
    try {
      const uploaded = await getStorageAdapter().uploadFile(
        Buffer.from(
          joined.bytes.buffer,
          joined.bytes.byteOffset,
          joined.bytes.byteLength,
        ),
        {
          filename: `joined-audio-${Date.now()}.mp3`,
          mimeType: "audio/mpeg",
          threadId,
          userId: leadOwned ? undefined : user.id,
          leadId: leadOwned ? user.leadId : undefined,
        },
      );
      audioUrl = uploaded.url;
    } catch (error) {
      audioUrl = "";
      logger.error("[AudioConcat] Failed to store the joined file", {
        error: parseError(error).message,
        bytes: joined.bytes.byteLength,
      });
    }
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
