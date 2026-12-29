/**
 * Undo by request and the trash: one request of the user goes back as a whole,
 * what was changed since stays, and nothing is gone before the user says so.
 */
import "server-only";

import { and, eq } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale as locale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { cortexNodes } from "../../db";
import { CortexNodeType, CortexProtectionMode } from "../../enum";
import { scopedTranslation as deleteT } from "../../delete/i18n";
import { CortexDeleteRepository } from "../../delete/repository";
import { scopedTranslation as moveT } from "../../move/i18n";
import { CortexMoveRepository } from "../../move/repository";
import { scopedTranslation as writeT } from "../../write/i18n";
import { CortexWriteRepository } from "../../write/repository";
import { scopedTranslation } from "../i18n";
import { lastChanges } from "../../revert/revisions";
import { CortexRevisionSource } from "../enum";
import { CortexRevisionsRepository } from "../repository";
import { CortexTrashRepository } from "../trash/repository";
import { CortexUndoRepository } from "../undo/repository";
import { CortexChangesRepository } from "./repository";

const ROOT = "/documents/undo";
const logger = createEndpointLogger(false, locale);
const { t } = scopedTranslation.scopedT(locale);

function data<T>(result: ResponseType<T>): T {
  return result.success ? result.data : expect.unreachable(result.message);
}

