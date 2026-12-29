/**
 * Task activity log
 * Who acted (a person or an agent), the log line it leaves, and the person
 * and agent activity stamps that drive the "New from people" inbox.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { isAgentPlatform, Platform } from "next-vibe/platforms/platforms";

import { projectTaskActivities, projectTasks } from "../../db";
import type { ProjectTaskStatusDB, TaskActivityKindValue } from "../../enum";

type Writer = Pick<typeof db, "insert" | "update">;

/** The login that made the change and, when an agent acted, its name. */
export interface TaskActor {
  userId: string;
  agent: string | null;
}

const PLATFORM_AGENT: Partial<Record<Platform, string>> = {
  [Platform.AI]: "AI",
  [Platform.MCP]: "MCP",
  [Platform.CRON]: "Cron",
};

/** Revisions must advance even when two writes acquire the row within one millisecond. */
export function nextTaskRevision(previous: Date): Date {
  return new Date(Math.max(Date.now(), previous.getTime() + 1));
}

/**
 * The actor of a request: the named agent, else the AI, MCP or cron caller,
 * else the person behind the login.
 */
export function taskActor(
  userId: string,
  agent: string | undefined,
  platform: Platform,
): TaskActor {
  const named = agent?.trim();
  if (named) {
    return { userId, agent: named.slice(0, 120) };
  }
  return {
    userId,
    agent: isAgentPlatform(platform)
      ? (PLATFORM_AGENT[platform] ?? null)
      : null,
  };
}

/** Stamps of the task row for an action by this actor. */
export function actorStamps(
  actor: TaskActor,
  at: Date,
): {
  updatedByUserId: string;
  updatedByAgent: string | null;
  lastPersonActivityAt?: Date;
  lastAgentActivityAt?: Date;
} {
  return {
    updatedByUserId: actor.userId,
    updatedByAgent: actor.agent,
    ...(actor.agent
      ? { lastAgentActivityAt: at }
      : { lastPersonActivityAt: at }),
  };
}

export interface TaskActivityInput {
  companyId: string;
  taskId: string;
  kind: typeof TaskActivityKindValue;
  actor: TaskActor;
  body?: string | null;
  fromStatus?: (typeof ProjectTaskStatusDB)[number] | null;
  toStatus?: (typeof ProjectTaskStatusDB)[number] | null;
  changedFields?: string[];
  at: Date;
}

/** Writes one log line and stamps the task with the actor's activity. */
export async function recordTaskActivity(
  writer: Writer,
  input: TaskActivityInput,
): Promise<string | undefined> {
  const [row] = await writer
    .insert(projectTaskActivities)
    .values({
      companyId: input.companyId,
      taskId: input.taskId,
      kind: input.kind,
      body: input.body ?? null,
      fromStatus: input.fromStatus ?? null,
      toStatus: input.toStatus ?? null,
      changedFields: input.changedFields ?? [],
      authorUserId: input.actor.userId,
      authorAgent: input.actor.agent,
      createdAt: input.at,
    })
    .returning({ id: projectTaskActivities.id });
  await writer
    .update(projectTasks)
    .set(actorStamps(input.actor, input.at))
    .where(eq(projectTasks.id, input.taskId));
  return row?.id;
}
