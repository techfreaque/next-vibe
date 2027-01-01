/**
 * Thread orphan sweep against an in-memory DB and a fake storage:
 * - a dry run counts orphans and deletes nothing,
 * - the default run deletes only tombstoned namespaces (deleted threads),
 * - an opt-in run also deletes untracked namespaces,
 * - stored threads, incognito (lead-owned), unowned, referenced and recent
 *   namespaces (Studio results, cloned voice clips, media kept in Cortex, in
 *   its trash or in an earlier version)
 *   always survive.
 */
import { randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CortexRevisionOperation } from "../../../cortex/revisions/enum";
import type { FileMetadata } from "../index";

const pg = new PGlite();
const fixtureDb = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);

const user = randomUUID();
const old = new Date("2026-01-01T00:00:00Z");

const storedThread = randomUUID();
const deletedThread = randomUUID();
const untracked = randomUUID();
const incognito = randomUUID();
const studio = randomUUID();
const studioInput = randomUUID();
const studioFrame = randomUUID();
const voiceClip = randomUUID();
const cortexMedia = randomUUID();
const trashedMedia = randomUUID();
const earlierVersionMedia = randomUUID();
const recent = randomUUID();
const screenshots = randomUUID();

function makeFile(
  threadId: string,
  owner: Partial<FileMetadata>,
): FileMetadata {
  const id = randomUUID();
  return {
    id,
    threadId,
    filename: `${id}.png`,
    originalFilename: "x.png",
    mimeType: "image/png",
    size: 100,
    uploadedAt: old,
    ...owner,
  };
}

const keepers = [
  makeFile(storedThread, { uploadedBy: user }),
  makeFile(incognito, { leadId: randomUUID() }),
  makeFile(studio, { uploadedBy: user }),
  makeFile(studioInput, { uploadedBy: user }),
  makeFile(studioFrame, { uploadedBy: user }),
  makeFile(voiceClip, { uploadedBy: user }),
  makeFile(cortexMedia, { uploadedBy: user }),
  makeFile(trashedMedia, { uploadedBy: user }),
  makeFile(earlierVersionMedia, { uploadedBy: user }),
  makeFile(recent, { uploadedBy: user, uploadedAt: new Date() }),
  makeFile(screenshots, {}),
  makeFile("url-fetch-cache", {}),
];
const lateUpload = makeFile(deletedThread, {
  leadId: randomUUID(),
  uploadedAt: new Date(),
});
const deletedThreadFile = makeFile(deletedThread, { uploadedBy: user });
const untrackedFile = makeFile(untracked, { uploadedBy: user });
const untrackedFile2 = makeFile(randomUUID(), { uploadedBy: user });
const stored = new Map<string, FileMetadata>(
  [
    ...keepers,
    lateUpload,
    deletedThreadFile,
    untrackedFile,
    untrackedFile2,
  ].map((f) => [f.id, f]),
);

const listedNamespaces: string[] = [];
let sawParallelMetadataReads = false;

mock.module("next-vibe/database", () => ({ db: fixtureDb }));
mock.module("../index", () => ({
  getStorageAdapter: () => ({
    listThreadIds: async () => [
      ...new Set([...stored.values()].map((f) => f.threadId)),
    ],
    listFilesByThread: async (
      threadId: string,
      options?: { parallelMetadataReads?: boolean },
    ) => {
      listedNamespaces.push(threadId);
      if (options?.parallelMetadataReads) {
        sawParallelMetadataReads = true;
      }
      return [...stored.values()].filter((f) => f.threadId === threadId);
    },
    deleteFileContent: async () => undefined,
    deleteFileMetadata: async (file: FileMetadata) => {
      stored.delete(file.id);
    },
  }),
}));

let run: typeof import("./repository").ThreadOrphanSweepRepository.run;
const request = {
  dryRun: false,
  includeUntracked: false,
  minAgeDays: 14,
  maxNamespaces: 200,
};

