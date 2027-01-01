/**
 * fetch-url on a chat storage link of this instance: the caller's own file is
 * read in-process and answered like a public URL of its type; another user's
 * file keeps the private-file refusal (prod 2026-12-19 j9gLgDOh).
 */

import { afterAll, describe, expect, it, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createCliBypassUser } from "next-vibe/platforms/cli/auth/cli-bypass-user";
import { Platform } from "next-vibe/platforms/platforms";

import { type FileMetadata, getStorageAdapter } from "../../chat/storage/index";
import { buildStorageFilePath } from "../../chat/storage/storage-url";
import { cortexDownloadUrl } from "../../cortex/_shared/document-download";
import * as gens from "../../cortex/mounts/gens";
import * as uploads from "../../cortex/mounts/uploads";
import { DESCRIBE_IMAGE_ALIAS } from "../../media/describe-image/constants";
import { runWithCurrentChatThread } from "../../media/shared/current-chat-thread";
import { RUN_CODE_ALIAS } from "../run-code/constants";
import { scopedTranslation } from "./i18n";
import { FetchUrlContentRepository } from "./repository";
import { takeFetchUrlTurnTiming } from "./turn-timing-evidence";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

function account(): {
  isPublic: false;
  id: string;
  leadId: string;
  roles: (typeof UserPermissionRole)[keyof typeof UserPermissionRole][];
} {
  return {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.CUSTOMER],
  };
}

const owner = account();
const stranger = account();
// Incognito namespace: lead-owned, no thread row (like an incognito upload).
const threadId = `thread-${crypto.randomUUID()}`;
const uploaded: FileMetadata[] = [];

async function upload(
  bytes: Buffer,
  filename: string,
  mimeType: string,
): Promise<string> {
  const file = await getStorageAdapter().uploadFile(bytes, {
    filename,
    mimeType,
    threadId,
    leadId: owner.leadId,
  });
  uploaded.push(file.metadata);
  return new URL(file.url, coreEnv.NEXT_PUBLIC_APP_URL).href;
}

afterAll(async () => {
  for (const file of uploaded) {
    await getStorageAdapter()
      .deleteFile(file.id, file.threadId)
      .catch(() => undefined);
  }
});

function fetchAs(
  url: string,
  user: ReturnType<typeof account>,
  query?: string,
  callerToolCallId?: string,
): ReturnType<typeof FetchUrlContentRepository.fetchUrl> {
  return FetchUrlContentRepository.fetchUrl(
    url,
    query,
    logger,
    t,
    { ...rootlessToolExecutionContext(), callerToolCallId },
    user,
    defaultLocale,
  );
}

