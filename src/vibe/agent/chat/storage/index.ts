/**
 * Storage adapter factory for chat file attachments
 * Supports both S3 and local filesystem storage
 */

import { readBoundedRequestBody } from "next-vibe/core/route/body-limit";
import type { EndpointLogger } from "next-vibe/logger/types";

import { agentEnv } from "../../env";
import { LocalStorageAdapter } from "./local-adapter";
import { storedFileOwnerIndex } from "./owner-index/index-store";
import { logChatStorageReadFailure } from "./read-error";
import { S3StorageAdapter } from "./s3-adapter";

export interface ByteRange {
  start: number;
  end: number;
}

/** Size and validators of stored bytes, without opening a response body. */
export interface StoredFileStat {
  size: number;
  /** Strong validator: S3 ETag, or size + mtime for the filesystem. */
  etag: string;
  lastModified: Date;
}

export interface StoredFileContent {
  body: ReadableStream<Uint8Array<ArrayBuffer>>;
  length: number;
}

/** Assemble a stored stream for callers that require bytes, yielding between chunks. */
export async function bufferStoredFile(
  file: StoredFileContent,
  logger: EndpointLogger,
): Promise<Buffer | null> {
  const result = await readBoundedRequestBody(file.body, file.length);
  if (result.tooLarge || result.bytes.byteLength !== file.length) {
    logChatStorageReadFailure(
      "buffer-stored-file",
      "CONTENT_LENGTH_MISMATCH",
      logger,
    );
    return null;
  }
  const { bytes } = result;
  return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

// ─── File Storage Types ───────────────────────────────────────────────────────

export interface FileMetadata {
  id: string;
  filename: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  uploadedAt: Date;
  uploadedBy?: string;
  /**
   * Owning lead for files from incognito threads and guests' standalone tool
   * runs (no server-side thread row). Serving matches it against the
   * caller's leadId, so the same browser keeps access whether or not the
   * user is logged in. The guest-media-cleanup job applies retention to these
   * files, including incognito uploads made while signed in.
   */
  leadId?: string;
  threadId: string;
  messageId?: string;
}

export interface FileListOptions {
  strict?: boolean;
  signal?: AbortSignal;
  /** Only return files uploaded after this cutoff. */
  uploadedAfter?: Date;
  fileIdPrefix?: string;
  /** Opt into bounded parallel metadata reads for maintenance scans. */
  parallelMetadataReads?: boolean;
}

/**
 * Owner index the adapters keep in step with the metadata objects
 * (./owner-index). `record` runs before a metadata object is written (a
 * rejection fails the write, so no owned file exists unindexed); `forget`
 * runs after one is deleted.
 */
export interface StoredFileOwnerIndex {
  record(file: FileMetadata): Promise<void>;
  forget(file: Pick<FileMetadata, "id" | "threadId">): Promise<void>;
}

export interface ListedFileDeleteOptions {
  file: FileMetadata;
  signal?: AbortSignal;
}

export interface FileUploadMetadata {
  filename: string;
  mimeType: string;
  threadId: string;
  messageId?: string;
  userId?: string;
  leadId?: string;
  /** First two UUID groups followed by a hyphen, for prefix-scoped listings. */
  fileIdPrefix?: string;
  /**
   * Fixed file id for shared static assets (voice preview clips): a re-upload
   * overwrites the same key instead of adding a copy. Single path segment.
   */
  fileId?: string;
}

/** One parted upload in progress (S3 multipart, or staged parts on disk). */
export interface MultipartUploadTarget {
  threadId: string;
  fileId: string;
  /** `{fileId}.{ext}`: the name the finished file is stored under. */
  storedFilename: string;
  /** S3 UploadId, or the staging directory name on disk. */
  uploadId: string;
}

export interface MultipartUploadPart {
  partNumber: number;
  etag: string;
}

export interface StorageAdapter {
  /**
   * Start a parted upload for a file too big for one request. Nothing is
   * listed or served until completeMultipartUpload writes the metadata.
   */
  startMultipartUpload(
    metadata: FileUploadMetadata,
  ): Promise<MultipartUploadTarget>;

  /** Store one part (1-based). Returns the ETag the completion must name. */
  uploadMultipartPart(
    target: MultipartUploadTarget,
    partNumber: number,
    bytes: Uint8Array,
  ): Promise<{ etag: string }>;

  /** Join the parts into the stored file and write its metadata. */
  completeMultipartUpload(
    target: MultipartUploadTarget,
    parts: readonly MultipartUploadPart[],
    metadata: FileUploadMetadata,
  ): Promise<{ url: string; fileId: string; metadata: FileMetadata }>;

  /** Drop a parted upload and every stored part. Idempotent. */
  abortMultipartUpload(target: MultipartUploadTarget): Promise<void>;

  /**
   * Abort parted uploads started before `startedBefore` (closed tabs, lost
   * connections). Returns how many were aborted.
   */
  abortStaleMultipartUploads(
    startedBefore: Date,
    signal?: AbortSignal,
  ): Promise<number>;

  /**
   * Upload a file and return its metadata and URL
   */
  uploadFile(
    file: File | Buffer,
    metadata: FileUploadMetadata,
  ): Promise<{
    url: string;
    fileId: string;
    metadata: FileMetadata;
  }>;

  /**
   * Copy a stored file under a new id, as another thread's or person's file.
   * The bytes never pass through this process. The caller checks access.
   */
  copyFile(
    source: Pick<FileMetadata, "threadId" | "filename" | "size">,
    metadata: FileUploadMetadata,
  ): Promise<{ url: string; metadata: FileMetadata }>;

  /**
   * Delete a file by its ID. Pass the owning threadId when known: it skips the
   * search across every thread namespace. A listed file avoids rereading its
   * metadata and makes failures visible to the caller.
   */
  deleteFile(
    fileId: string,
    threadId?: string,
    listed?: ListedFileDeleteOptions,
  ): Promise<void>;

  /**
   * Strict, idempotent, permanent deletes for the guest media cleanup and the
   * storage purge: on a versioned bucket every version of the object goes.
   * Never inside a database transaction: the owner index needs a connection of
   * its own, and PGlite has only one (storage-purge/file-deletion.ts).
   */
  deleteFileContent(file: FileMetadata, signal?: AbortSignal): Promise<void>;
  deleteFileMetadata(file: FileMetadata): Promise<void>;
  writeFileMetadata(file: FileMetadata): Promise<void>;

  /**
   * Get a file's public URL
   */
  getFileUrl(fileId: string): Promise<string>;

  /**
   * Get file metadata. Pass the owning threadId when known: it reads the one
   * metadata object directly instead of searching every thread namespace
   * (on S3 that search lists the whole bucket per call).
   * A strict scoped S3 read rejects on failures other than a missing key.
   */
  getFileMetadata(
    fileId: string,
    threadId?: string,
    options?: { strict: boolean },
  ): Promise<FileMetadata | null>;

  /**
   * Check if a file exists
   */
  fileExists(fileId: string): Promise<boolean>;

  /**
   * Read file contents as base64
   * Used for passing file data to AI when processing message history
   */
  readFileAsBase64(fileId: string, threadId: string): Promise<string | null>;

  /**
   * Read a file's raw bytes plus its metadata with one metadata lookup.
   * Used to serve files: no base64 round trip on the event loop (a video was
   * encoded to base64 and decoded back per request, prod lag 2026-11-25).
   */
  readFileBytes(
    fileId: string,
    threadId: string,
  ): Promise<{ bytes: Buffer; metadata: FileMetadata } | null>;

  /** Size of the stored bytes, without opening a response body. */
  getFileSize(threadId: string, filename: string): Promise<number | null>;

  /** Size, ETag and Last-Modified of the stored bytes (HEAD / stat). */
  getFileStat(
    threadId: string,
    filename: string,
  ): Promise<StoredFileStat | null>;

  /** Open the stored bytes by filename, optionally for an inclusive byte range. */
  readFileContent(
    threadId: string,
    filename: string,
    range?: ByteRange,
  ): Promise<StoredFileContent | null>;

  /**
   * List all file metadata entries within a given threadId namespace.
   * Used for cleanup tasks that need to enumerate files without knowing their IDs.
   */
  listFilesByThread(
    threadId: string,
    options?: FileListOptions,
  ): Promise<FileMetadata[]>;

  /**
   * List every threadId namespace that holds files (stored threads, incognito
   * threads, standalone tool namespaces, caches). Used by storage cleanup jobs.
   */
  listThreadIds(signal?: AbortSignal): Promise<string[]>;

  /**
   * The namespaces of {@link listThreadIds} one page at a time, for
   * full-bucket scans that must not hold the whole listing. Adapters without
   * it are read through listThreadIds.
   */
  iterateThreadIds?(signal?: AbortSignal): AsyncGenerator<string[]>;

  /**
   * The files of {@link listFilesByThread} one page at a time. Adapters
   * without it are read through listFilesByThread.
   */
  iterateFilesByThread?(
    threadId: string,
    options?: FileListOptions,
  ): AsyncGenerator<FileMetadata[]>;
}

let storageInstance: StorageAdapter | null = null;

/**
 * Get or create the storage adapter instance (singleton)
 */
export function getStorageAdapter(): StorageAdapter {
  if (storageInstance) {
    return storageInstance;
  }

  storageInstance =
    agentEnv.CHAT_STORAGE_TYPE === "s3"
      ? new S3StorageAdapter(storedFileOwnerIndex)
      : new LocalStorageAdapter(storedFileOwnerIndex);

  return storageInstance;
}
