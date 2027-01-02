import "server-only";

/**
 * Cortex workspace files of any type (run_code, fetch save-as-file, the
 * download link).
 *
 * A Cortex file is text. A small UTF-8 text file (CSV, Markdown, source code)
 * is stored as the node's content: searchable, editable, versioned. Anything
 * else (XLSX, DOCX, PDF, images, ZIP, large CSV) is stored once in our file
 * storage under its own namespace owned by the account, and the node at the
 * file's own path (/documents/shops.xlsx) holds a short pointer note with
 * `mediaUrl` + `mimeType` frontmatter, the same format cortex-save-media
 * writes. A pointer node whose path has a non-.md extension IS that file:
 * the download link and run_code read the stored bytes, not the note, and
 * cortex-read and cortex-edit work on its text when it is text.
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

import {
  bufferStoredFile,
  getStorageAdapter,
  type StoredFileContent,
} from "../../chat/storage/index";
import { logChatStorageReadFailure } from "../../chat/storage/read-error";
import {
  buildStorageFilePath,
  parseStorageFileRef,
} from "../../chat/storage/storage-url";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import {
  decodeUtf8,
  mayBeText,
  mimeTypeForPath,
} from "../../tools/run-code/file-types";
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
import { storeOwnMediaCopy } from "./own-media";

/** Text files up to this size are stored as the node's content. */
export const WORKSPACE_INLINE_TEXT_MAX_BYTES = 256 * 1024;

/** Stored text up to this size is read and edited like the node's content. */
const WORKSPACE_STORED_TEXT_MAX_BYTES = 1024 * 1024;

export interface WorkspaceBinaryPointer {
  mediaUrl: string;
}

function workspaceMediaUrl(
  node: Pick<CortexNode, "nodeType" | "frontmatter">,
): string | null {
  const url = node.frontmatter?.["mediaUrl"];
  return node.nodeType === CortexNodeType.FILE && typeof url === "string" && url
    ? url
    : null;
}

/**
 * The stored file behind a node, when the node is a file pointer at a
 * non-Markdown path. `.md` pointers (cortex-save-media) stay notes.
 */
export function workspaceBinaryPointer(
  node: Pick<CortexNode, "path" | "frontmatter" | "nodeType">,
): WorkspaceBinaryPointer | null {
  const mediaUrl = workspaceMediaUrl(node);
  return mediaUrl && !/\.md$/i.test(node.path) ? { mediaUrl } : null;
}

/**
 * The file a `cortex:<id>` link means: a saved-media note's link shows and
 * hands over its media, so the note is named like the stored file.
 */
export function linkedWorkspaceFile<
  T extends Pick<CortexNode, "path" | "frontmatter" | "nodeType">,
>(node: T): T {
  const url = workspaceMediaUrl(node);
  const extension = url
    ? parseStorageFileRef(url)?.filename.split(".").pop()
    : undefined;
  return extension
    ? { ...node, path: node.path.replace(/\.md$/i, `.${extension}`) }
    : node;
}

interface MediaReader {
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}

interface WorkspaceMediaReader extends MediaReader {
  node: Pick<CortexNode, "path" | "frontmatter" | "nodeType" | "content">;
}

/**
 * Frontmatter is editable. Resolve only exact, account-owned storage objects
 * and apply the same access check that will protect the returned media URL.
 */
async function resolveWorkspaceMedia(
  url: string,
  { user, locale, logger }: MediaReader,
): Promise<{ threadId: string; filename: string; mimeType: string } | null> {
  const ref = parseStorageFileRef(url);
  const fileId = ref?.filename.split(".")[0];
  if (!ref || !fileId) {
    return null;
  }
  const metadata = await getStorageAdapter().getFileMetadata(
    fileId,
    ref.threadId,
    {
      strict: true,
    },
  );
  if (
    metadata?.uploadedBy !== user.id ||
    metadata.leadId ||
    metadata.threadId !== ref.threadId ||
    metadata.filename !== ref.filename
  ) {
    return null;
  }
  const source = await ChatFileRepository.getFileSource(
    ref,
    user,
    logger,
    locale,
    undefined,
    "cortex-workspace-media",
  );
  if (source?.filename !== ref.filename || source.inlineBytes) {
    return null;
  }
  const storedType = source.contentType.toLowerCase();
  const mimeType =
    storedType === storedType.trim() &&
    /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/.test(storedType)
      ? storedType
      : "application/octet-stream";
  return { ...ref, mimeType };
}

interface WorkspaceMediaPreview {
  url: string;
  mimeType: string;
  /** "file": nothing to show here, only to open. */
  kind: "image" | "audio" | "video" | "pdf" | "file";
  size: number;
}

const PREVIEW_KIND_BY_MIME = new Map<string, WorkspaceMediaPreview["kind"]>([
  ["application/pdf", "pdf"],
  ["image/png", "image"],
  ["image/jpeg", "image"],
  ["image/gif", "image"],
  ["image/webp", "image"],
  ["image/avif", "image"],
  ["audio/aac", "audio"],
  ["audio/flac", "audio"],
  ["audio/mp4", "audio"],
  ["audio/mpeg", "audio"],
  ["audio/ogg", "audio"],
  ["audio/wav", "audio"],
  ["audio/webm", "audio"],
  ["video/mp4", "video"],
  ["video/webm", "video"],
]);

/** Metadata for inline preview of a saved note or a stored workspace file. */
export async function readWorkspaceMediaPreview({
  node,
  ...reader
}: WorkspaceMediaReader): Promise<WorkspaceMediaPreview | undefined> {
  const url = workspaceMediaUrl(node);
  return url ? readStoredMediaPreview(url, reader) : undefined;
}

