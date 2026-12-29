/**
 * A search row leaves with its source, whoever deletes it, and has one name.
 */
import "server-only";

import { and, eq, inArray, notLike, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { DEFAULT_CHAT_MODEL_SELECTION } from "../../ai-stream/constants";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import { chatFolders, chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import threadDefinitions from "../../chat/threads/[threadId]/definition";
import { studioGenerations } from "../../media/media-studio/db";
import { customSkills } from "../../skills/db";
import { SkillCategory, SkillOwnershipType } from "../../skills/enum";
import { cortexNodes, platformKv } from "../db";
import { CortexNodeType } from "../enum";
import { CortexCleanUpRepository } from "./clean-up/repository";
import { type EmbedText, work } from "./backfill/repository";
import { type BackfillRun, claimRun, readRun, stopRun } from "./backfill/state";
import { upsertVirtualNode } from "./sync-virtual";

const TIMEOUT = 60_000;
const VECTOR = Array.from({ length: 1024 }, () => 0.03);
const logger = createEndpointLogger(false, "en-US");
let account: E2ECreditUser;

async function rows(userId = account.user.id): Promise<string[]> {
  const found = await db
    .select({ path: cortexNodes.path })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        notLike(cortexNodes.path, "/documents%"),
        notLike(cortexNodes.path, "/memories%"),
      ),
    );
  return found.map((row) => row.path).toSorted();
}

const row = (path: string): Promise<void> =>
  upsertVirtualNode(account.user.id, path, "x");

async function rawRow(path: string): Promise<void> {
  await db.insert(cortexNodes).values({
    userId: account.user.id,
    path,
    nodeType: CortexNodeType.FILE,
  });
}

async function makeChat(title: string, folderId?: string): Promise<string> {
  const [chat] = await db
    .insert(chatThreads)
    .values({
      userId: account.user.id,
      title,
      rootFolderId: DefaultFolderId.PRIVATE,
      folderId,
    })
    .returning({ id: chatThreads.id });
  return chat?.id ?? expect.unreachable("no chat");
}

async function makeMessage(
  threadId: string,
  filenames: string[] = [],
): Promise<string> {
  const [message] = await db
    .insert(chatMessages)
    .values({
      threadId,
      role: ChatMessageRole.USER,
      content: "",
      metadata: {
        attachments: filenames.map((filename) => ({
          id: crypto.randomUUID(),
          url: `https://example.com/${filename}`,
          filename,
          mimeType: "image/png",
          size: 1,
        })),
      },
    })
    .returning({ id: chatMessages.id });
  return message?.id ?? expect.unreachable("no message");
}

async function makeStudioVideo(): Promise<string> {
  const [video] = await db
    .insert(studioGenerations)
    .values({
      userId: account.user.id,
      kind: "video",
      model: "x",
      title: "Studio",
      status: "completed",
      url: "https://example.com/x.mp4",
    })
    .returning({ id: studioGenerations.id });
  return video?.id ?? expect.unreachable("no video");
}

async function makeSkill(slug: string): Promise<string> {
  const [skill] = await db
    .insert(customSkills)
    .values({
      slug,
      userId: account.user.id,
      name: slug,
      description: "x",
      tagline: "x",
      icon: "brain",
      systemPrompt: "x",
      category: SkillCategory.ASSISTANT,
      ownershipType: SkillOwnershipType.USER,
      variants: [
        {
          id: "default",
          modelSelection: DEFAULT_CHAT_MODEL_SELECTION,
          isDefault: true,
        },
      ],
    })
    .returning({ id: customSkills.id });
  return skill?.id ?? expect.unreachable("no skill");
}

beforeAll(async () => {
  account = await createE2ECreditUser("cortex-search-rows", 0);
}, TIMEOUT);

afterAll(async () => {
  await account.remove();
}, TIMEOUT);

