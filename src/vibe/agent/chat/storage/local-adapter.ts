/**
 * Local filesystem storage adapter for chat file attachments
 * Used for self-hosted/Docker deployments
 */

import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { parseError } from "next-vibe/core/utils/parse-error";
import { assertOutsideTransaction } from "next-vibe/database/transaction-guard";
import { z } from "zod";

import { agentEnv } from "../../env";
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
import { logChatFilesystemReadFailure } from "./read-error";
import { buildStorageFileUrl, isSinglePathSegment } from "./url-utils";

export { isSinglePathSegment };

export const storedFileMetadataSchema = z.object({
  id: z.string(),
  filename: z.string(),
  originalFilename: z.string(),
  mimeType: z.string(),
  size: z.number(),
  uploadedAt: z
    .union([z.string(), z.number()])
    .transform((value) => new Date(value))
    .pipe(z.date()),
  uploadedBy: z
    .string()
    .nullish()
    .transform((value) => value ?? undefined),
  leadId: z
    .string()
    .nullish()
    .transform((value) => value ?? undefined),
  threadId: z.string(),
  messageId: z
    .string()
    .nullish()
    .transform((value) => value ?? undefined),
});

/**
 * Staged parts of uploads in progress. A dot directory in the storage root:
 * listThreadIds skips dot entries, so it is never read as a thread namespace.
 */
const PART_STAGING_DIR = ".upload-parts";

function partStagingRoot(): string | null {
  return agentEnv.CHAT_STORAGE_TYPE === "filesystem"
    ? path.join(agentEnv.CHAT_STORAGE_PATH, PART_STAGING_DIR)
    : null;
}

function partStagingDir(uploadId: string): string | null {
  const root = partStagingRoot();
  return root && isSinglePathSegment(uploadId)
    ? path.join(root, uploadId)
    : null;
}

function partEtag(bytes: Uint8Array): string {
  return createHash("md5").update(bytes).digest("hex");
}

export class LocalStorageAdapter implements StorageAdapter {
  /** @param ownerIndex - kept in step with every metadata write/delete. */
  constructor(private readonly ownerIndex?: StoredFileOwnerIndex) {}

  async startMultipartUpload(
    metadata: FileUploadMetadata,
  ): Promise<MultipartUploadTarget> {
    const fileId = createStorageFileId(metadata.fileIdPrefix);
    const uploadId = randomUUID();
    const stagingDir = partStagingDir(uploadId);
    if (stagingDir) {
      await fs.mkdir(stagingDir, { recursive: true });
    }
    return {
      threadId: metadata.threadId,
      fileId,
      storedFilename: storedFilenameFor(
        fileId,
        metadata.filename,
        metadata.mimeType,
      ),
      uploadId,
    };
  }

  async uploadMultipartPart(
    target: MultipartUploadTarget,
    partNumber: number,
    bytes: Uint8Array,
  ): Promise<{ etag: string }> {
    const stagingDir = partStagingDir(target.uploadId);
    if (!stagingDir || !Number.isSafeInteger(partNumber) || partNumber < 1) {
      return Promise.reject(new Error("Invalid upload part target"));
    }
    // A missing directory means the upload was completed or aborted.
    await fs.access(stagingDir);
    await fs.writeFile(path.join(stagingDir, `${partNumber}.part`), bytes);
    return { etag: partEtag(bytes) };
  }

