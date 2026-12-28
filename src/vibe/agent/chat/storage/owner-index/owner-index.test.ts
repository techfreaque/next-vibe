/**
 * Stored-file owner index against an in-memory DB and the filesystem adapter:
 * - an owned upload writes its row before the metadata, a delete removes it,
 * - unowned files get no row,
 * - a failed index write fails the upload and leaves no bytes behind,
 * - the backfill counts (dry run) and writes the rows of files stored before
 *   the index existed; a second dry run finds nothing missing.
 */
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { StorageAdapter } from "../index";

const pg = new PGlite();
const fixtureDb = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const fixtureEnv = { CHAT_STORAGE_TYPE: "filesystem", CHAT_STORAGE_PATH: "" };

mock.module("next-vibe/database", () => ({ db: fixtureDb }));
mock.module("../../../env", () => ({ agentEnv: fixtureEnv }));
let adapter: StorageAdapter;
mock.module("../index", () => ({ getStorageAdapter: () => adapter }));

const user = randomUUID();
const lead = randomUUID();

let store: typeof import("./index-store");
let LocalStorageAdapter: typeof import("../local-adapter").LocalStorageAdapter;
let backfill: typeof import("./repository").OwnerIndexBackfillRepository.run;

beforeAll(async () => {
  await fs.mkdir(".tmp", { recursive: true });
  fixtureEnv.CHAT_STORAGE_PATH = await fs.mkdtemp(".tmp/owner-index-");
  store = await import("./index-store");
  ({ LocalStorageAdapter } = await import("../local-adapter"));
  ({ run: backfill } = (
    await import("./repository")
  ).OwnerIndexBackfillRepository);
  adapter = new LocalStorageAdapter(store.storedFileOwnerIndex);
  await pg.exec(`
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
});

afterAll(async () => {
  await pg.close();
  await fs.rm(fixtureEnv.CHAT_STORAGE_PATH, { recursive: true, force: true });
});

function upload(
  target: StorageAdapter,
  owner: { userId?: string; leadId?: string },
): ReturnType<StorageAdapter["uploadFile"]> {
  return target.uploadFile(Buffer.from("png"), {
    filename: "a.png",
    mimeType: "image/png",
    threadId: randomUUID(),
    ...owner,
  });
}

async function owned(): Promise<string[]> {
  return (
    await store.listStoredFilesByOwner({ userIds: [user], leadIds: [lead] })
  )
    .map((row) => row.fileId)
    .toSorted();
}

test("owned uploads are indexed, unowned ones are not, deletes forget", async () => {
  const mine = await upload(adapter, { userId: user });
  const guest = await upload(adapter, { leadId: lead });
  await upload(adapter, {});
  expect(await owned()).toEqual([mine.fileId, guest.fileId].toSorted());
  expect(
    (await pg.query("SELECT 1 FROM stored_file_owners")).rows,
  ).toHaveLength(2);

  await adapter.deleteFile(mine.fileId, mine.metadata.threadId);
  await adapter.deleteFileMetadata(guest.metadata);
  expect(await owned()).toEqual([]);
});

test("a stored-file write or delete inside an open transaction is refused", async () => {
  const file = await upload(adapter, { userId: user });
  await expect(
    fixtureDb.transaction(() => adapter.deleteFileContent(file.metadata)),
  ).rejects.toThrow("inside an open database transaction");
  await expect(
    fixtureDb.transaction(() => upload(adapter, { userId: user })),
  ).rejects.toThrow("inside an open database transaction");

  // Work started in a transaction may touch files once it has ended.
  let afterwards: Promise<void> = Promise.resolve();
  const committed = Promise.withResolvers<void>();
  await fixtureDb.transaction(async () => {
    afterwards = committed.promise.then(() =>
      adapter.deleteFileContent(file.metadata),
    );
  });
  committed.resolve();
  await afterwards;
  await adapter.deleteFileMetadata(file.metadata);
});

test("a failed index write fails the upload and removes its bytes", async () => {
  const broken = new LocalStorageAdapter({
    record: () => Promise.reject(new Error("index down")),
    forget: () => Promise.resolve(),
  });
  const threadId = randomUUID();
  const failed = await broken
    .uploadFile(Buffer.from("png"), {
      filename: "a.png",
      mimeType: "image/png",
      threadId,
      userId: user,
    })
    .then(
      () => "stored",
      (error: Error) => error.message,
    );
  expect(failed).toBe("index down");
  expect(await broken.listFilesByThread(threadId)).toEqual([]);
  expect(
    await fs.readdir(`${fixtureEnv.CHAT_STORAGE_PATH}/${threadId}`),
  ).toEqual([]);
});

test("backfill indexes files stored before the index existed", async () => {
  const legacy = new LocalStorageAdapter();
  const old = await upload(legacy, { userId: user });
  const oldGuest = await upload(legacy, { leadId: lead });
  await upload(legacy, {});
  expect(await owned()).toEqual([]);

  const dry = await backfill(
    { dryRun: true },
    undefined,
    logger,
    defaultLocale,
  );
  expect(dry.success && dry.data).toMatchObject({
    ownedFiles: 2,
    missingRows: 2,
    rowsWritten: 0,
    scanComplete: true,
  });
  expect(await owned()).toEqual([]);

  const real = await backfill(
    { dryRun: false },
    undefined,
    logger,
    defaultLocale,
  );
  expect(real.success && real.data).toMatchObject({
    missingRows: 2,
    rowsWritten: 2,
  });
  expect(await owned()).toEqual([old.fileId, oldGuest.fileId].toSorted());

  const check = await backfill(
    { dryRun: true },
    undefined,
    logger,
    defaultLocale,
  );
  expect(check.success && check.data).toMatchObject({ missingRows: 0 });
});