describe("a row leaves with its source", () => {
  it(
    "chat, its uploads and what its messages made, by the chat's own route",
    async () => {
      const keep = await makeChat("Keep");
      const kept = [`/threads/private/keep-${keep}.md`];
      await row(kept[0]);
      const chat = await makeChat("Gone");
      const message = await makeMessage(chat, ["a.png"]);
      await row(`/threads/private/gone-${chat}.md`);
      await row(`/uploads/images/gone-${chat}/a-png.md`);
      await row(`/searches/2026-12/query-${message}.md`);
      await row(`/gens/image/2026-12/prompt-${message}.md`);
      expect(await rows()).toHaveLength(5);

      const deleted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: threadDefinitions.DELETE,
        urlPathParams: { threadId: chat },
        data: { rootFolderId: DefaultFolderId.PRIVATE },
        user: account.user,
      });
      expect(deleted.success).toBe(true);
      expect(await rows()).toEqual(kept);
      await db.delete(chatThreads).where(eq(chatThreads.id, keep));
      expect(await rows()).toEqual([]);
    },
    TIMEOUT,
  );

  it(
    "many chats at once, and chats that go with something else",
    async () => {
      const [folder] = await db
        .insert(chatFolders)
        .values({
          userId: account.user.id,
          name: "F",
          rootFolderId: DefaultFolderId.PRIVATE,
        })
        .returning({ id: chatFolders.id });
      const chats = [await makeChat("A"), await makeChat("B", folder?.id)];
      for (const id of chats) {
        await row(`/threads/private/x-${id}.md`);
      }
      await db.delete(chatThreads).where(inArray(chatThreads.id, chats));
      expect(await rows()).toEqual([]);
    },
    TIMEOUT,
  );

  it(
    "an upload stays while another message still holds a file of that name",
    async () => {
      const chat = await makeChat("Files");
      const first = await makeMessage(chat, ["Plan v1.PNG", "only here.png"]);
      const second = await makeMessage(chat, ["plan-v1.png"]);
      const folder = `/uploads/images/files-${chat}`;
      await row(`${folder}/plan-v1-png.md`);
      await row(`${folder}/only-here-png.md`);
      await db.delete(chatMessages).where(eq(chatMessages.id, first));
      expect(await rows()).toEqual([`${folder}/plan-v1-png.md`]);
      await db.delete(chatMessages).where(eq(chatMessages.id, second));
      expect(await rows()).toEqual([]);
      await db.delete(chatThreads).where(eq(chatThreads.id, chat));
    },
    TIMEOUT,
  );

  it(
    "a studio video, and a message whose attachments are not a list",
    async () => {
      const video = await makeStudioVideo();
      await row(`/gens/video/2026-12/studio-${video}.md`);
      await db.delete(studioGenerations).where(eq(studioGenerations.id, video));
      expect(await rows()).toEqual([]);

      const chat = await makeChat("Odd");
      const message = await makeMessage(chat);
      await db
        .update(chatMessages)
        .set({ metadata: sql`'{"attachments": null}'::jsonb` })
        .where(eq(chatMessages.id, message));
      await db.delete(chatMessages).where(eq(chatMessages.id, message));
      expect(await db.$count(chatMessages, eq(chatMessages.id, message))).toBe(
        0,
      );
      await db.delete(chatThreads).where(eq(chatThreads.id, chat));
    },
    TIMEOUT,
  );

  it(
    "a skill under its id, its name and each variant; a task",
    async () => {
      const slug = `rows-${crypto.randomUUID().slice(0, 8)}`;
      const skill = await makeSkill(slug);
    // Search finds this one through the row under its id.
    const unnamed = await makeSkill(`${slug}-unnamed`);
      const other = await makeSkill(`${slug}-two`);
      await row(`/skills/${skill}.md`);
      await row(`/skills/${slug}.md`);
      await row(`/skills/${slug}__fast.md`);
      await row(`/skills/${slug}-two.md`);
      await db.delete(customSkills).where(eq(customSkills.id, skill));
      expect(await rows()).toEqual([`/skills/${slug}-two.md`]);
      await db.delete(customSkills).where(eq(customSkills.id, other));

      const task = `rows-task-${crypto.randomUUID()}`;
      await db.insert(cronTasks).values({
        id: task,
        shortId: task,
        userId: account.user.id,
        routeId: "x",
        displayName: "x",
        category: TaskCategory.SYSTEM,
        priority: CronTaskPriority.LOW,
        schedule: "0 0 1 1 *",
        enabled: false,
      });
      await row(`/tasks/${task}.md`);
      await db.delete(cronTasks).where(eq(cronTasks.id, task));
      expect(await rows()).toEqual([]);
    },
    TIMEOUT,
  );

  it(
    "a deleted account leaves nothing",
    async () => {
      const leaving = await createE2ECreditUser("cortex-search-rows-2", 0);
      await upsertVirtualNode(leaving.user.id, "/tasks/x.md", "x");
      await leaving.remove();
      expect(
        await db.$count(users, eq(users.id, leaving.user.id)),
      ).toBe(0);
      expect(await rows(leaving.user.id)).toEqual([]);
    },
    TIMEOUT,
  );
});

