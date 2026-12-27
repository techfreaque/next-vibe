/**
 * Cortex file history: cortex-history / cortex-revision / cortex-restore.
 *
 * Real WRITE / EDIT / LIST endpoints via sendTestRequest on disposable users:
 * source + tool recorded per change, newest-first history with line stats,
 * version view with both diffs, restore (after / before a change), restore
 * is itself undoable, idempotent restore, owner isolation, and old versions
 * never showing up in the file listing.
 */

import "server-only";

import { randomUUID } from "node:crypto";

import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import editEndpoint from "../edit/definition";
import listEndpoint from "../list/definition";
import readEndpoint from "../read/definition";
import writeEndpoint from "../write/definition";
import historyEndpoint from "./definition";
import { CortexRevisionOperation, CortexRevisionSource } from "./enum";
import restoreEndpoint from "./restore/definition";
import viewEndpoint from "./view/definition";

const TEST_TIMEOUT = 60_000;
const DIR = "/documents/history-test";
const PATH = `${DIR}/profile.md`;
const V1 = "Name: Sam\nRole: developer\n";
const V2 = "Name: Alex\nRole: developer\n";
const V3 = "Name: Alex\nRole: designer\n";

/** A tool call inside an AI turn: revisions record source AI. */
function aiContext(): ReturnType<typeof makeHeadlessContext> {
  return {
    ...makeHeadlessContext(undefined, undefined, "UTC"),
    callerToolCallId: `call_${randomUUID()}`,
  };
}

