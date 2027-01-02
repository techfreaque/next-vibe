/**
 * Cortex save-media end to end: the endpoint copies one of the caller's
 * stored files into its own namespace and writes a Cortex file that points to
 * it. The copy survives the original being deleted (what a chat delete does
 * to its namespace), the orphan sweep keeps it while the Cortex file lives
 * and lets it go once that file is deleted. Incognito and lead-owned media,
 * other people's files and non-Cortex destinations are refused.
 */

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { and, eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  isFileResponse,
  isStreamingResponse,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import { chatThreads } from "../../chat/db";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { findReferencedNamespaces } from "../../chat/storage/thread-orphan-sweep/references";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { saveWorkspaceFile } from "../_shared/workspace-files";
import { cortexNodes } from "../db";
import deleteEndpoint from "../delete/definition";
import { scopedTranslation as deleteTranslation } from "../delete/i18n";
import { CortexDeleteRepository } from "../delete/repository";
import editEndpoint from "../edit/definition";
import * as cortexEmbeddings from "../embeddings/auto-embed";
import { CortexProtectionMode } from "../enum";
import moveEndpoint from "../move/definition";
import previewEndpoint from "../preview/definition";
import protectEndpoint from "../protect/definition";
import readEndpoint from "../read/definition";
import { scopedTranslation as readTranslation } from "../read/i18n";
import { CortexReadRepository } from "../read/repository";
import { parentPath, parseFrontmatter } from "../repository";
import trashEndpoint from "../revisions/trash/definition";
import undoEndpoint from "../revisions/undo/definition";
import writeEndpoint from "../write/definition";
import saveMediaEndpoint from "./definition";
import { scopedTranslation } from "./i18n";
import { CortexSaveMediaRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

/** 1x1 transparent PNG. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

describe("cortex-save-media", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const chatThreadId = crypto.randomUUID();
  const stored: Array<{ fileId: string; threadId: string }> = [];
  let sourceUrl = "";
  let sourceFileId = "";
  let leadOwnedUrl = "";
  const embedding = spyOn(cortexEmbeddings, "queueEmbedding");

  beforeAll(async () => {
    embedding.mockImplementation(() => undefined);
    owner = await createE2ECreditUser("cortex-save-media-owner", 0);
    stranger = await createE2ECreditUser("cortex-save-media-stranger", 0);
    const source = await getStorageAdapter().uploadFile(PNG, {
      filename: "red-fox.png",
      mimeType: "image/png",
      threadId: chatThreadId,
      userId: owner.user.id,
    });
    sourceUrl = source.url;
    sourceFileId = source.fileId;
    stored.push({ fileId: source.fileId, threadId: chatThreadId });
    const incognito = await getStorageAdapter().uploadFile(PNG, {
      filename: "secret.png",
      mimeType: "image/png",
      threadId: crypto.randomUUID(),
      leadId: owner.user.leadId,
    });
    leadOwnedUrl = incognito.url;
    const ref = parseStorageFileRef(incognito.url);
    if (ref) {
      stored.push({ fileId: incognito.fileId, threadId: ref.threadId });
    }
  }, 60_000);

  afterAll(async () => {
    embedding.mockRestore();
    for (const file of stored) {
      await getStorageAdapter().deleteFile(file.fileId, file.threadId);
    }
    await owner?.remove();
    await stranger?.remove();
  });

  it("keeps a copy that outlives the original and is swept only once it is out of the trash too", async () => {
    if (!owner || !stranger) {
      expect.unreachable("test accounts not created");
    }
    const user = owner.user;
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: saveMediaEndpoint.POST,
      data: { source: sourceUrl, title: "Red fox" },
      user: owner.user,
    });
    expect(res.success, res.success ? "" : res.message).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.responsePath).toMatch(
      /^\/documents\/media\/\d{4}-\d{2}\/red-fox-[0-9a-f]{8}\.md$/,
    );
    expect(res.data.mimeType).toBe("image/png");
    expect(res.data.size).toBe(PNG.length);

    const copy = parseStorageFileRef(res.data.mediaUrl);
    expect(copy).not.toBeNull();
    if (!copy) {
      return;
    }
    stored.push({
      fileId: copy.filename.split(".")[0] ?? "",
      threadId: copy.threadId,
    });
    expect(copy.threadId).not.toBe(chatThreadId);
    expect(copy.filename.endsWith(".png")).toBe(true);

    // The Cortex file shows the copy.
    const [node] = await db
      .select()
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, owner.user.id),
          eq(cortexNodes.path, res.data.responsePath),
        ),
      );
    expect(node?.content).toContain(`![Red fox](${res.data.mediaUrl})`);
    expect(parseFrontmatter(node?.content ?? "").frontmatter).toMatchObject({
      mediaUrl: res.data.mediaUrl,
      mimeType: "image/png",
      savedFrom: sourceUrl,
    });

    // The chat's file goes (a chat delete purges its namespace): the copy stays.
    await getStorageAdapter().deleteFile(sourceFileId, chatThreadId);
    const original = await ChatFileRepository.getFile(
      {
        threadId: chatThreadId,
        filename: parseStorageFileRef(sourceUrl)?.filename ?? "",
      },
      owner.user,
      logger,
      defaultLocale,
    );
    expect(original.buffer.length).toBe(0);
    const kept = await ChatFileRepository.getFile(
      copy,
      owner.user,
      logger,
      defaultLocale,
    );
    expect(kept.buffer.equals(PNG)).toBe(true);
    const read = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path: res.data.responsePath, startLine: 8, maxLines: 1 },
      user: owner.user,
    });
    expect(read).toMatchObject({
      success: true,
      data: {
        mediaPreview: {
          url: res.data.mediaUrl,
          mimeType: "image/png",
          kind: "image",
          size: PNG.length,
        },
      },
    });
    const markdown = await CortexReadRepository.readOrDownload({
      userId: owner.user.id,
      user: owner.user,
      locale: defaultLocale,
      path: res.data.responsePath,
      download: true,
      logger,
      t: readTranslation.scopedT(defaultLocale).t,
    });
    expect(markdown).toMatchObject({
      contentType: "text/markdown; charset=utf-8",
      buffer: Buffer.from(node?.content ?? ""),
    });
    // `![Red fox](cortex:<id>)` in a chat loads the picture, not the note.
    const embedded = await CortexReadRepository.readOrDownload({
      userId: owner.user.id,
      user: owner.user,
      locale: defaultLocale,
      path: `cortex:${node?.id}`,
      download: true,
      logger,
      t: readTranslation.scopedT(defaultLocale).t,
    });
    expect(embedded).toMatchObject({ contentType: "image/png", buffer: PNG });

    // Only the owner can open it.
    if (stranger) {
      const foreign = await ChatFileRepository.getFile(
        copy,
        stranger.user,
        logger,
        defaultLocale,
      );
      expect(foreign.buffer.length).toBe(0);
    }

    if (!res.data.link) {
      expect.unreachable("missing stable Cortex link");
    }
    const path = res.data.responsePath.replace(/\.md$/, "-moved.md");
    const folder = parentPath(path);
    expect(await sendTestRequest({
      endpoint: moveEndpoint.POST,
      data: { from: res.data.responsePath, to: path },
      user,
      toolExecutionContext: undefined,
    })).toMatchObject({ success: true });

    const interactive = {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      headless: false,
    };
    const preview = (
      input: string,
      caller = user,
      platform = Platform.CLI,
      recursive = false,
    ) => sendTestRequest({
      endpoint: previewEndpoint.POST,
      data: { change: "delete", path: input, recursive },
      user: caller,
      platform,
      toolExecutionContext: interactive,
    });
    const protect = (
      targetPath: string,
      protectionMode: typeof CortexProtectionMode[keyof typeof CortexProtectionMode],
    ) => sendTestRequest({
      endpoint: protectEndpoint.POST,
      data: { path: targetPath, protectionMode },
      user,
      toolExecutionContext: undefined,
    });
    const remove = (target: string, confirmed = false, changeId?: string) =>
      CortexDeleteRepository.deleteNode({
        userId: user.id,
        user,
        locale: defaultLocale,
        logger,
        t: deleteTranslation.scopedT(defaultLocale).t,
        platform: Platform.AI,
        toolExecutionContext: {
          ...interactive,
          isConfirmedReExecution: confirmed,
          ...(changeId && { cortexUndoId: changeId }),
        },
        path: target,
      });

    for (const reference of [
      path,
      res.data.link,
      res.data.mediaUrl,
      `https://example.test/api/de-DE/agent/chat/threads/files/${copy.threadId}/${copy.filename}?view=1`,
    ]) {
      expect(await preview(reference)).toMatchObject({
        success: true,
        data: {
          responsePath: path, files: [path], fileCount: 1, problem: null,
          deleteEligibility: { status: "eligible" },
        },
      });
    }
    expect(await preview(res.data.link, user, Platform.MCP)).toMatchObject({
      success: true,
      data: { responsePath: path },
    });
    for (const missing of [sourceUrl, res.data.responsePath, "/documents/nonexistent.md"]) {
      expect(await preview(missing)).toMatchObject({
        success: true, data: { problem: "missing", files: [] },
      });
    }
    for (const foreign of [path, res.data.link, res.data.mediaUrl]) {
      expect(await preview(foreign, stranger.user)).toMatchObject({
        success: true, data: { problem: "missing", files: [] },
      });
    }
    expect(await remove(res.data.mediaUrl)).toMatchObject({
      success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });

    const duplicate = "/documents/synthetic-duplicate-media.md";
    expect(await sendTestRequest({
      endpoint: writeEndpoint.POST,
      data: { path: duplicate, content: node?.content ?? "", createParents: false },
      user,
      toolExecutionContext: undefined,
    })).toMatchObject({ success: true });
    expect(await preview(res.data.mediaUrl)).toMatchObject({
      success: true, data: { problem: "ambiguousMedia", files: [] },
    });
    expect(await remove(duplicate)).toMatchObject({ success: true });

    expect(await preview(folder)).toMatchObject({
      success: true, data: { problem: "needsRecursive" },
    });
    expect(await protect(folder, CortexProtectionMode.CONFIRM)).toMatchObject({
      success: true,
    });
    expect(await preview(res.data.mediaUrl, user, Platform.AI)).toMatchObject({
      success: true,
      data: {
        responsePath: path, problem: null,
        deleteEligibility: {
          status: "confirmationRequired",
          protection: { mode: "confirm", path: folder },
        },
      },
    });
    expect(await preview(path, user, Platform.CLI)).toMatchObject({
      success: true,
      data: {
        deleteEligibility: {
          status: "eligible", protection: { mode: "confirm", path: folder },
        },
      },
    });
    expect(await preview(path, user, Platform.MCP)).toMatchObject({
      success: true,
      data: { deleteEligibility: { status: "confirmationUnavailable" } },
    });
    expect(await remove(path)).toMatchObject({
      success: false, errorType: ErrorResponseTypes.APPROVAL_REQUIRED,
    });

    expect(await protect(path, CortexProtectionMode.BLOCK)).toMatchObject({
      success: true,
    });
    expect(await preview(folder, user, Platform.AI, true)).toMatchObject({
      success: true,
      data: {
        deleteEligibility: {
          status: "blocked", protection: { mode: "block", path },
        },
      },
    });
    expect(await remove(path, true)).toMatchObject({
      success: false, errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(await protect(path, CortexProtectionMode.NONE)).toMatchObject({
      success: true,
    });

    const trash = () => sendTestRequest({
      endpoint: trashEndpoint.GET,
      data: { limit: 20 },
      user,
      toolExecutionContext: undefined,
    });
    const before = await trash();
    expect(before.success && before.data.files.some((entry) => entry.path === path)).toBe(false);
    expect((await findReferencedNamespaces([copy.threadId])).has(copy.threadId)).toBe(true);

    const changeId = crypto.randomUUID();
    expect(await remove(path, true, changeId)).toMatchObject({
      success: true, data: { responsePath: path, nodesDeleted: 1 },
    });
    expect(await preview(path)).toMatchObject({
      success: true, data: { problem: "alreadyDeleted", files: [] },
    });
    expect(await trash()).toMatchObject({
      success: true, data: { files: expect.arrayContaining([expect.objectContaining({ path })]) },
    });
    expect((await findReferencedNamespaces([copy.threadId])).has(copy.threadId)).toBe(true);

    expect(await sendTestRequest({
      endpoint: undoEndpoint.POST,
      data: { changeId },
      user,
      toolExecutionContext: undefined,
    })).toMatchObject({ success: true });
    expect(await preview(res.data.mediaUrl)).toMatchObject({
      success: true, data: { responsePath: path, files: [path], problem: null },
    });
    expect((await ChatFileRepository.getFile(copy, user, logger, defaultLocale)).buffer.equals(PNG)).toBe(true);
    expect(await remove(path, true)).toMatchObject({ success: true });
    // Deleted for good, nothing holds the picture any more.
    const emptied = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: trashEndpoint.DELETE,
      data: { everything: true },
      user: owner.user,
    });
    expect(emptied.success, emptied.success ? "" : emptied.message).toBe(true);
    expect(
      (await findReferencedNamespaces([copy.threadId])).has(copy.threadId),
    ).toBe(false);
  }, 60_000);

  it("uses authorized storage metadata for PDF previews", async () => {
    if (!owner || !stranger) {
      expect.unreachable("users not created");
    }
    const bytes = Buffer.from("%PDF-1.7\n%%EOF\n");
    const path = "/documents/media/synthetic-preview.pdf";
    const user = owner.user;
    const saved = await saveWorkspaceFile({
      user,
      locale: defaultLocale,
      path,
      bytes,
      savedFrom: "fixture",
      platform: Platform.NEXT_API,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      logger,
    });
    expect(saved).toMatchObject({ success: true, data: { stored: true } });
    const [node] = await db
      .select()
      .from(cortexNodes)
      .where(and(eq(cortexNodes.userId, user.id), eq(cortexNodes.path, path)));
    const url = node?.frontmatter?.["mediaUrl"];
    const ref = typeof url === "string" ? parseStorageFileRef(url) : null;
    const fileId = ref?.filename.split(".")[0];
    if (!ref || !fileId) {
      expect.unreachable("workspace copy missing");
    }
    stored.push({ fileId, threadId: ref.threadId });
    const read = (caller = user) =>
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: readEndpoint.GET,
        data: { path },
        user: caller,
      });
    expect(await read()).toMatchObject({
      success: true,
      data: {
        mediaPreview: {
          url,
          mimeType: "application/pdf",
          kind: "pdf",
          size: bytes.length,
        },
      },
    });
    expect(await read(stranger.user)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  });

  it("uses authorized storage metadata for workspace binary previews and downloads", async () => {
    if (!owner || !stranger) {
      expect.unreachable("users not created");
    }
    const user = owner.user;
    const path = "/documents/media/synthetic-preview.png";
    const padded = new Uint8Array(PNG.length + 2).fill(0xff);
    padded.set(PNG, 1);
    const upload = spyOn(getStorageAdapter(), "uploadFile");
    const { saved, forwardedBytes } = await saveWorkspaceFile({
      user,
      locale: defaultLocale,
      path,
      bytes: padded.subarray(1, padded.length - 1),
      savedFrom: "fixture",
      platform: Platform.NEXT_API,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      logger,
    })
      .then((saved) => ({ saved, forwardedBytes: upload.mock.calls[0]?.[0] }))
      .finally(() => upload.mockRestore());
    expect(saved).toMatchObject({ success: true, data: { stored: true } });
    const where = and(
      eq(cortexNodes.userId, user.id),
      eq(cortexNodes.path, path),
    );
    const [node] = await db.select().from(cortexNodes).where(where);
    const url = node?.frontmatter?.["mediaUrl"];
    const ref = typeof url === "string" ? parseStorageFileRef(url) : null;
    const fileId = ref?.filename.split(".")[0];
    if (typeof url !== "string" || !ref || !fileId) {
      expect.unreachable("workspace copy missing");
    }
    stored.push({ fileId, threadId: ref.threadId });
    if (!Buffer.isBuffer(forwardedBytes)) {
      expect.unreachable("workspace bytes were not forwarded to storage");
    }
    expect(forwardedBytes.buffer).toBe(padded.buffer);
    expect(ref.threadId).not.toBe(chatThreadId);
    expect(
      (await findReferencedNamespaces([ref.threadId])).has(ref.threadId),
    ).toBe(true);

    const read = (caller = user) =>
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: readEndpoint.GET,
        data: { path },
        user: caller,
      });
    const download = (request?: Request) =>
      CortexReadRepository.readOrDownload({
        userId: user.id,
        user,
        locale: defaultLocale,
        path,
        download: true,
        request,
        logger,
        t: readTranslation.scopedT(defaultLocale).t,
      });
    const pointTo = async (mediaUrl: string, mimeType: string) => {
      await db
        .update(cortexNodes)
        .set({
          frontmatter: { mediaUrl, mimeType, size: 123 },
        })
        .where(where);
    };

    await pointTo(`https://example.invalid${url}?view=1#fragment`, "text/html");
    expect(await read()).toMatchObject({
      success: true,
      data: {
        mediaPreview: {
          url,
          mimeType: "image/png",
          kind: "image",
          size: PNG.length,
        },
      },
    });
    expect(await read(stranger.user)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const downloaded = await download();
    expect(isFileResponse(downloaded)).toBe(true);
    expect(downloaded).toMatchObject({
      buffer: PNG,
      contentType: "image/png",
      headers: {
        "Content-Disposition": expect.stringContaining("attachment;"),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });

    const request = new Request("https://example.invalid");
    const browserDownload = await download(request);
    if (!isStreamingResponse(browserDownload)) {
      expect.unreachable("HTTP download did not stream");
    }
    expect(
      browserDownload.response.headers.get("content-disposition"),
    ).toContain("attachment;");
    expect(browserDownload.response.headers.get("content-length")).toBe(
      String(PNG.length),
    );
    expect(browserDownload.response.headers.get("cache-control")).toBe(
      "private, no-store",
    );
    expect(Buffer.from(await browserDownload.response.arrayBuffer())).toEqual(
      PNG,
    );

    let pulled = false;
    let cancelled = false;
    const storage = spyOn(
      getStorageAdapter(),
      "readFileContent",
    ).mockResolvedValueOnce({
      body: new ReadableStream<Uint8Array<ArrayBuffer>>(
        {
          pull() {
            pulled = true;
          },
          cancel() {
            cancelled = true;
          },
        },
        { highWaterMark: 0 },
      ),
      length: PNG.length,
    });
    try {
      const abandoned = await download(request);
      if (!isStreamingResponse(abandoned)) {
        expect.unreachable("HTTP download did not stream");
      }
      expect(pulled).toBe(false);
      await abandoned.response.body?.cancel();
      expect(cancelled).toBe(true);
    } finally {
      storage.mockRestore();
    }

    const shortRead = spyOn(
      getStorageAdapter(),
      "readFileContent",
    ).mockResolvedValueOnce({
      body: new ReadableStream<Uint8Array<ArrayBuffer>>({
        start(controller) {
          controller.close();
        },
      }),
      length: PNG.length,
    });
    const errorLog = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const truncated = await download(request);
      if (!isStreamingResponse(truncated)) {
        expect.unreachable("HTTP download did not stream");
      }
      await expect(truncated.response.arrayBuffer()).rejects.toThrow(
        "length mismatch",
      );
      expect(errorLog).toHaveBeenCalledWith("Chat storage read failed", {
        operation: "stream-workspace-file",
        errorCode: "CONTENT_LENGTH_MISMATCH",
      });
    } finally {
      shortRead.mockRestore();
      errorLog.mockRestore();
    }

    const svgBytes = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>');
    const svg = await getStorageAdapter().uploadFile(svgBytes, {
      filename: "fixture.svg",
      mimeType: "image/svg+xml",
      threadId: crypto.randomUUID(),
      userId: user.id,
    });
    stored.push({ fileId: svg.fileId, threadId: svg.metadata.threadId });
    await pointTo(svg.url, "image/png");
    expect(await read()).toMatchObject({
      success: true,
      data: {
        mediaPreview: {
          url: svg.url,
          mimeType: "image/svg+xml",
          kind: "file",
          size: svgBytes.length,
        },
      },
    });
    expect(await download()).toMatchObject({
      contentType: "image/svg+xml",
      headers: { "Content-Security-Policy": "sandbox" },
    });

    const foreign = await getStorageAdapter().uploadFile(PNG, {
      filename: "foreign.png",
      mimeType: "image/png",
      threadId: crypto.randomUUID(),
      userId: stranger.user.id,
    });
    stored.push({
      fileId: foreign.fileId,
      threadId: foreign.metadata.threadId,
    });
    for (const invalid of [
      foreign.url,
      leadOwnedUrl,
      url.replace(/\.png$/, ".jpg"),
      "https://example.invalid/file.png",
      "data:image/png;base64,AA==",
    ]) {
      await pointTo(invalid, "image/png");
      const unavailable = await read();
      expect(
        unavailable.success && unavailable.data.mediaPreview,
      ).toBeUndefined();
      expect(await download()).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
      expect(await download(request)).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }

    const metadata = await getStorageAdapter().getFileMetadata(
      fileId,
      ref.threadId,
    );
    if (!metadata) {
      expect.unreachable("workspace copy metadata missing");
    }
    await getStorageAdapter().deleteFileContent(metadata);
    await pointTo(url, "image/png");
    const missing = await read();
    expect(missing.success && missing.data.mediaPreview).toBeUndefined();
    expect(await download()).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }, 60_000);

  it("saves to a chosen path and refuses to overwrite it", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const upload = await getStorageAdapter().uploadFile(PNG, {
      filename: "cover.png",
      mimeType: "image/png",
      threadId: chatThreadId,
      userId: owner.user.id,
    });
    stored.push({ fileId: upload.fileId, threadId: chatThreadId });
    const first = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: saveMediaEndpoint.POST,
      data: { source: upload.url, path: "/documents/covers/book.md" },
      user: owner.user,
    });
    expect(first.success, first.success ? "" : first.message).toBe(true);
    if (first.success) {
      const ref = parseStorageFileRef(first.data.mediaUrl);
      if (ref) {
        stored.push({
          fileId: ref.filename.split(".")[0] ?? "",
          threadId: ref.threadId,
        });
      }
      expect(first.data.responsePath).toBe("/documents/covers/book.md");
    }
    const again = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: saveMediaEndpoint.POST,
      data: { source: upload.url, path: "/documents/covers/book.md" },
      user: owner.user,
    });
    expect(again).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });

    const outside = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: saveMediaEndpoint.POST,
      data: { source: upload.url, path: "/threads/book.md" },
      user: owner.user,
    });
    expect(outside).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }, 60_000);

  it("refuses incognito media, incognito chats and other people's files", async () => {
    if (!owner || !stranger) {
      expect.unreachable("users not created");
    }
    const leadOwned = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: saveMediaEndpoint.POST,
      data: { source: leadOwnedUrl },
      user: owner.user,
    });
    expect(leadOwned).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });

    const fromIncognito = await CortexSaveMediaRepository.saveMedia({
      platform: Platform.NEXT_API,
      user: owner.user,
      locale: defaultLocale,
      source: leadOwnedUrl,
      path: undefined,
      title: undefined,
      logger,
      t,
      toolExecutionContext: {
        ...makeHeadlessContext(undefined, crypto.randomUUID(), "UTC"),
        rootFolderId: DefaultFolderId.INCOGNITO,
      },
    });
    expect(fromIncognito).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    if (!fromIncognito.success) {
      expect(fromIncognito.message).toBe(t("post.errors.incognito"));
    }

    const upload = await getStorageAdapter().uploadFile(PNG, {
      filename: "mine.png",
      mimeType: "image/png",
      threadId: chatThreadId,
      userId: owner.user.id,
    });
    stored.push({ fileId: upload.fileId, threadId: chatThreadId });
    const foreign = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: saveMediaEndpoint.POST,
      data: { source: upload.url },
      user: stranger.user,
    });
    expect(foreign).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });

    const external = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: saveMediaEndpoint.POST,
      data: { source: "https://example.com/fox.png" },
      user: owner.user,
    });
    expect(external).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });

    const sourceFailure = await CortexSaveMediaRepository.saveMedia({
      platform: Platform.NEXT_API,
      user: owner.user,
      locale: defaultLocale,
      source: "https://example.com/fox.png",
      path: undefined,
      title: undefined,
      logger,
      t,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        crypto.randomUUID(),
        "UTC",
      ),
    });
    const fileFailure = await CortexSaveMediaRepository.saveMedia({
      platform: Platform.NEXT_API,
      user: stranger.user,
      locale: defaultLocale,
      source: upload.url,
      path: undefined,
      title: undefined,
      logger,
      t,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        crypto.randomUUID(),
        "UTC",
      ),
    });
    expect(httpFailureSource(sourceFailure)).toEqual({
      stage: "handler-result",
      denialCode: "cortex-save-media-source-unresolved",
      evidence: { sourceKind: "other" },
    });
    expect(httpFailureSource(fileFailure)).toEqual({
      stage: "handler-result",
      denialCode: "cortex-save-media-file-unavailable",
      evidence: { referenceFailure: expect.any(String), storedFilesShown: 0 },
    });
  }, 60_000);

  it("gives a note its own copy when it is written or edited with a chat's file", async () => {
    if (!owner) {
      expect.unreachable("test account not created");
    }
    const user = owner.user;
    const threadId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: user.id,
      leadId: user.leadId,
      title: "Own media",
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    const upload = await getStorageAdapter().uploadFile(PNG, {
      filename: "scene.png",
      mimeType: "image/png",
      threadId,
      userId: user.id,
    });
    const filename = parseStorageFileRef(upload.url)?.filename ?? "";
    const path = "/documents/shots/scene.md";
    const readCopy = async (): Promise<string> => {
      const [node] = await db
        .select()
        .from(cortexNodes)
        .where(
          and(eq(cortexNodes.userId, user.id), eq(cortexNodes.path, path)),
        );
      const url = String(node?.frontmatter["mediaUrl"]);
      const copy = parseStorageFileRef(url);
      if (!copy) {
        expect.unreachable("the note points at no stored file");
      }
      stored.push({
        fileId: copy.filename.split(".")[0] ?? "",
        threadId: copy.threadId,
      });
      expect(copy.threadId).not.toBe(threadId);
      expect(node?.content).toContain(`![Scene](${url})`);
      expect(node?.content).not.toContain(threadId);
      const file = await ChatFileRepository.getFile(
        copy,
        user,
        logger,
        defaultLocale,
      );
      expect(file.buffer.equals(PNG)).toBe(true);
      return url;
    };

    const note = `---\nshot: 1\nmediaUrl: "${upload.url}"\nmimeType: "image/webp"\nsize: 0\n---\n\n![Scene](${upload.url})\n`;
    expect(await sendTestRequest({
      endpoint: writeEndpoint.POST,
      data: { path, content: note, createParents: true },
      user,
      toolExecutionContext: undefined,
    })).toMatchObject({ success: true });
    const firstCopy = await readCopy();
    const [written] = await db
      .select({ frontmatter: cortexNodes.frontmatter })
      .from(cortexNodes)
      .where(and(eq(cortexNodes.userId, user.id), eq(cortexNodes.path, path)));
    expect(written?.frontmatter).toMatchObject({
      shot: 1,
      mimeType: "image/png",
      size: PNG.length,
    });

    // Writing the note again keeps the copy it has.
    expect(await sendTestRequest({
      endpoint: writeEndpoint.POST,
      data: {
        path,
        content: note.replaceAll(upload.url, firstCopy),
        createParents: true,
      },
      user,
      toolExecutionContext: undefined,
    })).toMatchObject({ success: true });
    expect(await readCopy()).toBe(firstCopy);

    // An edit that points the note back at the chat's file.
    const body = `---\n\n![Scene](${firstCopy})`;
    expect(await sendTestRequest({
      endpoint: editEndpoint.PATCH,
      data: {
        path,
        find: `mediaUrl: "${firstCopy}"\nmimeType: "image/webp"\nsize: 0\n${body}`,
        replace: `mediaUrl: "${upload.url}"\nmimeType: "image/webp"\nsize: 0\n${body.replace(firstCopy, upload.url)}`,
      },
      user,
      toolExecutionContext: undefined,
    })).toMatchObject({ success: true });
    expect(await readCopy()).not.toBe(firstCopy);

    // Deleting the chat deletes its file, not the note's.
    await getStorageAdapter().deleteFile(upload.fileId, threadId);
    await readCopy();
    const gone = await ChatFileRepository.getFile(
      { threadId, filename },
      user,
      logger,
      defaultLocale,
    );
    expect(gone.buffer.length).toBe(0);
  }, 60_000);
});