describe("undo and trash", () => {
  let user: JwtPrivatePayloadType;
  let threadId = "";
  let tip: string | null = null;

  const say = async (content: string): Promise<string> => {
    const [message] = await db
      .insert(chatMessages)
      .values({ threadId, role: ChatMessageRole.USER, content, parentId: tip })
      .returning({ id: chatMessages.id });
    tip = message?.id ?? null;
    return tip ?? "";
  };
  /** One run of the assistant for the last message. */
  const run = (): ToolExecutionContext => ({
    ...rootlessToolExecutionContext(),
    headless: false,
    rootFolderId: DefaultFolderId.PRIVATE,
    threadId,
    isConfirmedReExecution: true,
    cortexLedger: {
      branchTipId: tip,
      resultCharLimit: 8_000,
      files: new Map(),
    },
  });
  const call = (toolExecutionContext: ToolExecutionContext) => ({
    userId: user.id,
    user,
    locale,
    logger,
    platform: Platform.AI,
    toolExecutionContext,
  });
  const write = async (
    context: ToolExecutionContext,
    name: string,
    content: string,
  ) =>
    data(
      await CortexWriteRepository.writeFile({
        ...call(context),
        path: `${ROOT}/${name}`,
        content,
        t: writeT.scopedT(locale).t,
      }),
    );
  const remove = async (context: ToolExecutionContext, path: string) =>
    data(
      await CortexDeleteRepository.deleteNode({
        ...call(context),
        path,
        recursive: true,
        t: deleteT.scopedT(locale).t,
      }),
    );
  const move = async (
    context: ToolExecutionContext,
    from: string,
    to: string,
  ) =>
    data(
      await CortexMoveRepository.moveNode({
        ...call(context),
        from: `${ROOT}/${from}`,
        to: `${ROOT}/${to}`,
        t: moveT.scopedT(locale).t,
      }),
    );
  const undo = async (changeId?: string) =>
    data(await CortexUndoRepository.undo({ ...call(run()), changeId, t }));
  /** File name -> text, live files only. */
  const now = async (): Promise<Record<string, string | null>> => {
    const rows = await db
      .select({ path: cortexNodes.path, content: cortexNodes.content })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, user.id),
          eq(cortexNodes.isDeleted, false),
          eq(cortexNodes.nodeType, CortexNodeType.FILE),
        ),
      )
      .orderBy(cortexNodes.path);
    return Object.fromEntries(
      rows.map((row) => [row.path.slice(ROOT.length + 1), row.content]),
    );
  };

  beforeAll(async () => {
    const account = await createTestUser(`undo-${Date.now()}@example.com`);
    user = data(account).user;
    const [chat] = await db
      .insert(chatThreads)
      .values({
        userId: user.id,
        leadId: user.leadId,
        title: "Tidy up",
        rootFolderId: DefaultFolderId.PRIVATE,
      })
      .returning({ id: chatThreads.id });
    threadId = chat?.id ?? "";
  }, 60_000);

  afterAll(async () => {
    await deleteTestUser(user.id);
  });

  it("takes back a whole request, and the undo itself", async () => {
    await say("set up");
    for (const name of ["edit.md", "gone.md", "old.md"]) {
      await write(run(), name, `first ${name}`);
    }
    const before = await now();

    const changeId = await say("tidy up");
    const context = run();
    await write(context, "edit.md", "second");
    await write(context, "edit.md", "third");
    await write(context, "new.md", "made");
    await remove(context, `${ROOT}/gone.md`);
    await move(context, "old.md", "sub/renamed.md");
    const after = await now();
    expect(Object.keys(after).toSorted()).toEqual([
      "edit.md",
      "new.md",
      "sub/renamed.md",
    ]);

    const [latest] = data(
      await CortexChangesRepository.list({ user, limit: 5 }),
    ).changes;
    expect(latest).toMatchObject({
      changeId,
      chatTitle: "Tidy up",
      taskName: null,
      fileCount: 4,
    });

    const undone = await undo(changeId);
    expect(undone.left).toEqual([]);
    expect(undone.undone).toHaveLength(4);
    expect(await now()).toEqual(before);

    expect((await undo(undone.undoId ?? "")).left).toEqual([]);
    expect(await now()).toEqual(after);
  }, 60_000);

  it("names the background task that made a change", async () => {
    const taskId = `task-${crypto.randomUUID()}`;
    await db.insert(cronTasks).values({
      id: taskId,
      shortId: taskId,
      userId: user.id,
      routeId: AI_RUN_ALIAS,
      displayName: "Weekly plan",
      schedule: "0 2 * * *",
      category: TaskCategory.SYSTEM,
      priority: CronTaskPriority.LOW,
      taskInput: {},
    });
    const context: ToolExecutionContext = {
      ...rootlessToolExecutionContext(),
      isConfirmedReExecution: true,
      cronTaskId: taskId,
    };
    await write(context, "weekly.md", "planned");
    const latest = async () =>
      data(await CortexChangesRepository.list({ user, limit: 1 })).changes[0];
    expect(await latest()).toMatchObject({
      taskName: "Weekly plan",
      chatTitle: null,
    });

    // The version outlives its task.
    await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
    expect(await latest()).toMatchObject({ taskName: null, fileCount: 1 });
    await remove(run(), `${ROOT}/weekly.md`);
  }, 60_000);

  it("takes back the last changes of the chat when none is named", async () => {
    await say("rewrite my note");
    await write(run(), "note.md", "one\n\ntwo");
    await say("make it nicer");
    await write(run(), "note.md", "something else");
    await say("I do not like it, undo that");
    expect((await undo()).undone).toEqual([`${ROOT}/note.md`]);
    expect(await now()).toMatchObject({ "note.md": "one\n\ntwo" });
  }, 60_000);

  it("leaves a file that was changed since, and names it", async () => {
    const changeId = await say("change two");
    const context = run();
    await write(context, "a.md", "from the request");
    await write(context, "b.md", "from the request");
    await say("one more");
    await write(run(), "a.md", "later");

    const result = await undo(changeId);
    expect(result.undone).toEqual([`${ROOT}/b.md`]);
    expect(result.left.map(({ path }) => path)).toEqual([`${ROOT}/a.md`]);
    expect(await now()).toMatchObject({ "a.md": "later" });
    expect(await now()).not.toHaveProperty("b.md");
  }, 60_000);

  it("leaves a locked file and names the lock", async () => {
    const changeId = await say("change three");
    const context = run();
    await write(context, "locked.md", "one");
    await write(context, "open.md", "one");
    await db
      .update(cortexNodes)
      .set({ protectionMode: CortexProtectionMode.BLOCK })
      .where(
        and(
          eq(cortexNodes.userId, user.id),
          eq(cortexNodes.path, `${ROOT}/locked.md`),
        ),
      );
    const result = await undo(changeId);
    expect(result.undone).toEqual([`${ROOT}/open.md`]);
    expect(result.left[0]?.reason).toContain("is locked");
    expect(await now()).toMatchObject({ "locked.md": "one" });
  }, 60_000);

  it("keeps deleted files until the user deletes them for good", async () => {
    await say("delete it");
    await write(run(), "trash.md", "keep me");
    await remove(run(), `${ROOT}/trash.md`);
    const inTrash = async () =>
      data(await CortexTrashRepository.list({ user, limit: 50 })).files.find(
        ({ path }) => path === `${ROOT}/trash.md`,
      );
    const file = await inTrash();
    const revisionId = file?.revisionId ?? "";
    expect(file).toBeDefined();

    // The place is taken by another file: both stay.
    await write(run(), "second.md", "another file");
    await move(run(), "second.md", "trash.md");
    const taken = await CortexRevisionsRepository.restore({
      ...call(run()),
      revisionId,
      beforeChange: true,
      t,
    });
    expect(taken.success).toBe(false);
    expect(await now()).toMatchObject({ "trash.md": "another file" });
    await move(run(), "trash.md", "another.md");

    data(
      await CortexRevisionsRepository.restore({
        ...call(run()),
        revisionId,
        beforeChange: true,
        t,
      }),
    );
    expect(await now()).toMatchObject({
      "trash.md": "keep me",
      "another.md": "another file",
    });
    expect(await inTrash()).toBeUndefined();

    await remove(run(), `${ROOT}/trash.md`);
    const again = (await inTrash())?.revisionId;
    const empty = async (platform: Platform) =>
      await CortexTrashRepository.empty({
        user,
        locale,
        revisionId: again,
        everything: false,
        t,
        toolExecutionContext:
          platform === Platform.AI ? run() : rootlessToolExecutionContext(),
        platform,
      });
    // The assistant cannot, not even with an approval.
    expect((await empty(Platform.AI)).success).toBe(false);
    expect(await inTrash()).toBeDefined();
    expect(data(await empty(Platform.NEXT_API)).erased).toBe(1);
    expect(await inTrash()).toBeUndefined();
  }, 60_000);

  it("takes back what a person did to several files at once", async () => {
    for (const name of ["many-a.md", "many-b.md", "many-c.md"]) {
      await write(run(), name, name);
    }
    const before = await now();
    const changeId = crypto.randomUUID();
    const person = {
      ...call(rootlessToolExecutionContext()),
      platform: Platform.NEXT_API,
      changeId,
    };
    data(
      await CortexDeleteRepository.deleteNode({
        ...person,
        path: `${ROOT}/many-a.md`,
        t: deleteT.scopedT(locale).t,
      }),
    );
    data(
      await CortexMoveRepository.moveNode({
        ...person,
        from: `${ROOT}/many-b.md`,
        to: `${ROOT}/box/many-b.md`,
        t: moveT.scopedT(locale).t,
      }),
    );
    expect(await now()).not.toEqual(before);
    expect((await undo(changeId)).left).toEqual([]);
    expect(await now()).toEqual(before);

    // A model's calls belong to its message, whatever id it sends.
    data(
      await CortexDeleteRepository.deleteNode({
        ...call(run()),
        changeId,
        path: `${ROOT}/many-c.md`,
        t: deleteT.scopedT(locale).t,
      }),
    );
    const last = await lastChanges(user.id, [`${ROOT}/many-c.md`]);
    expect([...last.values()].map((change) => change.changeId)).not.toContain(
      changeId,
    );
  });

  it("says who changed a file last, also after it moved", async () => {
    const changeId = await say("write it down");
    await write(run(), "origin.md", "from the assistant");
    await write(run(), "mine.md", "from the assistant");
    data(
      await CortexWriteRepository.writeFile({
        ...call(rootlessToolExecutionContext()),
        platform: Platform.NEXT_API,
        path: `${ROOT}/mine.md`,
        content: "from me",
        t: writeT.scopedT(locale).t,
      }),
    );
    await move(run(), "origin.md", "moved.md");
    // Another file at the old place starts a history of its own.
    const other = await say("a new one there");
    await write(run(), "origin.md", "second file");

    const last = await lastChanges(
      user.id,
      ["moved.md", "origin.md", "mine.md", "none.md"].map(
        (name) => `${ROOT}/${name}`,
      ),
    );
    expect(last.get(`${ROOT}/moved.md`)).toMatchObject({
      source: CortexRevisionSource.AI,
      changeId,
    });
    // The way to the chat it was asked for in. What a person wrote has none.
    expect(last.get(`${ROOT}/moved.md`)?.from).toMatch(/^\/threads\//);
    expect(last.get(`${ROOT}/mine.md`)?.from).toBeUndefined();
    expect(last.get(`${ROOT}/origin.md`)?.changeId).toBe(other);
    expect(last.get(`${ROOT}/mine.md`)?.source).toBe(CortexRevisionSource.USER);
    expect(last.has(`${ROOT}/none.md`)).toBe(false);
  }, 60_000);
});
