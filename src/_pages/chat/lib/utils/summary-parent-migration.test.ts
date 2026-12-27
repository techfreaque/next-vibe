/**
 * Data step 20261226235000_compaction_summary_parent, run as shipped, and read
 * back through the chat's own path builder: what the user sees before and after.
 */

import { readFileSync } from "node:fs";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, expect, it } from "bun:test";
import type { ChatMessage } from "next-vibe/agent/chat/db";
import { ChatMessageRole } from "next-vibe/agent/chat/enum";
import { z } from "zod";

import { buildMessagePath } from "./thread-builder";

const migration = readFileSync(
  "drizzle/20261226235000_compaction_summary_parent.sql",
  "utf8",
);
const pg = new PGlite();

beforeAll(async () => {
  await pg.exec(`CREATE TABLE chat_messages (
    id text PRIMARY KEY, thread_id text NOT NULL, parent_id text,
    sequence_id text, role text NOT NULL, metadata jsonb,
    created_at timestamp NOT NULL);`);
});
afterEach(async () => {
  await pg.exec("DELETE FROM chat_messages");
});
afterAll(() => pg.close());

interface Row {
  id: string;
  parent: string | null;
  role: ChatMessageRole;
  sequence: string | null;
  metadata?: ChatMessage["metadata"];
  thread?: string;
}

const tool = (id: string, parent: string, sequence = "before"): Row => ({
  id,
  parent,
  role: ChatMessageRole.TOOL,
  sequence,
});
const summary = (
  parent: string,
  metadata: ChatMessage["metadata"] = {},
): Row => ({
  id: "summary",
  parent,
  role: ChatMessageRole.ASSISTANT,
  sequence: "summary",
  metadata: { isCompacting: true, compactedMessageCount: 0, ...metadata },
});
const request: Row = {
  id: "request",
  parent: null,
  role: ChatMessageRole.USER,
  sequence: null,
};
const answer: Row = {
  id: "answer",
  parent: "summary",
  role: ChatMessageRole.ASSISTANT,
  sequence: "after",
};

/** The batch a, b, c; the summary hangs off a although b and c were written. */
const damaged = (metadata?: ChatMessage["metadata"]): Row[] => [
  request,
  tool("a", "request"),
  tool("b", "a"),
  tool("c", "b"),
  summary("a", metadata),
  answer,
];

async function store(rows: Row[]): Promise<void> {
  for (const [index, row] of rows.entries()) {
    await pg.query(
      "INSERT INTO chat_messages VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7)",
      [
        row.id,
        row.thread ?? "thread",
        row.parent,
        row.sequence,
        row.role,
        row.metadata ? JSON.stringify(row.metadata) : null,
        new Date(Date.UTC(2026, 11, 20, 10, 0, index)).toISOString(),
      ],
    );
  }
}

const storedRow = z.object({
  id: z.string(),
  parent_id: z.string().nullable(),
  sequence_id: z.string().nullable(),
  role: z.enum(ChatMessageRole),
  created_at: z.date(),
});

/** The rows the chat shows, and at how many points it offers another branch. */
async function shown(): Promise<{ path: string[]; switches: number }> {
  const { rows } = await pg.query(
    "SELECT id, parent_id, sequence_id, role, created_at FROM chat_messages",
  );
  const messages = rows.map((raw): ChatMessage => {
    const row = storedRow.parse(raw);
    return {
      id: row.id,
      threadId: "thread",
      role: row.role,
      content: row.id,
      parentId: row.parent_id,
      sequenceId: row.sequence_id,
      authorId: null,
      authorName: null,
      isAI: row.role !== ChatMessageRole.USER,
      model: null,
      skill: null,
      errorType: null,
      errorMessage: null,
      errorCode: null,
      metadata: {},
      upvotes: 0,
      downvotes: 0,
      createdAt: row.created_at,
      updatedAt: row.created_at,
    };
  });
  const { path, branchInfo } = buildMessagePath(messages, {}, "answer");
  return {
    path: path.map((message) => message.id),
    switches: Object.keys(branchInfo).length,
  };
}

it("brings the hidden tool calls back and removes the branch switch", async () => {
  await store(damaged());
  expect(await shown()).toEqual({
    path: ["request", "a", "summary", "answer"],
    switches: 1,
  });
  const repaired = {
    path: ["request", "a", "b", "c", "summary", "answer"],
    switches: 0,
  };
  await pg.exec(migration);
  expect(await shown()).toEqual(repaired);
  // A second run finds nothing to do.
  await pg.exec(migration);
  expect(await shown()).toEqual(repaired);
});

it.each([
  ["a summary that failed", damaged({ compactingFailed: true })],
  ["a summary still being written", damaged({ isStreaming: true })],
  [
    "a side branch with an answer in it",
    [
      ...damaged(),
      { ...answer, id: "other", parent: "c", sequence: "other" },
    ],
  ],
  ["a side branch that forks", [...damaged(), tool("d", "b")]],
  [
    "tool calls of another step",
    [
      request,
      tool("a", "request"),
      tool("b", "a", "other"),
      summary("a"),
      answer,
    ],
  ],
  [
    "a tool row written after the summary",
    [request, tool("a", "request"), summary("a"), tool("b", "a"), answer],
  ],
  [
    "a summary at the end of its batch",
    [request, tool("a", "request"), tool("b", "a"), summary("b"), answer],
  ],
] satisfies [string, Row[]][])("leaves %s alone", async (_label, rows) => {
  await store(rows);
  const before = await shown();
  await pg.exec(migration);
  expect(await shown()).toEqual(before);
});
