/**
 * Asking first: deleting or moving a file the user did not name, or changing
 * more than five of them, waits until the user approves the list. Named, new
 * and approved files are never held up.
 */
import "server-only";

import { eq } from "drizzle-orm";
import {
  cortexChangeScope,
  DefaultFolderId,
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStatus } from "../../chat/enum";
import { customSkills } from "../../skills/db";
import { SkillCategory, SkillOwnershipType } from "../../skills/enum";
import { CORTEX_PROPOSE_ALIAS, UNNAMED_CHANGES } from "../constants";
import { cortexNodes } from "../db";
import { scopedTranslation as deleteT } from "../delete/i18n";
import { CortexDeleteRepository } from "../delete/repository";
import { scopedTranslation as moveT } from "../move/i18n";
import { CortexMoveRepository } from "../move/repository";
import { scopedTranslation as proposeT } from "../propose/i18n";
import { CortexProposeRepository } from "../propose/repository";
import { scopedTranslation as writeT } from "../write/i18n";
import { CortexWriteRepository } from "../write/repository";
import { fileWordFor, namesFile } from "./change-scope";

const TIMEOUT = 90_000;
const ROOT = "/documents/scope-test";
const locale = defaultLocale;
/** One more file than a request may change unnamed. */
const MANY = Array.from(
  { length: UNNAMED_CHANGES + 1 },
  (_, n) => `many/note-${String(n)}`,
);
const logger = createEndpointLogger(false, locale);

describe("a name in the chat", () => {
  const path = "/documents/book/part-one/red_fox.md";
  it.each([
    "please fix /documents/book/part-one/red_fox.md",
    "part-one/red_fox.md is wrong",
    "Red Fox needs a new end",
    "RED-FOX.md, please",
    "tidy the folder part one",
    "everything in /documents/book",
    "everything in book/part-one",
    "all of /documents/",
  ])("%s", (text) => {
    expect(namesFile(text, path)).toBe(true);
  });
  it.each([
    "tidy my notes",
    "tidy my documents",
    "clean up everything",
    "the notebook",
    "/documents/other/red_fox.md",
    "/documents/book/part-two is fine",
    "part-one/blue.md",
    "red_foxes.md",
  ])("not: %s", (text) => {
    expect(namesFile(text, path)).toBe(false);
  });
});