  async completeMultipartUpload(
    target: MultipartUploadTarget,
    parts: readonly MultipartUploadPart[],
    metadata: FileUploadMetadata,
  ): Promise<{ url: string; fileId: string; metadata: FileMetadata }> {
    await assertOutsideTransaction("completeMultipartUpload");
    const stagingDir = partStagingDir(target.uploadId);
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "filesystem" ||
      !stagingDir ||
      !isSinglePathSegment(target.threadId) ||
      !isSinglePathSegment(target.storedFilename)
    ) {
      return Promise.reject(new Error("Invalid upload target"));
    }
    const threadDir = path.join(agentEnv.CHAT_STORAGE_PATH, target.threadId);
    await fs.mkdir(threadDir, { recursive: true });
    const filePath = path.join(threadDir, target.storedFilename);
    const output = await fs.open(filePath, "w");
    let size = 0;
    try {
      for (const part of [...parts].toSorted(
        (a, b) => a.partNumber - b.partNumber,
      )) {
        const bytes = await fs.readFile(
          path.join(stagingDir, `${part.partNumber}.part`),
        );
        if (partEtag(bytes) !== part.etag) {
          return await Promise.reject(
            new Error(`Upload part ${part.partNumber} does not match its ETag`),
          );
        }
        await output.write(bytes);
        size += bytes.byteLength;
      }
    } catch (error) {
      await output.close();
      await fs.unlink(filePath).catch(() => undefined);
      return Promise.reject(error);
    }
    await output.close();
    await fs.rm(stagingDir, { recursive: true, force: true });

