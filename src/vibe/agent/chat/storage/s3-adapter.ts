/**
 * S3 storage adapter for chat file attachments
 */

import { Readable } from "node:stream";

import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CopyObjectCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListMultipartUploadsCommand,
  ListObjectsV2Command,
  ListObjectVersionsCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
  UploadPartCommand,
} from "@aws-sdk/client-s3";
import { parseError } from "next-vibe/core/utils/parse-error";
import { assertOutsideTransaction } from "next-vibe/database/transaction-guard";
import { z } from "zod";

import { RunningTaskRegistry } from "../../../tasks/watchdog/registry";
import { agentEnv } from "../../env";
import { joinInTurns } from "../../media/shared/join-in-turns";
import { storedFilenameFor } from "./download-name";
import { createStorageFileId } from "./file-id";
import type {
  ByteRange,
  FileListOptions,
  FileMetadata,
  FileUploadMetadata,
  ListedFileDeleteOptions,
  MultipartUploadPart,
  MultipartUploadTarget,
  StorageAdapter,
  StoredFileContent,
  StoredFileOwnerIndex,
  StoredFileStat,
} from "./index";
import { storedFileMetadataSchema } from "./local-adapter";
import { logChatStorageReadFailure } from "./read-error";
import {
  s3BodyChunks,
  streamS3NodeBody,
  streamS3WebBody,
} from "./s3-body-stream";
import { withSlicedBody } from "./s3-request-body";
import { buildStorageFileUrl, isSinglePathSegment } from "./url-utils";

// S3 SDK XML parsing runs on the application thread. Keep pages small and
// yield between pages so guest cleanup never stalls concurrent HTTP traffic.
const ATTACHMENT_LIST_PAGE_SIZE = 25;
const MAINTENANCE_METADATA_CONCURRENCY = 4;

interface KeyPageOptions {
  delimiter?: string;
  maxKeys?: number;
  signal?: AbortSignal;
  modifiedAfter?: Date;
}
/** Version listing pages read per permanent delete (1000 entries each). */
const MAX_VERSION_LIST_PAGES = 10;
const MAX_VERSION_DELETE_BATCH = 1000;
const storedObjectReferenceSchema = z.looseObject({ filename: z.string() });

/**
 * Yield a full macrotask timer turn so event-loop lag tickers and HTTP
 * readiness probes run between consecutive S3 list/metadata operations.
 */
function yieldToEventLoop(): Promise<void> {
  return new Promise<void>((resolve) => {
    setImmediate(resolve);
  });
}

export class S3StorageAdapter implements StorageAdapter {
  private client!: S3Client;
  private bucket!: string;
  private publicUrlBase?: string;

  /** @param ownerIndex - kept in step with every metadata write/delete. */
  constructor(private readonly ownerIndex?: StoredFileOwnerIndex) {
    if (agentEnv.CHAT_STORAGE_TYPE !== "s3") {
      return;
    }

    this.bucket = agentEnv.S3_BUCKET;
    this.publicUrlBase = agentEnv.S3_PUBLIC_URL_BASE;

    this.client = new S3Client({
      region: agentEnv.S3_REGION,
      endpoint: agentEnv.S3_ENDPOINT,
      credentials: {
        accessKeyId: agentEnv.S3_ACCESS_KEY_ID,
        secretAccessKey: agentEnv.S3_SECRET_ACCESS_KEY,
      },
      forcePathStyle: true,
      // HA S2 reaches MinIO over WireGuard: a black-holed connect must fail
      // in seconds (the SDK then retries on a fresh socket, maxAttempts 3)
      // instead of hanging for the OS TCP timeout; a stalled transfer is cut
      // after a minute without bytes.
      requestHandler: {
        connectionTimeout: 5_000,
        requestTimeout: 60_000,
      },
    });
    this.client.middlewareStack.add(
      (next, context) =>
        (args): ReturnType<typeof next> => {
          const endPhase = RunningTaskRegistry.beginPhase(
            `s3:${context.commandName ?? "unknown"}`,
          );
          return next(withSlicedBody(args)).finally(endPhase);
        },
      { step: "deserialize", name: "traceS3Lag" },
    );
    // The SDK's logger middleware walks every response through the schema
    // sensitive-field filter even with the default no-op logger (it calls
    // NoOpLogger.info with the filtered output). Profiled as the hot frame
    // of 1.3-1.9 s event-loop stalls during guest-media-cleanup on prod
    // (2026-11-25 06:00 UTC, ~1,900 List/Get calls). No logger is configured
    // here, so the middleware only burns CPU.
    this.client.middlewareStack.remove("loggerMiddleware");
  }