describe("Cortex file history", () => {
  let owner: JwtPrivatePayloadType | undefined;
  let stranger: JwtPrivatePayloadType | undefined;

  function me(): JwtPrivatePayloadType {
    if (!owner) {
      throw new Error("setup failed: no owner");
    }
    return owner;
  }

  async function read(): Promise<string | null> {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path: PATH },
      user: me(),
    });
    return res.success ? res.data.content : null;
  }

  async function history(
    asUser: JwtPrivatePayloadType = me(),
  ): ReturnType<typeof sendTestRequest<typeof historyEndpoint.GET>> {
    return sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: historyEndpoint.GET,
      data: { path: PATH },
      user: asUser,
    });
  }

  async function restore(
    revisionId: string,
    beforeChange = false,
    asUser: JwtPrivatePayloadType = me(),
  ): ReturnType<typeof sendTestRequest<typeof restoreEndpoint.POST>> {
    return sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: restoreEndpoint.POST,
      data: { revisionId, beforeChange },
      user: asUser,
    });
  }

  beforeAll(async () => {
    const a = await createTestUser(
      `cortex-history-${randomUUID()}@example.invalid`,
      "History Owner",
    );
    expect(a.success, a.message).toBe(true);
    if (a.success) {
      owner = a.data.user;
    }
    const b = await createTestUser(
      `cortex-history-${randomUUID()}@example.invalid`,
      "History Stranger",
    );
    expect(b.success, b.message).toBe(true);
    if (b.success) {
      stranger = b.data.user;
    }
    if (!owner) {
      return;
    }

    // v1 (no revision: new file) -> v2 by the AI -> v3 by the user.
    const written = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: writeEndpoint.POST,
      data: { path: PATH, content: V1, createParents: true },
      user: owner,
    });
    expect(written.success).toBe(true);
    const byAi = await sendTestRequest({
      toolExecutionContext: aiContext(),
      endpoint: editEndpoint.PATCH,
      data: { path: PATH, find: "Name: Sam", replace: "Name: Alex" },
      user: owner,
    });
    expect(byAi.success).toBe(true);
    const byUser = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: editEndpoint.PATCH,
      data: { path: PATH, find: "Role: developer", replace: "Role: designer" },
      user: owner,
    });
    expect(byUser.success).toBe(true);
  }, TEST_TIMEOUT);

  afterAll(async () => {
    // Revisions and nodes cascade with the user.
    for (const user of [owner, stranger]) {
      if (user) {
        await deleteTestUser(user.id);
      }
    }
  }, TEST_TIMEOUT);

  it(
    "lists changes newest first with who, which tool and line stats",
    async () => {
      const res = await history();
      expect(res.success).toBe(true);
      if (!res.success) {
        return;
      }
      expect(res.data.responsePath).toBe(PATH);
      expect(res.data.fileExists).toBe(true);
      expect(res.data.total).toBe(2);
      const [newest, older] = res.data.revisions;
      expect(newest?.source).toBe(CortexRevisionSource.USER);
      expect(newest?.operation).toBe(CortexRevisionOperation.EDIT);
      expect(newest?.isCurrent).toBe(true);
      expect(newest?.added).toBe(1);
      expect(newest?.removed).toBe(1);
      expect(older?.source).toBe(CortexRevisionSource.AI);
      expect(older?.isCurrent).toBe(false);
    },
    TEST_TIMEOUT,
  );

  it(
    "a platform template the user never wrote exists, with no versions yet",
    async () => {
      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: historyEndpoint.GET,
        data: { path: "/documents/templates/meeting-notes.md" },
        user: me(),
      });
      expect(res.success).toBe(true);
      if (!res.success) {
        return;
      }
      expect(res.data.fileExists).toBe(true);
      expect(res.data.total).toBe(0);
    },
    TEST_TIMEOUT,
  );

  it(
    "views a version with its change diff and the diff against the current file",
    async () => {
      const list = await history();
      expect(list.success).toBe(true);
      const older = list.success ? list.data.revisions[1] : undefined;
      expect(older).toBeTruthy();
      if (!older) {
        return;
      }
      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: viewEndpoint.GET,
        data: { revisionId: older.revisionId },
        user: me(),
      });
      expect(res.success).toBe(true);
      if (!res.success) {
        return;
      }
      expect(res.data.responseRevisionId).toBe(older.revisionId);
      expect(res.data.content).toBe(V2);
      expect(res.data.isCurrent).toBe(false);
      expect(res.data.changeDiff?.hunks.flatMap((h) => h.lines)).toEqual(
        expect.arrayContaining(["-Name: Sam", "+Name: Alex"]),
      );
      // What a restore would do to the current (v3) file.
      expect(res.data.currentDiff?.hunks.flatMap((h) => h.lines)).toEqual(
        expect.arrayContaining(["-Role: designer", "+Role: developer"]),
      );
    },
    TEST_TIMEOUT,
  );

  it(
    "restores a version, records it as a new version, and the restore is undoable",
    async () => {
      const list = await history();
      const older = list.success ? list.data.revisions[1] : undefined;
      expect(older).toBeTruthy();
      if (!older) {
        return;
      }

      const restored = await restore(older.revisionId);
      expect(restored.success).toBe(true);
      if (!restored.success) {
        return;
      }
      expect(restored.data.changed).toBe(true);
      expect(restored.data.newRevisionId).toBeTruthy();
      expect(await read()).toBe(V2);

      const after = await history();
      expect(after.success).toBe(true);
      if (after.success) {
        expect(after.data.total).toBe(3);
        expect(after.data.revisions[0]?.operation).toBe(
          CortexRevisionOperation.RESTORE,
        );
        expect(after.data.revisions[0]?.source).toBe(
          CortexRevisionSource.USER,
        );
        expect(after.data.revisions[0]?.isCurrent).toBe(true);
      }

      // Same version again: nothing to write.
      const again = await restore(older.revisionId);
      expect(again.success && again.data.changed).toBe(false);

      // Undo: the content from right before the restore (v3) comes back.
      const undoId = restored.data.newRevisionId;
      if (!undoId) {
        return;
      }
      const undone = await restore(undoId, true);
      expect(undone.success && undone.data.changed).toBe(true);
      expect(await read()).toBe(V3);
    },
    TEST_TIMEOUT,
  );

  it(
    "restores the content from before a change",
    async () => {
      const list = await history();
      const oldest = list.success ? list.data.revisions.at(-1) : undefined;
      expect(oldest?.source).toBe(CortexRevisionSource.AI);
      if (!oldest) {
        return;
      }
      const res = await restore(oldest.revisionId, true);
      expect(res.success && res.data.changed).toBe(true);
      expect(await read()).toBe(V1);
    },
    TEST_TIMEOUT,
  );

  it(
    "never lets another user list, view or restore the owner's versions",
    async () => {
      expect(stranger, "setup failed").toBeTruthy();
      if (!stranger) {
        return;
      }
      const list = await history();
      const revisionId = list.success
        ? list.data.revisions[0]?.revisionId
        : undefined;
      expect(revisionId).toBeTruthy();
      if (!revisionId) {
        return;
      }
      const before = await read();

      const theirs = await history(stranger);
      expect(theirs.success).toBe(true);
      if (theirs.success) {
        expect(theirs.data.total).toBe(0);
        expect(theirs.data.fileExists).toBe(false);
      }

      const view = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: viewEndpoint.GET,
        data: { revisionId },
        user: stranger,
      });
      expect(view.success).toBe(false);
      if (!view.success) {
        expect(view.errorType.errorCode).toBe(
          ErrorResponseTypes.NOT_FOUND.errorCode,
        );
      }

      const res = await restore(revisionId, true, stranger);
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.errorType.errorCode).toBe(
          ErrorResponseTypes.NOT_FOUND.errorCode,
        );
      }
      expect(await read()).toBe(before);
    },
    TEST_TIMEOUT,
  );

  it(
    "keeps old versions out of the file listing",
    async () => {
      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: listEndpoint.GET,
        data: { path: DIR },
        user: me(),
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.entries.map((entry) => entry.entryPath)).toEqual([PATH]);
      }
    },
    TEST_TIMEOUT,
  );
});
