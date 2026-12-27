/**
 * The approval card shows what an approval does (T-256): the preview and the
 * change that follows must say the same, and the preview changes nothing.
 */
import "server-only";

import { Platform } from "next-vibe/platforms/platforms";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import deleteEndpoint from "../delete/definition";
import editEndpoint from "../edit/definition";
import moveEndpoint from "../move/definition";
import writeEndpoint from "../write/definition";
import previewEndpoint, {
  type CortexPreviewRequestOutput,
  type CortexPreviewResponseOutput,
} from "./definition";

const FOLDER = "/documents/preview";
const FILE = `${FOLDER}/plan.md`;
const TEXT = "# Plan\n\nStart: May\nBudget: 100\n";
let user: JwtPrivatePayloadType;

const write = (path: string, content: string) =>
  sendTestRequest({
    endpoint: writeEndpoint.POST,
    data: { path, content, createParents: true },
    user,
    toolExecutionContext: undefined,
  });

const preview = async (
  data: CortexPreviewRequestOutput,
): Promise<CortexPreviewResponseOutput> => {
  const result = await sendTestRequest({
    endpoint: previewEndpoint.POST,
    data,
    user,
    platform: Platform.NEXT_API,
    toolExecutionContext: undefined,
  });
  expect(result.success, result.message).toBe(true);
  if (!result.success) {
    return expect.unreachable();
  }
  return result.data;
};

describe("cortex preview", () => {
  beforeAll(async () => {
    const account = await createTestUser(
      `cortex-preview-${Date.now()}@example.com`,
    );
    if (!account.success) {
      return expect.unreachable(account.message);
    }
    user = account.data.user;
    for (const path of [FILE, `${FOLDER}/a.md`, `${FOLDER}/sub/b.md`]) {
      const saved = await write(path, TEXT);
      expect(saved.success, saved.message).toBe(true);
    }
  }, 60_000);

  afterAll(async () => {
    await deleteTestUser(user.id);
  });

  it("shows an edit exactly as the save then does it", async () => {
    const edit = { path: FILE, find: "Start: May", replace: "Start: June" };
    const shown = await preview({ change: "edit", ...edit });
    expect(shown.problem).toBeNull();
    expect(shown.diff?.hunks[0]?.lines).toContain("-Start: May");
    expect(shown.diff?.hunks[0]?.lines).toContain("+Start: June");
    // Nothing was saved: the same preview again.
    expect(await preview({ change: "edit", ...edit })).toEqual(shown);

    const saved = await sendTestRequest({
      endpoint: editEndpoint.PATCH,
      data: edit,
      user,
      toolExecutionContext: undefined,
    });
    expect(saved.success && saved.data.diff).toEqual(shown.diff);
  });

  it("follows a bare file name like the edit does", async () => {
    const shown = await preview({
      change: "edit",
      path: "plan.md",
      startLine: 1,
      endLine: 1,
      newContent: "# New plan",
    });
    expect(shown.responsePath).toBe(FILE);
    expect(shown.diff?.added).toBe(1);
  });

  it("says when approving would change nothing", async () => {
    const edit = { change: "edit", find: "not there", replace: "x" } as const;
    expect((await preview({ ...edit, path: FILE })).problem).toBe("noMatch");
    expect((await preview({ ...edit, path: `${FOLDER}/no.md` })).problem).toBe(
      "missing",
    );
    expect((await preview({ change: "delete", path: FOLDER })).problem).toBe(
      "needsRecursive",
    );
    expect(
      (await preview({ change: "move", path: FILE, to: `${FOLDER}/a.md` }))
        .problem,
    ).toBe("targetTaken");
  });

  it("compares a write with the file it replaces", async () => {
    const over = await preview({
      change: "write",
      path: `${FOLDER}/a.md`,
      content: TEXT.replace("100", "200"),
    });
    expect(over).toMatchObject({
      isNew: false,
      diff: { added: 1, removed: 1 },
    });
    const fresh = await preview({
      change: "write",
      path: `${FOLDER}/new.md`,
      content: TEXT,
    });
    expect(fresh).toMatchObject({ isNew: true, diff: { removed: 0 } });
  });

  it("names every file a move or a delete takes along", async () => {
    const moved = await preview({
      change: "move",
      path: FOLDER,
      to: "/documents/preview-new",
    });
    expect(moved.files).toEqual([`${FOLDER}/a.md`, FILE, `${FOLDER}/sub/b.md`]);
    const move = await sendTestRequest({
      endpoint: moveEndpoint.POST,
      data: { from: `${FOLDER}/sub`, to: `${FOLDER}/other` },
      user,
      toolExecutionContext: undefined,
    });
    expect(move.success, move.message).toBe(true);

    const doomed = await preview({
      change: "delete",
      path: FOLDER,
      recursive: true,
    });
    expect(doomed.fileCount).toBe(3);
    const gone = await sendTestRequest({
      endpoint: deleteEndpoint.DELETE,
      data: { path: FOLDER, recursive: true },
      user,
      toolExecutionContext: undefined,
    });
    expect(gone.success, gone.message).toBe(true);
    expect((await preview({ change: "delete", path: FOLDER })).problem).toBe(
      "missing",
    );
  });
});
