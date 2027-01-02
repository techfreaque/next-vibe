/**
 * Signed chat file links: each requested path gets a short-lived link only
 * when the caller passes the same access check the file route runs.
 * The page gets the requested paths that the access check refused, so it
 * can show them as unavailable. Signing or storage failures can use cookies.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { PREVIOUS_LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { incognitoVideoFilePrefix } from "../../../../media/video-generation/incognito-video-file";
import { type FileMetadata, getStorageAdapter } from "../../../storage";
import { openIncognitoChats } from "../../../storage/chat-pass";
import { signChatFileUrl } from "../../../storage/signed-file-url";
import {
  buildStorageFilePath,
  isStorageThreadUuid,
  knownMediaExtension,
  parseStorageFileRef,
} from "../../../storage/storage-url";
import { findChatFileMention } from "../../../storage/thread-orphan-sweep/references";
import { mayReadStorageFile } from "../../../storage/url-utils";
import { ChatFileRepository } from "../[threadId]/[filename]/repository";
import type {
  SignedChatFileUrlsRequestOutput,
  SignedChatFileUrlsResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

const SHARE_LINK_READER = "attachment-share-link-reader";

/**
 * The refusal is the right answer, and the page shows the file as unavailable:
 * the owner deleted the chat, this browser signed out of the account, or a
 * Studio link names the picture of another account. A reader by share link
 * does see the file, only without a signed link.
 */
const ANSWERING_DENIALS: ReadonlySet<string> = new Set([
  "attachment-thread-deleted",
  "attachment-signed-out",
  "attachment-studio-reference",
  SHARE_LINK_READER,
]);

/** Enough to trace a row, without listing a whole page of links. */
const MAX_REPORTED_CHATS = 3;

export class SignedChatFileUrlsRepository {
  private static classifyUnsignedReason(denialCode: string): string {
    switch (denialCode) {
      case "attachment-thread-has-no-matching-file":
        return "missing-in-thread";
      case "attachment-thread-deleted":
        return "thread-deleted";
      case "attachment-public-consent":
        return "public-consent-required";
      case "attachment-metadata-read-failed":
        return "metadata-read-failed";
      case "attachment-thread-check-failed":
        return "thread-check-failed";
      default:
        return "not-available";
    }
  }

