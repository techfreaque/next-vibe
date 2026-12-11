/**
 * Cortex diff + revert tests.
 *
 * Unit: buildCortexDiff / cortexDiffRows (pure).
 * E2E: real WRITE / EDIT / REVERT / READ / DELETE endpoints via
 * sendTestRequest: diff in the edit result, clean revert, idempotent revert,
 * conflict when the file changed since (and force), deleted file, ownership,
 * undo of a revert, per-file retention cap.
 */

import "server-only";

import { randomUUID } from "node:crypto";

import { and, eq, like } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { CORTEX_DIFF_MAX_LINES, cortexDiffRows } from "../_shared/content-diff";
import { cortexNodeRevisions, cortexNodes } from "../db";
import deleteEndpoint from "../delete/definition";
import editEndpoint from "../edit/definition";
import readEndpoint from "../read/definition";
import writeEndpoint from "../write/definition";
import {
  CortexRevisionOperation,
  CortexRevisionSource,
} from "../revisions/enum";
import revertEndpoint from "./definition";
import {
  buildCortexDiff,
  CORTEX_REVISION_LIMITS,
  recordCortexRevision,
} from "./revisions";

const TEST_PREFIX = "/documents/revert-test";
const CLEANUP_PATTERN = `${TEST_PREFIX}%`;

let user: JwtPrivatePayloadType;
const disposableUsers: string[] = [];

async function cleanup(userId: string): Promise<void> {
  await db
    .delete(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        like(cortexNodes.path, CLEANUP_PATTERN),
      ),
    );
  await db
    .delete(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.userId, userId),
        like(cortexNodeRevisions.path, CLEANUP_PATTERN),
      ),
    );
}

async function writeFile(path: string, content: string): Promise<void> {
  const res = await sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: writeEndpoint.POST,
    data: { path, content, createParents: true },
    user,
  });
  expect(res.success, `write failed: ${res.success ? "" : res.message}`).toBe(
    true,
  );
}

async function readContent(path: string): Promise<string | null> {
  const res = await sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: readEndpoint.GET,
    data: { path },
    user,
  });
  return res.success ? res.data.content : null;
}

/** Find/replace edit; returns the revision id the edit recorded. */
async function edit(path: string, find: string, replace: string): Promise<string> {
  const res = await sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: editEndpoint.PATCH,
    data: { path, find, replace },
    user,
  });
  expect(res.success, `edit failed: ${res.success ? "" : res.message}`).toBe(
    true,
  );
  if (!res.success || !res.data.revisionId) {
    throw new Error("edit recorded no revision");
  }
  return res.data.revisionId;
}

async function revert(
  revisionId: string,
  force = false,
  asUser: JwtPrivatePayloadType = user,
): ReturnType<
  typeof sendTestRequest<typeof revertEndpoint.POST>
> {
  return sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: revertEndpoint.POST,
    data: { revisionId, force },
    user: asUser,
  });
}

describe("buildCortexDiff", () => {
  it("returns null when nothing changed", () => {
    expect(buildCortexDiff("same\n", "same\n")).toBeNull();
  });

  it("reports one changed line as -1 +1 with context", () => {
    const diff = buildCortexDiff(
      "# Notes\n\nName: Sam\nCity: Graz\n",
      "# Notes\n\nName: Alex\nCity: Graz\n",
    );
    expect(diff).not.toBeNull();
    if (!diff) {
      return;
    }
    expect(diff.added).toBe(1);
    expect(diff.removed).toBe(1);
    expect(diff.truncated).toBe(false);
    expect(diff.hunks).toHaveLength(1);
    expect(diff.hunks[0]?.lines).toContain("-Name: Sam");
    expect(diff.hunks[0]?.lines).toContain("+Name: Alex");

    const rows = cortexDiffRows(diff);
    expect(rows[0]?.kind).toBe("hunk");
    const removed = rows.find((row) => row.kind === "remove");
    const added = rows.find((row) => row.kind === "add");
    expect(removed).toMatchObject({ text: "Name: Sam", oldLine: 3, newLine: null });
    expect(added).toMatchObject({ text: "Name: Alex", oldLine: null, newLine: 3 });
  });

  it("caps kept lines but counts every change", () => {
    const before = Array.from({ length: 500 }, (_, i) => `old ${i}`).join("\n");
    const after = Array.from({ length: 500 }, (_, i) => `new ${i}`).join("\n");
    const diff = buildCortexDiff(before, after);
    expect(diff).not.toBeNull();
    if (!diff) {
      return;
    }
    expect(diff.added).toBe(500);
    expect(diff.removed).toBe(500);
    expect(diff.truncated).toBe(true);
    const kept = diff.hunks.reduce((sum, hunk) => sum + hunk.lines.length, 0);
    expect(kept).toBeLessThanOrEqual(CORTEX_DIFF_MAX_LINES);
  });
});