  async startMultipartUpload(
    metadata: FileUploadMetadata,
  ): Promise<MultipartUploadTarget> {
    const fileId = createStorageFileId(metadata.fileIdPrefix);
    const storedFilename = storedFilenameFor(
      fileId,
      metadata.filename,
      metadata.mimeType,
    );
    const created = await this.client.send(
      new CreateMultipartUploadCommand({
        Bucket: this.bucket,
        Key: `chat-attachments/${metadata.threadId}/${storedFilename}`,
        ContentType: metadata.mimeType,
      }),
    );
    if (!created.UploadId) {
      return Promise.reject(new Error("S3 returned no multipart UploadId"));
    }
    return {
      threadId: metadata.threadId,
      fileId,
      storedFilename,
      uploadId: created.UploadId,
    };
  }

  async uploadMultipartPart(
    target: MultipartUploadTarget,
    partNumber: number,
    bytes: Uint8Array,
  ): Promise<{ etag: string }> {
    const uploaded = await this.client.send(
      new UploadPartCommand({
        Bucket: this.bucket,
        Key: `chat-attachments/${target.threadId}/${target.storedFilename}`,
        UploadId: target.uploadId,
        PartNumber: partNumber,
        Body: bytes,
        ContentLength: bytes.byteLength,
      }),
    );
    if (!uploaded.ETag) {
      return Promise.reject(new Error("S3 returned no ETag for the part"));
    }
    return { etag: uploaded.ETag };
  }

  async completeMultipartUpload(
    target: MultipartUploadTarget,
    parts: readonly MultipartUploadPart[],
    metadata: FileUploadMetadata,
  ): Promise<{ url: string; fileId: string; metadata: FileMetadata }> {
    await assertOutsideTransaction("completeMultipartUpload");
    const fileKey = `chat-attachments/${target.threadId}/${target.storedFilename}`;
    await this.client.send(
      new CompleteMultipartUploadCommand({
        Bucket: this.bucket,
        Key: fileKey,
        UploadId: target.uploadId,
        MultipartUpload: {
          Parts: [...parts]
            .toSorted((a, b) => a.partNumber - b.partNumber)
            .map((part) => ({ PartNumber: part.partNumber, ETag: part.etag })),
        },
      }),
    );
    const head = await this.client.send(
      new HeadObjectCommand({ Bucket: this.bucket, Key: fileKey }),
    );
    const fileMetadata: FileMetadata = {
      id: target.fileId,
      filename: target.storedFilename,
      originalFilename: metadata.filename,
      mimeType: metadata.mimeType,
      size: head.ContentLength ?? 0,
      uploadedAt: new Date(),
      uploadedBy: metadata.userId,
      leadId: metadata.leadId,
      threadId: target.threadId,
      messageId: metadata.messageId,
    };
    await this.writeNewFileMetadata(fileMetadata);
    return {
      url: this.publicUrlBase
        ? `${this.publicUrlBase}/${fileKey}`
        : buildStorageFileUrl(target.threadId, target.storedFilename),
      fileId: target.fileId,
      metadata: fileMetadata,
    };
  }

  async abortMultipartUpload(target: MultipartUploadTarget): Promise<void> {
    await this.client
      .send(
        new AbortMultipartUploadCommand({
          Bucket: this.bucket,
          Key: `chat-attachments/${target.threadId}/${target.storedFilename}`,
          UploadId: target.uploadId,
        }),
      )
      .catch((error: Error) =>
        // Already completed or aborted: nothing left to drop.
        error instanceof S3ServiceException && error.name === "NoSuchUpload"
          ? undefined
          : Promise.reject(error),
      );
  }

