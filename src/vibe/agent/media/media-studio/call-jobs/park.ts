/** The parked resume task of a chat media job, and what others ask about it. */

import "server-only";

import { and, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { PARKED_RESUME_TASK_PREFIX } from "next-vibe/execute-tool/repository/task-id";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { CronTasksRepository } from "next-vibe/tasks/cron/repository";
import { CronTaskStatus } from "next-vibe/tasks/enum";

import { IMAGE_GEN_ALIAS } from "../../image-generation/constants";
import { UPSCALE_IMAGE_ALIAS } from "../../image-upscale/constants";
import { MUSIC_GEN_ALIAS } from "../../music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "../../sound-effects/constants";
import { VIDEO_GEN_ALIAS } from "../../video-generation/constants";
import { VIDEO_UPSCALE_ALIAS } from "../../video-upscale/pricing";
import type { MediaJobKind } from "../recover-job/retrieve";
import { mediaCallJobs } from "./db";

const MEDIA_CALL_PREFIX = "media-";

/** Tool that orders each kind; also its name in the ledger. */
export const MEDIA_KIND_ALIAS: Record<MediaJobKind, string> = {
  image: IMAGE_GEN_ALIAS,
  video: VIDEO_GEN_ALIAS,
  music: MUSIC_GEN_ALIAS,
  sound: SOUND_EFFECT_ALIAS,
};

/** Tools whose result is the file a provider makes for money. */
export const MEDIA_TOOL_NAMES: ReadonlySet<string> = new Set([
  ...Object.values(MEDIA_KIND_ALIAS),
  UPSCALE_IMAGE_ALIAS,
  VIDEO_UPSCALE_ALIAS,
]);

export function mediaCallTaskId(jobId: string): string {
  return `${MEDIA_CALL_PREFIX}${jobId}`;
}

/** The job behind an announced task id, null for every other task. */
export function mediaCallJobId(taskId: string): string | null {
  return taskId.startsWith(MEDIA_CALL_PREFIX)
    ? taskId.slice(MEDIA_CALL_PREFIX.length)
    : null;
}

/**
 * End the parked call with this result, without waking the thread. False when
 * a Stop or another process ended it first.
 */
export function closeMediaCall(
  taskId: string,
  status: "completed" | "failed",
): Promise<boolean> {
  return CronTasksRepository.settleParkedWithoutFiring(
    `${PARKED_RESUME_TASK_PREFIX}${taskId}`,
    { wakeUpStatus: status },
    "wakeUpStatus",
    status === "completed" ? CronTaskStatus.COMPLETED : CronTaskStatus.FAILED,
  );
}

/**
 * The turn of this call was stopped, its provider goes on. Whoever ends the
 * parked call then writes the file onto its message and wakes nobody
 * (RevivalRepository.resume). False when the call is already over.
 */
export async function keepMediaCallAfterStop(
  taskId: string,
  transaction?: DbTransaction,
): Promise<boolean> {
  const kept = await (transaction ?? db)
    .update(cronTasks)
    .set({
      taskInput: sql`${cronTasks.taskInput} || '{"turnStopped":true}'::jsonb`,
    })
    .where(
      and(
        eq(cronTasks.id, `${PARKED_RESUME_TASK_PREFIX}${taskId}`),
        sql`${cronTasks.taskInput}->>'wakeUpStatus' IS NULL`,
      ),
    )
    .returning({ id: cronTasks.id });
  return kept.length > 0;
}

/** The thread's turn ended, but its answer still waits for a provider's job. */
export async function waitsForMediaJob(
  threadId: string,
  runId?: string,
): Promise<boolean> {
  const [open] = await db
    .select({ id: mediaCallJobs.id })
    .from(mediaCallJobs)
    .innerJoin(
      cronTasks,
      eq(
        cronTasks.id,
        sql`${`${PARKED_RESUME_TASK_PREFIX}${MEDIA_CALL_PREFIX}`} || ${mediaCallJobs.id}::text`,
      ),
    )
    .where(
      and(
        eq(mediaCallJobs.threadId, threadId),
        runId === undefined ? undefined : eq(mediaCallJobs.runId, runId),
        isNull(mediaCallJobs.settledAt),
        isNull(mediaCallJobs.backgroundTaskId),
        isNotNull(mediaCallJobs.handedOverAt),
        sql`${cronTasks.taskInput}->>'wakeUpStatus' IS NULL`,
        sql`${cronTasks.taskInput}->>'turnStopped' IS NULL`,
      ),
    )
    .limit(1);
  if (open) {
    return true;
  }
  const [peer] = await db
    .select({ id: cronTasks.id })
    .from(cronTasks)
    .where(
      and(
        sql`${cronTasks.taskInput}->>'threadId' = ${threadId}`,
        sql`${cronTasks.taskInput}->>'callbackMode' IN (${CallbackMode.WAIT}, ${CallbackMode.END_LOOP})`,
        sql`${cronTasks.taskInput}#>>'{mediaPeer,receiptId}' IS NOT NULL`,
        sql`${cronTasks.taskInput}->>'wakeUpStatus' IS NULL`,
        sql`${cronTasks.taskInput}->>'turnStopped' IS NULL`,
        runId === undefined
          ? undefined
          : sql`${cronTasks.taskInput}#>>'{mediaPeer,runId}' = ${runId}`,
      ),
    )
    .limit(1);
  return peer !== undefined;
}