/** The same for a file a chat holds. */
export async function readStoredMediaPreview(
  url: string,
  params: MediaReader,
): Promise<WorkspaceMediaPreview | undefined> {
  try {
    const file = await resolveWorkspaceMedia(url, params);
    if (!file) {
      return undefined;
    }
    const { mimeType, threadId, filename } = file;
    const kind = PREVIEW_KIND_BY_MIME.get(mimeType) ?? "file";
    const size = await getStorageAdapter().getFileSize(threadId, filename);
    return size !== null && size > 0
      ? { url: buildStorageFilePath(threadId, filename), mimeType, kind, size }
      : undefined;
  } catch (error) {
    params.logger.error("[CortexFile] Preview lookup failed", {
      error: parseError(error).message,
    });
    return undefined;
  }
}

export interface WorkspaceFileBytes {
  bytes: Buffer;
  mimeType: string;
  /** True when read from file storage (the node is a pointer). */
  stored: boolean;
}

async function openWorkspaceStoredFile(
  pointer: WorkspaceBinaryPointer,
  params: WorkspaceMediaReader,
): Promise<(StoredFileContent & { mimeType: string }) | null> {
  const file = await resolveWorkspaceMedia(pointer.mediaUrl, params);
  if (!file) {
    return null;
  }
  const content = await getStorageAdapter().readFileContent(
    file.threadId,
    file.filename,
  );
  return content && { ...content, mimeType: file.mimeType };
}

/** Open an authorized download without waiting for object storage to send the body. */
export async function streamWorkspaceStoredFile(
  pointer: WorkspaceBinaryPointer,
  params: WorkspaceMediaReader,
): Promise<(StoredFileContent & { mimeType: string }) | null> {
  try {
    const file = await openWorkspaceStoredFile(pointer, params);
    if (!file) {
      return null;
    }
    const reader = file.body.getReader();
    let remaining = file.length;
    let cancelled = false;
    const body = new ReadableStream<Uint8Array<ArrayBuffer>>(
      {
        async pull(controller): Promise<void> {
          try {
            const chunk = await reader.read();
            if (cancelled) {
              return;
            }
            if (chunk.done && remaining === 0) {
              controller.close();
              return;
            }
            if (!chunk.done && chunk.value.byteLength <= remaining) {
              remaining -= chunk.value.byteLength;
              controller.enqueue(chunk.value);
              return;
            }
            logChatStorageReadFailure(
              "stream-workspace-file",
              "CONTENT_LENGTH_MISMATCH",
              params.logger,
            );
            controller.error(new Error("Workspace file length mismatch"));
            await reader.cancel();
          } catch (error) {
            if (!cancelled) {
              params.logger.error("[CortexFile] Stored file transfer failed", {
                error: parseError(error).message,
              });
              controller.error(error);
            }
          }
        },
        cancel(reason): Promise<void> {
          cancelled = true;
          return reader.cancel(reason);
        },
      },
      { highWaterMark: 0 },
    );
    return { ...file, body };
  } catch (error) {
    params.logger.error("[CortexFile] Stored file read failed", {
      error: parseError(error).message,
    });
    return null;
  }
}

/**
 * The bytes of a native Cortex file: the stored file for a pointer node,
 * else the UTF-8 content. null = no such file, or its stored copy is gone.
 */
export async function loadWorkspaceFileBytes(
  params: WorkspaceMediaReader,
): Promise<WorkspaceFileBytes | null> {
  const { node, logger } = params;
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
  try {
    const file = await openWorkspaceStoredFile(pointer, params);
    if (!file) {
      return null;
    }
    const bytes = await bufferStoredFile(file, logger);
    return bytes ? { bytes, mimeType: file.mimeType, stored: true } : null;
  } catch (error) {
    logger.error("[CortexFile] Stored file read failed", {
      error: parseError(error).message,
    });
    return null;
  }
}

/**
 * The text of a file stored behind a pointer node. null = the node is no
 * pointer, or its file is no text, too large or gone.
 */
export async function loadWorkspaceStoredText(
  params: WorkspaceMediaReader,
): Promise<string | null> {
  const { node, logger } = params;
  const pointer = workspaceBinaryPointer(node);
  if (!pointer || !mayBeText(node.path)) {
    return null;
  }
  try {
    const file = await openWorkspaceStoredFile(pointer, params);
    if (!file) {
      return null;
    }
    if (file.length > WORKSPACE_STORED_TEXT_MAX_BYTES) {
      await file.body.cancel();
      return null;
    }
    const bytes = await bufferStoredFile(file, logger);
    return bytes && decodeUtf8(bytes);
  } catch (error) {
    logger.error("[CortexFile] Stored text read failed", {
      error: parseError(error).message,
    });
    return null;
  }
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
 * Small UTF-8 text is stored inline; everything else goes to file storage
 * behind a pointer node.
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
  /** One id for files saved together: one change to undo. */
  changeId?: string;
  toolExecutionContext: ToolExecutionContext;
  platform: Platform;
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
    mayBeText(path) && bytes.byteLength <= WORKSPACE_INLINE_TEXT_MAX_BYTES
      ? decodeUtf8(bytes)
      : null;
  if (text !== null) {
    const written = await CortexWriteRepository.writeFile({
      changeId: params.changeId,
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

  // Both adapters read the bytes during this awaited call, so borrow the view.
  const stored = await storeOwnMediaCopy({
    bytes: Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength),
    filename: basename(path),
    mimeType,
    userId: user.id,
    logger,
  });
  if (!stored) {
    return fail({
      message: writeT("post.errors.server.title"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  const written = await CortexWriteRepository.writeFile({
    changeId: params.changeId,
    userId: user.id,
    user,
    locale,
    path,
    content: buildSavedMediaNode({
      title: basename(path),
      description: basename(path),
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
    await stored.discard();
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
