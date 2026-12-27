/**
 * A finding is text about one file (T-244): it goes with the file, moves with
 * the file and stops counting when the file changes. With the account goes
 * everything a chat kept about files and messages.
 */
import "server-only";

import { eq, sql } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStatus } from "../../chat/enum";
import { customSkills } from "../../skills/db";
import { SkillCategory, SkillOwnershipType } from "../../skills/enum";
import { chatFavorites } from "../../skills/favorites/db";
import deleteEndpoint from "../delete/definition";
import moveEndpoint from "../move/definition";
import readEndpoint from "../read/definition";
import { cortexRuleRecords } from "../rules/db";
import writeEndpoint from "../write/definition";
import { cortexAuditFindings, cortexAudits } from "./db";
import auditEndpoint, { type CortexAuditResponseOutput } from "./definition";

const FOLDER = "/documents/findings";
const TIMEOUT = 60_000;
let user: JwtPrivatePayloadType;
let owner: JwtPrivatePayloadType;
let deleted = false;
const threadId = crypto.randomUUID();
let context: ToolExecutionContext;

const write = async (path: string, content: string): Promise<void> => {
  const result = await sendTestRequest({
    endpoint: writeEndpoint.POST,
    data: { path, content, createParents: true },
    user,
    toolExecutionContext: undefined,
  });
  expect(result.success, result.message).toBe(true);
};
const read = async (path: string): Promise<void> => {
  const result = await sendTestRequest({
    endpoint: readEndpoint.GET,
    data: { path },
    user,
    platform: Platform.AI,
    toolExecutionContext: context,
  });
  expect(result.success, result.message).toBe(true);
};
const remove = async (path: string): Promise<void> => {
  const result = await sendTestRequest({
    endpoint: deleteEndpoint.DELETE,
    data: { path, recursive: true },
    user,
    toolExecutionContext: undefined,
  });
  expect(result.success, result.message).toBe(true);
};
const audit = async (
  paths: string[] = [],
): Promise<CortexAuditResponseOutput> => {
  const result = await sendTestRequest({
    endpoint: auditEndpoint.POST,
    data: {
      path: FOLDER,
      findings: paths.map((path) => ({
        path,
        status: "finding" as const,
        finding: `about ${path}`,
      })),
    },
    user,
    platform: Platform.AI,
    toolExecutionContext: context,
  });
  if (!result.success) {
    expect.unreachable(result.message);
  }
  return result.data;
};
const kept = async (): Promise<string[]> =>
  (
    await db
      .select({ path: cortexAuditFindings.path })
      .from(cortexAuditFindings)
      .where(eq(cortexAuditFindings.userId, user.id))
      .orderBy(cortexAuditFindings.path)
  ).map(({ path }) => path);

beforeAll(async () => {
  const created = await createTestUser(`findings-${Date.now()}@example.com`);
  if (!created.success) {
    expect.unreachable(created.message);
  }
  user = created.data.user;
  const other = await createTestUser(`findings-o-${Date.now()}@example.com`);
  if (!other.success) {
    expect.unreachable(other.message);
  }
  owner = other.data.user;
  await db.insert(chatThreads).values({
    id: threadId,
    userId: user.id,
    leadId: user.leadId,
    title: "Findings",
    rootFolderId: DefaultFolderId.PRIVATE,
    status: ThreadStatus.ACTIVE,
  });
  context = {
    ...rootlessToolExecutionContext(),
    rootFolderId: DefaultFolderId.PRIVATE,
    threadId,
    cortexLedger: {
      branchTipId: null,
      resultCharLimit: 8_000,
      files: new Map(),
      changes: new Set(),
    },
  };
}, TIMEOUT);

afterAll(async () => {
  await deleteTestUser(owner.id);
  if (!deleted) {
    await deleteTestUser(user.id);
  }
}, TIMEOUT);