  /**
   * Counts who named the files their chats do not have, so that the row tells
   * a lost file from a link the model made up.
   */
  private static async countMentions(
    paths: readonly string[],
    logger: EndpointLogger,
  ): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    for (const path of paths) {
      const ref = parseStorageFileRef(path);
      if (!ref) {
        continue;
      }
      const mention = await findChatFileMention(
        ref.threadId,
        ref.filename,
      ).catch((error: Error) => {
        logger.debug("Chat file mention lookup failed", parseError(error));
        return "lookup-failed";
      });
      counts[mention] = (counts[mention] ?? 0) + 1;
    }
    return counts;
  }

  /** The chats and file types of the links, without file names. */
  private static chatsOf(
    paths: readonly string[],
  ): Array<{ threadId: string; extension: string | null }> {
    return paths.slice(0, MAX_REPORTED_CHATS).flatMap((path) => {
      const ref = parseStorageFileRef(path);
      return ref
        ? [
            {
              threadId: ref.threadId,
              extension: knownMediaExtension(ref.filename),
            },
          ]
        : [];
    });
  }

  static async sign(
    data: SignedChatFileUrlsRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    request: NextRequest | undefined,
  ): Promise<ResponseType<SignedChatFileUrlsResponseOutput>> {
    const urls: SignedChatFileUrlsResponseOutput["urls"] = [];
    const refusedPaths: string[] = [];
    const neverStoredPaths: string[] = [];
    const missingReasons: Record<string, number> = {};
    const denialCodes: Record<string, number> = {};
    const recordMissing = (reason: string, denialCode: string): void => {
      missingReasons[reason] = (missingReasons[reason] ?? 0) + 1;
      denialCodes[denialCode] = (denialCodes[denialCode] ?? 0) + 1;
    };
    const { openIncognitoChat: opening, openIncognitoChats: collecting } = data;
    let opened: Awaited<ReturnType<typeof openIncognitoChats>> = [];
    // Opens the chats first, so every file check in and after this request
    // agrees.
    if (opening || collecting) {
      try {
        opened = await openIncognitoChats(
          [...(collecting ?? []), ...(opening ? [opening] : [])],
          user,
          {
            previousLeadId: request?.cookies.get(PREVIOUS_LEAD_ID_COOKIE_NAME)
              ?.value,
          },
        );
      } catch (error) {
        logger.error("Incognito chat could not be opened", parseError(error));
        const { t } = scopedTranslation.scopedT(locale);
        return fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
    }
    const openedChats = {
      ...(opening
        ? {
            chatPasses:
              opened.find(
                ({ threadId }) => threadId === opening.threadId.toLowerCase(),
              )?.passes ?? [],
          }
        : {}),
      ...(collecting ? { openedIncognitoChats: opened } : {}),
    };
    const uniquePaths = new Set(data.paths);
    for (const path of uniquePaths) {
      const ref = parseStorageFileRef(path);
      if (!ref || !isStorageThreadUuid(ref.threadId)) {
        refusedPaths.push(path);
        recordMissing("not-available", "invalid-storage-reference");
        continue;
      }
      const lookup = await ChatFileRepository.getFileSourceWithReason(
        ref,
        user,
        logger,
        locale,
        request,
        // Names this code path in a refusal receipt: an in-process call has no
        // request to tell it apart (prod PPAl9MJJ996SJ9j5, 116 rows, caller null).
        "signed-urls",
      );
      if (!lookup.source) {
        if (
          lookup.denialCode !== "attachment-metadata-read-failed" &&
          lookup.denialCode !== "attachment-thread-check-failed"
        ) {
          refusedPaths.push(path);
        }
        if (lookup.denialCode === "attachment-thread-has-no-matching-file") {
          neverStoredPaths.push(path);
        }
        recordMissing(
          SignedChatFileUrlsRepository.classifyUnsignedReason(
            lookup.denialCode,
          ),
          lookup.denialCode,
        );
        continue;
      }
      if (lookup.byShareLink) {
        // A signed link outlives the share link; the page loads the file by
        // its cookie instead, which asks at every read.
        recordMissing("cookie-only", SHARE_LINK_READER);
        continue;
      }
      // The ownership lookup can find the file under a different thread ID.
      const signed = signChatFileUrl(
        buildStorageFilePath(lookup.source.threadId, lookup.source.filename),
      );
      if (signed) {
        urls.push({ path, url: signed.url, expiresAt: signed.expiresAt });
      } else {
        recordMissing("signing-unavailable", "signing-unavailable");
      }
    }
    const hasMissingReasons = Object.keys(missingReasons).length > 0;
    if (hasMissingReasons) {
      const refusalDetail = {
        requested: uniquePaths.size,
        missing: uniquePaths.size - urls.length,
        missingReasons,
        denialCodes,
      };
      const answeredByRefusal = Object.keys(denialCodes).every((code) =>
        ANSWERING_DENIALS.has(code),
      );
      const report = (missingFilesNamedBy?: Record<string, number>): void =>
        logger.warn("Chat file signing returned unsigned paths", {
          refusalDetail: {
            ...refusalDetail,
            ...(missingFilesNamedBy && { missingFilesNamedBy }),
          },
          // Without the chat a lost link cannot be traced (prod N4BrfHEV).
          missingInChats:
            SignedChatFileUrlsRepository.chatsOf(neverStoredPaths),
        });
      if (neverStoredPaths.length > 0) {
        // The row needs this search, the person waiting for the page does not.
        trackBackgroundWork(
          SignedChatFileUrlsRepository.countMentions(
            neverStoredPaths,
            logger,
          ).then(report),
        );
      } else if (answeredByRefusal) {
        logger.info(OperationalOutcome.REFUSED_FILES_NOT_SIGNED, {
          refusalDetail,
        });
      } else {
        report();
      }
    }
    const refusal = {
      ...(hasMissingReasons ? { missingReasons } : {}),
      ...(refusedPaths.length > 0 ? { refusedPaths } : {}),
      ...(neverStoredPaths.length > 0 ? { neverStoredPaths } : {}),
    };
    const recovery = data.incognitoVideoResults;
    if (!recovery) {
      return success({
        urls,
        ...openedChats,
        ...refusal,
      });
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
      let video: FileMetadata | undefined;
      for (const file of files) {
        if (
          !file.uploadedBy &&
          file.messageId === messageId &&
          file.mimeType.startsWith("video/") &&
          (await mayReadStorageFile(file, user))
        ) {
          video = file;
          break;
        }
      }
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
    return success({
      urls,
      recoveredVideos,
      ...openedChats,
      ...refusal,
    });
  }
}