  async abortStaleMultipartUploads(
    startedBefore: Date,
    signal?: AbortSignal,
  ): Promise<number> {
    if (agentEnv.CHAT_STORAGE_TYPE !== "s3") {
      return 0;
    }
    let aborted = 0;
    let keyMarker: string | undefined;
    let uploadIdMarker: string | undefined;
    do {
      const page = await this.client.send(
        new ListMultipartUploadsCommand({
          Bucket: this.bucket,
          Prefix: "chat-attachments/",
          KeyMarker: keyMarker,
          UploadIdMarker: uploadIdMarker,
        }),
        { abortSignal: signal },
      );
      for (const upload of page.Uploads ?? []) {
        if (
          !upload.Key ||
          !upload.UploadId ||
          !upload.Initiated ||
          upload.Initiated >= startedBefore
        ) {
          continue;
        }
        await this.client.send(
          new AbortMultipartUploadCommand({
            Bucket: this.bucket,
            Key: upload.Key,
            UploadId: upload.UploadId,
          }),
          { abortSignal: signal },
        );
        aborted++;
      }
      keyMarker = page.IsTruncated ? page.NextKeyMarker : undefined;
      uploadIdMarker = page.IsTruncated ? page.NextUploadIdMarker : undefined;
      if (keyMarker) {
        await yieldToEventLoop();
      }
    } while (keyMarker);
    return aborted;
  }

  async uploadFile(
    file: File | Buffer,
    metadata: FileUploadMetadata,
  ): Promise<{
    url: string;
    fileId: string;
    metadata: FileMetadata;
  }> {
    await assertOutsideTransaction("uploadFile");
    const fileId =
      metadata.fileId !== undefined && isSinglePathSegment(metadata.fileId)
        ? metadata.fileId
        : createStorageFileId(metadata.fileIdPrefix);
    if (agentEnv.CHAT_STORAGE_TYPE !== "s3") {
      return {
        url: "",
        fileId,
        metadata: {
          id: fileId,
          filename: metadata.filename,
          originalFilename: metadata.filename,
          mimeType: metadata.mimeType,
          size: 0,
          uploadedAt: new Date(),
          threadId: metadata.threadId,
        },
      };
    }

    const storedFilename = storedFilenameFor(
      fileId,
      metadata.filename,
      metadata.mimeType,
    );

    // Key structure: chat-attachments/{threadId}/{fileId}.{ext}
    const fileKey = `chat-attachments/${metadata.threadId}/${storedFilename}`;

    let buffer: Buffer;
    let size: number;

    if (Buffer.isBuffer(file)) {
      buffer = file;
      size = buffer.length;
    } else {
      buffer = await joinInTurns(file.stream(), file.size);
      size = file.size;
    }

    // Upload the file to S3
    const uploadCommand = new PutObjectCommand({
      Bucket: this.bucket,
      Key: fileKey,
      Body: buffer,
      ContentType: metadata.mimeType,
    });

    await this.client.send(uploadCommand);

    // Store metadata as a separate JSON object in S3
    const fileMetadata: FileMetadata = {
      id: fileId,
      filename: storedFilename,
      originalFilename: metadata.filename,
      mimeType: metadata.mimeType,
      size,
      uploadedAt: new Date(),
      uploadedBy: metadata.userId,
      leadId: metadata.leadId,
      threadId: metadata.threadId,
      messageId: metadata.messageId,
    };

    await this.writeNewFileMetadata(fileMetadata);

    // Generate URL
    const url = this.publicUrlBase
      ? `${this.publicUrlBase}/${fileKey}`
      : buildStorageFileUrl(metadata.threadId, storedFilename);

    return {
      url,
      fileId,
      metadata: fileMetadata,
    };
  }

  async copyFile(
    source: Pick<FileMetadata, "threadId" | "filename" | "size">,
    metadata: FileUploadMetadata,
  ): Promise<{ url: string; metadata: FileMetadata }> {
    await assertOutsideTransaction("copyFile");
    const id = createStorageFileId(metadata.fileIdPrefix);
    const filename = storedFilenameFor(
      id,
      metadata.filename,
      metadata.mimeType,
    );
    const copy: FileMetadata = {
      id,
      filename,
      originalFilename: metadata.filename,
      mimeType: metadata.mimeType,
      size: source.size,
      uploadedAt: new Date(),
      uploadedBy: metadata.userId,
      leadId: metadata.leadId,
      threadId: metadata.threadId,
      messageId: metadata.messageId,
    };
    const key = `chat-attachments/${metadata.threadId}/${filename}`;
    // The store copies the object itself: no byte passes through this process.
    await this.client.send(
      new CopyObjectCommand({
        Bucket: this.bucket,
        Key: key,
        CopySource: [
          this.bucket,
          "chat-attachments",
          source.threadId,
          source.filename,
        ]
          .map(encodeURIComponent)
          .join("/"),
        ContentType: metadata.mimeType,
        MetadataDirective: "REPLACE",
      }),
    );
    await this.writeNewFileMetadata(copy);
    return {
      url: this.publicUrlBase
        ? `${this.publicUrlBase}/${key}`
        : buildStorageFileUrl(metadata.threadId, filename),
      metadata: copy,
    };
  }