it(
  "a renamed chat keeps one row, under its new name",
  async () => {
    const chat = await makeChat("New");
    const other = await makeChat("Other");
    await row(`/threads/private/other-${other}.md`);
    await row(`/threads/private/old-${chat}.md`);
    await row(`/uploads/images/old-${chat}/a-png.md`);
    await row(`/uploads/images/old-${chat}/b-png.md`);
    await row(`/threads/private/new-${chat}.md`);
    await row(`/uploads/images/new-${chat}/a-png.md`);
    expect(await rows()).toEqual(
      [
        `/threads/private/new-${chat}.md`,
        `/threads/private/other-${other}.md`,
        `/uploads/images/new-${chat}/a-png.md`,
        `/uploads/images/old-${chat}/b-png.md`,
      ].toSorted(),
    );
    await db.delete(chatThreads).where(inArray(chatThreads.id, [chat, other]));
    expect(await rows()).toEqual([]);
  },
  TIMEOUT,
);

it(
  "the clean-up counts first, removes what has no source and keeps the rest",
  async () => {
    const gone = crypto.randomUUID();
    const chat = await makeChat("Today");
    const lone = await makeChat("Lone today");
    const emptied = await makeChat("Emptied");
    await makeMessage(chat, ["a.png"]);
    const message = await makeMessage(lone, ["b.png"]);
    await makeMessage(emptied);
    const slug = `rows-${crypto.randomUUID().slice(0, 8)}`;
    const skill = await makeSkill(slug);
    // Search finds this one through the row under its id.
    const unnamed = await makeSkill(`${slug}-unnamed`);
    const video = await makeStudioVideo();
    const stay = [
      `/gens/video/2026-12/studio-${video}.md`,
      `/threads/private/today-${chat}.md`,
      `/uploads/images/today-${chat}/a-png.md`,
      // No file of that name, but the chat has files: not certain.
      `/uploads/images/today-${chat}/c-png.md`,
      `/searches/2026-12/q-${message}.md`,
      `/skills/${slug}__default.md`,
      `/skills/${unnamed}.md`,
    ];
    const leave = [
      `/skills/${skill}.md`,
      `/threads/private/x-${gone}.md`,
      `/uploads/images/x-${gone}/a-png.md`,
      `/uploads/images/emptied-${emptied}/a-png.md`,
      `/gens/image/2026-12/p-${gone}.md`,
      "/skills/default/coder.md",
      `/tasks/${gone}.md`,
      `/threads/private/yesterday-${chat}.md`,
      `/uploads/images/today-${chat}/a.png.md`,
      `/threads/private/lone-1-${lone}.md`,
    ];
    const renamed = `/threads/private/lone-2-${lone}.md`;
    for (const path of [...stay, ...leave, renamed]) {
      await rawRow(path);
    }
    await db
      .update(cortexNodes)
      .set({ embedding: VECTOR })
      .where(
        and(
          eq(cortexNodes.userId, account.user.id),
          eq(cortexNodes.path, `/skills/${slug}__default.md`),
        ),
      );
    const all = await rows();

    const counted = await CortexCleanUpRepository.run(
      { dryRun: true, userId: account.user.id },
      logger,
    );
    expect(await rows()).toEqual(all);
    const cleaned = await CortexCleanUpRepository.run(
      { dryRun: false, userId: account.user.id },
      logger,
    );
    expect(await rows()).toEqual(
      [...stay, `/threads/private/lone-today-${lone}.md`].toSorted(),
    );
    // The dry run says what the run then does.
    if (!counted.success || !cleaned.success) {
      expect.unreachable("clean-up failed");
    }
    expect(cleaned.data).toEqual({ ...counted.data, done: true });
    expect(counted.data).toEqual({
      done: false,
      chats: 1,
      uploads: 2,
      results: 1,
      skills: 2,
      tasks: 1,
      renamed: 1,
      earlierNames: 3,
      unsure: 2,
    });

    const again = await CortexCleanUpRepository.run(
      { dryRun: true, userId: account.user.id },
      logger,
    );
    expect(again.success && again.data).toEqual({
      done: false,
      chats: 0,
      uploads: 0,
      results: 0,
      skills: 0,
      tasks: 0,
      renamed: 0,
      earlierNames: 0,
      unsure: 2,
    });
  },
  TIMEOUT,
);

