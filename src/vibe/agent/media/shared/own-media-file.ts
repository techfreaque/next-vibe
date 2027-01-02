/**
 * The caller's own stored media files, for tools that edit or join them
 * without a provider (concat_audio, concat_video, image_audio_to_video,
 * cortex-save-media): open a file only through the file route's ownership
 * check, and store a result owned like any generated file.
 */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { PRIVATE_ADDRESS_REFUSAL } from "next-vibe/core/utils/ssrf-guard";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { type FileMetadata, getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { cortexReadUrlPath } from "../../cortex/_shared/document-download";
import { resolveUploadAttachmentUrl } from "../../cortex/mounts/uploads";
import { scopedTranslation as agentScopedTranslation } from "../../i18n";
import {
  DIRECT_FILE_DEADLINE_MS,
  fetchDirectFile,
} from "../../tools/fetch-url-content/direct-fetch";
import {
  type MediaReferenceFailureHandler,
  ownFilePathsOfCurrentChat,
  PRIVATE_ADDRESS_REFERENCE,
  resolveMediaSource,
} from "./media-generation";
import {
  isMediaHtmlDocument,
  sharePageImageUrl,
} from "./remote-media-reference";

export interface OwnMediaFile {
  bytes: Buffer;
  /** Content type the file was stored with ("" when unknown). */
  mimeType: string;
  /** Owning lead when the file is incognito or guest media. */
  leadId: string | null;
  /** Stored file name (the last URL segment), when the file is in storage. */
  filename: string | null;
}

type StorageFileRead = ReturnType<typeof ChatFileRepository.getFile>;

const storageReads = new Map<string, StorageFileRead>();

/**
 * Calls that run at the same time for one caller and one stored file share one
 * read: six frame calls on a 157 MB video read and copied it six times, 17 s
 * each (prod -hh6yplT 2027-01-02). Nothing is kept once the read has ended.
 */
function readStorageFile(
  ...[ref, user, logger, locale, logTag]: [
    NonNullable<ReturnType<typeof parseStorageFileRef>>,
    JwtPayloadType,
    EndpointLogger,
    CountryLanguage,
    string,
  ]
): StorageFileRead {
  const key = JSON.stringify([
    ref.threadId,
    ref.filename,
    user.isPublic ? null : user.id,
    user.leadId,
    locale,
  ]);
  const running = storageReads.get(key);
  if (running) {
    return running;
  }
  const read = ChatFileRepository.getFile(
    ref,
    user,
    logger,
    locale,
    logTag,
  ).finally(() => storageReads.delete(key));
  storageReads.set(key, read);
  return read;
}

/**
 * One of the caller's own files. Chat/studio storage files pass the same
 * ownership check as the file route (incognito and guest files by leadId),
 * Cortex upload paths resolve to the caller's own attachment. Outside URLs
 * are refused unless the tool passes `publicUrl`: then a public https link
 * is downloaded from this server (SSRF-guarded, robots.txt respected,
 * bounded by the tool's own byte limit). Every media tool that opens files
 * passes it, so a link the user pasted works the same in each, and a file too
 * big to attach can be processed from where it already lives. null =
 * not readable for this caller (the reason is logged under `logTag`).
 */
export async function loadOwnMediaFile(params: {
  url: string;
  position: number;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  logTag: string;
  /**
   * Why the file could not be used. For a link to a file id that is not
   * stored, `ownFilePaths` lists the exact paths of the caller's own files in
   * that thread (newest first), for the tool's answer to the model.
   */
  onFailure?: MediaReferenceFailureHandler;
  /**
   * Accept a public https link, downloading at most `maxBytes`. `pageImage`:
   * the tool wants a picture, so a web page stands for the one main picture it
   * names (webPageRefusal answers a page that names none).
   */
  publicUrl?: {
    maxBytes: number;
    fetchImpl: typeof globalThis.fetch;
    pageImage?: boolean;
  };
}): Promise<OwnMediaFile | null> {
  const { url, position, user, locale, logger, logTag, onFailure } = params;
  const ref = parseStorageFileRef(url);
  if (ref) {
    const file = await readStorageFile(ref, user, logger, locale, logTag);
    if (file.buffer.length === 0) {
      const ownFilePaths = onFailure
        ? await ownFilePathsOfCurrentChat(file.ownFilePaths, user, logger)
        : undefined;
      onFailure?.(file.failure ?? "empty", ownFilePaths);
      logger.info(`${logTag} File not readable`, {
        position,
        reason: file.failure ?? "empty",
      });
      return null;
    }
    // Ownership already passed: the metadata only tells lead-owned
    // (incognito/guest) files apart. Inline thread images carry none.
    const fileId = ref.filename.split(".")[0];
    let metadata: FileMetadata | null = null;
    if (fileId) {
      try {
        metadata = await getStorageAdapter().getFileMetadata(
          fileId,
          ref.threadId,
        );
      } catch (error) {
        // The bytes are already read and owned by the caller: continue with
        // the served content type, but keep the storage failure visible.
        logger.warn(`${logTag} File metadata unreadable`, {
          position,
          error: parseError(error).message,
        });
      }
    }
    return {
      bytes: file.buffer,
      mimeType: metadata?.mimeType ?? file.contentType,
      leadId: metadata?.leadId ?? null,
      filename: ref.filename,
    };
  }
  // A Cortex upload path names a stored attachment: open that file, so its
  // owner and content type come along.
  if (url.startsWith("/uploads/") && !user.isPublic) {
    const attachmentUrl = await resolveUploadAttachmentUrl(user.id, url);
    if (attachmentUrl && parseStorageFileRef(attachmentUrl)) {
      return loadOwnMediaFile({ ...params, url: attachmentUrl });
    }
  }
  // A signed-in Cortex download link is opened as the caller, even when
  // the tool also accepts public URLs. Never fetch it as an anonymous page.
  if (
    params.publicUrl &&
    /^https:\/\//i.test(url) &&
    !cortexReadUrlPath(url.trim(), coreEnv.NEXT_PUBLIC_APP_URL)
  ) {
    return loadPublicMediaUrl({
      url,
      position,
      logger,
      logTag,
      onFailure,
      ...params.publicUrl,
    });
  }
  const reference = await resolveMediaSource(url, user, logger, locale, {
    caller: logTag,
    onFailure: (reason, ownFilePaths) => {
      onFailure?.(reason, ownFilePaths);
      logger.info(`${logTag} File not resolvable`, { position, reason });
    },
  });
  if (!reference || reference.kind === "remote") {
    if (reference) {
      onFailure?.("external-url-requires-owned-file");
    }
    logger.info(`${logTag} File refused: not a stored file`, {
      position,
      external: reference !== null,
    });
    return null;
  }
  return {
    bytes:
      typeof reference.data === "string"
        ? Buffer.from(reference.data, "base64")
        : reference.data,
    mimeType: reference.mimeType,
    leadId: null,
    filename: null,
  };
}

/**
 * The main picture a downloaded web page names (og:image / twitter:image),
 * followed once under the same download rules. null = these bytes are no page,
 * or the page names no picture that loads.
 */
export async function loadPageImage(params: {
  bytes: Uint8Array;
  mimeType: string;
  pageUrl: string;
  maxBytes: number;
  fetchImpl: typeof globalThis.fetch;
}): Promise<{ bytes: Buffer; mimeType: string } | null> {
  const page = URL.parse(params.pageUrl);
  const picture =
    page && isMediaHtmlDocument(params.mimeType, params.bytes)
      ? sharePageImageUrl(params.bytes, page)
      : null;
  if (!picture) {
    return null;
  }
  const fetched = await fetchDirectFile(
    picture.href,
    params.fetchImpl,
    DIRECT_FILE_DEADLINE_MS,
    params.maxBytes,
  );
  return fetched.ok
    ? {
        bytes: Buffer.from(fetched.bytes),
        mimeType: mediaTypeOf(fetched.contentType),
      }
    : null;
}

function mediaTypeOf(contentType: string | null): string {
  return contentType?.split(";")[0]?.trim().toLowerCase() ?? "";
}

/**
 * The answer when a picture tool still holds a web page: it says so and what
 * to send instead, not that a file has the wrong format. null = no page.
 */
export function webPageRefusal(
  file: { bytes: Uint8Array; mimeType: string },
  locale: CountryLanguage,
  position?: number,
): ErrorResponseType | null {
  if (!isMediaHtmlDocument(file.mimeType, file.bytes)) {
    return null;
  }
  return withRouteFailureSource(
    fail({
      message: agentScopedTranslation
        .scopedT(locale)
        .t("media.remoteImageMissing"),
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    }),
    "handler-result",
    "media-image-input-web-page",
    { bytes: file.bytes.length, position },
  );
}

/** Download a public https media link for a tool that accepts one. */
async function loadPublicMediaUrl(params: {
  url: string;
  position: number;
  logger: EndpointLogger;
  logTag: string;
  /**
   * Why the file could not be used. For a link to a file id that is not
   * stored, `ownFilePaths` lists the exact paths of the caller's own files in
   * that thread (newest first), for the tool's answer to the model.
   */
  onFailure?: MediaReferenceFailureHandler;
  maxBytes: number;
  fetchImpl: typeof globalThis.fetch;
  pageImage?: boolean;
}): Promise<OwnMediaFile | null> {
  const { url, position, logger, logTag, onFailure } = params;
  const fetched = await fetchDirectFile(
    url,
    params.fetchImpl,
    DIRECT_FILE_DEADLINE_MS,
    params.maxBytes,
  );
  if (!fetched.ok) {
    onFailure?.(
      fetched.evidence.refusal === PRIVATE_ADDRESS_REFUSAL
        ? PRIVATE_ADDRESS_REFERENCE
        : `public-url-${fetched.evidence.outcome}`,
      undefined,
      fetched.evidence.status,
    );
    logger.info(`${logTag} Public link not loaded`, {
      position,
      outcome: fetched.evidence.outcome,
      status: fetched.evidence.status ?? null,
      bodyBytes: fetched.evidence.bodyBytes ?? null,
      maxBytes: params.maxBytes,
    });
    return null;
  }
  const file = {
    bytes: Buffer.from(fetched.bytes),
    mimeType: mediaTypeOf(fetched.contentType),
  };
  const picture = params.pageImage
    ? await loadPageImage({
        ...file,
        pageUrl: fetched.currentUrl,
        maxBytes: params.maxBytes,
        fetchImpl: params.fetchImpl,
      })
    : null;
  return {
    ...(picture ?? file),
    leadId: null,
    filename: null,
  };
}

/**
 * Store a tool result in our own storage, owned like every generated file:
 * incognito chats and guests by lead, everyone else by user id. A chat run
 * stores under its thread; a standalone run (CLI, MCP, tool page) under a
 * fresh namespace. Returns the file URL, or null after logging the failure.
 */
export async function storeOwnToolMedia(params: {
  bytes: Buffer;
  filename: string;
  mimeType: string;
  user: JwtPayloadType;
  toolExecutionContext: ToolExecutionContext;
  logger: EndpointLogger;
  logTag: string;
}): Promise<string | null> {
  const { bytes, filename, mimeType, user, toolExecutionContext, logger } =
    params;
  const threadId = toolExecutionContext.threadId ?? crypto.randomUUID();
  const leadOwned = toolExecutionContext.threadId
    ? toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO
    : user.isPublic;
  try {
    const uploaded = await getStorageAdapter().uploadFile(bytes, {
      filename,
      mimeType,
      threadId,
      userId: leadOwned ? undefined : user.id,
      leadId: leadOwned ? user.leadId : undefined,
    });
    return uploaded.url || null;
  } catch (error) {
    logger.error(`${params.logTag} Failed to store the result file`, {
      error: parseError(error).message,
      bytes: bytes.byteLength,
      mimeType,
    });
    return null;
  }
}