    const fileMetadata: FileMetadata = {
      id: target.fileId,
      filename: target.storedFilename,
      originalFilename: metadata.filename,
      mimeType: metadata.mimeType,
      size,
      uploadedAt: new Date(),
      uploadedBy: metadata.userId,
      leadId: metadata.leadId,
      threadId: target.threadId,
      messageId: metadata.messageId,
    };
    await this.writeNewFileMetadata(fileMetadata);
    return {
      url: buildStorageFileUrl(target.threadId, target.storedFilename),
      fileId: target.fileId,
      metadata: fileMetadata,
    };
  }

  async abortMultipartUpload(target: MultipartUploadTarget): Promise<void> {
    const stagingDir = partStagingDir(target.uploadId);
    if (stagingDir) {
      await fs.rm(stagingDir, { recursive: true, force: true });
    }
  }

  async abortStaleMultipartUploads(startedBefore: Date): Promise<number> {
    if (agentEnv.CHAT_STORAGE_TYPE !== "filesystem") {
      return 0;
    }
    const root = partStagingRoot();
    if (!root) {
      return 0;
    }
    let entries: string[];
    try {
      entries = await fs.readdir(root);
    } catch (error) {
      if (this.isMissing(parseError(error))) {
        return 0;
      }
      return Promise.reject(error);
    }
    let aborted = 0;
    for (const entry of entries) {
      const stagingDir = partStagingDir(entry);
      if (!stagingDir) {
        continue;
      }
      const stat = await fs.stat(stagingDir).catch(() => null);
      if (stat && stat.mtime < startedBefore) {
        await fs.rm(stagingDir, { recursive: true, force: true });
        aborted++;
      }
    }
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
    if (agentEnv.CHAT_STORAGE_TYPE !== "filesystem") {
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

    // Create directory structure: basePath/threadId/
    const threadDir = path.join(agentEnv.CHAT_STORAGE_PATH, metadata.threadId);
    await fs.mkdir(threadDir, { recursive: true });

    const filePath = path.join(threadDir, storedFilename);

    let buffer: Buffer;
    let size: number;

    if (Buffer.isBuffer(file)) {
      buffer = file;
      size = buffer.length;
    } else {
      // File type - convert to Buffer
      const arrayBuffer = await file.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
      size = file.size;
    }

    // Write file to disk
    await fs.writeFile(filePath, buffer);

    // Store metadata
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

    const url = buildStorageFileUrl(metadata.threadId, storedFilename);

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
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "filesystem" ||
      !isSinglePathSegment(source.threadId) ||
      !isSinglePathSegment(source.filename)
    ) {
      return Promise.reject(new Error("Invalid copy source"));
    }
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
    const threadDir = path.join(agentEnv.CHAT_STORAGE_PATH, metadata.threadId);
    await fs.mkdir(threadDir, { recursive: true });
    await fs.copyFile(
      path.join(agentEnv.CHAT_STORAGE_PATH, source.threadId, source.filename),
      path.join(threadDir, filename),
    );
    await this.writeNewFileMetadata(copy);
    return {
      url: buildStorageFileUrl(metadata.threadId, filename),
      metadata: copy,
    };
  }

  async deleteFile(
    fileId: string,
    threadId?: string,
    listed?: ListedFileDeleteOptions,
  ): Promise<void> {
    await assertOutsideTransaction("deleteFile");
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "filesystem" ||
      !isSinglePathSegment(fileId) ||
      (threadId !== undefined && !isSinglePathSegment(threadId))
    ) {
      return;
    }

    if (listed) {
      if (listed.signal?.aborted) {
        await Promise.reject(listed.signal.reason);
      }
      const { file } = listed;
      if (
        file.id !== fileId ||
        file.threadId !== threadId ||
        !isSinglePathSegment(file.filename)
      ) {
        await Promise.reject(new Error("Invalid listed file metadata"));
      }
      await this.deleteFileContent(file);
      await this.deleteFileMetadata(file);
      return;
    }

    const metadata = threadId
      ? await this.readThreadMetadata(threadId, fileId)
      : await this.getFileMetadata(fileId);
    if (!metadata) {
      return;
    }

    const filePath = path.join(
      agentEnv.CHAT_STORAGE_PATH,
      metadata.threadId,
      metadata.filename,
    );
    const metadataPath = path.join(
      agentEnv.CHAT_STORAGE_PATH,
      metadata.threadId,
      ".metadata",
      `${fileId}.json`,
    );

    try {
      await fs.unlink(filePath);
    } catch {
      // File already deleted or doesn't exist
    }

    let metadataDeleted = false;
    try {
      await fs.unlink(metadataPath);
      metadataDeleted = true;
    } catch {
      // Metadata already deleted or doesn't exist
    }
    // A file whose metadata is still there keeps its index row.
    if (metadataDeleted) {
      await this.ownerIndex?.forget({
        id: fileId,
        threadId: metadata.threadId,
      });
    }

    // Drop the namespace dirs once they are empty (rmdir refuses non-empty
    // dirs, so files still in the thread are never touched).
    const threadDir = path.join(agentEnv.CHAT_STORAGE_PATH, metadata.threadId);
    try {
      await fs.rmdir(path.join(threadDir, ".metadata"));
      await fs.rmdir(threadDir);
    } catch {
      // Not empty yet
    }
  }

  private async readThreadMetadata(
    threadId: string,
    fileId: string,
    options?: { strict: boolean },
  ): Promise<FileMetadata | null> {
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "filesystem" ||
      !isSinglePathSegment(threadId) ||
      !isSinglePathSegment(fileId)
    ) {
      return null;
    }
    try {
      const raw = await fs.readFile(
        path.join(
          agentEnv.CHAT_STORAGE_PATH,
          threadId,
          ".metadata",
          `${fileId}.json`,
        ),
        "utf-8",
      );
      return storedFileMetadataSchema.parse(JSON.parse(raw));
    } catch (error) {
      if (
        options?.strict &&
        !(error instanceof Error && "code" in error && error.code === "ENOENT")
      ) {
        return Promise.reject(error);
      }
      return null;
    }
  }

  async deleteFileContent(file: FileMetadata): Promise<void> {
    await assertOutsideTransaction("deleteFileContent");
    if (agentEnv.CHAT_STORAGE_TYPE === "filesystem") {
      await this.unlinkIfPresent(
        path.join(agentEnv.CHAT_STORAGE_PATH, file.threadId, file.filename),
      );
    }
  }

  async deleteFileMetadata(file: FileMetadata): Promise<void> {
    await assertOutsideTransaction("deleteFileMetadata");
    if (agentEnv.CHAT_STORAGE_TYPE !== "filesystem") {
      return;
    }
    const threadDir = path.join(agentEnv.CHAT_STORAGE_PATH, file.threadId);
    const metadataDir = path.join(threadDir, ".metadata");
    await this.unlinkIfPresent(path.join(metadataDir, `${file.id}.json`));
    await this.ownerIndex?.forget(file);
    // A concurrent write can leave either directory nonempty.
    await fs.rmdir(metadataDir).catch(() => undefined);
    await fs.rmdir(threadDir).catch(() => undefined);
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
    if (agentEnv.CHAT_STORAGE_TYPE === "filesystem") {
      // Index first: an owned file never exists without its owner row.
      await this.ownerIndex?.record(file);
      const metadataDir = path.join(
        agentEnv.CHAT_STORAGE_PATH,
        file.threadId,
        ".metadata",
      );
      await fs.mkdir(metadataDir, { recursive: true });
      await fs.writeFile(
        path.join(metadataDir, `${file.id}.json`),
        JSON.stringify(file, null, 2),
      );
    }
  }

  private async unlinkIfPresent(filePath: string): Promise<void> {
    await fs
      .unlink(filePath)
      .catch((error: NodeJS.ErrnoException) =>
        error.code === "ENOENT" ? undefined : Promise.reject(error),
      );
  }

  async getFileUrl(fileId: string): Promise<string> {
    const metadata = await this.getFileMetadata(fileId);
    if (!metadata) {
      return "";
    }

    return buildStorageFileUrl(metadata.threadId, metadata.filename);
  }

  async getFileMetadata(
    fileId: string,
    threadId?: string,
    options?: { strict: boolean },
  ): Promise<FileMetadata | null> {
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "filesystem" ||
      !isSinglePathSegment(fileId)
    ) {
      return null;
    }

    if (threadId) {
      return this.readThreadMetadata(threadId, fileId, options);
    }

    // Search through all thread directories for this fileId
    try {
      const threads = await fs.readdir(agentEnv.CHAT_STORAGE_PATH);

      for (const threadDir of threads) {
        const metadata = await this.readThreadMetadata(threadDir, fileId);
        if (metadata) {
          return metadata;
        }
      }
    } catch {
      // Base path doesn't exist
      return null;
    }

    return null;
  }

  async fileExists(fileId: string): Promise<boolean> {
    if (agentEnv.CHAT_STORAGE_TYPE !== "filesystem") {
      return false;
    }

    const metadata = await this.getFileMetadata(fileId);
    if (!metadata) {
      return false;
    }

    try {
      const filePath = path.join(
        agentEnv.CHAT_STORAGE_PATH,
        metadata.threadId,
        metadata.filename,
      );
      await fs.access(filePath);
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
      agentEnv.CHAT_STORAGE_TYPE !== "filesystem" ||
      !isSinglePathSegment(threadId) ||
      !isSinglePathSegment(fileId)
    ) {
      return null;
    }

    const metadata = await this.readThreadMetadata(threadId, fileId);
    if (!metadata || !isSinglePathSegment(metadata.filename)) {
      return null;
    }

    const filePath = this.resolveFilePath(threadId, metadata.filename);
    if (filePath === null) {
      return null;
    }

    try {
      const bytes = await fs.readFile(filePath);
      return { bytes, metadata };
    } catch (error) {
      logChatFilesystemReadFailure(
        "local-read-file",
        error instanceof Error ? error : undefined,
      );
      return null;
    }
  }

  private resolveFilePath(threadId: string, filename: string): string | null {
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "filesystem" ||
      !agentEnv.CHAT_STORAGE_PATH
    ) {
      return null;
    }
    // Each part is exactly one path segment: "../<other-thread>/<file>" stays
    // inside the storage root, so the root check alone let a caller who may
    // read one thread fetch any other thread's files.
    // Dot folders are not namespaces: they hold parts and the app's own keys.
    if (
      !isSinglePathSegment(threadId) ||
      threadId.startsWith(".") ||
      !isSinglePathSegment(filename)
    ) {
      return null;
    }
    const basePath = agentEnv.CHAT_STORAGE_PATH;
    const filePath = path.join(basePath, threadId, filename);
    const relative = path.relative(basePath, filePath);
    return relative === ".." ||
      relative.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relative)
      ? null
      : filePath;
  }

  private async statFile(filePath: string): Promise<StoredFileStat | null> {
    try {
      const stat = await fs.stat(filePath);
      if (!stat.isFile()) {
        return null;
      }
      return {
        size: stat.size,
        etag: `"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`,
        lastModified: stat.mtime,
      };
    } catch (error) {
      logChatFilesystemReadFailure(
        "local-stat-file",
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
    const filePath = this.resolveFilePath(threadId, filename);
    return filePath === null ? null : this.statFile(filePath);
  }

  async readFileContent(
    threadId: string,
    filename: string,
    range?: ByteRange,
  ): Promise<StoredFileContent | null> {
    const filePath = this.resolveFilePath(threadId, filename);
    if (filePath === null) {
      return null;
    }
    const handle = await fs.open(filePath, "r").catch((error: Error) => {
      logChatFilesystemReadFailure("local-open-file", error);
      return null;
    });
    if (!handle) {
      return null;
    }
    try {
      const stat = await handle.stat();
      if (stat.isFile() && (!range || range.end < stat.size)) {
        // The stream owns the descriptor and closes it on EOF or cancellation.
        const stream = handle.createReadStream(range);
        const body = Readable.toWeb(stream, { strategy: { highWaterMark: 1 } });
        if (body instanceof ReadableStream) {
          return {
            body,
            length: range ? range.end - range.start + 1 : stat.size,
          };
        }
        stream.destroy();
        return null;
      }
    } catch (error) {
      logChatFilesystemReadFailure(
        "local-read-open-file",
        error instanceof Error ? error : undefined,
      );
    }
    await handle.close();
    return null;
  }

  async listFilesByThread(
    threadId: string,
    options?: FileListOptions,
  ): Promise<FileMetadata[]> {
    if (
      agentEnv.CHAT_STORAGE_TYPE !== "filesystem" ||
      !isSinglePathSegment(threadId)
    ) {
      return [];
    }

    const metadataDir = path.join(
      agentEnv.CHAT_STORAGE_PATH,
      threadId,
      ".metadata",
    );

    const results: FileMetadata[] = [];

    try {
      const files = await fs.readdir(metadataDir);
      for (const file of files) {
        if (
          !file.endsWith(".json") ||
          (options?.fileIdPrefix && !file.startsWith(options.fileIdPrefix))
        ) {
          continue;
        }
        try {
          const raw = await fs.readFile(path.join(metadataDir, file), {
            encoding: "utf-8",
            signal: options?.signal,
          });
          const metadata = storedFileMetadataSchema.parse(JSON.parse(raw));
          if (
            !options?.uploadedAfter ||
            metadata.uploadedAt > options.uploadedAfter
          ) {
            results.push(metadata);
          }
        } catch (error) {
          if (options?.strict && !this.isMissing(parseError(error))) {
            return Promise.reject(error);
          }
          // Skip unreadable metadata files
        }
      }
    } catch (error) {
      if (options?.strict && !this.isMissing(parseError(error))) {
        return Promise.reject(error);
      }
      // Directory doesn't exist - return empty
    }

    return results;
  }

  /** {@link listThreadIds} in pages of 100 (a directory read is one call). */
  async *iterateThreadIds(): AsyncGenerator<string[]> {
    const threadIds = await this.listThreadIds();
    for (let offset = 0; offset < threadIds.length; offset += 100) {
      yield threadIds.slice(offset, offset + 100);
    }
  }

  async listThreadIds(): Promise<string[]> {
    if (agentEnv.CHAT_STORAGE_TYPE !== "filesystem") {
      return [];
    }

    try {
      const entries = await fs.readdir(agentEnv.CHAT_STORAGE_PATH, {
        withFileTypes: true,
      });
      // Dot entries are not namespaces (part staging, OS files).
      return entries
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
        .map((entry) => entry.name);
    } catch (error) {
      if (!this.isMissing(parseError(error))) {
        return Promise.reject(error);
      }
      // Base path doesn't exist yet
      return [];
    }
  }

  private isMissing(error: Error): boolean {
    return "code" in error && error.code === "ENOENT";
  }
}
