/**
 * Files of deleted entries, on an in-memory database with the real queries:
 * the file goes after the commit, a failed one stays queued, and a file that a
 * second entry uses at the moment of the purge is never deleted.
 */
import { randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  beforeEach,
  expect,
  mock,
  spyOn,
  test,
} from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { migrationStatements } from "next-vibe/database/migrate/ddl";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { v1MediaJobs } from "@/v1/db";

import { cortexNodes } from "../../../cortex/db";
import { IMAGE_GEN_ALIAS } from "../../../image-generation/constants";
import { studioGenerations } from "../../../media-studio/db";
import { customSkills } from "../../../skills/db";
import { customVoices } from "../../../text-to-speech/voices/db";
import { chatMessages, chatThreads, type MessageMetadata } from "../../db";
import { ChatMessageRole } from "../../enum";
import type { FileMetadata } from "../index";
import { buildStorageFilePath } from "../storage-url";
import { storagePurgeJobs } from "./db";

const pg = new PGlite();
const fixtureDb = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const stored = new Map<string, FileMetadata>();
let storageFails = false;

mock.module("next-vibe/database", () => ({ db: fixtureDb }));
mock.module("../index", () => ({
  getStorageAdapter: () => ({
    getFileMetadata: async (fileId: string, threadId: string) => {
      const file = stored.get(fileId);
      return file?.threadId === threadId ? file : null;
    },
    deleteFileContent: async () => {
      if (storageFails) {
        await Promise.reject(new Error("fixture storage unavailable"));
      }
    },
    deleteFileMetadata: async (file: FileMetadata) => {
      stored.delete(file.id);
    },
  }),
}));

let deletion: typeof import("./file-deletion");
let purge: typeof import("./repository").StoragePurgeRepository;
// The app's db handle, mocked to the in-memory fixture above.
let appDb: typeof import("next-vibe/database").db;

const owner = randomUUID();
const chat = randomUUID();

