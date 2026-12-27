/** Storage purge worker against an in-memory DB and paged fake storage. */
import { randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { FileMetadata } from "../index";
import { storagePurgeJobs } from "./db";
import { enqueueStoragePurge } from "./enqueue";

const pg = new PGlite();
const fixtureDb = drizzle(pg);
const baseLogger = createEndpointLogger(false, defaultLocale);
const loggedErrors: string[] = [];
const deleteFailures = mock((..._args: Parameters<typeof baseLogger.error>) => undefined);
const logger: typeof baseLogger = {
  ...baseLogger,
  error: (message, ...rest) => {
    loggedErrors.push(message);
    if (message === "[StoragePurge] Delete failed") {
      deleteFailures(message, ...rest);
    }
    baseLogger.error(message, ...rest);
  },
};

const user = randomUUID();
const lead = randomUUID();
const ownThread = randomUUID();
const expiredLead = randomUUID();
const studioNamespace = randomUUID();
const otherNamespace = randomUUID();

function makeFile(threadId: string, owner: Partial<FileMetadata>): FileMetadata {
  const id = randomUUID();
  return {
    id,
    threadId,
    filename: `${id}.png`,
    originalFilename: "x.png",
    mimeType: "image/png",
    size: 100,
    uploadedAt: new Date("2026-01-01T00:00:00Z"),
    ...owner,
  };
}

const inOwnThread = makeFile(ownThread, {});
const uploadedElsewhere = makeFile(studioNamespace, { uploadedBy: user });
const leadFile = makeFile(otherNamespace, { leadId: lead });
const flaky = makeFile(otherNamespace, { uploadedBy: user });
const expiredLeadFile = makeFile(studioNamespace, { leadId: expiredLead });
const strangers = [
  makeFile(otherNamespace, { uploadedBy: randomUUID() }),
  makeFile(studioNamespace, { leadId: randomUUID() }),
  makeFile(otherNamespace, {}),
];
const stored = new Map<string, FileMetadata>(
  [inOwnThread, uploadedElsewhere, leadFile, expiredLeadFile, flaky, ...strangers].map((f) => [
    f.id,
    f,
  ]),
);
let flakyFails = true;
let namespaceListings = 0;

mock.module("next-vibe/database", () => ({ db: fixtureDb }));
mock.module("../index", () => ({
  getStorageAdapter: () => ({
    listThreadIds: async () => {
      namespaceListings++;
      return [studioNamespace, otherNamespace];
    },
    listFilesByThread: async (threadId: string) =>
      [...stored.values()].filter((f) => f.threadId === threadId),
    getFileMetadata: async (fileId: string, threadId: string) => {
      const file = stored.get(fileId);
      return file?.threadId === threadId ? file : null;
    },
    iterateThreadIds: async function* () {
      namespaceListings++;
      for (const namespace of [ownThread, studioNamespace, otherNamespace]) {
        yield [namespace];
      }
    },
    iterateFilesByThread: async function* (threadId: string) {
      for (const file of [...stored.values()].filter(
        (f) => f.threadId === threadId,
      )) {
        yield [file];
      }
    },
    deleteFileContent: async (file: FileMetadata) => {
      if (file.id === flaky.id && flakyFails) {
        return Promise.reject(new Error("fixture storage unavailable"));
      }
    },
    deleteFileMetadata: async (file: FileMetadata) => {
      stored.delete(file.id);
    },
  }),
}));

let run: typeof import("./repository").StoragePurgeRepository.run;
// The app's db handle, mocked to the in-memory fixture above.
let appDb: typeof import("next-vibe/database").db;
let jobId: string;

beforeAll(async () => {
  ({ run } = (await import("./repository")).StoragePurgeRepository);
  ({ db: appDb } = await import("next-vibe/database"));
  await pg.exec(`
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
    CREATE TABLE stored_file_owners (
      thread_id text NOT NULL,
      file_id text NOT NULL,
      filename text NOT NULL,
      user_id text,
      lead_id text,
      updated_at timestamp NOT NULL DEFAULT now(),
      PRIMARY KEY (thread_id, file_id)
    );
    CREATE TABLE incognito_chat_viewers (
      thread_id text NOT NULL,
      viewer_key text NOT NULL,
      PRIMARY KEY (thread_id, viewer_key)
    );
  `);
  for (const file of [uploadedElsewhere, flaky]) {
    await pg.query(
      "INSERT INTO stored_file_owners (thread_id, file_id, filename, user_id) VALUES ($1, $2, $3, $4)",
      [file.threadId, file.id, file.filename, file.uploadedBy],
    );
  }
  for (const file of [leadFile, expiredLeadFile]) {
    await pg.query(
      "INSERT INTO stored_file_owners (thread_id, file_id, filename, lead_id) VALUES ($1, $2, $3, $4)",
      [file.threadId, file.id, file.filename, file.leadId],
    );
  }
  jobId =
    (await enqueueStoragePurge(appDb, {
      reason: "accountDeletion",
      userId: user,
      leadIds: [lead.toUpperCase()],
      threadIds: [ownThread],
    })) ?? "";
});

afterAll(async () => {
  await pg.close();
});

async function job(): Promise<typeof storagePurgeJobs.$inferSelect | undefined> {
  const [row] = await fixtureDb
    .select()
    .from(storagePurgeJobs)
    .where(eq(storagePurgeJobs.id, jobId));
  return row;
}

test("an empty enqueue is a no-op", async () => {
  expect(
    await enqueueStoragePurge(appDb, {
      reason: "leadRetention",
      userId: null,
      leadIds: [],
      threadIds: [],
    }),
  ).toBeNull();
});

test("routine dry run previews the index and known threads without listing storage", async () => {
  const result = await run({ dryRun: true }, undefined, logger, defaultLocale);
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  expect(result.data.pendingJobs).toBe(1);
  expect(result.data.filesMatched).toBe(4);
  expect(result.data.namespacesScanned).toBe(1);
  expect(result.data.filesDeleted).toBe(0);
  expect(stored.size).toBe(8);
  expect(namespaceListings).toBe(0);
  expect((await job())?.attempts).toBe(0);
  expect(loggedErrors).toEqual([]);
});

test("a failed delete keeps the job pending with its owners", async () => {
  const result = await run({ dryRun: false }, undefined, logger, defaultLocale);
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  expect(result.data.filesDeleted).toBe(3);
  expect(result.data.failed).toBe(1);
  expect(result.data.completedJobs).toBe(0);
  expect(stored.has(flaky.id)).toBe(true);
  for (const stranger of strangers) {
    expect(stored.has(stranger.id)).toBe(true);
  }
  const row = await job();
  expect(row?.status).toBe("pending");
  expect(row?.userId).toBe(user);
  expect(row?.leadIds).toEqual([lead]);
  const { wasFileDeleted } = await import("./file-deletion");
  expect(await wasFileDeleted(appDb, leadFile)).toBe(true);
  expect(await wasFileDeleted(appDb, flaky)).toBe(false);
  expect(row?.attempts).toBe(1);
  expect(row?.lastError).toContain("fixture storage unavailable");
  expect(deleteFailures).toHaveBeenLastCalledWith(
    "[StoragePurge] Delete failed",
    expect.objectContaining({
      refusalDetail: { phase: "content", errorName: "Error", interruptedBy: null },
    }),
  );
});

test("the next routine run completes an indexed owner purge after retry", async () => {
  flakyFails = false;
  const result = await run({ dryRun: false }, undefined, logger, defaultLocale);
  expect(result.success && result.data).toMatchObject({
    filesDeleted: 1,
    completedJobs: 1,
    scanComplete: true,
  });
  expect(namespaceListings).toBe(0);
  expect(stored.has(leadFile.id)).toBe(false);
  expect(await job()).toMatchObject({
    status: "completed",
    userId: null,
    leadIds: [],
    filesDeleted: 4,
    bytesDeleted: 400,
    completedAt: expect.any(Date),
  });
  const { wasFileDeleted } = await import("./file-deletion");
  for (const file of [inOwnThread, uploadedElsewhere, leadFile, flaky]) {
    expect(await wasFileDeleted(appDb, file)).toBe(true);
  }
  for (const file of strangers) {
    expect(await wasFileDeleted(appDb, file)).toBe(false);
  }
});

test("routine runs drain the legacy audit backlog through the index", async () => {
  const legacyJob = await enqueueStoragePurge(appDb, {
    reason: "leadRetention",
    userId: null,
    leadIds: [expiredLead],
    threadIds: [],
  });
  expect(legacyJob).toBeTruthy();
  await fixtureDb
    .update(storagePurgeJobs)
    .set({ status: "pendingOwnerAudit" })
    .where(eq(storagePurgeJobs.id, legacyJob ?? ""));

  const stopped = await run(
    { dryRun: false },
    AbortSignal.abort(),
    logger,
    defaultLocale,
  );
  expect(stopped.success && stopped.data.scanComplete).toBe(false);
  expect(stored.has(expiredLeadFile.id)).toBe(true);

  const result = await run({ dryRun: false }, undefined, logger, defaultLocale);
  expect(result.success && result.data).toMatchObject({
    pendingJobs: 1,
    completedJobs: 1,
    namespacesScanned: 0,
    filesDeleted: 1,
    scanComplete: true,
  });
  expect(namespaceListings).toBe(0);
  expect([...stored.values()]).toEqual(strangers);
});