describe("the backfill", () => {
  let before: string | undefined;
  beforeAll(async () => {
    const [state] = await db
      .select({ value: platformKv.value })
      .from(platformKv)
      .where(eq(platformKv.key, "cortex_backfill"));
    before = state?.value;
    await db.delete(platformKv).where(eq(platformKv.key, "cortex_backfill"));
  });
  afterAll(async () => {
    await db.delete(platformKv).where(eq(platformKv.key, "cortex_backfill"));
    if (before !== undefined) {
      await db
        .insert(platformKv)
        .values({ key: "cortex_backfill", value: before });
    }
  });

  const claim = async (fill: boolean, limitUsd = 1): Promise<BackfillRun> =>
    (await claimRun({ fill, limitUsd, force: false })) ??
    expect.unreachable("a run is at work");
  const embedded: string[] = [];
  const embed: EmbedText = async (text) => {
    embedded.push(text);
    return {
      embedding: VECTOR,
      costUsd: 0.4,
      reportedCostUsd: 0.4,
      fallbackCostUsd: 0,
    };
  };
  const own = (): { embed: EmbedText; userIds: string[] } => ({
    embed,
    userIds: [account.user.id],
  });

  it(
    "counts without changing anything, stops at the limit, goes on and is then done",
    async () => {
      const chat = await makeChat("My Files");
      await makeMessage(chat, ["Plan (v2).PNG", "there.png"]);
      const hidden = await makeChat("Hidden");
      await db
        .update(chatThreads)
        .set({ rootFolderId: DefaultFolderId.INCOGNITO })
        .where(eq(chatThreads.id, hidden));
      const present = `/uploads/images/my-files-${chat}/there-png.md`;
      await row(present);
      const long = new Date("2026-01-01T00:00:00Z");
      const isPresent = and(
        eq(cortexNodes.userId, account.user.id),
        eq(cortexNodes.path, present),
      );
      await db.update(cortexNodes).set({ updatedAt: long }).where(isPresent);
      const earlier = await rows();

      const count = await claim(false);
      expect(await claimRun({ fill: true, limitUsd: 1, force: false })).toBe(
        null,
      );
      await work(count, logger, own());
      expect(await rows()).toEqual(earlier);
      expect(embedded).toEqual([]);
      const missing =
        count.chats + count.uploads + count.gens + count.skills + count.tasks;
      expect(missing).toBeGreaterThan(2);
      expect(count.costUsd).toBeGreaterThan(0);
      await stopRun();

      // Two embeddings at 0.4 fit into 1 USD, a third does not.
      const first = await claim(true, 0.8);
      await work(first, logger, own());
      expect(first).toMatchObject({ state: "costLimit", costUsd: 0.8 });
      expect(await rows()).toHaveLength(earlier.length + 2);
      await db
        .update(platformKv)
        .set({ value: JSON.stringify(first) })
        .where(eq(platformKv.key, "cortex_backfill"));

      const second = await claim(true, 100);
      expect(second.costUsd).toBeCloseTo(0.8);
      await work(second, logger, own());
      expect(second.state).toBe("running");
      expect(embedded).toHaveLength(missing);
      const after = await rows();
      expect(after).toHaveLength(earlier.length + missing);
      expect(after).toEqual(
        expect.arrayContaining([
          ...earlier,
          `/threads/private/my-files-${chat}.md`,
          `/uploads/images/my-files-${chat}/plan-v2-png.md`,
        ]),
      );
      expect(after.filter((path) => path.includes(hidden))).toEqual([]);
      const [untouched] = await db
        .select({ updatedAt: cortexNodes.updatedAt })
        .from(cortexNodes)
        .where(isPresent);
      expect(untouched?.updatedAt).toEqual(long);
      await stopRun();
      expect((await readRun())?.state).toBe("stopped");
    },
    TIMEOUT,
  );

  it(
    "ends when it is stopped",
    async () => {
      await db
        .delete(platformKv)
        .where(eq(platformKv.key, "cortex_backfill"));
      await makeChat("Never reached");
      const run = await claim(true);
      await stopRun();
      const paid = embedded.length;
      await work(run, logger, own());
      expect(run.state).toBe("stopped");
      expect(embedded).toHaveLength(paid);
    },
    TIMEOUT,
  );
});
