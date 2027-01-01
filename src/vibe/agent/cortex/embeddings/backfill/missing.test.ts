import { afterAll, beforeAll, expect, it, mock } from "bun:test";

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createLogger } from "next-vibe/logger/create-logger";

import { ChatMessageRole } from "../../../chat/enum";
import { CortexNodeType } from "../../enum";
import { cortexEnv } from "../../env";

const pg = new PGlite();
const bindCounts: number[] = [];
const db = drizzle(pg, {
  logger: {
    logQuery(_query: string, params: { readonly length: number }): void {
      bindCounts.push(params.length);
    },
  },
});
mock.module("next-vibe/database", () => ({
  db,
  getLongRunningDb: () => db,
  isDatabaseClosing: () => false,
}));
const generateEmbedding = mock(async () => [0.5]);
mock.module("../service", () => ({
  EMBEDDING_MODEL: "saved-fixture",
  computeEmbeddingHash: () => "fixture-node-hash",
  generateEmbedding,
}));

afterAll(async () => {
  await pg.close();
});

beforeAll(async () => {
  // The installation's own .env may switch it off.
  cortexEnv.CORTEX_EMBED_CHATS = true;
  await pg.exec(`
    CREATE TABLE cortex_nodes (
      id uuid PRIMARY KEY, user_id uuid, path text, content text,
      node_type text, is_deleted boolean, embedding text, content_hash text
    );
    CREATE TABLE chat_messages (
      id uuid PRIMARY KEY, role text, content text, metadata jsonb,
      embedding_hash text, embedding text
    );
  `);
});

const logger = createLogger(false, defaultLocale);

it("advances past skipped rows in both backfills with constant bind counts", async () => {
  await pg.query(
    `INSERT INTO cortex_nodes (id, path, content, node_type, is_deleted)
     SELECT md5(i::text)::uuid, '/documents/fixture', '', $1, false
     FROM generate_series(1, 11) i`,
    [CortexNodeType.FILE],
  );
  await pg.query(
    `INSERT INTO chat_messages (id, role, content)
     SELECT md5(i::text)::uuid, $1, '' FROM generate_series(1, 11) i`,
    [ChatMessageRole.USER],
  );
  const { backfillEmbeddings, backfillMessageEmbeddings } =
    await import("./missing");
  const expected = { processed: 0, failed: 0, skipped: 11 };
  expect(
    await Promise.all([
      backfillEmbeddings(logger),
      backfillMessageEmbeddings(logger),
    ]),
  ).toEqual([expected, expected]);
  expect(bindCounts.toSorted((a, b) => a - b)).toEqual([3, 3, 4, 4, 4]);
}, 120_000);

it("keeps an embedding committed while the backfill generated its saved vector", async () => {
  await pg.exec("TRUNCATE chat_messages");
  await pg.query(
    "INSERT INTO chat_messages (id, role, content) VALUES (md5('fixture')::uuid, $1, 'saved message')",
    [ChatMessageRole.USER],
  );
  generateEmbedding.mockImplementationOnce(async () => {
    await pg.exec(
      "UPDATE chat_messages SET embedding = '[1]', embedding_hash = 'newer'",
    );
    return [0.5];
  });
  const { backfillMessageEmbeddings } = await import("./missing");
  expect(await backfillMessageEmbeddings(logger)).toEqual({
    processed: 0,
    failed: 0,
    skipped: 1,
  });
  expect(generateEmbedding).toHaveBeenCalledTimes(1);
  expect(
    (await pg.query("SELECT embedding, embedding_hash FROM chat_messages"))
      .rows,
  ).toEqual([{ embedding: "[1]", embedding_hash: "newer" }]);
});

it("leaves chats out while they are switched off and fills them in afterwards", async () => {
  await pg.exec("TRUNCATE chat_messages; TRUNCATE cortex_nodes");
  await pg.query(
    "INSERT INTO chat_messages (id, role, content) VALUES (md5('off')::uuid, $1, 'a message')",
    [ChatMessageRole.USER],
  );
  await pg.query(
    `INSERT INTO cortex_nodes (id, path, content, node_type, is_deleted)
     SELECT md5(path)::uuid, path, NULL, $1, false
     FROM unnest(ARRAY['/threads/private/a.md', '/uploads/images/a/b.md',
       '/searches/2026-12/a.md', '/gens/image/2026-12/a.md', '/skills/a.md']) path`,
    [CortexNodeType.FILE],
  );
  const { backfillMessageEmbeddings, rowsWithoutVector } =
    await import("./missing");
  const paths = async (): Promise<string[]> => {
    const found: string[] = [];
    for await (const { node } of rowsWithoutVector()) {
      found.push(node.path);
    }
    return found.toSorted();
  };
  generateEmbedding.mockClear();
  cortexEnv.CORTEX_EMBED_CHATS = false;
  try {
    expect(await paths()).toEqual(["/skills/a.md"]);
    expect(await backfillMessageEmbeddings(logger)).toEqual({
      processed: 0,
      failed: 0,
      skipped: 0,
    });
  } finally {
    cortexEnv.CORTEX_EMBED_CHATS = true;
  }
  expect(generateEmbedding).not.toHaveBeenCalled();
  expect(await paths()).toHaveLength(5);
  expect(await backfillMessageEmbeddings(logger)).toMatchObject({
    processed: 1,
  });
});
