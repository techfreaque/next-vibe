/**
 * fetch-url on the caller's OWN chat storage file (an attachment or a
 * generated file link of this instance): read in-process as the caller, the
 * way an own Cortex download link already is. Never another user's file and
 * never the external scraper. The file route's access check runs on top of
 * the ownership check, so admins get no wider reach here than anyone else.
 *
 * Prod 2026-12-19 j9gLgDOh: a customer's model fetched the link of a file
 * from its own chat and got "requires account access"; the bytes were the
 * caller's own.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { mayReadStorageFile } from "../../chat/storage/url-utils";

export interface OwnStorageFile {
  bytes: Uint8Array;
  /** Stored content type, lower case without parameters ("" when unknown). */
  mimeType: string;
  /** Name the file was uploaded with, else its stored name. */
  filename: string;
}

/**
 * The caller's own stored file behind `url`, or null when the link is not a
 * storage file the caller owns (the caller then gets the usual refusal).
 * `unreadable` = the caller owns it but its bytes could not be read.
 */
export async function readOwnStorageFile(params: {
  url: string;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<OwnStorageFile | "unreadable" | null> {
  const { url, user, locale, logger } = params;
  const ref = parseStorageFileRef(url);
  const fileId = ref?.filename.split(".")[0];
  if (!ref || !fileId) {
    return null;
  }
  const metadata = await getStorageAdapter()
    .getFileMetadata(fileId, ref.threadId)
    .catch(() => null);
  if (!metadata || !(await mayReadStorageFile(metadata, user))) {
    return null;
  }
  const { ChatFileRepository } =
    await import("../../chat/threads/files/[threadId]/[filename]/repository");
  const file = await ChatFileRepository.getFile(
    ref,
    user,
    logger,
    locale,
    "fetch-url",
  );
  if (file.failure !== undefined) {
    logger.info("[Fetch URL] Own storage file not readable", {
      reason: file.failure,
    });
    return "unreadable";
  }
  return {
    bytes: new Uint8Array(file.buffer),
    mimeType:
      (metadata.mimeType || file.contentType)
        .split(";")[0]
        ?.trim()
        .toLowerCase() ?? "",
    filename: metadata.originalFilename || metadata.filename,
  };
}

/**
 * The caller's own Cortex file behind a download link of this instance, for
 * saving a copy: reading such a link works in-process, but saveTo refused it
 * as private (prod 2026-12-22 to 12-24 JpHT60y7, six calls). null = not a
 * Cortex link, a guest, or no such file: the usual refusal answers.
 */
export async function readOwnCortexFileBytes(params: {
  path: string | null;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<OwnStorageFile | null> {
  const { user, locale, logger } = params;
  if (!params.path || user.isPublic) {
    return null;
  }
  const { getNode, normalizePath, normalizeToCanonicalPath } =
    await import("../../cortex/repository");
  const path = normalizeToCanonicalPath(normalizePath(params.path), locale);
  const node = await getNode(user.id, path);
  if (!node) {
    return null;
  }
  const { loadWorkspaceFileBytes } =
    await import("../../cortex/_shared/workspace-files");
  const file = await loadWorkspaceFileBytes({ user, locale, node, logger });
  return file
    ? {
        bytes: new Uint8Array(file.bytes),
        mimeType: file.mimeType.split(";")[0]?.trim().toLowerCase() ?? "",
        filename: path.split("/").at(-1) ?? "file",
      }
    : null;
}