  async deleteFile(
    fileId: string,
    threadId?: string,
    listed?: ListedFileDeleteOptions,
  ): Promise<void> {
    await assertOutsideTransaction("deleteFile");
    if (agentEnv.CHAT_STORAGE_TYPE !== "s3") {
      return;
    }

    if (
      listed &&
      (listed.file.id !== fileId ||
        listed.file.threadId !== threadId ||
        !isSinglePathSegment(fileId) ||
        !isSinglePathSegment(threadId) ||
        !isSinglePathSegment(listed.file.filename))
    ) {
      await Promise.reject(new Error("Invalid listed file metadata"));
    }
    const metadata =
      listed?.file ??
      (threadId
        ? await this.readMetadataObject(
            `chat-attachments/${threadId}/.metadata/${fileId}.json`,
            storedFileMetadataSchema,
          )
        : await this.getFileMetadata(fileId));
    if (!metadata) {
      return;
    }

    const fileKey = `chat-attachments/${metadata.threadId}/${metadata.filename}`;
    const metadataKey = `chat-attachments/${metadata.threadId}/.metadata/${fileId}.json`;

    // Delete the file
    try {
      const deleteFileCommand = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: fileKey,
      });
      await this.client.send(deleteFileCommand, {
        abortSignal: listed?.signal,
      });
    } catch (error) {
      if (listed) {
        await Promise.reject(error);
      }
      // File already deleted or doesn't exist
    }

    // Delete the metadata
    let metadataDeleted = false;
    try {
      const deleteMetadataCommand = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: metadataKey,
      });
      await this.client.send(deleteMetadataCommand, {
        abortSignal: listed?.signal,
      });
      metadataDeleted = true;
    } catch (error) {
      if (listed) {
        await Promise.reject(error);
      }
      // Metadata already deleted or doesn't exist
    }
    // A file whose metadata is still there keeps its index row.
    if (metadataDeleted) {
      await this.ownerIndex?.forget({
        id: fileId,
        threadId: metadata.threadId,
      });
    }
  }

  async getFileUrl(fileId: string): Promise<string> {
    const metadata = await this.getFileMetadata(fileId);
    if (!metadata) {
      return "";
    }

    const fileKey = `chat-attachments/${metadata.threadId}/${metadata.filename}`;

    if (this.publicUrlBase) {
      return `${this.publicUrlBase}/${fileKey}`;
    }

    return buildStorageFileUrl(metadata.threadId, metadata.filename);
  }

  async deleteFileContent(
    file: FileMetadata,
    signal?: AbortSignal,
  ): Promise<void> {
    await assertOutsideTransaction("deleteFileContent");
    await this.deleteAllVersions(
      `chat-attachments/${file.threadId}/${file.filename}`,
      signal,
    );
  }

  async deleteFileMetadata(file: FileMetadata): Promise<void> {
    await assertOutsideTransaction("deleteFileMetadata");
    await this.deleteAllVersions(
      `chat-attachments/${file.threadId}/.metadata/${file.id}.json`,
      AbortSignal.timeout(10_000),
    );
    await this.ownerIndex?.forget(file);
  }

  /**
   * Remove an object for good. The prod bucket is versioned (MinIO S1->S2
   * replication requires it), so a plain DeleteObject only adds a delete
   * marker and the bytes stay behind as a noncurrent version. This deletes
   * every version and delete marker of the exact key by VersionId; with
   * delete replication on, the replica drops them too. An unversioned bucket
   * lists one "null" version, which deletes the same way. Nothing listed
   * (already gone): one plain delete, which is a no-op.
   */
  private async deleteAllVersions(
    key: string,
    signal?: AbortSignal,
  ): Promise<void> {
    const versionIds: string[] = [];
    let operation = "ListObjectVersions";
    let listingPages = 0;
    let deletedVersions = 0;
    const startedAt = performance.now();
    let operationStartedAt = startedAt;
    try {
      let keyMarker: string | undefined;
      let versionIdMarker: string | undefined;
      let listingComplete = false;
      for (let page = 0; page < MAX_VERSION_LIST_PAGES; page++) {
        listingPages++;
        operationStartedAt = performance.now();
        const listing = await this.client.send(
          new ListObjectVersionsCommand({
            Bucket: this.bucket,
            Prefix: key,
            KeyMarker: keyMarker,
            VersionIdMarker: versionIdMarker,
          }),
          { abortSignal: signal },
        );
        for (const entry of [
          ...(listing.Versions ?? []),
          ...(listing.DeleteMarkers ?? []),
        ]) {
          // Prefix match: skip longer keys that merely start with this one.
          if (entry.Key === key && entry.VersionId) {
            versionIds.push(entry.VersionId);
          }
        }
        if (!listing.IsTruncated) {
          listingComplete = true;
          break;
        }
        keyMarker = listing.NextKeyMarker;
        versionIdMarker = listing.NextVersionIdMarker;
      }

      if (!listingComplete) {
        await Promise.reject(
          new Error("S3 version listing exceeded the purge page limit"),
        );
      }

      if (versionIds.length === 0) {
        operation = "DeleteObject";
        operationStartedAt = performance.now();
        await this.client.send(
          new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
          {
            abortSignal: signal,
          },
        );
        return;
      }
      operation = "DeleteObjects";
      for (
        let start = 0;
        start < versionIds.length;
        start += MAX_VERSION_DELETE_BATCH
      ) {
        const versions = versionIds.slice(
          start,
          start + MAX_VERSION_DELETE_BATCH,
        );
        operationStartedAt = performance.now();
        const result = await this.client.send(
          new DeleteObjectsCommand({
            Bucket: this.bucket,
            Delete: {
              Objects: versions.map((versionId) => ({
                Key: key,
                VersionId: versionId,
              })),
              Quiet: true,
            },
          }),
          { abortSignal: signal },
        );
        // S3 can report per-version failures in a successful HTTP response.
        if (result.Errors?.length) {
          const codes = [...new Set(result.Errors.map((error) => error.Code))];
          await Promise.reject(
            new Error(
              `S3 could not delete ${result.Errors.length} object versions (${codes.join(", ")})`,
            ),
          );
        }
        deletedVersions += versions.length;
      }
    } catch (error) {
      const cause = parseError(error);
      const failedAt = performance.now();
      const elapsedMs = Math.round(failedAt - startedAt);
      const operationMs = Math.round(failedAt - operationStartedAt);
      const failure = new Error(
        `S3 ${operation} failed (${operationMs} ms for operation, ${elapsedMs} ms total, list pages attempted: ${listingPages}, version entries read: ${versionIds.length}, versions confirmed deleted: ${deletedVersions}): ${cause.message}`,
      );
      failure.name = cause.name;
      failure.cause = cause.cause;
      await Promise.reject(failure);
    }
  }

  /**
   * Metadata of freshly stored bytes. If it cannot be written (owner index or
   * storage failure) the bytes go too: bytes without metadata are never
   * listed, so no cleanup or purge would ever find them.
   */
  private async writeNewFileMetadata(file: FileMetadata): Promise<void> {
    try {
      await this.writeFileMetadata(file);
    } catch (error) {
      await this.deleteFileContent(file).catch((cleanupError: Error) =>
        Promise.reject(
          new AggregateError(
            [error, cleanupError],
            "Stored bytes without metadata could not be removed",
          ),
        ),
      );
      await Promise.reject(error);
    }
  }

  async writeFileMetadata(file: FileMetadata): Promise<void> {
    await assertOutsideTransaction("writeFileMetadata");
    // Index first: an owned file never exists without its owner row.
    await this.ownerIndex?.record(file);
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: `chat-attachments/${file.threadId}/.metadata/${file.id}.json`,
        Body: JSON.stringify(file, null, 2),
        ContentType: "application/json",
      }),
    );
  }

  async getFileMetadata(
    fileId: string,
    threadId?: string,
    options?: { strict: boolean },
  ): Promise<FileMetadata | null> {
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "s3" ||
      !isSinglePathSegment(fileId) ||
      (threadId !== undefined && !isSinglePathSegment(threadId))
    ) {
      return null;
    }

    if (threadId) {
      return this.readMetadataObject(
        `chat-attachments/${threadId}/.metadata/${fileId}.json`,
        storedFileMetadataSchema,
        options,
      );
    }

    // Search through all thread directories for this fileId
    // List all objects under chat-attachments/
    try {
      const { keys } = await this.listAllKeys("chat-attachments/");

      // Find all .metadata directories and check for our fileId
      for (const key of keys) {
        // Check if this is a metadata file for our fileId
        if (key.includes("/.metadata/") && key.endsWith(`/${fileId}.json`)) {
          const metadata = await this.readMetadataObject(
            key,
            storedFileMetadataSchema,
          );
          if (metadata) {
            return metadata;
          }
        }
      }
    } catch {
      // Bucket or prefix doesn't exist
      return null;
    }

    return null;
  }

  async fileExists(fileId: string): Promise<boolean> {
    if (agentEnv.CHAT_STORAGE_TYPE !== "s3") {
      return false;
    }

    const metadata = await this.getFileMetadata(fileId);
    if (!metadata) {
      return false;
    }

    try {
      const fileKey = `chat-attachments/${metadata.threadId}/${metadata.filename}`;
      const headCommand = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: fileKey,
      });

      await this.client.send(headCommand);
      return true;
    } catch {
      return false;
    }
  }

  async readFileAsBase64(
    fileId: string,
    threadId: string,
  ): Promise<string | null> {
    const file = await this.readFileBytes(fileId, threadId);
    return file ? file.bytes.toString("base64") : null;
  }

  async readFileBytes(
    fileId: string,
    threadId: string,
  ): Promise<{ bytes: Buffer; metadata: FileMetadata } | null> {
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "s3" ||
      !isSinglePathSegment(fileId) ||
      !isSinglePathSegment(threadId)
    ) {
      return null;
    }

    // The lookup only needs the stored filename. Validate the rest before
    // returning metadata so an object read failure still has its own evidence.
    const reference = await this.readMetadataObject(
      `chat-attachments/${threadId}/.metadata/${fileId}.json`,
      storedObjectReferenceSchema,
    );
    if (!reference || !isSinglePathSegment(reference.filename)) {
      return null;
    }

    try {
      const fileResult = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: `chat-attachments/${threadId}/${reference.filename}`,
        }),
      );
      if (!fileResult.Body) {
        return null;
      }
      const bytes = await joinInTurns(
        s3BodyChunks(fileResult.Body),
        fileResult.ContentLength,
      );
      const metadata = storedFileMetadataSchema.safeParse(reference);
      if (!metadata.success) {
        logChatStorageReadFailure(
          "s3-parse-object-metadata",
          "INVALID_METADATA",
        );
        return null;
      }
      return { bytes, metadata: metadata.data };
    } catch (error) {
      this.logObjectReadFailure(
        "s3-get-object-bytes",
        error instanceof Error ? error : undefined,
      );
      return null;
    }
  }

  async getFileSize(
    threadId: string,
    filename: string,
  ): Promise<number | null> {
    return (await this.getFileStat(threadId, filename))?.size ?? null;
  }

  async getFileStat(
    threadId: string,
    filename: string,
  ): Promise<StoredFileStat | null> {
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "s3" ||
      !isSinglePathSegment(threadId) ||
      !isSinglePathSegment(filename)
    ) {
      return null;
    }
    try {
      const result = await this.client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: `chat-attachments/${threadId}/${filename}`,
        }),
      );
      if (result.ContentLength === undefined) {
        return null;
      }
      const lastModified = result.LastModified ?? new Date(0);
      return {
        size: result.ContentLength,
        // An object without an ETag is identified by size and write time.
        etag:
          result.ETag ??
          `"${result.ContentLength.toString(16)}-${lastModified.getTime().toString(16)}"`,
        lastModified,
      };
    } catch (error) {
      this.logObjectReadFailure(
        "s3-head-object",
        error instanceof Error ? error : undefined,
      );
      return null;
    }
  }

  async readFileContent(
    threadId: string,
    filename: string,
    range?: ByteRange,
  ): Promise<StoredFileContent | null> {
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "s3" ||
      !isSinglePathSegment(threadId) ||
      !isSinglePathSegment(filename)
    ) {
      return null;
    }
    try {
      const result = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: `chat-attachments/${threadId}/${filename}`,
          Range: range ? `bytes=${range.start}-${range.end}` : undefined,
        }),
      );
      if (!result.Body) {
        return null;
      }
      const body =
        result.Body instanceof Readable
          ? streamS3NodeBody(result.Body)
          : streamS3WebBody(result.Body.transformToWebStream());
      if (
        result.ContentLength === undefined ||
        (range &&
          (!result.ContentRange?.startsWith(
            `bytes ${range.start}-${range.end}/`,
          ) ||
            result.ContentLength !== range.end - range.start + 1))
      ) {
        await body.cancel();
        return null;
      }
      return { body, length: result.ContentLength };
    } catch (error) {
      this.logObjectReadFailure(
        "s3-get-object",
        error instanceof Error ? error : undefined,
      );
      return null;
    }
  }

  private logObjectReadFailure(
    operation: string,
    error: Error | undefined,
  ): void {
    let errorCode = "UNKNOWN";
    if (error instanceof S3ServiceException) {
      const { name, $metadata } = error;
      if (name === "NoSuchKey" || name === "NotFound" || name === "404") {
        return;
      }
      const status = $metadata.httpStatusCode;
      if (
        /^(?:AccessDenied|ExpiredToken|InternalError|InvalidAccessKeyId|InvalidObjectState|InvalidRange|NoSuchBucket|RequestTimeout|ServiceUnavailable|SignatureDoesNotMatch|SlowDown)$/.test(
          name,
        )
      ) {
        errorCode = name;
      } else if (
        status &&
        Number.isInteger(status) &&
        status >= 400 &&
        status < 600
      ) {
        errorCode = `HTTP_${status}`;
      }
    } else if (error instanceof Error && "code" in error) {
      const code = error.code;
      if (
        typeof code === "string" &&
        /^(?:EAI_AGAIN|ECONNREFUSED|ECONNRESET|EHOSTUNREACH|ENETUNREACH|ENOTFOUND|EPIPE|ETIMEDOUT)$/.test(
          code,
        )
      ) {
        errorCode = code;
      }
    }
    logChatStorageReadFailure(operation, errorCode);
  }

  async listFilesByThread(
    threadId: string,
    options?: FileListOptions,
  ): Promise<FileMetadata[]> {
    if (agentEnv.CHAT_STORAGE_TYPE !== "s3") {
      return [];
    }

    const prefix = `chat-attachments/${threadId}/.metadata/${options?.fileIdPrefix ?? ""}`;
    const results: FileMetadata[] = [];

    try {
      const { keys } = await this.listAllKeys(prefix, {
        maxKeys: ATTACHMENT_LIST_PAGE_SIZE,
        signal: options?.signal,
        // Listings can round LastModified down to a whole second. The
        // metadata timestamp below applies the exact cache cutoff.
        modifiedAfter: options?.uploadedAfter
          ? new Date(options.uploadedAfter.getTime() - 1_000)
          : undefined,
      });

      const metadataKeys = keys.filter((key) => key.endsWith(".json"));
      const concurrency = options?.parallelMetadataReads
        ? MAINTENANCE_METADATA_CONCURRENCY
        : 1;
      for (
        let offset = 0;
        offset < metadataKeys.length;
        offset += concurrency
      ) {
        const batch = await Promise.allSettled(
          metadataKeys
            .slice(offset, offset + concurrency)
            .map((key) =>
              this.readMetadataObject(key, storedFileMetadataSchema, options),
            ),
        );
        for (const entry of batch) {
          if (entry.status === "rejected") {
            return Promise.reject(entry.reason);
          }
          const metadata = entry.value;
          if (
            metadata &&
            (!options?.uploadedAfter ||
              metadata.uploadedAt > options.uploadedAfter)
          ) {
            results.push(metadata);
          }
        }
        await yieldToEventLoop();
      }
    } catch (error) {
      if (options?.strict) {
        return Promise.reject(error);
      }
      // Bucket/prefix doesn't exist - return empty
    }

    return results;
  }

  /**
   * Thread namespaces one listing page at a time, so a full-bucket scan never
   * holds the whole listing (storage purge, prod 12-19: 4,467 namespaces).
   */
  async *iterateThreadIds(signal?: AbortSignal): AsyncGenerator<string[]> {
    if (agentEnv.CHAT_STORAGE_TYPE !== "s3") {
      return;
    }
    const root = "chat-attachments/";
    for await (const page of this.keyPages(root, {
      delimiter: "/",
      maxKeys: ATTACHMENT_LIST_PAGE_SIZE,
      signal,
    })) {
      const threadIds = page.prefixes
        .map((prefix) => prefix.slice(root.length).replace(/\/$/, ""))
        .filter((threadId) => threadId.length > 0);
      if (threadIds.length > 0) {
        yield threadIds;
      }
    }
  }

  /**
   * A namespace's file metadata one listing page at a time (metadata read
   * one object after another), for scans that must not hold a whole
   * namespace in memory. Same filtering as {@link listFilesByThread}.
   */
  async *iterateFilesByThread(
    threadId: string,
    options?: FileListOptions,
  ): AsyncGenerator<FileMetadata[]> {
    if (agentEnv.CHAT_STORAGE_TYPE !== "s3") {
      return;
    }
    const prefix = `chat-attachments/${threadId}/.metadata/${options?.fileIdPrefix ?? ""}`;
    try {
      for await (const page of this.keyPages(prefix, {
        maxKeys: ATTACHMENT_LIST_PAGE_SIZE,
        signal: options?.signal,
        modifiedAfter: options?.uploadedAfter
          ? new Date(options.uploadedAfter.getTime() - 1_000)
          : undefined,
      })) {
        const files: FileMetadata[] = [];
        for (const key of page.keys) {
          if (!key.endsWith(".json")) {
            continue;
          }
          const metadata = await this.readMetadataObject(
            key,
            storedFileMetadataSchema,
            options,
          );
          if (
            metadata &&
            (!options?.uploadedAfter ||
              metadata.uploadedAt > options.uploadedAfter)
          ) {
            files.push(metadata);
          }
        }
        yield files;
      }
    } catch (error) {
      if (options?.strict) {
        // Ends the iteration with the listing failure (strict callers retry).
        await Promise.reject(error);
      }
      // Bucket/prefix doesn't exist - nothing to list
    }
  }

  async listThreadIds(signal?: AbortSignal): Promise<string[]> {
    if (agentEnv.CHAT_STORAGE_TYPE !== "s3") {
      return [];
    }

    const root = "chat-attachments/";
    const { prefixes } = await this.listAllKeys(root, {
      delimiter: "/",
      maxKeys: ATTACHMENT_LIST_PAGE_SIZE,
      signal,
    });
    return prefixes
      .map((prefix) => prefix.slice(root.length).replace(/\/$/, ""))
      .filter((threadId) => threadId.length > 0);
  }

  /**
   * List every key (and, with a delimiter, every common prefix) under a
   * prefix, following continuation tokens past the 1000-object page limit.
   */
  private async listAllKeys(
    prefix: string,
    options?: KeyPageOptions,
  ): Promise<{ keys: string[]; prefixes: string[] }> {
    const keys: string[] = [];
    const prefixes: string[] = [];
    for await (const page of this.keyPages(prefix, options)) {
      keys.push(...page.keys);
      prefixes.push(...page.prefixes);
    }
    return { keys, prefixes };
  }

  /**
   * One listing page at a time (keys and common prefixes), yielding to the
   * event loop between pages: the SDK parses each page's XML on this thread.
   */
  private async *keyPages(
    prefix: string,
    options?: KeyPageOptions,
  ): AsyncGenerator<{ keys: string[]; prefixes: string[] }> {
    let continuationToken: string | undefined;
    do {
      const response = await this.client.send(
        new ListObjectsV2Command({
          Bucket: this.bucket,
          Prefix: prefix,
          Delimiter: options?.delimiter,
          MaxKeys: options?.maxKeys,
          ContinuationToken: continuationToken,
        }),
        { abortSignal: options?.signal },
      );
      const keys: string[] = [];
      for (const obj of response.Contents ?? []) {
        if (
          obj.Key &&
          (!options?.modifiedAfter ||
            !obj.LastModified ||
            obj.LastModified > options.modifiedAfter)
        ) {
          keys.push(obj.Key);
        }
      }
      const prefixes: string[] = [];
      for (const common of response.CommonPrefixes ?? []) {
        if (common.Prefix) {
          prefixes.push(common.Prefix);
        }
      }
      continuationToken = response.IsTruncated
        ? response.NextContinuationToken
        : undefined;
      yield { keys, prefixes };
      if (continuationToken) {
        await yieldToEventLoop();
      }
    } while (continuationToken);
  }

  private async readMetadataObject<TSchema extends z.ZodType>(
    key: string,
    schema: TSchema,
    options?: { strict?: boolean; signal?: AbortSignal },
  ): Promise<z.output<TSchema> | null> {
    try {
      const result = await this.client.send(
        new GetObjectCommand({ Bucket: this.bucket, Key: key }),
        { abortSignal: options?.signal },
      );
      const body = await result.Body?.transformToString();
      if (!body) {
        return null;
      }
      return z.parse(schema, JSON.parse(body));
    } catch (error) {
      if (
        options?.strict &&
        !(error instanceof S3ServiceException && error.name === "NoSuchKey")
      ) {
        return Promise.reject(error);
      }
      // Missing or unreadable metadata object
      return null;
    }
  }
}
