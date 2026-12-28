/**
 * Browser side of large chat uploads: start, send each part, complete.
 * Parts go one after another; a part that fails on the network is sent once
 * more before the upload gives up.
 *
 * A request the browser never sent because the page was hidden (Android
 * Chrome holds background fetches; prod lYsf5_NsrBCaeom7 2026-12-18: a part
 * PUT 58 s after the user switched apps, both tries unsent, the new thread
 * reverted) waits for the page to be visible and goes out then
 * (retryPreRequestTransport: start and complete only when no byte left the
 * browser; a part after any loss, since re-storing it replaces it).
 */

/**
 * Start and complete are not idempotent (a repeat opens a second upload or
 * completes one that is gone): resent only when provably unsent. Re-storing
 * the same part number replaces it, so a lost part is resent after any loss.
 */
const UNSENT_RETRY = {
  retryPreRequestTransport: { idempotent: false },
} as const;
const PART_RETRY = { retryPreRequestTransport: { idempotent: true } } as const;

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { mimeTypeFromFileName } from "../incognito/file-type-from-name";
import definitions, {
  type ChatUploadCompleteRequestOutput,
  type ChatUploadCompleteResponseOutput,
  type ChatUploadPartResponseOutput,
} from "./definition";

interface ChatFileUploadParams {
  file: File;
  threadId: string;
  rootFolderId: DefaultFolderId;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  purpose?: "chat-import";
  onProgress?: (uploadedBytes: number) => void;
}

export async function uploadChatFileParts(
  params: ChatFileUploadParams,
): Promise<ResponseType<ChatUploadCompleteRequestOutput>> {
  const {
    file,
    threadId,
    rootFolderId,
    user,
    logger,
    locale,
    purpose,
    onProgress,
  } = params;
  const mimeType =
    file.type.split(";", 1)[0]?.trim() ||
    mimeTypeFromFileName(file.name) ||
    "application/octet-stream";
  const started = await apiClient.mutate(
    definitions.POST,
    logger,
    user,
    {
      threadId,
      rootFolderId,
      filename: file.name,
      mimeType,
      size: file.size,
      ...(purpose && { purpose }),
    },
    undefined,
    locale,
    UNSENT_RETRY,
  );
  if (!started.success) {
    return started;
  }
  const { uploadToken, partSize, partCount } = started.data;
  const parts: Array<{ partNumber: number; etag: string }> = [];
  const maxPartAttempts = 3;
  for (let partNumber = 1; partNumber <= partCount; partNumber++) {
    const offset = (partNumber - 1) * partSize;
    const chunk = new File(
      [file.slice(offset, Math.min(offset + partSize, file.size))],
      `part-${partNumber}`,
      { type: "application/octet-stream" },
    );
    const putPart = (): Promise<ResponseType<ChatUploadPartResponseOutput>> =>
      apiClient.mutate(
        definitions.PUT,
        logger,
        user,
        { uploadToken, partNumber, chunk },
        undefined,
        locale,
        PART_RETRY,
      );
    let stored = await putPart();
    for (
      let attempt = 1;
      attempt < maxPartAttempts &&
      !stored.success &&
      stored.errorType !== ErrorResponseTypes.VALIDATION_ERROR &&
      stored.errorType !== ErrorResponseTypes.FORBIDDEN;
      attempt++
    ) {
      stored = await putPart();
    }
    if (!stored.success) {
      logger.info("Large chat upload stopped at a part", {
        partNumber,
        partCount,
        size: file.size,
        mimeType: file.type,
      });
      return stored;
    }
    parts.push({ partNumber, etag: stored.data.etag });
    onProgress?.(offset + chunk.size);
  }
  return success({ uploadToken, parts });
}

export async function uploadLargeChatFile(
  params: Omit<ChatFileUploadParams, "purpose">,
): Promise<ResponseType<ChatUploadCompleteResponseOutput>> {
  const { file, user, logger, locale } = params;
  const startedAt = performance.now();
  const uploaded = await uploadChatFileParts(params);
  if (!uploaded.success) {
    return uploaded;
  }
  const completed = await apiClient.mutate(
    definitions.PATCH,
    logger,
    user,
    uploaded.data,
    undefined,
    locale,
    UNSENT_RETRY,
  );
  if (completed.success) {
    logger.debug("Large chat upload finished", {
      size: file.size,
      partCount: uploaded.data.parts.length,
      durationMs: Math.round(performance.now() - startedAt),
    });
  }
  return completed;
}