describe("results stored before diffs existed", () => {
  it("edit and write results without revisionId/diff still parse", () => {
    const edit = editEndpoint.PATCH.responseSchema.safeParse({
      responsePath: "/memories/old.md",
      size: 12,
      replacements: 1,
      updatedAt: "2026-11-01T10:00:00Z",
    });
    expect(edit.success).toBe(true);
    const write = writeEndpoint.POST.responseSchema.safeParse({
      responsePath: "/memories/old.md",
      size: 12,
      created: false,
      updatedAt: "2026-11-01T10:00:00Z",
    });
    expect(write.success).toBe(true);
  });
});

describe("Cortex revert E2E", () => {
  beforeAll(async () => {
    user = await resolveTestAdminUser();
    await cleanup(user.id);
  });

  afterAll(async () => {
    if (user) {
      await cleanup(user.id);
    }
    for (const id of disposableUsers) {
      await deleteTestUser(id);
    }
  });

  it("edit returns a diff; revert restores the pre-edit content", async () => {
    const path = `${TEST_PREFIX}/clean.md`;
    const original = "# Profile\n\nName: Sam\nCity: Graz\n";
    await writeFile(path, original);

    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: editEndpoint.PATCH,
      data: { path, find: "Sam", replace: "Alex" },
      user,
    });
    expect(res.success).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.diff?.added).toBe(1);
    expect(res.data.diff?.removed).toBe(1);
    expect(res.data.revisionId).toBeTruthy();
    expect(await readContent(path)).toBe("# Profile\n\nName: Alex\nCity: Graz\n");

    const reverted = await revert(res.data.revisionId ?? "");
    expect(
      reverted.success,
      `revert failed: ${reverted.success ? "" : reverted.message}`,
    ).toBe(true);
    if (!reverted.success) {
      return;
    }
    expect(reverted.data.changed).toBe(true);
    expect(reverted.data.forced).toBe(false);
    expect(reverted.data.responsePath).toBe(path);
    expect(reverted.data.diff?.hunks[0]?.lines).toContain("+Name: Sam");
    expect(await readContent(path)).toBe(original);

    // Same revision again: already at the pre-edit version, nothing written.
    const again = await revert(res.data.revisionId ?? "");
    expect(again.success).toBe(true);
    if (again.success) {
      expect(again.data.changed).toBe(false);
    }
    expect(await readContent(path)).toBe(original);

    // The revert is itself revertible: undo it and the edit is back.
    const undoId = reverted.data.newRevisionId;
    expect(undoId).toBeTruthy();
    const undo = await revert(undoId ?? "");
    expect(undo.success).toBe(true);
    expect(await readContent(path)).toBe("# Profile\n\nName: Alex\nCity: Graz\n");
  });

  it("stops with CONFLICT when the file changed since; force restores anyway", async () => {
    const path = `${TEST_PREFIX}/conflict.md`;
    await writeFile(path, "alpha\nbeta\ngamma\n");
    const firstEdit = await edit(path, "alpha", "ALPHA");
    await edit(path, "gamma", "GAMMA");
    const latest = "ALPHA\nbeta\nGAMMA\n";
    expect(await readContent(path)).toBe(latest);

    const blocked = await revert(firstEdit);
    expect(blocked.success).toBe(false);
    if (!blocked.success) {
      expect(blocked.errorType).toBe(ErrorResponseTypes.CONFLICT);
      expect(blocked.message).toContain(path);
    }
    expect(await readContent(path)).toBe(latest);

    const forced = await revert(firstEdit, true);
    expect(forced.success).toBe(true);
    if (forced.success) {
      expect(forced.data.forced).toBe(true);
      expect(forced.data.changed).toBe(true);
    }
    expect(await readContent(path)).toBe("alpha\nbeta\ngamma\n");
  });

  it("deleted file: CONFLICT without force, recreated with force", async () => {
    const path = `${TEST_PREFIX}/gone.md`;
    await writeFile(path, "keep me\n");
    const revisionId = await edit(path, "keep", "drop");

    const deleted = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: deleteEndpoint.DELETE,
      data: { path, recursive: false },
      user,
    });
    expect(deleted.success).toBe(true);

    const blocked = await revert(revisionId);
    expect(blocked.success).toBe(false);
    if (!blocked.success) {
      expect(blocked.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    const forced = await revert(revisionId, true);
    expect(forced.success).toBe(true);
    expect(await readContent(path)).toBe("keep me\n");
  });

  it("another user cannot revert someone else's revision", async () => {
    const path = `${TEST_PREFIX}/owner.md`;
    await writeFile(path, "mine\n");
    const revisionId = await edit(path, "mine", "changed");

    const other = await createTestUser(
      `cortex-revert-${randomUUID()}@example.invalid`,
      "Revert Stranger",
    );
    expect(other.success).toBe(true);
    if (!other.success) {
      return;
    }
    disposableUsers.push(other.data.user.id);

    const res = await revert(revisionId, true, other.data.user);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }
    expect(await readContent(path)).toBe("changed\n");
  });

  it("unknown revision id → NOT_FOUND", async () => {
    const res = await revert(randomUUID());
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }
  });

  it("keeps only the newest revisions per file", async () => {
    const path = `${TEST_PREFIX}/retention.md`;
    const logger = createEndpointLogger(false, "en-GLOBAL");
    const total = CORTEX_REVISION_LIMITS.perFile + 5;
    const ids: (string | null)[] = [];
    for (let i = 0; i < total; i++) {
      ids.push(
        await recordCortexRevision({
          userId: user.id,
          path,
          before: `v${i}`,
          after: `v${i + 1}`,
          source: CortexRevisionSource.USER,
          operation: CortexRevisionOperation.WRITE,
          logger,
        }),
      );
    }
    const rows = await db
      .select({ id: cortexNodeRevisions.id })
      .from(cortexNodeRevisions)
      .where(
        and(
          eq(cortexNodeRevisions.userId, user.id),
          eq(cortexNodeRevisions.path, path),
        ),
      );
    expect(rows).toHaveLength(CORTEX_REVISION_LIMITS.perFile);
    const kept = new Set(rows.map((row) => row.id));
    expect(kept.has(ids[0] ?? "")).toBe(false);
    expect(kept.has(ids[total - 1] ?? "")).toBe(true);
  });

  it("does not store an oversized change", async () => {
    const logger = createEndpointLogger(false, "en-GLOBAL");
    const big = "x".repeat(CORTEX_REVISION_LIMITS.maxBytes);
    const id = await recordCortexRevision({
      userId: user.id,
      path: `${TEST_PREFIX}/huge.md`,
      before: big,
      after: `${big}y`,
      source: CortexRevisionSource.USER,
      operation: CortexRevisionOperation.WRITE,
      logger,
    });
    expect(id).toBeNull();
  });
});
