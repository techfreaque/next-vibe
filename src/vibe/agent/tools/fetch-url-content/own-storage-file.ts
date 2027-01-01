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
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { type FileMetadata, getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { mayReadStorageFile } from "../../chat/storage/url-utils";

export interface OwnStorageFile {
  bytes: Uint8Array;
  /** Stored content type, lower case without parameters ("" when unknown). */
  mimeType: string;
  /** Name the file was uploaded with, else its stored name. */
  filename: string;
}

function storedMetadata(file: {
  threadId: string;
  filename: string;
}): Promise<FileMetadata | null> {
  const fileId = file.filename.split(".")[0];
  return fileId
    ? getStorageAdapter()
        .getFileMetadata(fileId, file.threadId)
        .catch(() => null)
    : Promise.resolve(null);
}

/** The file route finds an own file by its name under any chat: so does this. */
async function ownFileNamed(
  filename: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<FileMetadata | null> {
  try {
    const { findOwnedStoredFile } =
      await import("../../chat/storage/owner-index/index-store");
    const owned = await findOwnedStoredFile(filename, {
      userId: user.isPublic ? null : user.id,
      leadId: user.leadId ?? null,
    });
    return owned && (await storedMetadata(owned));
  } catch (error) {
    logger.error("[Fetch URL] Own file lookup failed", parseError(error));
    return null;
  }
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
  const linked = parseStorageFileRef(url);
  if (!linked) {
    return null;
  }
  const metadata =
    (await storedMetadata(linked)) ??
    (await ownFileNamed(linked.filename, user, logger));
  if (!metadata || !(await mayReadStorageFile(metadata, user))) {
    return null;
  }
  const ref = { threadId: metadata.threadId, filename: metadata.filename };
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

/** The link of the attachment or generated file a read-only Cortex path shows. */
async function storedFileBehind(
  path: string,
  userId: string,
): Promise<string | null> {
  if (path.startsWith("/uploads/")) {
    const { resolveUploadAttachmentUrl } =
      await import("../../cortex/mounts/uploads");
    return resolveUploadAttachmentUrl(userId, path);
  }
  if (path.startsWith("/gens/")) {
    const { resolveGenMedia } = await import("../../cortex/mounts/gens");
    return (await resolveGenMedia(userId, path))?.mediaUrl ?? null;
  }
  return null;
}

/**
 * The caller's own Cortex file behind a download link of this instance, for
 * saving a copy: reading such a link works in-process, but saveTo refused it
 * as private (prod 2026-12-22 to 12-24 JpHT60y7, six calls). A path under
 * /uploads or /gens stands for the stored file it describes. null = not a
 * Cortex link, a guest, or no such file.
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
    const stored = await storedFileBehind(path, user.id);
    const file = stored
      ? await readOwnStorageFile({ url: stored, user, locale, logger })
      : null;
    return file === "unreadable" ? null : file;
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
