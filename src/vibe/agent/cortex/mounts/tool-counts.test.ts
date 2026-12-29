import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";

import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";

import type { LiveRoot } from "../store/workspace-index";

const pg = new PGlite();
const queries: string[] = [];
const statements: { query: string; params: string[] }[] = [];
const db = drizzle(pg, {
  logger: {
    logQuery(query, params): void {
      queries.push(query);
      statements.push({ query, params: params.map(String) });
    },
  },
});
mock.module("next-vibe/database", () => ({ db }));

const owner = "c8d910af-b361-4b3d-9374-e894d0a17929";
const otherUser = "bc23e53d-cfb2-4023-b73e-92c384f90e2e";
const threadId = "eb3a8c4c-de39-4d30-baad-fa32f10d555e";
const otherThreadId = "2d6b9a84-51a4-4f22-b4b2-d5e6415c9e11";

async function fileCount(userId: string, root: LiveRoot): Promise<number> {
  const { countFiles, indexLiveRoot } = await import("../store/workspace-index");
  return countFiles((await indexLiveRoot(userId, root)).entries);
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE chat_threads (
      id uuid PRIMARY KEY, user_id uuid, title text,
      status text NOT NULL DEFAULT 'enums.threadStatus.active',
      root_folder_id text NOT NULL DEFAULT 'private'
    );
    CREATE TABLE chat_messages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      thread_id uuid NOT NULL,
      role text NOT NULL DEFAULT 'user',
      metadata jsonb,
      content text,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE studio_generations (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, kind text,
      status text, title text, url text, credits double precision,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE cortex_nodes (
      user_id uuid NOT NULL, node_type text NOT NULL, path text NOT NULL,
      is_deleted boolean NOT NULL DEFAULT false
    );
  `);

  await applyTestMigrations(pg, "20261207014744_tired_gravity");

  await pg.query(
    "INSERT INTO chat_threads (id, user_id, title) VALUES ($1, $2, 'Owner thread'), ($3, $4, 'Other thread')",
    [threadId, owner, otherThreadId, otherUser],
  );

  // Seed enough non-matching user/assistant rows so the planner prefers the
  // partial indexes over sequential scans.
  const bulkRows: string[] = [];
  for (let i = 0; i < 200; i++) {
    bulkRows.push(
      `('${threadId}', 'user', '{"attachments":[]}'::jsonb), ('${threadId}', 'assistant', '{}'::jsonb)`,
    );
  }
  await pg.exec(
    `INSERT INTO chat_messages (thread_id, role, metadata) VALUES ${bulkRows.join(",")};`,
  );

  // Matching search and generation tool calls plus non-matching tool rows.
  await pg.query(
    `INSERT INTO chat_messages (thread_id, role, metadata) VALUES
      ($1, 'tool', '{"toolCall":{"toolName":" web-search ","args":{"query":"a"},"result":{"output":"ok"}}}'::jsonb),
      ($1, 'tool', '{"toolCall":{"toolName":"brave-search","args":{"query":"b"},"result":{"results":[]}}}'::jsonb),
      ($1, 'tool', '{"toolCall":{"toolName":"execute-tool","args":{"toolName":"web-search","input":{"query":"wrapped"}},"result":{"result":{"output":"ok"}}}}'::jsonb),
      ($1, 'tool', '{"toolCall":{"toolName":"execute-tool","args":{"toolName":"another-tool","input":{"query":"ignored"}},"result":{"result":{"output":"ignored"}}}}'::jsonb),
      ($1, 'tool', '{"toolCall":{"toolName":"web-search","args":{"query":"pending"}}}'::jsonb),
      ($1, 'user', '{"toolCall":{"toolName":"web-search","result":{"output":"ignored"}}}'::jsonb),
      ($1, 'tool', '{"toolCall":{"toolName":"generate_image","args":{"prompt":"cat"},"result":{"imageUrl":"https://example.com/cat.png"}}}'::jsonb),
      ($1, 'tool', '{"toolCall":{"toolName":"generate_video","args":{"prompt":"dog"},"result":{"videoUrl":"https://example.com/dog.mp4"}}}'::jsonb),
      ($1, 'tool', '{"toolCall":{"toolName":"generate_image","args":{"prompt":"pending"}}}'::jsonb),
      ($1, 'user', '{"attachments":[{"filename":"a.png","mimeType":"image/png","url":"https://example.com/a.png"}]}'::jsonb),
      ($2, 'tool', '{"toolCall":{"toolName":"web-search","args":{"query":"other"},"result":{"output":"other"}}}'::jsonb),
      ($2, 'tool', '{"toolCall":{"toolName":"generate_music","args":{"prompt":"song"},"result":{"audioUrl":"https://example.com/song.mp3"}}}'::jsonb)`,
    [threadId, otherThreadId],
  );
  await pg.exec("VACUUM ANALYZE chat_threads, chat_messages;");
});

afterAll(async () => {
  await pg.close();
});

it("queries only the mount counts rendered in a Cortex prompt", async () => {
  const { getCortexPromptMountCounts } = await import("./resolver");
  const stages: string[] = [];
  const start = queries.length;
  const counts = await getCortexPromptMountCounts(owner, (stage, query) => {
    stages.push(stage);
    return query;
  });
  expect(counts).toEqual({
    threads: { total: 1, byRoot: { private: 1 } },
    hasUploads: true,
    hasSearches: true,
    hasGenerations: true,
  });
  expect(stages.toSorted()).toEqual([
    "thread-count",
    "upload-search-and-generation-presence",
  ]);
  expect(queries.slice(start)).toHaveLength(2);
  expect(
    queries.slice(start).find((query) => query.includes('"hasSearches"')),
  ).toMatch(/SELECT EXISTS \(/);
  expect(
    await getCortexPromptMountCounts(crypto.randomUUID(), (_, query) => query),
  ).toMatchObject({
    hasUploads: false,
    hasSearches: false,
    hasGenerations: false,
  });
});

it("counts only completed tool rows for searches and generations and uses the partial tool index", async () => {
  expect(await fileCount(owner, "/searches")).toBe(3);
  expect(await fileCount(otherUser, "/searches")).toBe(1);
  expect(await fileCount(owner, "/gens")).toBe(2);
  expect(await fileCount(otherUser, "/gens")).toBe(1);

  const searchExplain = await pg.query<{ "QUERY PLAN": string }>(
    `EXPLAIN
     SELECT COUNT(*)
     FROM chat_messages m
     INNER JOIN chat_threads t ON m.thread_id = t.id
     WHERE t.user_id = $1
       AND m.role = 'tool'
       AND m.metadata IS NOT NULL
       AND (
         TRIM(m.metadata->'toolCall'->>'toolName') = 'web-search'
         OR TRIM(m.metadata->'toolCall'->>'toolName') = 'brave-search'
       )
       AND (m.metadata->'toolCall'->'result') IS NOT NULL`,
    [owner],
  );
  const searchPlan = searchExplain.rows.map((r) => r["QUERY PLAN"]).join("\n");
  expect(searchPlan).toContain("chat_messages_thread_tool_call_idx");

  const genExplain = await pg.query<{ "QUERY PLAN": string }>(
    `EXPLAIN
     SELECT COUNT(*)
     FROM chat_messages m
     INNER JOIN chat_threads t ON m.thread_id = t.id
     WHERE t.user_id = $1
       AND m.role = 'tool'
       AND m.metadata IS NOT NULL
       AND (
         TRIM(m.metadata->'toolCall'->>'toolName') = 'generate_image'
         OR TRIM(m.metadata->'toolCall'->>'toolName') = 'generate_music'
         OR TRIM(m.metadata->'toolCall'->>'toolName') = 'generate_video'
       )
       AND (m.metadata->'toolCall'->'result') IS NOT NULL`,
    [owner],
  );
  const genPlan = genExplain.rows.map((r) => r["QUERY PLAN"]).join("\n");
  expect(genPlan).toContain("chat_messages_thread_tool_call_idx");
});

it("uses the partial attachments index for upload counts", async () => {
  expect(await fileCount(owner, "/uploads")).toBe(1);
  expect(await fileCount(otherUser, "/uploads")).toBe(0);

  const uploadExplain = await pg.query<{ "QUERY PLAN": string }>(
    `EXPLAIN
     SELECT COALESCE(SUM(CASE WHEN jsonb_typeof(attachments) = 'array'
       THEN jsonb_array_length(attachments) END), 0)
     FROM chat_messages m
     INNER JOIN chat_threads t ON m.thread_id = t.id
     CROSS JOIN LATERAL (SELECT m.metadata->'attachments' AS attachments OFFSET 0) AS upload
     WHERE t.user_id = $1
       AND m.metadata IS NOT NULL
       AND jsonb_typeof(m.metadata->'attachments') = 'array'
       AND m.metadata->'attachments' <> '[]'::jsonb`,
    [owner],
  );
  const uploadPlan = uploadExplain.rows.map((r) => r["QUERY PLAN"]).join("\n");
  expect(uploadPlan).toContain("chat_messages_thread_attachments_idx");
});

it("lists stored videos from execute-tool completions, native chat and Studio", async () => {
  await pg.query(
    `INSERT INTO chat_messages (thread_id, role, metadata, created_at) VALUES
      ($1, 'tool', '{"toolCall":{"toolName":"execute-tool","args":{"toolName":"generate_video","input":{"prompt":"old clip"}},"result":{"result":{"videoUrl":"https://example.com/old.mp4","durationSeconds":10,"creditCost":12.3}}}}'::jsonb, '2026-01-03'),
      ($1, 'tool', '{"toolCall":{"toolName":"execute-tool","args":{"toolName":"generate_video"},"result":{"result":{"jobId":"dispatch"}}}}'::jsonb, '2026-01-04'),
      ($1, 'tool', '{"toolCall":{"toolName":"execute-tool","args":{"toolName":"generate_video"},"result":{"result":{"mediaDeleted":true,"videoUrl":"https://example.com/deleted.mp4"}}}}'::jsonb, '2026-01-05'),
      ($1, 'tool', '{"toolCall":{"toolName":"video_gen","args":{"prompt":""},"result":{"file":"https://example.com/native.mp4"}}}'::jsonb, '2026-01-06')`,
    [threadId],
  );
  await pg.query(
    `INSERT INTO studio_generations (user_id, kind, status, title, url, credits, created_at)
     VALUES ($1, 'video', 'completed', 'Studio clip', 'https://example.com/studio.mp4', 16.8, '2026-01-07'),
            ($2, 'video', 'completed', 'Other clip', 'https://example.com/other.mp4', 2, '2026-01-07')`,
    [owner, otherUser],
  );
  const { readGenPath } = await import("./gens");
  const { listFolder } = await import("../store/workspace-index");
  const { entries: items } = await listFolder(
    { userId: owner, locale: "en-US", isAdmin: false },
    "/gens/video/2026-01",
  );
  expect(items.map((item) => item.path)).toEqual([
    expect.stringContaining("studio-clip"),
    expect.stringContaining("owner-thread"),
    expect.stringContaining("old-clip"),
  ]);
  const path = items.at(-1)?.path ?? "";
  expect((await readGenPath(owner, path))?.content).toContain(
    "durationSeconds: 10",
  );
  expect(await readGenPath(otherUser, path)).toBeNull();
});

it("reads the user's own chats first, never all messages by date", async () => {
  await pg.exec(
    `CREATE INDEX messages_by_date ON chat_messages (created_at);
     SET enable_sort = off;
     SET enable_seqscan = off;`,
  );
  const plan = async (query: string, params: string[]): Promise<string> =>
    (await pg.query<{ "QUERY PLAN": string }>(`EXPLAIN ${query}`, params)).rows
      .map((entry) => entry["QUERY PLAN"])
      .join("\n");
  // What the planner picks for the bare column.
  expect(
    await plan(
      "SELECT id FROM chat_messages ORDER BY created_at DESC LIMIT 5",
      [],
    ),
  ).toContain("messages_by_date");

  for (const root of ["/searches", "/gens", "/uploads"] as const) {
    statements.length = 0;
    await fileCount(owner, root);
    const listings = statements.filter(
      ({ query }) =>
        query.includes('from "chat_messages"') && query.includes("limit"),
    );
    expect(listings.length).toBeGreaterThan(0);
    for (const { query, params } of listings) {
      const listingPlan = await plan(query, params);
      expect(listingPlan).not.toContain("messages_by_date");
      if (root === "/searches") {
        expect(listingPlan).toMatch(/Index Cond: .*ANY.*execute-tool/);
      }
    }
  }
  await pg.exec(
    "DROP INDEX messages_by_date; RESET enable_sort; RESET enable_seqscan;",
  );
});
