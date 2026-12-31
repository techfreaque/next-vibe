/**
 * Large chat uploads: start, store parts, complete.
 *
 * Bytes never pass through one request: each part is at most the part size of
 * its upload session and goes straight on to storage (S3 multipart
 * on MinIO, staged parts on disk for filesystem storage). Ownership follows
 * the chat rules: incognito and guest uploads belong to the lead, every
 * other upload to the account.
 */

import "server-only";

import { randomUUID } from "node:crypto";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  attachmentMimeType,
  PICTURE_START_BYTES,
  pictureTypeFromStart,
} from "../incognito/file-type-from-name";
import { isAllowedFileType } from "../incognito/file-utils";
import {
  bufferStoredFile,
  type FileMetadata,
  getStorageAdapter,
} from "../storage/index";
import { enqueueStoragePurge } from "../storage/storage-purge/enqueue";
import { CHAT_IMPORT_MAX_BYTES } from "../threads/import/constants";
import {
  CHAT_LARGE_UPLOAD_PART_BYTES,
  CHAT_LARGE_UPLOAD_SESSION_HOURS,
  largeUploadPartCount,
  maxPreUploadBytes,
} from "./constants";
import type {
  ChatUploadCompleteRequestOutput,
  ChatUploadCompleteResponseOutput,
  ChatUploadPartRequestOutput,
  ChatUploadPartResponseOutput,
  ChatUploadStartRequestOutput,
  ChatUploadStartResponseOutput,
} from "./definition";
import type { ChatUploadsT } from "./i18n";
import {
  decodeUploadSessionToken,
  encodeUploadSessionToken,
  type UploadSession,
  uploadSessionTarget,
} from "./token";

const LOG_TAG = "[ChatLargeUpload]";

/**
 * Storage reports that the multipart upload was already aborted, completed,
 * or expired (S3 NoSuchUpload or local staging directory ENOENT).
 */
function isMultipartUploadGoneError(
  error: Error | string | null | undefined,
): boolean {
  if (error instanceof Error) {
    if (error.name === "NoSuchUpload") {
      return true;
    }
    const errno = "code" in error ? error.code : undefined;
    if (errno === "ENOENT") {
      return true;
    }
  }
  const message = parseError(error).message;
  return (
    message.includes("NoSuchUpload") ||
    message.includes("The specified multipart upload does not exist")
  );
}

/** Bytes part `partNumber` must have, so the parts add up to the size. */
export function expectedPartBytes(
  session: Pick<UploadSession, "size" | "partCount" | "partSize">,
  partNumber: number,
): number {
  if (partNumber < session.partCount) {
    return session.partSize;
  }
  return session.size - (session.partCount - 1) * session.partSize;
}

/** The owner a new upload is stored under (chat file ownership rules). */
export function uploadOwner(
  user: JwtPayloadType,
  rootFolderId: DefaultFolderId,
): Pick<UploadSession, "ownerKind" | "ownerId"> {
  return user.isPublic || rootFolderId === DefaultFolderId.INCOGNITO
    ? { ownerKind: "lead", ownerId: user.leadId }
    : { ownerKind: "user", ownerId: user.id };
}

function isSessionOwner(session: UploadSession, user: JwtPayloadType): boolean {
  return session.ownerKind === "user"
    ? !user.isPublic && user.id === session.ownerId
    : user.leadId === session.ownerId;
}

function ownerMetadata(session: Pick<UploadSession, "ownerKind" | "ownerId">): {
  userId?: string;
  leadId?: string;
} {
  return session.ownerKind === "user"
    ? { userId: session.ownerId }
    : { leadId: session.ownerId };
}