beforeAll(async () => {
  ({ run } = (await import("./repository")).ThreadOrphanSweepRepository);
  await pg.exec(`
    CREATE TABLE chat_threads (id uuid PRIMARY KEY);
    CREATE TABLE deleted_thread_namespaces (
      thread_id uuid PRIMARY KEY,
      deleted_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE studio_generations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), url text, settings jsonb);
    CREATE TABLE v1_media_jobs (id text PRIMARY KEY, result_url text);
    CREATE TABLE custom_voices (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sample_url text NOT NULL);
    CREATE TABLE cortex_nodes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), content text, is_deleted boolean NOT NULL DEFAULT false);
    CREATE TABLE cortex_node_revisions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), operation text NOT NULL, before_content text);
    CREATE TABLE chat_messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), thread_id uuid NOT NULL, role text NOT NULL, content text, metadata jsonb);
    INSERT INTO chat_threads (id) VALUES ('${storedThread}');
    INSERT INTO deleted_thread_namespaces (thread_id) VALUES ('${deletedThread}');
    INSERT INTO studio_generations (url, settings) VALUES (
      '/api/en-GLOBAL/vibe/agent/chat/threads/files/${studio}/a.png',
      '{"inputMediaUrl":"https://example.test/api/en-GLOBAL/vibe/agent/chat/threads/files/${studioInput}/ref.webp","frameReferences":["https://storage.example.test/chat-attachments/${studioFrame}/frame.png?download=1"]}'::jsonb
    );
    INSERT INTO custom_voices (sample_url) VALUES ('/api/en-GLOBAL/vibe/agent/chat/threads/files/${voiceClip}/voice.mp3');
    INSERT INTO cortex_nodes (content) VALUES ('---\nmediaUrl: "/api/en-GLOBAL/vibe/agent/chat/threads/files/${cortexMedia}/fox.png"\n---\n');
    INSERT INTO cortex_nodes (content, is_deleted) VALUES ('/api/en-GLOBAL/vibe/agent/chat/threads/files/${untracked}/gone.png', true);
    INSERT INTO cortex_node_revisions (operation, before_content) VALUES ('${CortexRevisionOperation.DELETE}', '/api/en-GLOBAL/vibe/agent/chat/threads/files/${trashedMedia}/bin.png');
    INSERT INTO cortex_node_revisions (operation, before_content) VALUES ('${CortexRevisionOperation.WRITE}', '/api/en-GLOBAL/vibe/agent/chat/threads/files/${earlierVersionMedia}/sketch.ino');
  `);
});

afterAll(async () => {
  await pg.close();
});

test("tells a stored file that is gone from a link the model wrote", async () => {
  const { findChatFileMention } = await import("./references");
  const say = (role: string, content: string | null, metadata = {}): Promise<{ rows: object[] }> =>
    pg.query(
      "INSERT INTO chat_messages (thread_id, role, content, metadata) VALUES ($1, $2, $3, $4)",
      [storedThread, role, content, JSON.stringify(metadata)],
    );
  await say("assistant", "![fox](/files/invented.png) ![fox](/files/made.png)");
  await say("user", "Where is typed.png? And upload.png?", {
    attachments: [{ url: "/files/upload.png" }],
  });
  await say("tool", null, {
    toolCall: {
      toolName: "generate_image",
      args: { inputMediaUrl: "/files/guessed.png" },
      result: { url: "/files/made.png" },
    },
  });
  for (const [filename, mention] of [
    ["invented.png", "answer-text"],
    ["made.png", "tool-result:generate_image"],
    ["guessed.png", "tool-argument"],
    ["upload.png", "attachment"],
    ["typed.png", "person-text"],
    ["absent.png", "nowhere"],
  ] as const) {
    expect(await findChatFileMention(storedThread, filename)).toBe(mention);
  }
  expect(await findChatFileMention(untracked, "made.png")).toBe("nowhere");
});