describe("many files", () => {
  let user: JwtPrivatePayloadType;
  let threadId: string;
  let tip: string | null = null;

  const say = async (
    role: typeof ChatMessageRole.USER | typeof ChatMessageRole.TOOL,
    content: string | null,
    metadata: typeof chatMessages.$inferInsert.metadata = {},
  ): Promise<void> => {
    const [message] = await db
      .insert(chatMessages)
      .values({ threadId, role, content, metadata, parentId: tip })
      .returning({ id: chatMessages.id });
    tip = message?.id ?? null;
  };
  /** One run of the assistant on this chat. */
  const run = (
    over: Partial<ToolExecutionContext> = {},
  ): ToolExecutionContext => ({
    ...rootlessToolExecutionContext(),
    headless: false,
    rootFolderId: DefaultFolderId.PRIVATE,
    threadId,
    cortexLedger: {
      branchTipId: tip,
      resultCharLimit: 8_000,
      files: new Map(),
      changes: new Set(),
    },
    ...over,
  });
  const call = (
    toolExecutionContext: ToolExecutionContext,
  ): {
    userId: string;
    user: JwtPrivatePayloadType;
    locale: typeof locale;
    logger: typeof logger;
    platform: typeof Platform.AI;
    toolExecutionContext: ToolExecutionContext;
  } => ({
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
    content = `changed ${crypto.randomUUID()}`,
  ): Promise<ResponseType<object>["success"]> =>
    (
      await CortexWriteRepository.writeFile({
        ...call(context),
        path: `${ROOT}/${name}`,
        content,
        t: writeT.scopedT(locale).t,
      })
    ).success;
  const remove = async (
    context: ToolExecutionContext,
    path: string,
  ): Promise<boolean> =>
    (
      await CortexDeleteRepository.deleteNode({
        ...call(context),
        path,
        recursive: true,
        t: deleteT.scopedT(locale).t,
      })
    ).success;
  const move = async (
    context: ToolExecutionContext,
    from: string,
    to: string,
  ): Promise<boolean> =>
    (
      await CortexMoveRepository.moveNode({
        ...call(context),
        from,
        to,
        t: moveT.scopedT(locale).t,
      })
    ).success;
  /** What the confirmation card stores once the user has approved. */
  const approve = async (
    changes: { path: string; action: "change" | "move" | "delete" }[],
  ): Promise<void> => {
    const result = CortexProposeRepository.approve({
      data: { changes: changes.map((entry) => ({ ...entry, what: "x" })) },
      locale,
      toolExecutionContext: run({ isConfirmedReExecution: true }),
      t: proposeT.scopedT(locale).t,
    });
    if (!result.success) {
      expect.unreachable(result.message);
    }
    await say(ChatMessageRole.TOOL, null, {
      toolCall: {
        toolCallId: crypto.randomUUID(),
        toolName: CORTEX_PROPOSE_ALIAS,
        args: {},
        result: result.data,
        isConfirmed: true,
      },
    });
  };

  beforeAll(async () => {
    const account = await createTestUser(`scope-${Date.now()}@example.com`);
    if (!account.success) {
      expect.unreachable(account.message);
    }
    user = account.data.user;
  }, TIMEOUT);
  afterAll(async () => {
    await deleteTestUser(user.id);
  }, TIMEOUT);

  beforeEach(async () => {
    await db.delete(cortexNodes).where(eq(cortexNodes.userId, user.id));
    const [thread] = await db
      .insert(chatThreads)
      .values({
        userId: user.id,
        title: "scope",
        rootFolderId: DefaultFolderId.PRIVATE,
        status: ThreadStatus.ACTIVE,
      })
      .returning({ id: chatThreads.id });
    threadId = thread.id;
    tip = null;
    const inPerson = {
      ...call(rootlessToolExecutionContext()),
      platform: Platform.NEXT_API,
      t: writeT.scopedT(locale).t,
    };
    for (const name of [
      ...MANY,
      "alpha",
      "bravo",
      "charlie",
      "old/delta",
      "old/echo",
    ]) {
      const made = await CortexWriteRepository.writeFile({
        ...inPerson,
        path: `${ROOT}/${name}.md`,
        content: name,
      });
      expect(made.success).toBe(true);
    }
    await say(ChatMessageRole.USER, "Tidy my notes");
  }, TIMEOUT);

  /** Change every file of MANY; how many went through. */
  const writeMany = async (context: ToolExecutionContext): Promise<number> =>
    (
      await Promise.all(MANY.map((name) => write(context, `${name}.md`)))
    ).filter(Boolean).length;
  const ONE = `${ROOT}/charlie.md`;

  it(
    "five unnamed files change without a question, a sixth one waits",
    async () => {
      const context = run();
      // Parallel calls count together.
      expect(await writeMany(context)).toBe(UNNAMED_CHANGES);
      expect(await write(context, "alpha.md")).toBe(false);
      // The same text again changes nothing.
      expect(await write(context, "alpha.md", "alpha")).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "deleting or moving asks from the first unnamed file on",
    async () => {
      expect(await remove(run(), ONE)).toBe(false);
      expect(await move(run(), ONE, `${ROOT}/moved.md`)).toBe(false);
      expect(await remove(run(), `${ROOT}/old`)).toBe(false);
      await say(ChatMessageRole.USER, "delete the folder scope-test/old");
      expect(await remove(run(), `${ROOT}/old`)).toBe(true);
      expect(await remove(run(), ONE)).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "new files, named files and pinned rules never ask",
    async () => {
      await say(ChatMessageRole.USER, "start with alpha.md and bravo");
      const context = run();
      expect(await writeMany(context)).toBe(UNNAMED_CHANGES);
      for (const name of ["new-1.md", "new-2.md", "new-1.md", "alpha.md"]) {
        expect(await write(context, name)).toBe(true);
      }
      expect(await write(context, "bravo.md")).toBe(true);
      expect(await write(context, "charlie.md")).toBe(false);
      expect(await remove(context, `${ROOT}/new-1.md`)).toBe(true);
      await db
        .update(cortexNodes)
        .set({ frontmatter: { pinned: true } })
        .where(eq(cortexNodes.path, `${ROOT}/old/delta.md`));
      expect(await write(context, "old/delta.md")).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "what the user approved goes through, for that action only",
    async () => {
      await approve([
        ...MANY.map((name) => ({
          path: `${ROOT}/${name}.md`,
          action: "change" as const,
        })),
        { path: `${ROOT}/old`, action: "delete" },
      ]);
      const context = run();
      expect(await writeMany(context)).toBe(MANY.length);
      expect(await remove(context, `${ROOT}/old`)).toBe(true);
      expect(await remove(context, `${ROOT}/${MANY[0] ?? ""}.md`)).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "nobody approves for the user",
    async () => {
      const own = CortexProposeRepository.approve({
        data: { changes: [{ path: ONE, action: "delete", what: "" }] },
        locale,
        toolExecutionContext: run(),
        t: proposeT.scopedT(locale).t,
      });
      expect(own.success).toBe(false);
      // A stored call the user did not confirm approves nothing.
      await say(ChatMessageRole.TOOL, null, {
        toolCall: {
          toolCallId: crypto.randomUUID(),
          toolName: CORTEX_PROPOSE_ALIAS,
          args: {},
          result: { approved: [{ path: ONE, action: "delete" }] },
          isConfirmed: false,
        },
      });
      expect(await remove(run(), ONE)).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "scheduled runs and the skills made for it do not ask",
    async () => {
      for (const context of [
        run({ headless: true }),
        run({ skillId: "thea-dreamer" }),
        run({ skillId: "hermes-autopilot" }),
      ]) {
        expect(await writeMany(context)).toBe(MANY.length);
      }
      expect(await remove(run({ skillId: "thea-dreamer" }), ONE)).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "an agent the chat started answers to the same user and shares the count",
    async () => {
      const chat = run();
      const helper = (): ToolExecutionContext =>
        run({
          headless: true,
          threadId: undefined,
          enclosingCall: {
            outer: { changeScope: cortexChangeScope(chat) ?? undefined },
          },
        });
      expect(await remove(helper(), ONE)).toBe(false);
      expect(await write(chat, "alpha.md")).toBe(true);
      expect(await writeMany(helper())).toBe(UNNAMED_CHANGES - 1);
      expect(await write(helper(), "bravo.md")).toBe(false);
      await say(ChatMessageRole.USER, "ok, remove charlie.md");
      const next = run();
      expect(
        await remove(
          run({
            headless: true,
            enclosingCall: {
              changeScope: cortexChangeScope(next) ?? undefined,
            },
          }),
          ONE,
        ),
      ).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "a call from another instance brings the answer of its chat",
    async () => {
      const chat = run();
      const remote = async (
        path: string,
        action: "change" | "delete",
      ): Promise<ToolExecutionContext> => ({
        ...rootlessToolExecutionContext(),
        callerFileWord: await fileWordFor(db, chat, [path], action),
      });
      expect(await remove(await remote(ONE, "delete"), ONE)).toBe(false);
      const done: boolean[] = [];
      for (const name of MANY) {
        const path = `${ROOT}/${name}.md`;
        done.push(await write(await remote(path, "change"), `${name}.md`));
      }
      expect(done.filter(Boolean)).toHaveLength(UNNAMED_CHANGES);
      // A new file needs no room.
      expect(
        await write(await remote(`${ROOT}/new.md`, "change"), "new.md"),
      ).toBe(true);
      await say(ChatMessageRole.USER, "remove charlie.md");
      expect((await fileWordFor(db, run(), [ONE], "delete"))?.named).toBe(true);
      // A chat that is copied here has the words itself.
      expect(
        await remove(
          {
            ...rootlessToolExecutionContext(),
            threadId,
            callerFileWord: { named: false, room: false },
          },
          ONE,
        ),
      ).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "a skill file counts like any other",
    async () => {
      const slug = `scope-${crypto.randomUUID().slice(0, 8)}`;
      await db.insert(customSkills).values({
        userId: user.id,
        slug,
        name: "Scope",
        tagline: "t",
        description: "d",
        icon: "shield",
        category: SkillCategory.ASSISTANT,
        ownershipType: SkillOwnershipType.USER,
        systemPrompt: "Help.",
      });
      const path = `/skills/${slug}.md`;
      expect(await remove(run(), path)).toBe(false);
      expect(await move(run(), path, `/skills/${slug}-b.md`)).toBe(false);
      await say(ChatMessageRole.USER, `delete my skill ${slug}`);
      expect(await remove(run(), path)).toBe(true);
    },
    TIMEOUT,
  );
});
