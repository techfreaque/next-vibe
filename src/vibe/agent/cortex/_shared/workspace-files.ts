import "server-only";

/**
 * Cortex workspace files of any type (run_code, fetch save-as-file, the
 * download link).
 *
 * A Cortex file is text. A small UTF-8 text file (CSV, JSON, Markdown...) is
 * stored as the node's content: searchable, editable, versioned. Anything
 * else (XLSX, DOCX, PDF, images, ZIP, large CSV) is stored once in our file
 * storage under its own namespace owned by the account, and the node at the
 * file's own path (/documents/shops.xlsx) holds a short pointer note with
 * `mediaUrl` + `mimeType` frontmatter, the same format cortex-save-media
 * writes. A pointer node whose path has a non-.md extension IS that file:
 * the download link and run_code read the stored bytes, not the note.
 *
 * Writes go through CortexWriteRepository (path rules, revisions, embedding,
 * realtime events); the orphan sweep keeps every namespace a live Cortex file
 * references, so an overwritten pointer frees its old copy.
 */
import { coreEnv } from "next-vibe/core/env";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { getStorageAdapter } from "../../chat/storage/index";
import {
  decodeUtf8,
  isTextExtension,
  mimeTypeForPath,
} from "../../run-code/file-types";
import { loadOwnMediaFile } from "../../shared/own-media-file";
import type { CortexNode } from "../db";
import { CortexNodeType } from "../enum";
import {
  basename,
  getNode,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import { buildSavedMediaNode } from "../save-media/repository";
import { scopedTranslation as writeScopedTranslation } from "../write/i18n";
import { CortexWriteRepository } from "../write/repository";
import { cortexDownloadUrl } from "./document-download";

/** Text files up to this size are stored as the node's content. */
export const WORKSPACE_INLINE_TEXT_MAX_BYTES = 256 * 1024;

export interface WorkspaceBinaryPointer {
  mediaUrl: string;
  mimeType: string;
}

/**
 * The stored file behind a node, when the node is a file pointer at a
 * non-Markdown path. `.md` pointers (cortex-save-media) stay notes.
 */
export function workspaceBinaryPointer(
  node: Pick<CortexNode, "path" | "frontmatter" | "nodeType">,
): WorkspaceBinaryPointer | null {
  if (node.nodeType !== CortexNodeType.FILE || /\.md$/i.test(node.path)) {
    return null;
  }
  const frontmatter = node.frontmatter;
  const mediaUrl = frontmatter?.["mediaUrl"];
  if (typeof mediaUrl !== "string" || mediaUrl === "") {
    return null;
  }
  const mimeType = frontmatter?.["mimeType"];
  return {
    mediaUrl,
    mimeType:
      typeof mimeType === "string" && mimeType !== ""
        ? mimeType
        : mimeTypeForPath(node.path),
  };
}

export interface WorkspaceFileBytes {
  bytes: Buffer;
  mimeType: string;
  /** True when read from file storage (the node is a pointer). */
  stored: boolean;
}

/**
 * The bytes of a native Cortex file: the stored file for a pointer node,
 * else the UTF-8 content. null = no such file, or its stored copy is gone.
 */
export async function loadWorkspaceFileBytes(params: {
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  node: CortexNode;
  logger: EndpointLogger;
}): Promise<WorkspaceFileBytes | null> {
  const { user, locale, node, logger } = params;
  if (node.nodeType !== CortexNodeType.FILE) {
    return null;
  }
  const pointer = workspaceBinaryPointer(node);
  if (!pointer) {
    return {
      bytes: Buffer.from(node.content ?? "", "utf8"),
      mimeType: mimeTypeForPath(node.path),
      stored: false,
    };
  }
  const file = await loadOwnMediaFile({
    url: pointer.mediaUrl,
    position: 1,
    user,
    locale,
    logger,
    logTag: "[CortexFile]",
  });
  if (!file) {
    return null;
  }
  return { bytes: file.bytes, mimeType: pointer.mimeType, stored: true };
}

export interface SavedWorkspaceFile {
  path: string;
  size: number;
  mimeType: string;
  created: boolean;
  /** Stored as a file with a pointer node (false = inline text). */
  stored: boolean;
  /** Owner-only download link of the file itself. */
  downloadUrl: string;
}

/**
 * Save bytes as a Cortex file at `path` (/documents/... or /memories/...).
 * Small UTF-8 text with a text extension is stored inline; everything else
 * goes to file storage behind a pointer node.
 */
export async function saveWorkspaceFile(params: {
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  path: string;
  bytes: Uint8Array;
  /** Detected content type; defaults to the one of the file extension. */
  mimeType?: string;
  /** Where the file came from (pointer note), e.g. "run_code" or a URL. */
  savedFrom: string;
  toolExecutionContext: ToolExecutionContext;
  platform?: Platform;
  logger: EndpointLogger;
}): Promise<ResponseType<SavedWorkspaceFile>> {
  const { user, locale, bytes, savedFrom, toolExecutionContext, logger } =
    params;
  const path = normalizeToCanonicalPath(normalizePath(params.path), locale);
  const mimeType = params.mimeType ?? mimeTypeForPath(path);
  const { t: writeT } = writeScopedTranslation.scopedT(locale);
  const downloadUrl = cortexDownloadUrl(
    coreEnv.NEXT_PUBLIC_APP_URL,
    locale,
    path,
  );

  const text =
    isTextExtension(path) && bytes.byteLength <= WORKSPACE_INLINE_TEXT_MAX_BYTES
      ? decodeUtf8(bytes)
      : null;
  if (text !== null) {
    const written = await CortexWriteRepository.writeFile({
      userId: user.id,
      user,
      locale,
      path,
      content: text,
      createParents: true,
      logger,
      t: writeT,
      toolExecutionContext,
      platform: params.platform,
    });
    if (!written.success) {
      return written;
    }
    return success({
      path: written.data.responsePath,
      size: bytes.byteLength,
      mimeType,
      created: written.data.created,
      stored: false,
      downloadUrl: cortexDownloadUrl(
        coreEnv.NEXT_PUBLIC_APP_URL,
        locale,
        written.data.responsePath,
      ),
    });
  }

  // Refuse before uploading when the path cannot take a file at all.
  const existing = await getNode(user.id, path);
  if (existing && existing.nodeType !== CortexNodeType.FILE) {
    return fail({
      message: writeT("post.errors.invalidFilePath"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }

  // Own namespace, owned by the account: the file outlives any chat.
  const namespace = crypto.randomUUID();
  let stored: { url: string; fileId: string };
  try {
    const uploaded = await getStorageAdapter().uploadFile(Buffer.from(bytes), {
      filename: basename(path),
      mimeType,
      threadId: namespace,
      userId: user.id,
    });
    stored = { url: uploaded.url, fileId: uploaded.fileId };
  } catch (error) {
    logger.error("[CortexFile] Failed to store the file", {
      error: parseError(error).message,
      bytes: bytes.byteLength,
      mimeType,
    });
    return fail({
      message: writeT("post.errors.server.title"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
  if (!stored.url) {
    logger.error("[CortexFile] Storage returned no URL", {
      bytes: bytes.byteLength,
      mimeType,
    });
    return fail({
      message: writeT("post.errors.server.title"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  const written = await CortexWriteRepository.writeFile({
    userId: user.id,
    user,
    locale,
    path,
    content: buildSavedMediaNode({
      title: basename(path),
      mediaUrl: stored.url,
      mimeType,
      size: bytes.byteLength,
      savedFrom,
      savedAt: new Date(),
    }),
    createParents: true,
    logger,
    t: writeT,
    toolExecutionContext,
    platform: params.platform,
  });
  if (!written.success) {
    await getStorageAdapter()
      .deleteFile(stored.fileId, namespace)
      .catch((error: Error) => {
        logger.warn("[CortexFile] Unused copy not removed", {
          error: parseError(error).message,
        });
      });
    return written;
  }
  return success({
    path: written.data.responsePath,
    size: bytes.byteLength,
    mimeType,
    created: written.data.created,
    stored: true,
    downloadUrl,
  });
}
