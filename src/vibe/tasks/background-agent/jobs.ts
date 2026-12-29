import "server-only";

import { spawn } from "node:child_process";

import { and, asc, eq, lt, or } from "drizzle-orm";
import { trackActiveRun } from "next-vibe/agent/ai-stream/repository/run-state/active-loops";
import { ownedBackgroundThread } from "next-vibe/agent/ai-stream/run/scheduling/ownership";
import { STALE_RUN_LOCAL_THRESHOLD_MINUTES } from "next-vibe/agent/ai-stream/stale-runs/constants";
import { chatThreads } from "next-vibe/agent/chat/db";
import { persistRunHeartbeat } from "next-vibe/core/run-liveness";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CronTaskStatus } from "../enum";
import { BACKGROUND_AGENT_JOB } from "./constants";
import { backgroundAgentDeliveries, backgroundAgentJobs } from "./db";

type Job = typeof backgroundAgentJobs.$inferSelect;
type JobStatus = typeof CronTaskStatus.COMPLETED | typeof CronTaskStatus.FAILED;

export async function runRegisteredBackgroundJob(
  kind: Job["kind"],
): Promise<JobStatus> {
  if (kind !== BACKGROUND_AGENT_JOB) {
    return CronTaskStatus.FAILED;
  }
  // The target and argv are host-owned. A request provides only the registered job ID.
  return await new Promise((resolve) => {
    const child = spawn(
      "bun",
      [
        "--no-env-file",
        "test",
        "--bail",
        "--isolate",
        "src/vibe/tasks/cron-formatter.test.ts",
      ],
      {
        shell: false,
        stdio: "ignore",
        env: {
          PATH: process.env["PATH"],
          NODE_ENV: "test",
          DATABASE_URL: "file:/tmp/next-vibe-background-agent-test",
          HERMES_DATABASE_URL: "file:/tmp/next-vibe-background-agent-test",
          NEXT_PUBLIC_APP_URL: "http://127.0.0.1",
        },
      },
    );
    child.once("error", () => {
      resolve(CronTaskStatus.FAILED);
    });
    child.once("close", (code) => {
      resolve(code === 0 ? CronTaskStatus.COMPLETED : CronTaskStatus.FAILED);
    });
  });
}

/** Terminal result and wake-up receipt become visible together. A delayed or
 * repeated completion from a replaced worker has no effect. */
export async function finishBackgroundJob(
  executionId: string,
  claimId: string,
  status: JobStatus,
): Promise<boolean> {
  const completedAt = new Date();
  return await db.transaction(async (tx) => {
    const [job] = await tx
      .update(backgroundAgentJobs)
      .set({
        status,
        completedAt,
        claimId: null,
        heartbeatAt: null,
      })
      .where(
        and(
          eq(backgroundAgentJobs.id, executionId),
          eq(backgroundAgentJobs.status, CronTaskStatus.RUNNING),
          eq(backgroundAgentJobs.claimId, claimId),
        ),
      )
      .returning();
    if (!job) {
      return false;
    }
    await tx
      .insert(backgroundAgentDeliveries)
      .values({
        instanceId: job.instanceId,
        ownerId: job.ownerId,
        threadId: job.threadId,
        jobId: job.id,
        // A bounded machine-readable receipt. Raw process output stays outside chat.
        content: JSON.stringify({
          event: "background-job-completed",
          job: job.kind,
          executionId: job.id,
          status: status === CronTaskStatus.COMPLETED ? "completed" : "failed",
          completedAt: completedAt.toISOString(),
        }),
      })
      .onConflictDoNothing({ target: backgroundAgentDeliveries.jobId });
    return true;
  });
}

/** Claim a single registered job per pulse. Liveness uses the existing stream
 * heartbeat cadence and stale-owner grace period, independent of job runtime. */
export async function runNextBackgroundJob(
  instanceId: string,
  logger: EndpointLogger,
  execute = runRegisteredBackgroundJob,
  shouldSkipClaim?: () => boolean,
): Promise<boolean> {
  const now = new Date();
  const staleBefore = new Date(
    now.getTime() - STALE_RUN_LOCAL_THRESHOLD_MINUTES * 60_000,
  );
  const claimId = crypto.randomUUID();
  const job = await db.transaction(async (tx) => {
    const [candidate] = await tx
      .select({ job: backgroundAgentJobs })
      .from(backgroundAgentJobs)
      .innerJoin(
        chatThreads,
        ownedBackgroundThread(
          backgroundAgentJobs.threadId,
          backgroundAgentJobs.ownerId,
        ),
      )
      .where(
        and(
          eq(backgroundAgentJobs.instanceId, instanceId),
          or(
            eq(backgroundAgentJobs.status, CronTaskStatus.PENDING),
            and(
              eq(backgroundAgentJobs.status, CronTaskStatus.RUNNING),
              lt(backgroundAgentJobs.heartbeatAt, staleBefore),
            ),
          ),
        ),
      )
      .orderBy(asc(backgroundAgentJobs.createdAt), asc(backgroundAgentJobs.id))
      .limit(1)
      .for("update", { of: backgroundAgentJobs, skipLocked: true });
    if (!candidate || shouldSkipClaim?.()) {
      return null;
    }
    await tx
      .update(backgroundAgentJobs)
      .set({
        status: CronTaskStatus.RUNNING,
        claimId,
        heartbeatAt: now,
      })
      .where(eq(backgroundAgentJobs.id, candidate.job.id));
    return candidate.job;
  });
  if (!job) {
    return false;
  }

  const stopHeartbeat = persistRunHeartbeat(
    async (at) => {
      await db
        .update(backgroundAgentJobs)
        .set({ heartbeatAt: at })
        .where(
          and(
            eq(backgroundAgentJobs.id, job.id),
            eq(backgroundAgentJobs.claimId, claimId),
          ),
        );
    },
    (error) => {
      logger.error("[Background Agent] Job heartbeat failed", {
        executionId: job.id,
        error: parseError(error).message,
      });
    },
  );
  try {
    await trackActiveRun(
      { id: claimId, kind: "headless", threadId: job.threadId },
      async () => {
        const status = await execute(job.kind);
        await finishBackgroundJob(job.id, claimId, status);
      },
    );
  } finally {
    stopHeartbeat();
  }
  return true;
}