export class ChatUploadsRepository {
  static async start(
    data: ChatUploadStartRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: ChatUploadsT,
  ): Promise<ResponseType<ChatUploadStartResponseOutput>> {
    const isImport = data.purpose === "chat-import";
    if (isImport && user.isPublic) {
      return fail({
        message: t("start.errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const importMimeType = /\.zip$/i.test(data.filename)
      ? "application/zip"
      : /\.json$/i.test(data.filename)
        ? "application/json"
        : null;
    const resolvedMimeType = isImport
      ? importMimeType
      : (attachmentMimeType(data.filename, data.mimeType) ?? data.mimeType);
    if (
      !resolvedMimeType ||
      (!isImport && !isAllowedFileType(resolvedMimeType))
    ) {
      logger.info(`${LOG_TAG} Refused file type`, {
        mimeType: data.mimeType,
        size: data.size,
      });
      return fail({
        message: t("errors.fileTypeNotAllowed", { fileType: data.mimeType }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const maxBytes = isImport
      ? CHAT_IMPORT_MAX_BYTES
      : maxPreUploadBytes(resolvedMimeType);
    if (data.size > maxBytes) {
      logger.info(`${LOG_TAG} Refused oversized file`, {
        mimeType: resolvedMimeType,
        size: data.size,
        maxBytes,
      });
      return fail({
        message: t("start.size.validation"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const owner = uploadOwner(
      user,
      isImport ? DefaultFolderId.PRIVATE : data.rootFolderId,
    );
    const threadId = isImport ? `chat-import-${randomUUID()}` : data.threadId;
    const partCount = largeUploadPartCount(data.size);
    try {
      const target = await getStorageAdapter().startMultipartUpload({
        filename: data.filename,
        mimeType: resolvedMimeType,
        threadId,
        ...ownerMetadata(owner),
      });
      const uploadToken = encodeUploadSessionToken({
        ...target,
        purpose: data.purpose,
        filename: data.filename,
        mimeType: resolvedMimeType,
        size: data.size,
        partCount,
        partSize: CHAT_LARGE_UPLOAD_PART_BYTES,
        ...owner,
        expiresAt: Date.now() + CHAT_LARGE_UPLOAD_SESSION_HOURS * 3_600_000,
      });
      logger.debug(`${LOG_TAG} Upload started`, {
        threadId: data.threadId,
        mimeType: data.mimeType,
        size: data.size,
        partCount,
        ownerKind: owner.ownerKind,
      });
      return success({
        uploadToken,
        partSize: CHAT_LARGE_UPLOAD_PART_BYTES,
        partCount,
      });
    } catch (error) {
      logger.error(`${LOG_TAG} Could not start the upload`, {
        error: parseError(error).message,
        mimeType: data.mimeType,
        size: data.size,
      });
      return fail({
        message: t("errors.storageFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async part(
    data: ChatUploadPartRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: ChatUploadsT,
  ): Promise<ResponseType<ChatUploadPartResponseOutput>> {
    const session = ChatUploadsRepository.readSession(
      data.uploadToken,
      user,
      logger,
      t,
    );
    if (!session.success) {
      return session;
    }
    const expected =
      data.partNumber <= session.data.partCount
        ? expectedPartBytes(session.data, data.partNumber)
        : null;
    if (expected === null || data.chunk.size !== expected) {
      logger.info(`${LOG_TAG} Refused part`, {
        partNumber: data.partNumber,
        partCount: session.data.partCount,
        chunkBytes: data.chunk.size,
        expectedBytes: expected,
      });
      return fail({
        message: t("errors.partMismatch"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      const bytes = new Uint8Array(await data.chunk.arrayBuffer());
      const stored = await getStorageAdapter().uploadMultipartPart(
        uploadSessionTarget(session.data),
        data.partNumber,
        bytes,
      );
      return success({ etag: stored.etag });
    } catch (error) {
      const parsed = parseError(error);
      if (isMultipartUploadGoneError(error instanceof Error ? error : parsed)) {
        logger.info(`${LOG_TAG} Upload session no longer exists in storage`, {
          partNumber: data.partNumber,
          partCount: session.data.partCount,
          size: session.data.size,
        });
        return fail({
          message: t("errors.sessionExpired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      logger.error(`${LOG_TAG} Could not store a part`, {
        error: parsed.message,
        partNumber: data.partNumber,
        partCount: session.data.partCount,
        size: session.data.size,
      });
      return fail({
        message: t("errors.storageFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async complete(
    data: ChatUploadCompleteRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: ChatUploadsT,
  ): Promise<ResponseType<ChatUploadCompleteResponseOutput>> {
    const result = await ChatUploadsRepository.completeStored(
      data,
      user,
      logger,
      t,
    );
    if (!result.success) {
      return result;
    }
    const stored = result.data;
    return success({
      fileUrl: stored.url,
      fileId: stored.metadata.id,
      filename: stored.metadata.originalFilename,
      mimeType: stored.metadata.mimeType,
      size: stored.metadata.size,
    });
  }

  static async consumeImport<T>(
    data: ChatUploadCompleteRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: ChatUploadsT,
    consume: (metadata: FileMetadata) => Promise<ResponseType<T>>,
  ): Promise<ResponseType<T>> {
    if (user.isPublic) {
      return fail({
        message: t("complete.errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const result = await ChatUploadsRepository.completeStored(
      data,
      user,
      logger,
      t,
      "chat-import",
    );
    if (!result.success) {
      return result;
    }
    const { metadata } = result.data;
    const adapter = getStorageAdapter();
    try {
      return await consume(metadata);
    } finally {
      try {
        await adapter.deleteFileContent(metadata);
        await adapter.deleteFileMetadata(metadata);
      } catch (error) {
        logger.error(
          `${LOG_TAG} Could not delete temporary import upload`,
          parseError(error),
        );
        await enqueueStoragePurge(db, {
          reason: "fileDeletion",
          userId: user.id,
          leadIds: [],
          threadIds: [`${metadata.threadId}/${metadata.filename}`],
        });
      }
    }
  }

  private static async completeStored(
    data: ChatUploadCompleteRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: ChatUploadsT,
    purpose?: UploadSession["purpose"],
  ): Promise<ResponseType<{ url: string; metadata: FileMetadata }>> {
    const session = ChatUploadsRepository.readSession(
      data.uploadToken,
      user,
      logger,
      t,
    );
    if (!session.success) {
      return session;
    }
    if (session.data.purpose !== purpose) {
      return fail({
        message: t("errors.sessionInvalid"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const numbers = new Set(data.parts.map((part) => part.partNumber));
    if (
      data.parts.length !== session.data.partCount ||
      numbers.size !== session.data.partCount ||
      [...numbers].some((n) => n > session.data.partCount)
    ) {
      logger.info(`${LOG_TAG} Refused completion: parts missing`, {
        partsSent: data.parts.length,
        partCount: session.data.partCount,
      });
      return fail({
        message: t("errors.partsIncomplete"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const adapter = getStorageAdapter();
    const target = uploadSessionTarget(session.data);
    try {
      const stored = await adapter.completeMultipartUpload(target, data.parts, {
        filename: session.data.filename,
        mimeType: session.data.mimeType,
        threadId: session.data.threadId,
        ...ownerMetadata(session.data),
      });
      if (stored.metadata.size !== session.data.size) {
        logger.error(`${LOG_TAG} Stored size differs from the announced size`, {
          storedBytes: stored.metadata.size,
          announcedBytes: session.data.size,
          partCount: session.data.partCount,
        });
        await adapter.deleteFile(stored.fileId, session.data.threadId);
        return fail({
          message: t("errors.storageFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      stored.metadata.mimeType = await ChatUploadsRepository.typeByContent(
        stored.metadata,
        logger,
      );
      logger.debug(`${LOG_TAG} Upload completed`, {
        threadId: session.data.threadId,
        mimeType: stored.metadata.mimeType,
        size: stored.metadata.size,
      });
      return success(stored);
    } catch (error) {
      const parsed = parseError(error);
      if (isMultipartUploadGoneError(error instanceof Error ? error : parsed)) {
        logger.info(`${LOG_TAG} Upload session no longer exists in storage`, {
          partCount: session.data.partCount,
          size: session.data.size,
        });
        return fail({
          message: t("errors.sessionExpired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      logger.error(`${LOG_TAG} Could not complete the upload`, {
        error: parsed.message,
        partCount: session.data.partCount,
        size: session.data.size,
      });
      await adapter.abortMultipartUpload(target).catch(() => undefined);
      return fail({
        message: t("errors.storageFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** The type was announced before the first byte: a picture has to be one. */
  private static async typeByContent(
    metadata: FileMetadata,
    logger: EndpointLogger,
  ): Promise<string> {
    if (!metadata.mimeType.startsWith("image/") || metadata.size === 0) {
      return metadata.mimeType;
    }
    const adapter = getStorageAdapter();
    const start = await adapter.readFileContent(
      metadata.threadId,
      metadata.filename,
      { start: 0, end: Math.min(PICTURE_START_BYTES, metadata.size) - 1 },
    );
    const bytes = start && (await bufferStoredFile(start, logger));
    const mimeType = bytes
      ? pictureTypeFromStart(bytes, metadata.mimeType)
      : metadata.mimeType;
    if (mimeType !== metadata.mimeType) {
      await adapter.writeFileMetadata({ ...metadata, mimeType });
    }
    return mimeType;
  }

  private static readSession(
    token: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: ChatUploadsT,
  ): ResponseType<UploadSession> {
    const decoded = decodeUploadSessionToken(token);
    if (!decoded.ok) {
      logger.info(`${LOG_TAG} Refused upload token`, {
        reason: decoded.reason,
      });
      return fail({
        message: t(
          decoded.reason === "expired"
            ? "errors.sessionExpired"
            : "errors.sessionInvalid",
        ),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (!isSessionOwner(decoded.session, user)) {
      logger.warn(`${LOG_TAG} Upload token used by another caller`, {
        ownerKind: decoded.session.ownerKind,
        isPublic: user.isPublic,
      });
      return fail({
        message: t("errors.sessionInvalid"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    return success(decoded.session);
  }
}
