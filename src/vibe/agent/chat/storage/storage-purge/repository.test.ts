/** Storage purge worker against an in-memory DB and paged fake storage. */
import { randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { FileMetadata } from "../index";
import { STORAGE_PURGE_OWNER_AUDIT_TASK_ID } from "./constants";
import { storagePurgeJobs } from "./db";
import { enqueueStoragePurge } from "./enqueue";

const pg = new PGlite();
const fixtureDb = drizzle(pg);
const baseLogger = createEndpointLogger(false, defaultLocale);
const loggedErrors: string[] = [];
const logger: typeof baseLogger = {
  ...baseLogger,
  error: (message, ...rest) => {
    loggedErrors.push(message);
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
    listThreadIds: async () => [studioNamespace, otherNamespace],
    listFilesByThread: async (threadId: string) =>
      [...stored.values()].filter((f) => f.threadId === threadId),
    getFileMetadata: async (fileId: string, threadId: string) => {
      const file = stored.get(fileId);
      return file?.threadId === threadId ? file : null;
    },
    // The audit lists one namespace and one file per page.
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
  `);
  // The deleted account's lead file predates the index. The other lead's
  // file has a row under the wrong owner. Only the audit finds either file.
  for (const file of [uploadedElsewhere, flaky]) {
    await pg.query(
      "INSERT INTO stored_file_owners (thread_id, file_id, filename, user_id) VALUES ($1, $2, $3, $4)",
      [file.threadId, file.id, file.filename, file.uploadedBy],
    );
  }
  await pg.query(
    "INSERT INTO stored_file_owners (thread_id, file_id, filename, lead_id) VALUES ($1, $2, $3, $4)",
    [expiredLeadFile.threadId, expiredLeadFile.id, expiredLeadFile.filename, randomUUID()],
  );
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
  expect(result.data.filesMatched).toBe(3);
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
  expect(result.data.filesDeleted).toBe(2);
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
  expect(row?.attempts).toBe(1);
  expect(row?.lastError).toContain("fixture storage unavailable");
});

test("routine purges queue two batches of owners for one daily scan", async () => {
  flakyFails = false;
  const result = await run({ dryRun: false }, undefined, logger, defaultLocale);
  expect(result.success && result.data.filesDeleted).toBe(1);
  expect(result.success && result.data.completedJobs).toBe(0);
  expect(namespaceListings).toBe(0);
  expect(await job()).toMatchObject({
    status: "pendingOwnerAudit",
    userId: user,
    leadIds: [lead],
    filesDeleted: 3,
    completedAt: null,
  });

  await enqueueStoragePurge(appDb, {
    reason: "leadRetention",
    userId: null,
    leadIds: [expiredLead],
    threadIds: [],
  });
  const next = await run({ dryRun: false }, undefined, logger, defaultLocale);
  expect(next.success && next.data.pendingJobs).toBe(1);
  expect(namespaceListings).toBe(0);
  expect(stored.has(leadFile.id)).toBe(true);
  expect(stored.has(expiredLeadFile.id)).toBe(true);
  const idle = await run({ dryRun: false }, undefined, logger, defaultLocale);
  expect(idle.success && idle.data.pendingJobs).toBe(0);

  const catchUp = await run(
    { dryRun: false, auditOwnerIndex: true },
    undefined,
    logger,
    defaultLocale,
    {
      id: STORAGE_PURGE_OWNER_AUDIT_TASK_ID,
      startedAt: new Date("2026-12-20T03:15:59Z"),
    },
  );
  expect(catchUp.success && catchUp.data.scanComplete).toBe(false);
  expect(namespaceListings).toBe(0);
  expect((await job())?.status).toBe("pendingOwnerAudit");

  const stopped = await run(
    { dryRun: false, auditOwnerIndex: true },
    AbortSignal.abort(),
    logger,
    defaultLocale,
  );
  expect(stopped.success && stopped.data.scanComplete).toBe(false);
  expect((await job())?.status).toBe("pendingOwnerAudit");

  namespaceListings = 0;
  loggedErrors.length = 0;
  const audit = await run(
    { dryRun: false, auditOwnerIndex: true },
    undefined,
    logger,
    defaultLocale,
    {
      id: STORAGE_PURGE_OWNER_AUDIT_TASK_ID,
      startedAt: new Date("2026-12-20T03:16:30Z"),
    },
  );
  expect(audit.success && audit.data).toMatchObject({
    pendingJobs: 2,
    completedJobs: 2,
    namespacesScanned: 3,
    filesDeleted: 2,
    scanComplete: true,
  });
  expect(namespaceListings).toBe(1);
  expect(loggedErrors).toEqual([
    "[StoragePurge] Owner index missed a stored file",
    "[StoragePurge] Owner index missed a stored file",
  ]);
  expect([...stored.values()]).toEqual(strangers);
  expect(await job()).toMatchObject({
    status: "completed",
    userId: null,
    leadIds: [],
    threadIds: [],
    filesDeleted: 4,
    bytesDeleted: 400,
    completedAt: expect.any(Date),
  });

  const emptyAudit = await run(
    { dryRun: false, auditOwnerIndex: true },
    undefined,
    logger,
    defaultLocale,
  );
  expect(emptyAudit.success && emptyAudit.data.pendingJobs).toBe(0);
  expect(namespaceListings).toBe(1);
});
