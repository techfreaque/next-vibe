import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock, spyOn } from "bun:test";
import { type SQL, sql, type SQLWrapper } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

const pg = new PGlite();
const testDb = drizzle(pg);

void mock.module("next-vibe/database", () => ({
  db: testDb,
  jsonbBool: (jsonbCol: SQLWrapper, key: string): SQL =>
    sql`(${jsonbCol}->>${key})::boolean`,
}));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE chat_messages (
      id uuid PRIMARY KEY,
      thread_id uuid NOT NULL,
      parent_id uuid,
      sequence_id uuid,
      role text NOT NULL,
      content text,
      metadata jsonb,
      model text,
      tone text,
      upvotes integer NOT NULL DEFAULT 0,
      downvotes integer NOT NULL DEFAULT 0,
      author_id text,
      author_name text,
      is_ai boolean NOT NULL DEFAULT false,
      error_type text,
      error_message text,
      error_code text,
      search_vector tsvector,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
  `);
});

afterAll(async () => {
  await pg.close();
});

async function insertMessage(params: {
  id: string;
  threadId: string;
  parentId: string | null;
  role?: string;
  content: string;
  metadata?: Record<string, boolean> | null;
  createdAt: Date;
}): Promise<void> {
  await pg.query(
    `INSERT INTO chat_messages (id, thread_id, parent_id, role, content, metadata, search_vector, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, to_tsvector('english', $5), $7, $7)`,
    [
      params.id,
      params.threadId,
      params.parentId,
      params.role ?? "user",
      params.content,
      params.metadata ? JSON.stringify(params.metadata) : null,
      params.createdAt.toISOString(),
    ],
  );
}

describe("tree-walk bounded recursion and projection", () => {
  it("caps fetchAncestorBranch at maxDepth, logs a warning, and omits searchVector", async () => {
    const { fetchAncestorBranch } = await import("./tree-walk");
    const logger = createEndpointLogger(false, defaultLocale);
    const warnSpy = spyOn(logger, "warn");
    const threadId = crypto.randomUUID();

    const ids: string[] = [];
    let parentId: string | null = null;
    const baseTime = Date.UTC(2026, 11, 1, 0, 0, 0);
    for (let i = 0; i < 8; i++) {
      const id = crypto.randomUUID();
      ids.push(id);
      await insertMessage({
        id,
        threadId,
        parentId,
        content: `msg-${String(i)}`,
        createdAt: new Date(baseTime + i * 1000),
      });
      parentId = id;
    }

    const leafId = ids[ids.length - 1];
    try {
      const capped = await fetchAncestorBranch(threadId, leafId, logger, 5);
      expect(capped).toHaveLength(5);
      expect(capped.map((m) => m.id)).toEqual(ids.slice(3));
      expect(capped.map((m) => m.content)).toEqual([
        "msg-3",
        "msg-4",
        "msg-5",
        "msg-6",
        "msg-7",
      ]);
      for (const row of capped) {
        expect("searchVector" in row).toBe(false);
        expect(row.createdAt).toBeInstanceOf(Date);
        expect(row.updatedAt).toBeInstanceOf(Date);
      }
      expect(warnSpy).toHaveBeenCalledWith(
        "[TreeWalk] fetchAncestorBranch hit maxDepth cap",
        expect.objectContaining({
          threadId,
          startId: leafId,
          maxDepth: 5,
          rowCount: 5,
          truncatedAtMessageId: ids[3],
        }),
      );
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("stops at a successful compacting boundary without warning and ignores failed compacting", async () => {
    const { fetchAncestorBranch } = await import("./tree-walk");
    const logger = createEndpointLogger(false, defaultLocale);
    const warnSpy = spyOn(logger, "warn");
    const threadId = crypto.randomUUID();
    const baseTime = Date.UTC(2026, 11, 1, 1, 0, 0);

    const m0 = crypto.randomUUID();
    const m1Compact = crypto.randomUUID();
    const m2FailedCompact = crypto.randomUUID();
    const m3Leaf = crypto.randomUUID();

    await insertMessage({
      id: m0,
      threadId,
      parentId: null,
      content: "pre-summary",
      createdAt: new Date(baseTime),
    });
    await insertMessage({
      id: m1Compact,
      threadId,
      parentId: m0,
      content: "summary",
      metadata: { isCompacting: true },
      createdAt: new Date(baseTime + 1000),
    });
    await insertMessage({
      id: m2FailedCompact,
      threadId,
      parentId: m1Compact,
      content: "failed-summary",
      metadata: { isCompacting: true, compactingFailed: true },
      createdAt: new Date(baseTime + 2000),
    });
    await insertMessage({
      id: m3Leaf,
      threadId,
      parentId: m2FailedCompact,
      content: "latest",
      createdAt: new Date(baseTime + 3000),
    });

    try {
      const branch = await fetchAncestorBranch(threadId, m3Leaf, logger, 10);
      expect(branch.map((m) => m.id)).toEqual([
        m1Compact,
        m2FailedCompact,
        m3Leaf,
      ]);
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("keeps equal-depth siblings on their own branches at the same timestamp", async () => {
    const { fetchAncestorBranch } = await import("./tree-walk");
    const logger = createEndpointLogger(false, defaultLocale);
    const threadId = crypto.randomUUID();
    const createdAt = new Date(Date.UTC(2026, 11, 1, 1, 30));
    const original = crypto.randomUUID();
    const summary = crypto.randomUUID();
    const left = crypto.randomUUID();
    const right = crypto.randomUUID();

    await insertMessage({
      id: original,
      threadId,
      parentId: null,
      content: "already summarized",
      createdAt,
    });
    await insertMessage({
      id: summary,
      threadId,
      parentId: original,
      content: "summary",
      metadata: { isCompacting: true },
      createdAt,
    });
    for (const id of [left, right]) {
      await insertMessage({
        id,
        threadId,
        parentId: summary,
        content: "branch reply",
        createdAt,
      });
    }

    const leftBranch = await fetchAncestorBranch(threadId, left, logger);
    const rightBranch = await fetchAncestorBranch(threadId, right, logger);
    expect(leftBranch.map((message) => message.id)).toEqual([summary, left]);
    expect(rightBranch.map((message) => message.id)).toEqual([summary, right]);
  });

  it("terminates cleanly on a corrupt parent_id cycle in both fetchAncestorBranch and walkToLeafMessage", async () => {
    const { fetchAncestorBranch, walkToLeafMessage } =
      await import("./tree-walk");
    const logger = createEndpointLogger(false, defaultLocale);
    const threadId = crypto.randomUUID();
    const baseTime = Date.UTC(2026, 11, 1, 2, 0, 0);

    const a = crypto.randomUUID();
    const b = crypto.randomUUID();

    await insertMessage({
      id: a,
      threadId,
      parentId: b,
      content: "node-a",
      createdAt: new Date(baseTime),
    });
    await insertMessage({
      id: b,
      threadId,
      parentId: a,
      content: "node-b",
      createdAt: new Date(baseTime + 1000),
    });

    const ancestors = await fetchAncestorBranch(threadId, b, logger, 50);
    expect(ancestors.map((m) => m.id)).toEqual([a, b]);

    const leaf = await walkToLeafMessage(threadId, a, "fallback", 50);
    expect(leaf).toBe(b);
  });

  it("bounds walkToLeafMessage at maxDepth on long chains", async () => {
    const { walkToLeafMessage } = await import("./tree-walk");
    const threadId = crypto.randomUUID();
    const baseTime = Date.UTC(2026, 11, 1, 3, 0, 0);

    const ids: string[] = [];
    let parentId: string | null = null;
    for (let i = 0; i < 6; i++) {
      const id = crypto.randomUUID();
      ids.push(id);
      await insertMessage({
        id,
        threadId,
        parentId,
        content: `step-${String(i)}`,
        createdAt: new Date(baseTime + i * 1000),
      });
      parentId = id;
    }

    const cappedLeaf = await walkToLeafMessage(threadId, ids[0], "fallback", 4);
    expect(cappedLeaf).toBe(ids[3]);

    const fullLeaf = await walkToLeafMessage(threadId, ids[0], "fallback", 20);
    expect(fullLeaf).toBe(ids[5]);
  });
});
