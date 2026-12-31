/**
 * Stored attachments: video and audio files the browser already put into
 * chat storage (large uploads, chat/uploads) before sending the message.
 *
 * The request carries only links. Each one must point into this thread's
 * storage namespace, at a video or audio file the caller owns (account
 * uploads by user id, incognito and guest uploads by lead). Filename, type
 * and size come from the stored metadata, never from the request.
 */

import "server-only";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { mapWithConcurrency } from "next-vibe/core/utils/concurrency";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { isAllowedFileType } from "../../../chat/incognito/file-utils";
import {
  type FileMetadata,
  getStorageAdapter,
} from "../../../chat/storage/index";
import {
  buildStorageFilePath,
  parseStorageFileRef,
} from "../../../chat/storage/storage-url";
import { mayReadStorageFile } from "../../../chat/storage/url-utils";
import { maxPreUploadBytes } from "../../../chat/uploads/constants";
import type { AudioAttachmentMode } from "../../stream/audio-attachment-mode";
import type { AiStreamT } from "../../stream/i18n";
import type { StoredAttachment } from "./attachment-upload";

export type StoredAttachmentRefusal =
  | "not-a-storage-link"
  | "other-thread"
  | "metadata-missing"
  | "metadata-unreadable"
  | "not-owner"
  | "not-media";

/** Why `metadata` cannot be attached by `user` to `threadId`, or null. */
export async function storedAttachmentRefusal(params: {
  ref: { threadId: string; filename: string };
  threadId: string;
  metadata: FileMetadata;
  user: JwtPayloadType;
}): Promise<StoredAttachmentRefusal | null> {
  const { ref, threadId, metadata, user } = params;
  if (ref.threadId !== threadId || metadata.threadId !== threadId) {
    return "other-thread";
  }
  if (metadata.filename !== ref.filename) {
    return "metadata-missing";
  }
  if (!(await mayReadStorageFile(metadata, user))) {
    return "not-owner";
  }
  if (
    !isAllowedFileType(metadata.mimeType) ||
    metadata.size > maxPreUploadBytes(metadata.mimeType)
  ) {
    return "not-media";
  }
  return null;
}

export async function resolveStoredAttachments(params: {
  storedAttachments: ReadonlyArray<{
    url: string;
    audioMode?: AudioAttachmentMode;
  }>;
  threadId: string;
  user: JwtPayloadType;
  logger: EndpointLogger;
  t: AiStreamT;
}): Promise<ResponseType<StoredAttachment[]>> {
  const { storedAttachments, threadId, user, logger, t } = params;
  const results = await mapWithConcurrency(
    [...storedAttachments.entries()],
    4,
    async ([index, attachment]): Promise<ResponseType<StoredAttachment>> => {
      const ref = parseStorageFileRef(attachment.url);
      let refusal: StoredAttachmentRefusal | null = null;
      let metadata: FileMetadata | null = null;
      if (!ref) {
        refusal = "not-a-storage-link";
      } else if (ref.threadId !== threadId) {
        refusal = "other-thread";
      } else {
        const fileId = ref.filename.split(".")[0] ?? "";
        try {
          metadata = fileId
            ? await getStorageAdapter().getFileMetadata(fileId, threadId, {
                strict: true,
              })
            : null;
        } catch (error) {
          logger.error(
            "[File Processing] Stored attachment metadata unreadable",
            {
              error: parseError(error).message,
              index,
            },
          );
          return fail({
            message: t("route.errors.storedAttachmentUnavailable"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        refusal = metadata
          ? await storedAttachmentRefusal({ ref, threadId, metadata, user })
          : "metadata-missing";
      }
      if (refusal || !ref || !metadata) {
        logger.warn("[File Processing] Stored attachment refused", {
          index,
          reason: refusal ?? "metadata-missing",
          count: storedAttachments.length,
          isPublic: user.isPublic,
        });
        return fail({
          message: t("route.errors.storedAttachmentUnavailable"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      return success({
        id: metadata.id,
        url: buildStorageFilePath(threadId, metadata.filename),
        filename: metadata.originalFilename,
        mimeType: metadata.mimeType,
        size: metadata.size,
        ...(attachment.audioMode &&
          metadata.mimeType.startsWith("audio/") && {
            audioMode: attachment.audioMode,
          }),
      });
    },
  );
  const resolved: StoredAttachment[] = [];
  for (const result of results) {
    if (!result.success) {
      return result;
    }
    resolved.push(result.data);
  }
  return success(resolved);
}