describe("findings of a check", () => {
  const paths = ["a.md", "b.md", "sub/c.md", "sub/d.md"].map(
    (name) => `${FOLDER}/${name}`,
  );

  it(
    "stop counting when the file changes, also once it was read again",
    async () => {
      for (const path of paths) {
        await write(path, `# ${path}`);
        await read(path);
      }
      expect(await audit(paths)).toMatchObject({
        complete: true,
        filesDone: 4,
      });
      await write(`${FOLDER}/a.md`, "# other text");
      expect(await audit()).toMatchObject({ complete: false, filesDone: 3 });
      await read(`${FOLDER}/a.md`);
      expect(await audit()).toMatchObject({
        filesDone: 3,
        toCheck: [{ path: `${FOLDER}/a.md`, read: true }],
      });
      expect(await audit([`${FOLDER}/a.md`])).toMatchObject({ complete: true });
    },
    TIMEOUT,
  );

  it(
    "move with the folder of the file, up to date or not",
    async () => {
      await write(`${FOLDER}/sub/d.md`, "# changed before the move");
      const moved = await sendTestRequest({
        endpoint: moveEndpoint.POST,
        data: { from: `${FOLDER}/sub`, to: `${FOLDER}/moved` },
        user,
        toolExecutionContext: undefined,
      });
      expect(moved.success, moved.message).toBe(true);
      expect(await kept()).toEqual([
        `${FOLDER}/a.md`,
        `${FOLDER}/b.md`,
        `${FOLDER}/moved/c.md`,
        `${FOLDER}/moved/d.md`,
      ]);
      expect(await audit()).toMatchObject({
        filesDone: 3,
        toCheck: [{ path: `${FOLDER}/moved/d.md` }],
      });
    },
    TIMEOUT,
  );

  it(
    "go with the file and with its folder",
    async () => {
      await remove(`${FOLDER}/b.md`);
      expect(await kept()).not.toContain(`${FOLDER}/b.md`);
      await remove(`${FOLDER}/moved`);
      expect(await kept()).toEqual([`${FOLDER}/a.md`]);
    },
    TIMEOUT,
  );

  it(
    "go with a favorite, a skill and a task, which have no file row",
    async () => {
      const [check] = await db
        .select({ id: cortexAudits.id })
        .from(cortexAudits)
        .where(eq(cortexAudits.userId, user.id));
      const favorite = async (
        slug: string,
        skillId: string,
      ): Promise<string> => {
        const [row] = await db
          .insert(chatFavorites)
          .values({ userId: user.id, skillId, slug, position: 0 })
          .returning({ id: chatFavorites.id });
        return row?.id ?? expect.unreachable("no favorite");
      };
      const find = async (...found: string[]): Promise<void> => {
        await db.insert(cortexAuditFindings).values(
          found.map((path) => ({
            auditId: check?.id ?? expect.unreachable("no audit"),
            userId: user.id,
            path,
            finding: `about ${path}`,
            checkedAt: new Date(),
          })),
        );
      };
      const renamed = await favorite("findings-old", "thea");
      const deletedOne = await favorite("findings-mine", "thea");
      await favorite("thea", "thea");
      await find(
        "/favorites/findings-old",
        "/favorites/findings-mine",
        "/favorites/thea",
      );
      await db
        .update(chatFavorites)
        .set({ slug: "findings-new" })
        .where(eq(chatFavorites.id, renamed));
      await db.delete(chatFavorites).where(eq(chatFavorites.id, deletedOne));
      // The other favorite of the same skill keeps its own.
      expect(await kept()).toEqual([`${FOLDER}/a.md`, "/favorites/thea"]);

      // Another account's skill is listed while this one has a favorite of it.
      const [skill] = await db
        .insert(customSkills)
        .values({
          userId: owner.id,
          slug: `findings-${threadId}`,
          name: "Findings",
          description: "x",
          tagline: "x",
          icon: "sparkles",
          category: SkillCategory.ASSISTANT,
          ownershipType: SkillOwnershipType.PUBLIC,
        })
        .returning({ id: customSkills.id, slug: customSkills.slug });
      if (!skill) {
        expect.unreachable("no skill");
      }
      const file = `/skills/${skill.slug}__default`;
      const first = await favorite("findings-skill-1", skill.id);
      const second = await favorite("findings-skill-2", skill.id);
      await find(file);
      await db.delete(chatFavorites).where(eq(chatFavorites.id, first));
      expect(await kept()).toContain(file);
      await db.delete(chatFavorites).where(eq(chatFavorites.id, second));
      expect(await kept()).not.toContain(file);
      await find(file);
      await db.delete(customSkills).where(eq(customSkills.id, skill.id));
      expect(await kept()).not.toContain(file);

      const taskId = `findings-${threadId}`;
      await db.insert(cronTasks).values({
        id: taskId,
        shortId: taskId,
        routeId: "findings",
        displayName: "Findings",
        category: TaskCategory.SYSTEM,
        priority: CronTaskPriority.LOW,
        schedule: "0 0 1 1 *",
        enabled: false,
        userId: user.id,
      });
      await find(`/tasks/${taskId}`);
      await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
      expect(await kept()).toEqual([`${FOLDER}/a.md`, "/favorites/thea"]);
    },
    TIMEOUT,
  );

  it(
    "go with the account, and so do the rule record and the summaries",
    async () => {
      await db.insert(cortexRuleRecords).values({
        userId: user.id,
        threadId,
        rules: [],
      });
      await db.insert(chatMessages).values({
        threadId,
        role: ChatMessageRole.ASSISTANT,
        content: "summary",
        metadata: { isCompacting: true, compactedUserMessageIds: [] },
        authorId: user.id,
        isAI: true,
      });
      const left = async (): Promise<number[]> => {
        const { rows } = await db.execute<{ n: string }>(sql`
          SELECT count(*) AS n FROM cortex_audits WHERE thread_id = ${threadId}
          UNION ALL SELECT count(*) FROM cortex_audit_findings WHERE user_id = ${user.id}
          UNION ALL SELECT count(*) FROM cortex_rule_records WHERE thread_id = ${threadId}
          UNION ALL SELECT count(*) FROM chat_messages WHERE thread_id = ${threadId}`);
        return rows.map(({ n }) => Number(n));
      };
      expect(await left()).toEqual([1, 2, 1, 1]);
      await deleteTestUser(user.id);
      deleted = true;
      expect(await left()).toEqual([0, 0, 0, 0]);
    },
    TIMEOUT,
  );
});
