import "server-only";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, like } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { cortexNodeRevisions, cortexNodes } from "../db";
import { CortexRevisionSource } from "../revisions/enum";
import type { CortexCaller } from "../store/store";
import {
  commitPiece,
  type DreamProposal,
  dreamProposalSchema,
  type PieceFile,
} from "./proposal";

const logger = createEndpointLogger(false, defaultLocale);
const ROOT = "/documents/dream-test";
const A = `${ROOT}/a.md`;
const B = `${ROOT}/b.md`;

let account: TestUser;

beforeAll(async () => {
  const created = await createTestUser(
    `cortex-dream-${crypto.randomUUID()}@example.com`,
  );
  if (!created.success) {
    expect.unreachable(created.message);
  }
  account = created.data;
}, 90_000);

afterAll(async () => {
  if (account) {
    await deleteTestUser(account.user.id);
  }
}, 90_000);

const caller = (): CortexCaller => ({
  userId: account.user.id,
  locale: defaultLocale,
  actor: CortexRevisionSource.BACKGROUND,
  isOwner: false,
  confirmed: false,
  skillRules: [],
  requestId: null,
  taskId: null,
});

function apply(
  changes: DreamProposal["changes"],
  seen: Record<string, string>,
  record: () => Promise<void> = () => Promise.resolve(),
): Promise<ResponseType<{ files: PieceFile[] }>> {
  return commitPiece({
    caller: caller(),
    proposal: { changes, summary: "s" },
    seen: new Map(Object.entries(seen)),
    record,
    logger,
  });
}

async function texts(): Promise<Record<string, string | null>> {
  const rows = await db
    .select({ path: cortexNodes.path, text: cortexNodes.content })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, account.user.id),
        like(cortexNodes.path, `${ROOT}/%.md`),
      ),
    );
  return Object.fromEntries(rows.map(({ path, text }) => [path, text]));
}

describe("a piece is stored whole or not at all", () => {
  it("writes, then edits what it wrote, as one change", async () => {
    let recorded = 0;
    const done = await apply(
      [
        { kind: "write", path: A, content: "one two" },
        { kind: "edit", path: A, find: "two", replace: "three" },
        { kind: "write", path: B, content: "b" },
      ],
      {},
      () => {
        recorded += 1;
        return Promise.resolve();
      },
    );
    expect(done.success && done.data.files.map(({ path }) => path)).toEqual([
      A,
      B,
    ]);
    expect(recorded).toBe(1);
    expect(await texts()).toEqual({ [A]: "one three", [B]: "b" });
    const sets = await db
      .selectDistinct({ id: cortexNodeRevisions.changeSetId })
      .from(cortexNodeRevisions)
      .where(
        and(
          eq(cortexNodeRevisions.userId, account.user.id),
          like(cortexNodeRevisions.path, `${ROOT}/%`),
        ),
      );
    expect(sets).toHaveLength(1);
  });

  it("keeps the newer text of the person and drops the whole piece", async () => {
    let recorded = 0;
    const refused = await apply(
      [
        { kind: "edit", path: B, find: "b", replace: "new b" },
        { kind: "edit", path: A, find: "one", replace: "zero" },
      ],
      { [B]: "b", [A]: "what the run read before" },
      () => {
        recorded += 1;
        return Promise.resolve();
      },
    );
    expect(refused.success).toBe(false);
    expect(recorded).toBe(0);
    expect(await texts()).toEqual({ [A]: "one three", [B]: "b" });
  });

  it("does not replace a file the model never read", async () => {
    const refused = await apply([{ kind: "write", path: A, content: "x" }], {});
    expect(refused.success).toBe(false);
    expect((await texts())[A]).toBe("one three");
  });

  it("changes no file when the progress cannot be stored", async () => {
    const failed = await apply(
      [{ kind: "write", path: B, content: "lost" }],
      { [B]: "b" },
      () => Promise.reject(new Error("database gone")),
    );
    expect(failed.success).toBe(false);
    expect((await texts())[B]).toBe("b");
  });

  it("takes only the person's own notes", () => {
    for (const path of [
      "/skills/x.md",
      "/memories/../skills/x.md",
      "/documents/a.png",
    ]) {
      expect(
        dreamProposalSchema.safeParse({
          changes: [{ kind: "write", path, content: "x" }],
          summary: "s",
        }).success,
      ).toBe(false);
    }
  });
});