describe("fetch-url on own chat storage files", () => {
  it("reads the caller's own text file like a public page", async () => {
    const url = await upload(
      Buffer.from("# Notes\n\nalpha line\n\nbeta line\n"),
      "notes.md",
      "text/markdown",
    );
    const callerToolCallId = crypto.randomUUID();
    const result = await fetchAs(url, owner, undefined, callerToolCallId);
    expect(takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId })).toMatchObject({
      laneMemory: "none",
      localFile: { operation: "storage-read", lookupMs: expect.any(Number) },
    });
    expect(result.success, result.success ? "" : result.message).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.content).toContain("alpha line");
    expect(result.data.content).toContain("beta line");
    expect(result.data.fetchedUrl).toBe(url);

    const json = await upload(
      Buffer.from('{"name":"<b>kept</b>"}'),
      "data.json",
      "application/json",
    );
    const jsonResult = await fetchAs(json, owner);
    expect(jsonResult.success && jsonResult.data.content).toBe(
      '{"name":"<b>kept</b>"}',
    );

    const plain = await upload(
      Buffer.from("fn map<T>(x: T) -> Result<T> { /* *raw* */ }"),
      "code.txt",
      "text/plain",
    );
    const plainResult = await fetchAs(plain, owner);
    expect(plainResult.success && plainResult.data.content).toBe(
      "fn map<T>(x: T) -> Result<T> { /* *raw* */ }",
    );
  });

  it("names the tool that opens an own image, like for a public image", async () => {
    const url = await upload(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]),
      "photo.png",
      "image/png",
    );
    const result = await fetchAs(url, owner);
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.isErrorResponse).not.toBe(true);
    expect(result.data.message).toBe(
      t("get.success.mediaFile", {
        mimeType: "image/png",
        tool: DESCRIBE_IMAGE_ALIAS,
      }),
    );
  });

  it("saves an own image with saveTo without downloading it", async () => {
    const url = await upload(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]),
      "chart.png",
      "image/png",
    );
    const saveThread = `thread-${crypto.randomUUID()}`;
    const callerToolCallId = crypto.randomUUID();
    const result = await FetchUrlContentRepository.saveToFile({
      url,
      saveTo: "/documents/",
      // The CLI user skips the account-suspension lookup (no DB row for the
      // random test account); it owns the file through the lead.
      user: { ...createCliBypassUser(), leadId: owner.leadId },
      locale: defaultLocale,
      logger,
      t,
      platform: Platform.CLI,
      toolExecutionContext: {
        ...rootlessToolExecutionContext(),
        threadId: saveThread,
        rootFolderId: DefaultFolderId.INCOGNITO,
        callerToolCallId,
      },
      // Any network use fails the test: the bytes come from storage.
      fetchImpl: Object.assign(
        (): Promise<Response> => Promise.reject(new Error("network used")),
        { preconnect: globalThis.fetch.preconnect },
      ),
    });
    expect(takeFetchUrlTurnTiming({ threadId: saveThread, callerToolCallId })).toMatchObject({
      laneMemory: "none",
      localFile: { operation: "storage-copy", lookupMs: expect.any(Number) },
    });
    expect(result.success, result.success ? "" : result.message).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.savedMimeType).toBe("image/png");
    expect(result.data.savedBytes).toBe(12);
    const saved = await getStorageAdapter().listFilesByThread(saveThread);
    uploaded.push(...saved);
  });

  it("names run_code after a save only to a caller who may run it (prod sBcS8kYM)", async () => {
    const save = async (
      roles: ReturnType<typeof createCliBypassUser>["roles"],
    ): Promise<string> => {
      const url = await upload(Buffer.from("a,b\n1,2\n"), "data.csv", "text/csv");
      const saveThread = `thread-${crypto.randomUUID()}`;
      const result = await FetchUrlContentRepository.saveToFile({
        url,
        saveTo: "/documents/",
        user: { ...createCliBypassUser(), leadId: owner.leadId, roles },
        locale: defaultLocale,
        logger,
        t,
        platform: Platform.CLI,
        toolExecutionContext: {
          ...rootlessToolExecutionContext(),
          threadId: saveThread,
          rootFolderId: DefaultFolderId.INCOGNITO,
        },
        fetchImpl: Object.assign(
          (): Promise<Response> => Promise.reject(new Error("network used")),
          { preconnect: globalThis.fetch.preconnect },
        ),
      });
      uploaded.push(...(await getStorageAdapter().listFilesByThread(saveThread)));
      expect(result.success, result.success ? "" : result.message).toBe(true);
      return result.success ? result.data.message : "";
    };
    expect(await save(createCliBypassUser().roles)).toContain(RUN_CODE_ALIAS);
    expect(await save([UserPermissionRole.PUBLIC])).not.toContain(RUN_CODE_ALIAS);
  });

  it("finds the caller's file behind a host the model added to its link (prod qTlIwd6k)", async () => {
    const url = await upload(Buffer.from("alpha line"), "notes.md", "text/markdown");
    const elsewhere = `https://app.example.com${new URL(url).pathname}`;
    const result = await fetchAs(elsewhere, owner);
    expect(result.success && result.data.content).toBe("alpha line");
  });

  it("saves the stored file behind an own upload or generated path, and says when there is none (prod JpHT60y7)", async () => {
    const stored = await upload(Buffer.from("a,b\n1,2\n"), "shops.csv", "text/csv");
    const uploadPath = "/uploads/documents/a-chat/shops.csv.md";
    const genPath = "/gens/images/2026-12/shops.md";
    const attachment = spyOn(uploads, "resolveUploadAttachmentUrl").mockImplementation(
      async (owned, path) => (path === uploadPath ? stored : null),
    );
    const generated = spyOn(gens, "resolveGenMedia").mockImplementation(
      async (owned, path) =>
        path === genPath ? { mediaUrl: stored, prompt: "shops" } : null,
    );
    const save = async (
      path: string,
    ): ReturnType<typeof FetchUrlContentRepository.saveToFile> => {
      const saveThread = `thread-${crypto.randomUUID()}`;
      const result = await FetchUrlContentRepository.saveToFile({
        url: cortexDownloadUrl(coreEnv.NEXT_PUBLIC_APP_URL, defaultLocale, path),
        saveTo: "/documents/",
        user: { ...createCliBypassUser(), leadId: owner.leadId },
        locale: defaultLocale,
        logger,
        t,
        platform: Platform.CLI,
        toolExecutionContext: {
          ...rootlessToolExecutionContext(),
          threadId: saveThread,
          rootFolderId: DefaultFolderId.INCOGNITO,
        },
        fetchImpl: Object.assign(
          (): Promise<Response> => Promise.reject(new Error("network used")),
          { preconnect: globalThis.fetch.preconnect },
        ),
      });
      uploaded.push(...(await getStorageAdapter().listFilesByThread(saveThread)));
      return result;
    };
    try {
      for (const path of [uploadPath, genPath]) {
        const result = await save(path);
        expect(result.success, result.success ? "" : result.message).toBe(true);
        expect(result.success && result.data.savedBytes).toBe(8);
      }
      const none = await save("/documents/never-written.csv");
      expect(none).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    } finally {
      attachment.mockRestore();
      generated.mockRestore();
    }
  });

  it("refuses another user's file", async () => {
    const url = await upload(Buffer.from("secret text"), "secret.txt", "text/plain");
    const result = await fetchAs(url, stranger);
    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }
    expect(result.errorType.errorCode).toBe(403);
    expect(result.message).not.toContain("secret text");
  });

  it("lists the chat's own files for a link with a wrong file id, and none of them to a stranger (prod 5M-EMn5j)", async () => {
    const real = new URL(await upload(Buffer.from("alpha"), "real.txt", "text/plain"));
    const wrong = new URL(
      buildStorageFilePath(threadId, `${crypto.randomUUID()}.txt`),
      coreEnv.NEXT_PUBLIC_APP_URL,
    ).href;
    const answer = async (
      user: ReturnType<typeof account>,
    ): Promise<string> => {
      const result = await runWithCurrentChatThread(threadId, () =>
        fetchAs(wrong, user),
      );
      expect(result.success).toBe(false);
      return result.success ? "" : result.message;
    };
    expect(await answer(owner)).toContain(real.pathname);
    expect(await answer(stranger)).not.toContain(real.pathname);
  });
});