beforeAll(async () => {
  deletion = await import("./file-deletion");
  ({ StoragePurgeRepository: purge } = await import("./repository"));
  ({ db: appDb } = await import("next-vibe/database"));
  for (const table of [
    chatThreads,
    chatMessages,
    studioGenerations,
    v1MediaJobs,
    customVoices,
    cortexNodes,
    users,
    customSkills,
  ]) {
    // PGlite has no vector type here; nothing reads the embeddings.
    await pg.exec(looseTable(table).replaceAll(/vector\(\d+\)/g, "text"));
  }
  // One statement per call, as the migration runner does: a concurrent index
  // build is refused inside the transaction that a whole file runs in.
  const migration = await Bun.file(
    "drizzle/20261228061005_yummy_sentry.sql",
  ).text();
  for (const statement of migrationStatements(migration)) {
    await pg.exec(statement);
  }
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
  `);
  await addChat(chat, owner);
}, 60_000);

afterAll(async () => {
  await pg.close();
});

beforeEach(async () => {
  storageFails = false;
  await pg.exec("DELETE FROM chat_messages; DELETE FROM storage_purge_jobs;");
});

async function addChat(id: string, userId: string): Promise<void> {
  await pg.query("INSERT INTO chat_threads (id, user_id) VALUES ($1, $2)", [
    id,
    userId,
  ]);
}

function store(threadId = chat): FileMetadata {
  const id = randomUUID();
  const file: FileMetadata = {
    id,
    threadId,
    filename: `${id}.png`,
    originalFilename: "picture.png",
    mimeType: "image/png",
    size: 10,
    uploadedAt: new Date(),
    uploadedBy: owner,
  };
  stored.set(id, file);
  return file;
}

function link(file: FileMetadata): string {
  return buildStorageFilePath(file.threadId, file.filename);
}

function attachment(file: FileMetadata): MessageMetadata {
  return {
    attachments: [
      {
        id: file.id,
        url: link(file),
        filename: "picture.png",
        mimeType: "image/png",
        size: 10,
      },
    ],
  };
}

function toolResult(file: FileMetadata, toolName: string): MessageMetadata {
  return {
    toolCall: {
      toolCallId: randomUUID(),
      toolName,
      status: "completed",
      args: { prompt: "An oak" },
      result: { imageUrl: link(file) },
    },
  };
}

async function addMessage(
  threadId: string,
  metadata: MessageMetadata,
  content = "",
): Promise<void> {
  await pg.query(
    "INSERT INTO chat_messages (id, thread_id, role, content, metadata) VALUES ($1, $2, $3, $4, $5)",
    [
      randomUUID(),
      threadId,
      metadata.toolCall ? ChatMessageRole.TOOL : ChatMessageRole.USER,
      content,
      JSON.stringify(metadata),
    ],
  );
}

async function queue(
  files: FileMetadata[],
  reason?: "fileDeletion" | "fileRemoval",
): Promise<string> {
  const id = await deletion.recordFileDeletion(appDb, files, reason);
  expect(id).not.toBeNull();
  return id ?? "";
}

/** What purgeDeletedFiles starts in the background. */
async function purgeNow(id: string): Promise<void> {
  await purge.runJobsNow([id], logger);
}

async function job(
  id: string,
): Promise<typeof storagePurgeJobs.$inferSelect | undefined> {
  const [row] = await fixtureDb
    .select()
    .from(storagePurgeJobs)
    .where(eq(storagePurgeJobs.id, id));
  return row;
}

test("an unused file goes, its neighbour stays, a file already gone is no error", async () => {
  const doomed = store();
  const neighbour = store();
  const lost = store();
  stored.delete(lost.id);
  const id = await queue([doomed, lost]);
  // A node on the previous build only takes "pending" jobs.
  expect((await job(id))?.status).toBe("pendingFiles");
  expect(stored.has(doomed.id)).toBe(true);
  expect(await deletion.isFileQueuedForDeletion(appDb, doomed)).toBe(true);
  expect(await deletion.isFileQueuedForDeletion(appDb, neighbour)).toBe(false);

  await purgeNow(id);
  expect(stored.has(doomed.id)).toBe(false);
  expect(stored.has(neighbour.id)).toBe(true);
  const done = await job(id);
  expect(done).toMatchObject({ status: "completed", userId: null });
  expect(await deletion.isFileQueuedForDeletion(appDb, doomed)).toBe(false);
  // A page opened before the delete still asks for the file: the finished job
  // answers that, without naming the file.
  expect(await deletion.wasFileDeleted(appDb, doomed)).toBe(true);
  expect(await deletion.wasFileDeleted(appDb, neighbour)).toBe(false);
  expect(JSON.stringify(done?.threadIds)).not.toContain(doomed.id);
});

test("a rolled back delete queues nothing", async () => {
  const file = store();
  await expect(
    appDb.transaction(async (tx) => {
      await deletion.recordFileDeletion(tx, [file]);
      await Promise.reject(new Error("rollback"));
    }),
  ).rejects.toThrow("rollback");
  expect(await deletion.isFileQueuedForDeletion(appDb, file)).toBe(false);
});

test("a failed file stays queued until the cron run deletes it", async () => {
  const file = store();
  storageFails = true;
  const id = await queue([file]);
  await purgeNow(id);
  expect(await job(id)).toMatchObject({
    status: "pendingFiles",
    threadIds: [`${chat}/${file.filename}`],
  });
  expect(await deletion.isFileQueuedForDeletion(appDb, file)).toBe(true);
  expect(await deletion.wasFileDeleted(appDb, file)).toBe(false);

  storageFails = false;
  await purge.run({ dryRun: false }, undefined, logger, defaultLocale);
  expect(stored.has(file.id)).toBe(false);
  expect((await job(id))?.status).toBe("completed");
  expect(await deletion.wasFileDeleted(appDb, file)).toBe(true);
});

test("the purge asks who uses the file when it deletes, not when it was queued", async () => {
  const file = store();
  storageFails = true;
  const id = await queue([file]);
  await purgeNow(id);
  expect(await deletion.isFileQueuedForDeletion(appDb, file)).toBe(true);

  // Used by a second entry only now, after it was queued.
  await addMessage(chat, attachment(file));
  storageFails = false;
  await purge.run({ dryRun: false }, undefined, logger, defaultLocale);
  expect(stored.has(file.id)).toBe(true);
  expect((await job(id))?.status).toBe("completed");
  expect(await deletion.isFileQueuedForDeletion(appDb, file)).toBe(false);
  // Kept, so it was not deleted.
  expect(await deletion.wasFileDeleted(appDb, file)).toBe(false);
});

test("a second chat entry keeps the file, the last one lets it go", async () => {
  const ownOther = randomUUID();
  const stranger = randomUUID();
  await addChat(ownOther, owner);
  await addChat(stranger, randomUUID());
  const uses: [string, string, (file: FileMetadata) => MessageMetadata][] = [
    ["same chat, attachment", chat, attachment],
    ["same chat, tool", chat, (f) => toolResult(f, IMAGE_GEN_ALIAS)],
    ["own other chat, tool", ownOther, (f) => toolResult(f, IMAGE_GEN_ALIAS)],
    ["someone else's chat, attachment", stranger, attachment],
  ];
  for (const [name, threadId, metadata] of uses) {
    const file = store();
    await addMessage(threadId, metadata(file));
    await purgeNow(await queue([file]));
    expect(stored.has(file.id), name).toBe(true);

    await pg.exec("DELETE FROM chat_messages");
    await purgeNow(await queue([file]));
    expect(stored.has(file.id), name).toBe(false);
  }
});

test("Studio, API, voice, Cortex, profile and skill entries keep the file", async () => {
  const insert: Record<string, string> = {
    studio: "INSERT INTO studio_generations (id, url) VALUES ($1, $2)",
    api: "INSERT INTO v1_media_jobs (id, result_url) VALUES ($1, $2)",
    voice: "INSERT INTO custom_voices (id, sample_url) VALUES ($1, $2)",
    cortex:
      "INSERT INTO cortex_nodes (id, content, is_deleted) VALUES ($1, $2, false)",
    profile: "INSERT INTO users (id, avatar_url) VALUES ($1, $2)",
    skill: "INSERT INTO custom_skills (id, avatar_url) VALUES ($1, $2)",
  };
  for (const [name, sql] of Object.entries(insert)) {
    // Studio and API files live in a namespace without a chat.
    const file = store(randomUUID());
    await pg.query(sql, [randomUUID(), link(file)]);
    await purgeNow(await queue([file]));
    expect(stored.has(file.id), name).toBe(true);
  }
});

test("a link in a text and a repeated await-task result do not keep the file", async () => {
  const file = store();
  await addMessage(chat, {}, `![Oak](${link(file)})`);
  await addMessage(chat, toolResult(file, "await-task"));
  await purgeNow(await queue([file]));
  expect(stored.has(file.id)).toBe(false);
});

test("what a moderator removed goes even if another entry uses it", async () => {
  const file = store();
  await addMessage(chat, attachment(file));
  await purgeNow(await queue([file], "fileRemoval"));
  expect(stored.has(file.id)).toBe(false);
});

test("a use that cannot be read keeps the file queued", async () => {
  const file = store();
  const id = await queue([file]);
  await pg.exec("ALTER TABLE chat_messages RENAME TO chat_messages_away");
  await purgeNow(id);
  await pg.exec("ALTER TABLE chat_messages_away RENAME TO chat_messages");
  expect(stored.has(file.id)).toBe(true);
  expect((await job(id))?.status).toBe("pendingFiles");
});

test("a job keeps only the files it could not finish", async () => {
  const kept = store();
  const failing = store();
  await addMessage(chat, attachment(kept));
  storageFails = true;
  const id = await queue([kept, failing]);
  await purgeNow(id);
  // The kept file is served again at once, not only when its job is done.
  expect((await job(id))?.threadIds).toEqual([`${chat}/${failing.filename}`]);
  expect(await deletion.isFileQueuedForDeletion(appDb, kept)).toBe(false);
});

test("many deletes at once share a search and each file is judged on its own", async () => {
  const files = Array.from({ length: 12 }, () => store());
  const [first, second] = files;
  if (!first || !second) {
    return;
  }
  await addMessage(chat, attachment(first));
  await addMessage(chat, toolResult(second, IMAGE_GEN_ALIAS));
  const jobIds = await Promise.all(files.map((file) => queue([file])));
  let searches = 0;
  const run = purge.runJobsNow.bind(purge);
  const spy = spyOn(purge, "runJobsNow").mockImplementation(async (...args) => {
    searches++;
    await run(...args);
  });
  for (const id of jobIds) {
    deletion.purgeDeletedFiles(id, logger);
  }
  expect(await drainBackgroundWork(10_000)).toBe(true);
  spy.mockRestore();

  expect(searches).toBe(2);
  expect(files.filter((file) => stored.has(file.id))).toEqual([first, second]);
  for (const id of jobIds) {
    expect((await job(id))?.status).toBe("completed");
  }
});
