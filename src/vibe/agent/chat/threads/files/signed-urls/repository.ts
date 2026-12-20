/**
 * Signed chat file links: each requested path gets a short-lived link only
 * when the caller passes the same access check the file route runs.
 * Paths the caller may not read are left out; the page keeps its cookie link.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { incognitoVideoFilePrefix } from "../../../../video-generation/incognito-video-file";
import { getStorageAdapter } from "../../../storage";
import { signChatFileUrl } from "../../../storage/signed-file-url";
import {
  buildStorageFilePath,
  parseStorageFileRef,
} from "../../../storage/storage-url";
import { ChatFileRepository } from "../[threadId]/[filename]/repository";
import type {
  SignedChatFileUrlsRequestOutput,
  SignedChatFileUrlsResponseOutput,
} from "./definition";

export class SignedChatFileUrlsRepository {
  static async sign(
    data: SignedChatFileUrlsRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    request: Request | undefined,
  ): Promise<ResponseType<SignedChatFileUrlsResponseOutput>> {
    const urls: SignedChatFileUrlsResponseOutput["urls"] = [];
    for (const path of new Set(data.paths)) {
      const ref = parseStorageFileRef(path);
      if (!ref) {
        continue;
      }
      const source = await ChatFileRepository.getFileSource(
        ref,
        user,
        logger,
        locale,
        request,
      );
      if (!source) {
        continue;
      }
      const signed = signChatFileUrl(path);
      if (signed) {
        urls.push({ path, url: signed.url, expiresAt: signed.expiresAt });
      }
    }
    const recovery = data.incognitoVideoResults;
    if (!recovery) {
      return success({ urls });
    }

    const storage = getStorageAdapter();
    const recoveredVideos: NonNullable<
      SignedChatFileUrlsResponseOutput["recoveredVideos"]
    > = [];
    for (const messageId of new Set(recovery.messageIds)) {
      const fileIdPrefix = incognitoVideoFilePrefix(messageId);
      if (!fileIdPrefix) {
        continue;
      }
      const files = await storage.listFilesByThread(recovery.threadId, {
        fileIdPrefix,
      });
      const video = files.find(
        (file) =>
          file.leadId === user.leadId &&
          !file.uploadedBy &&
          file.messageId === messageId &&
          file.mimeType.startsWith("video/"),
      );
      const stat = video
        ? await storage.getFileStat(recovery.threadId, video.filename)
        : null;
      if (video && stat && stat.size > 0) {
        recoveredVideos.push({
          messageId,
          videoUrl: buildStorageFilePath(recovery.threadId, video.filename),
        });
      }
    }
    return success({ urls, recoveredVideos });
  }
}