test("distinguishes an exact stored attachment reference from a namespace reference", async () => {
  const { findStoredNamespaceReferences } = await import("./references");
  expect(await findStoredNamespaceReferences(studioInput, "ref.webp")).toEqual({
    namespaceReferenced: true,
    exactFileSources: ["studio-input"],
  });
  expect(await findStoredNamespaceReferences(studio, "other.png")).toEqual({
    namespaceReferenced: true,
    exactFileSources: [],
  });
  expect(await findStoredNamespaceReferences(studioFrame, "frame.png")).toEqual(
    {
      namespaceReferenced: true,
      exactFileSources: ["studio-input"],
    },
  );
  expect(await findStoredNamespaceReferences(cortexMedia, "fox.png")).toEqual({
    namespaceReferenced: true,
    exactFileSources: ["cortex-file"],
  });
  expect(await findStoredNamespaceReferences(trashedMedia, "bin.png")).toEqual({
    namespaceReferenced: true,
    exactFileSources: ["cortex-version"],
  });
  expect(
    await findStoredNamespaceReferences(earlierVersionMedia, "sketch.ino"),
  ).toEqual({
    namespaceReferenced: true,
    exactFileSources: ["cortex-version"],
  });
  expect(await findStoredNamespaceReferences(untracked, "gone.png")).toEqual({
    namespaceReferenced: false,
    exactFileSources: [],
  });
});

test("a dry run counts orphans and deletes nothing", async () => {
  listedNamespaces.length = 0;
  sawParallelMetadataReads = false;
  const result = await run(
    { ...request, dryRun: true },
    undefined,
    logger,
    defaultLocale,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  expect(result.data.storedThreads).toBe(1);
  expect(result.data.tombstonedOrphans).toBe(1);
  expect(result.data.untrackedOrphans).toBe(2);
  expect(result.data.filesMatched).toBe(4);
  expect(result.data.filesDeleted).toBe(0);
  expect(stored.size).toBe(16);
  // Stored threads and referenced namespaces must be skipped without listing storage.
  for (const skippedId of [
    storedThread,
    studio,
    studioInput,
    studioFrame,
    voiceClip,
    cortexMedia,
    trashedMedia,
    earlierVersionMedia,
  ]) {
    expect(listedNamespaces).not.toContain(skippedId);
  }
  expect(sawParallelMetadataReads).toBe(true);
});

test("the default run empties only deleted threads' namespaces", async () => {
  const result = await run(request, undefined, logger, defaultLocale);
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  expect(result.data.namespacesDeleted).toBe(1);
  expect(result.data.filesDeleted).toBe(2);
  expect(stored.has(deletedThreadFile.id)).toBe(false);
  expect(stored.has(lateUpload.id)).toBe(false);
  expect(stored.has(untrackedFile.id)).toBe(true);
  expect(stored.has(untrackedFile2.id)).toBe(true);
});

test("an opt-in run deletes untracked namespaces up to the batch limit", async () => {
  const result = await run(
    { ...request, includeUntracked: true, maxNamespaces: 1 },
    undefined,
    logger,
    defaultLocale,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  expect(result.data.namespacesDeleted).toBe(1);
  expect(result.data.limitReached).toBe(true);
  expect(stored.has(untrackedFile.id) !== stored.has(untrackedFile2.id)).toBe(
    true,
  );

  const rest = await run(
    { ...request, includeUntracked: true },
    undefined,
    logger,
    defaultLocale,
  );
  expect(rest.success && rest.data.filesDeleted).toBe(1);
  expect([...stored.values()]).toEqual(keepers);

  const idle = await run(
    { ...request, includeUntracked: true },
    undefined,
    logger,
    defaultLocale,
  );
  expect(idle.success && idle.data.filesMatched).toBe(0);
  expect([...stored.values()]).toEqual(keepers);
});
