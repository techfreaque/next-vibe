/**
 * Source files in the Cortex (T-285). A sketch (.ino) used to be stored behind
 * a pointer note: the model read the note, printed the file through run_code,
 * and took the gap in the long printout for a gap in the file.
 */
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { getStorageAdapter } from "../../chat/storage/index";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
} from "../../chat/testing/e2e-seed";
import { type CortexNode, cortexNodes } from "../db";
import editEndpoint from "../edit/definition";
import readEndpoint from "../read/definition";
import revertEndpoint from "../revert/definition";
import { buildSavedMediaNode } from "../save-media/repository";
import writeEndpoint from "../write/definition";
import {
  loadWorkspaceFileBytes,
  saveWorkspaceFile,
  workspaceBinaryPointer,
} from "./workspace-files";

const logger = createEndpointLogger(false, defaultLocale);
const SKETCH = Array.from(
  { length: 5_000 },
  (_, line) => `#include <part_${line}.h> // ä ${"x".repeat(20)}`,
).join("\n");

describe("source files in the Cortex", () => {
  let account: E2EAccount;
  const uploads: { fileId: string; threadId: string }[] = [];

  beforeAll(async () => {
    account = await createE2EUser(
      `stored-text-${crypto.randomUUID()}@example.com`,
    );
  });

  afterAll(async () => {
    for (const { fileId, threadId } of uploads) {
      await getStorageAdapter().deleteFile(fileId, threadId);
    }
    await deleteE2EUser(account);
  });

  async function save(path: string, bytes: Uint8Array): Promise<CortexNode> {
    const saved = await saveWorkspaceFile({
      user: account.user,
      locale: defaultLocale,
      path,
      bytes,
      savedFrom: "run_code",
      toolExecutionContext: rootlessToolExecutionContext(),
      platform: Platform.AI,
      logger,
    });
    expect(saved.success, saved.success ? "" : saved.message).toBe(true);
    return await node(path);
  }

  async function node(path: string): Promise<CortexNode> {
    const [row] = await db
      .select()
      .from(cortexNodes)
      .where(
        and(eq(cortexNodes.userId, account.user.id), eq(cortexNodes.path, path)),
      );
    if (!row) {
      expect.unreachable(`${path} is not stored`);
    }
    return row;
  }

  /** A sketch as it was stored until now: the note points to the file. */
  async function storeBehindNote(path: string, text: string): Promise<void> {
    const threadId = crypto.randomUUID();
    const name = path.split("/").at(-1) ?? path;
    const { url, fileId } = await getStorageAdapter().uploadFile(
      Buffer.from(text),
      {
        filename: name,
        mimeType: "application/octet-stream",
        threadId,
        userId: account.user.id,
      },
    );
    uploads.push({ fileId, threadId });
    const written = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: writeEndpoint.POST,
      data: {
        path,
        createParents: true,
        content: buildSavedMediaNode({
          title: name,
          description: name,
          mediaUrl: url,
          mimeType: "application/octet-stream",
          size: Buffer.byteLength(text),
          savedFrom: "run_code",
          savedAt: new Date(),
        }),
      },
      user: account.user,
    });
    expect(written.success).toBe(true);
    expect(workspaceBinaryPointer(await node(path))).not.toBeNull();
  }

  async function readWhole(path: string): Promise<string> {
    const pages: string[] = [];
    let next: { startLine: number; startByte: number } | undefined;
    do {
      const page = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: readEndpoint.GET,
        data: { path, ...next },
        user: account.user,
      });
      if (!page.success) {
        expect.unreachable(page.message);
      }
      pages.push(page.data.content);
      next = page.data.page?.next;
      expect(pages.length).toBeLessThan(10);
    } while (next);
    return pages.join("\n");
  }

  it("keeps a source file of any type as its text", async () => {
    for (const name of ["a.ino", "b.toml", "Makefile"]) {
      const row = await save(
        `/documents/code/${name}`,
        Buffer.from("line 1\nline 2\n"),
      );
      expect(row.content).toBe("line 1\nline 2\n");
      expect(workspaceBinaryPointer(row)).toBeNull();
    }
  });

  it("gives every byte back, a byte order mark too", async () => {
    const bytes = Buffer.from("\uFEFFname;straße\n");
    const row = await save("/documents/code/excel.csv", bytes);
    const read = await loadWorkspaceFileBytes({
      user: account.user,
      locale: defaultLocale,
      node: row,
      logger,
    });
    expect(read?.bytes.equals(bytes)).toBe(true);
  });

  it("stores bytes that are no text as a file", async () => {
    const row = await save(
      "/documents/code/firmware.img",
      Buffer.from([0x41, 0x00, 0x42]),
    );
    const pointer = workspaceBinaryPointer(row);
    expect(pointer).not.toBeNull();
    const [, threadId, fileId] =
      /files\/([^/]+)\/([^/.]+)/.exec(pointer?.mediaUrl ?? "") ?? [];
    if (threadId && fileId) {
      uploads.push({ fileId, threadId });
    }
  });

  it("reads a sketch behind a note whole, page by page", async () => {
    const path = "/documents/code/old.ino";
    await storeBehindNote(path, SKETCH);
    expect(await readWhole(path)).toBe(SKETCH);
  });

  it("edits the sketch, not its note, and brings the old version back", async () => {
    const path = "/documents/code/edited.ino";
    await storeBehindNote(path, SKETCH);
    const edited = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: editEndpoint.PATCH,
      data: { path, find: "part_2500.h", replace: "part_new.h" },
      user: account.user,
    });
    if (!edited.success) {
      expect.unreachable(edited.message);
    }
    const expected = SKETCH.replace("part_2500.h", "part_new.h");
    const row = await node(path);
    expect(row.content).toBe(expected);
    expect(workspaceBinaryPointer(row)).toBeNull();

    const { revisionId } = edited.data;
    if (!revisionId) {
      expect.unreachable("the edit kept no version");
    }
    const reverted = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: revertEndpoint.POST,
      data: { revisionId, force: false },
      user: account.user,
    });
    expect(reverted.success, reverted.success ? "" : reverted.message).toBe(
      true,
    );
    expect(await readWhole(path)).toBe(SKETCH);
  });
});
