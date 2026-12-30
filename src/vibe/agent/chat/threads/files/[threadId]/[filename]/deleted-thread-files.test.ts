/**
 * Deleting a chat thread (or its folder) deletes its stored media (privacy report
 * 2026-12-04): after the delete the file is gone from storage and the old
 * direct URL is refused, even for a file a still-running tool writes into the
 * deleted thread's namespace afterwards. Threads deleted before tombstones
 * existed leave an untracked namespace: its account files are refused once
 * they are past the standalone grace window, unless Studio or /v1 points there.
 * Runs against the Atlas dev DB and storage (`vibe dev`).
 */

import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { eq, inArray, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { studioGenerations } from "../../../../../media/media-studio/db";
import folderEndpoints from "../../../../folders/subfolders/[subFolderId]/definition";
import { getStorageAdapter } from "../../../../storage";
import { signChatFileUrl } from "../../../../storage/signed-file-url";
import {
  deletedThreadNamespaces,
  storagePurgeJobs,
} from "../../../../storage/storage-purge/db";
import { enqueueStoragePurge } from "../../../../storage/storage-purge/enqueue";
import { recordFileDeletion, wasFileDeleted } from "../../../../storage/storage-purge/file-deletion";
import { StoragePurgeRepository } from "../../../../storage/storage-purge/repository";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  type SeededFile,
  seedFolder,
  seedThread,
  seedThreadFile,
  TINY_PNG,
} from "../../../../testing/e2e-seed";
import threadByIdEndpoints from "../../../[threadId]/definition";
import { SignedChatFileUrlsRepository } from "../../signed-urls/repository";
import { scopedTranslation } from "./i18n";
import { ChatFileRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const IMAGE = { name: "generated-image.png", mimeType: "image/png", bytes: TINY_PNG };

async function waitForFileGone(file: SeededFile, threadId: string): Promise<boolean> {
  const storage = getStorageAdapter();
  for (let attempt = 0; attempt < 50; attempt++) {
    if (!(await storage.getFileMetadata(file.fileId, threadId))) {
      return true;
    }
    await Bun.sleep(100);
  }
  return false;
}

describe("deleted thread media", () => {
  let owner: E2EAccount;
  let threadId: string;
  let folderThreadId: string;
  let folderToDelete: string;
  const leftovers: SeededFile[] = [];

  beforeAll(async () => {
    owner = await createE2EUser(
      `e2e-thread-media-${crypto.randomUUID().slice(0, 8)}@example.invalid`,
    );
    threadId = await seedThread(owner, {
      rootFolderId: DefaultFolderId.PRIVATE,
      title: `thread media ${Date.now()}`,
    });
    const folderId = await seedFolder(
      owner,
      DefaultFolderId.PRIVATE,
      `thread media folder ${Date.now()}`,
    );
    folderThreadId = await seedThread(owner, {
      rootFolderId: DefaultFolderId.PRIVATE,
      folderId,
      title: `thread media in folder ${Date.now()}`,
    });
    folderToDelete = folderId;
  });

  afterAll(async () => {
    for (const file of leftovers) {
      await file.remove().catch(() => undefined);
    }
    await db
      .delete(deletedThreadNamespaces)
      .where(
        inArray(deletedThreadNamespaces.threadId, [threadId, folderThreadId]),
      );
    // Completed purge jobs keep only counts (no ids); drop a pending one.
    await db
      .delete(storagePurgeJobs)
      .where(
        sql`${storagePurgeJobs.threadIds} @> ${JSON.stringify([threadId])}::jsonb OR ${storagePurgeJobs.threadIds} @> ${JSON.stringify([folderThreadId])}::jsonb`,
      );
    await deleteE2EUser(owner);
  });

  it("removes the thread's files and refuses their URLs after the delete", async () => {
    const file = await seedThreadFile(owner, threadId, IMAGE);
    leftovers.push(file);
    const urlPathParams = { threadId, filename: file.filename };

    expect(
      await ChatFileRepository.getFileSource(urlPathParams, owner.user, logger, defaultLocale),
    ).not.toBeNull();

    const deleted = await sendTestRequest({
      endpoint: threadByIdEndpoints.DELETE,
      urlPathParams: { threadId },
      data: { rootFolderId: DefaultFolderId.PRIVATE },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    expect(deleted.success, JSON.stringify(deleted)).toBe(true);

    expect(await waitForFileGone(file, threadId)).toBe(true);
    expect(
      await ChatFileRepository.getFileSource(urlPathParams, owner.user, logger, defaultLocale),
    ).toBeNull();

    // The signer names the deletion as the answer it is, not as a lost file.
    const info = mock(() => undefined);
    const warn = mock(() => undefined);
    const signing = await SignedChatFileUrlsRepository.sign(
      { paths: [file.url] },
      owner.user,
      { ...logger, info, warn },
      defaultLocale,
      undefined,
    );
    expect(signing).toMatchObject({
      success: true,
      data: { urls: [], refusedPaths: [file.url] },
    });
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.DELETED_THREAD_FILES_NOT_SIGNED,
      expect.anything(),
    );
  });

  it("refuses a file written into the deleted thread afterwards", async () => {
    // A tool that was still running when the thread went writes one more file.
    const late = await seedThreadFile(owner, threadId, IMAGE);
    leftovers.push(late);

    expect(
      await ChatFileRepository.getFileSource(
        { threadId, filename: late.filename },
        owner.user,
        logger,
        defaultLocale,
      ),
    ).toBeNull();
  });

  it("refuses a file that waits for its deletion, also through an earlier signed link", async () => {
    const liveThread = await seedThread(owner, {
      rootFolderId: DefaultFolderId.PRIVATE,
      title: `queued file ${Date.now()}`,
    });
    const file = await seedThreadFile(owner, liveThread, IMAGE);
    leftovers.push(file);
    const urlPathParams = { threadId: liveThread, filename: file.filename };
    const link = signChatFileUrl(file.url);
    expect(link).not.toBeNull();
    const signed = new Request(
      new URL(link?.url ?? file.url, "http://localhost:3000"),
    );
    const open = async (): Promise<{ direct: boolean; signed: boolean }> => ({
      direct:
        (await ChatFileRepository.getFileSource(
          urlPathParams,
          owner.user,
          logger,
          defaultLocale,
        )) !== null,
      signed: await ChatFileRepository.getFileResponse(
        urlPathParams,
        undefined,
        logger,
        scopedTranslation.scopedT(defaultLocale).t,
        defaultLocale,
        signed,
      ).then(async (response) => {
        if (!("isStreamingResponse" in response)) {
          return false;
        }
        await response.response.body?.cancel();
        return response.response.ok;
      }),
    });
    expect(await open()).toEqual({ direct: true, signed: true });

    const jobId = await recordFileDeletion(db, [urlPathParams]);
    expect(jobId).not.toBeNull();
    try {
      expect(await open()).toEqual({ direct: false, signed: false });
    } finally {
      await db
        .delete(storagePurgeJobs)
        .where(eq(storagePurgeJobs.id, jobId ?? crypto.randomUUID()));
    }
    expect(await open()).toEqual({ direct: true, signed: true });
  });

  it("recognizes incognito media removed by an account purge", async () => {
    const account = await createE2EUser(
      `e2e-purge-attachment-${crypto.randomUUID()}@example.invalid`,
    );
    const storage = getStorageAdapter();
    const namespace = crypto.randomUUID();
    let jobId: string | null = null;
    let fileId: string | undefined;
    try {
      const { leadId } = account.user;
      if (!leadId) {
        expect.unreachable("no test lead");
      }
      const file = await storage.uploadFile(IMAGE.bytes, {
        threadId: namespace,
        leadId,
        filename: IMAGE.name,
        mimeType: IMAGE.mimeType,
      });
      fileId = file.fileId;
      const params = { threadId: namespace, filename: file.metadata.filename };
      expect(await ChatFileRepository.getFileSource(
        params, account.user, logger, defaultLocale,
      )).not.toBeNull();
      jobId = await enqueueStoragePurge(db, {
        reason: "accountDeletion",
        userId: account.user.id,
        leadIds: [leadId],
        threadIds: [],
      });
      if (!jobId) {
        expect.unreachable("no purge job");
      }
      await StoragePurgeRepository.runJobsNow([jobId], logger);
      expect(await storage.getFileMetadata(file.fileId, namespace)).toBeNull();
      expect(await wasFileDeleted(db, params)).toBe(true);
      const response = await ChatFileRepository.getFileResponse(
        params,
        account.user,
        logger,
        scopedTranslation.scopedT(defaultLocale).t,
        defaultLocale,
        new Request(new URL(file.url, "http://localhost:3000"), {
          headers: {
            "sec-fetch-mode": "navigate",
            "sec-fetch-dest": "document",
            "sec-fetch-site": "same-origin",
          },
        }),
      );
      if (!("isStreamingResponse" in response)) {
        expect.unreachable("expected the attachment 404 page");
      }
      expect(response.response.status).toBe(404);
      await response.response.body?.cancel();
    } finally {
      if (jobId) {
        await db.delete(storagePurgeJobs).where(eq(storagePurgeJobs.id, jobId));
      }
      if (fileId) {
        await storage.deleteFile(fileId, namespace);
      }
      await deleteE2EUser(account);
    }
  });

  it("refuses old account files of a thread deleted before tombstones existed", async () => {
    // No thread row and no tombstone: what a chat deleted before tombstones
    // went live (2026-12-04 23:07 UTC) left.
    const goneThreadId = crypto.randomUUID();
    const file = await seedThreadFile(owner, goneThreadId, IMAGE);
    leftovers.push(file);
    const params = { threadId: goneThreadId, filename: file.filename };

    // A thread-less file from after tombstones went live is a standalone
    // tool result: still served.
    expect(
      await ChatFileRepository.getFileSource(params, owner.user, logger, defaultLocale),
    ).not.toBeNull();

    const storage = getStorageAdapter();
    const metadata = await storage.getFileMetadata(file.fileId, goneThreadId);
    expect(metadata).not.toBeNull();
    if (!metadata) {
      return;
    }
    // Prod 2026-12-05: a chat deleted on the morning of 2026-12-04. Its files
    // were less than a day old when the user checked and must still be refused.
    await storage.writeFileMetadata({
      ...metadata,
      uploadedAt: new Date("2026-12-04T07:10:40.152Z"),
    });
    expect(
      await ChatFileRepository.getFileSource(params, owner.user, logger, defaultLocale),
    ).toBeNull();

    // A Studio result that points into the namespace keeps it served.
    const [studioRow] = await db
      .insert(studioGenerations)
      .values({
        userId: owner.user.id,
        kind: "image",
        model: "test",
        title: "orphan reference",
        status: "completed",
        url: file.url,
      })
      .returning({ id: studioGenerations.id });
    try {
      expect(
        await ChatFileRepository.getFileSource(params, owner.user, logger, defaultLocale),
      ).not.toBeNull();
    } finally {
      if (studioRow) {
        await db.delete(studioGenerations).where(eq(studioGenerations.id, studioRow.id));
      }
    }
  });

  it("deleting a folder removes the files of the threads inside it", async () => {
    const file = await seedThreadFile(owner, folderThreadId, IMAGE);
    leftovers.push(file);

    const deleted = await sendTestRequest({
      endpoint: folderEndpoints.DELETE,
      urlPathParams: { subFolderId: folderToDelete },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    expect(deleted.success, JSON.stringify(deleted)).toBe(true);

    expect(await waitForFileGone(file, folderThreadId)).toBe(true);
    expect(
      await ChatFileRepository.getFileSource(
        { threadId: folderThreadId, filename: file.filename },
        owner.user,
        logger,
        defaultLocale,
      ),
    ).toBeNull();
  });
});
