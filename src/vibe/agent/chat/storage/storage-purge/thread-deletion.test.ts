/**
 * Thread deletion removes the thread's stored files: the delete transaction
 * tombstones the namespace and queues a purge job; the immediate purge after
 * the commit deletes only that namespace's files (no bucket-wide scan) and
 * completes the job. A failed delete leaves the job pending for the cron.
 */
import { randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { pgTable, uuid } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { FileMetadata } from "../index";
import { deletedThreadNamespaces, storagePurgeJobs } from "./db";
import type { DeletedFileRef } from "./file-deletion";

const pg = new PGlite();
const fixtureDb = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const threads = pgTable("chat_threads", { id: uuid("id").primaryKey() });

const deletedThread = randomUUID();
const otherThread = randomUUID();
const flakyThread = randomUUID();

function makeFile(threadId: string): FileMetadata {
  const id = randomUUID();
  return {
    id,
    threadId,
    filename: `${id}.webp`,
    originalFilename: "generated-image.webp",
    mimeType: "image/webp",
    size: 10,
    uploadedAt: new Date(),
    uploadedBy: randomUUID(),
  };
}

const deletedFiles = [makeFile(deletedThread), makeFile(deletedThread)];
const otherFile = makeFile(otherThread);
const flakyFile = makeFile(flakyThread);
const stored = new Map<string, FileMetadata>(
  [...deletedFiles, otherFile, flakyFile].map((f) => [f.id, f]),
);
let fullScans = 0;
let flakyFails = true;

mock.module("next-vibe/database", () => ({ db: fixtureDb }));
mock.module("../index", () => ({
  getStorageAdapter: () => ({
    listThreadIds: async () => {
      fullScans++;
      return [deletedThread, otherThread, flakyThread];
    },
    getFileMetadata: async (fileId: string, threadId: string) => {
      const file = stored.get(fileId);
      return file?.threadId === threadId ? file : null;
    },
    listFilesByThread: async (threadId: string) =>
      [...stored.values()].filter((f) => f.threadId === threadId),
    deleteFileContent: async (file: FileMetadata) => {
      if (file.id === flakyFile.id && flakyFails) {
        return Promise.reject(new Error("fixture storage unavailable"));
      }
    },
    deleteFileMetadata: async (file: FileMetadata) => {
      stored.delete(file.id);
    },
  }),
}));

let recordThreadDeletion: typeof import("./thread-deletion").recordThreadDeletion;
let findDeletedThreadNamespaces: typeof import("./thread-deletion").findDeletedThreadNamespaces;
let runJobsNow: typeof import("./repository").StoragePurgeRepository.runJobsNow;
let runPurge: typeof import("./repository").StoragePurgeRepository.run;
let recordFileDeletion: typeof import("./file-deletion").recordFileDeletion;
let purgeDeletedFiles: typeof import("./file-deletion").purgeDeletedFiles;
// The app's db handle, mocked to the in-memory fixture above.
let appDb: typeof import("next-vibe/database").db;

beforeAll(async () => {
  ({ recordThreadDeletion, findDeletedThreadNamespaces } = await import("./thread-deletion"));
  ({ runJobsNow, run: runPurge } = (await import("./repository")).StoragePurgeRepository);
  ({ recordFileDeletion, purgeDeletedFiles } = await import("./file-deletion"));
  ({ db: appDb } = await import("next-vibe/database"));
  await pg.exec(`
    CREATE TABLE chat_threads (id uuid PRIMARY KEY);
    CREATE TABLE deleted_thread_namespaces (
      thread_id uuid PRIMARY KEY,
      deleted_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE storage_purge_jobs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      reason text NOT NULL,
      status text NOT NULL DEFAULT 'pending',
      user_id uuid,
      lead_ids jsonb NOT NULL DEFAULT '[]',
      thread_ids jsonb NOT NULL DEFAULT '[]',
      attempts integer NOT NULL DEFAULT 0,
      files_deleted integer NOT NULL DEFAULT 0,
      bytes_deleted bigint NOT NULL DEFAULT 0,
      last_error text,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      completed_at timestamp
    );
    INSERT INTO chat_threads (id) VALUES ('${deletedThread}'), ('${otherThread}'), ('${flakyThread}');
  `);
});

afterAll(async () => {
  await pg.close();
});

/** What the thread delete paths do (they run both steps in one transaction). */
async function deleteThreads(ids: string[]): Promise<string | null> {
  const rows = await fixtureDb
    .delete(threads)
    .where(inArray(threads.id, ids))
    .returning({ id: threads.id });
  return recordThreadDeletion(
    appDb,
    rows.map((row) => row.id),
  );
}

async function jobRow(id: string): Promise<typeof storagePurgeJobs.$inferSelect | undefined> {
  const [row] = await fixtureDb.select().from(storagePurgeJobs).where(eq(storagePurgeJobs.id, id));
  return row;
}

test("no deleted thread means no tombstone and no job", async () => {
  expect(await deleteThreads([randomUUID()])).toBeNull();
  expect(await fixtureDb.select().from(deletedThreadNamespaces)).toEqual([]);
});

test("deleting a thread deletes its files right after the commit", async () => {
  const jobId = await deleteThreads([deletedThread]);
  expect(jobId).not.toBeNull();
  if (!jobId) {
    return;
  }
  expect((await jobRow(jobId))?.reason).toBe("threadDeletion");
  expect(await findDeletedThreadNamespaces(appDb, [deletedThread.toUpperCase(), otherThread, "url-fetch-cache"])).toEqual(
    new Set([deletedThread]),
  );

  await runJobsNow([jobId], logger);

  for (const file of deletedFiles) {
    expect(stored.has(file.id)).toBe(false);
  }
  expect(stored.has(otherFile.id)).toBe(true);
  expect(fullScans).toBe(0);
  const row = await jobRow(jobId);
  expect(row?.status).toBe("completed");
  expect(row?.filesDeleted).toBe(2);
  expect(row?.threadIds).toEqual([]);
  // The tombstone outlives the job: the file route keeps refusing the namespace.
  expect(await findDeletedThreadNamespaces(appDb, [deletedThread])).toEqual(new Set([deletedThread]));
});

test("a failed delete is logged and stays pending for the cron", async () => {
  const jobId = await deleteThreads([flakyThread]);
  if (!jobId) {
    expect(jobId).not.toBeNull();
    return;
  }
  await runJobsNow([jobId], logger);
  const row = await jobRow(jobId);
  expect(row?.status).toBe("pending");
  expect(row?.threadIds).toEqual([flakyThread]);
  expect(row?.lastError).toContain("fixture storage unavailable");
  expect(stored.has(flakyFile.id)).toBe(true);
});

test("single files go after the commit, a failed one stays queued until it is gone", async () => {
  const thread = randomUUID();
  const doomed = makeFile(thread);
  const neighbour = makeFile(thread);
  const lost = makeFile(thread); // its bytes and metadata are already gone
  stored.set(doomed.id, doomed);
  stored.set(neighbour.id, neighbour);
  const ref = ({ threadId, filename }: FileMetadata): DeletedFileRef => ({
    threadId,
    filename,
  });

  // A rolled back delete queues nothing.
  await expect(
    fixtureDb.transaction(async () => {
      await recordFileDeletion(appDb, []);
      await Promise.reject(new Error("rollback"));
    }),
  ).rejects.toThrow("rollback");

  const jobId = await recordFileDeletion(appDb, [ref(doomed), ref(lost)]);
  expect(jobId).not.toBeNull();
  if (!jobId) {
    return;
  }
  // A node on the previous build only takes "pending" jobs.
  expect((await jobRow(jobId))?.status).toBe("pendingFiles");
  expect(stored.has(doomed.id)).toBe(true);
  await purgeDeletedFiles(jobId, logger);
  expect(stored.has(doomed.id)).toBe(false);
  expect(stored.has(neighbour.id)).toBe(true);
  expect(await jobRow(jobId)).toMatchObject({
    status: "completed",
    threadIds: [],
  });

  stored.set(flakyFile.id, flakyFile);
  flakyFails = true;
  const retryId = await recordFileDeletion(appDb, [ref(flakyFile)]);
  if (!retryId) {
    expect(retryId).not.toBeNull();
    return;
  }
  await purgeDeletedFiles(retryId, logger);
  expect(stored.has(flakyFile.id)).toBe(true);
  expect(await jobRow(retryId)).toMatchObject({
    status: "pendingFiles",
    threadIds: [`${flakyThread}/${flakyFile.filename}`],
  });
  flakyFails = false;
  const cron = await runPurge(
    { dryRun: false },
    undefined,
    logger,
    defaultLocale,
  );
  expect(cron.success).toBe(true);
  expect(stored.has(flakyFile.id)).toBe(false);
  expect((await jobRow(retryId))?.status).toBe("completed");
});
