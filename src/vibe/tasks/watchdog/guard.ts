/**
 * Task Guard
 *
 * The hot-path half of the watchdog: records every billed step of a background
 * task in the spend ledger and checks run limits and budget caps. Between
 * model requests it also checks completed usage that will settle at turn end.
 *
 * Also owns incident recording (shared with the sweep and the retry loop).
 * Every incident is logged with logger.error: that is the alerting path - it
 * lands in error_logs and shows up in the Error Monitor like any production
 * error.
 */

import "server-only";

import { and, eq, gte, inArray, isNull, max, or, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  failInline,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AbortReason } from "../../agent/ai-stream/repository/run-state/constants";
import { chatMessages } from "../../agent/chat/db";
import { cronTasks } from "../cron/db";
import { maxDurationFor, TASK_WATCHDOG_CONFIG } from "./config";
import {
  type IncidentMetadata,
  taskBudgetCaps,
  type TaskIncidentRow,
  taskIncidents,
  taskSpendLedger,
} from "./db";
import {
  SpendKind,
  type SpendKindValue,
  TaskIncidentType,
  type TaskIncidentTypeValue,
} from "./enum";
import {
  clearInFlightModelSpend,
  noteInFlightModelSpend,
  otherInFlightModelSpend,
} from "./in-flight-model-spend";
import {
  type BudgetCap,
  creditsLeft,
  evaluateBudget,
  evaluateRunLimits,
  resolveApplicableCaps,
} from "./policy";

export type GuardVerdict =
  | { ok: true }
  | {
      ok: false;
      /** BUDGET_EXCEEDED for caps, TASK_WATCHDOG for loop / duration ceilings */
      abortReason: AbortReason.BUDGET_EXCEEDED | AbortReason.TASK_WATCHDOG;
      incidentType: typeof TaskIncidentTypeValue;
      reason: string;
    };

export interface RunStats {
  turns: number;
  toolCalls: number;
  /** Credits spent by this task in the current run */
  spend: number;
}

type GuardCheckPhase =
  | "preflight"
  | "before-model-dispatch"
  | "after-billed-step"
  | "sweep";

type BilledStep = {
  taskId: string;
  threadId: string | null;
  kind: typeof SpendKindValue;
  amount: number;
};

function guardEvaluationFailed(): GuardVerdict {
  return {
    ok: false,
    abortReason: AbortReason.TASK_WATCHDOG,
    incidentType: TaskIncidentType.WATCHDOG_CANCEL,
    reason: "Task guard could not evaluate limits",
  };
}

declare global {
  var __vibeUnrecordedTaskSteps: Map<string, BilledStep[]> | undefined;
}

/** Billed steps the ledger did not take yet, per task, in this process. */
function unrecordedSteps(): Map<string, BilledStep[]> {
  globalThis.__vibeUnrecordedTaskSteps ??= new Map();
  return globalThis.__vibeUnrecordedTaskSteps;
}

function keepUnrecordedStep(step: BilledStep): void {
  const kept = unrecordedSteps().get(step.taskId) ?? [];
  unrecordedSteps().set(step.taskId, [...kept, step]);
}

function takeUnrecordedSteps(taskId: string): BilledStep[] {
  const kept = unrecordedSteps().get(taskId) ?? [];
  unrecordedSteps().delete(taskId);
  return kept;
}

/** Start of the current UTC day. */
export function utcDayStart(now: Date): Date {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
}

/** First goal:<name> tag on a task, or null. */
export function goalFromTags(tags: readonly string[]): string | null {
  const prefix = TASK_WATCHDOG_CONFIG.goalTagPrefix;
  const tag = tags.find(
    (t) => t.startsWith(prefix) && t.length > prefix.length,
  );
  return tag ? tag.slice(prefix.length) : null;
}

export class TaskGuard {
  // ─── Incidents ────────────────────────────────────────────────────────────

  /**
   * Open an incident and log it at error level (alerting path). Several
   * enforcement checks can observe the same run crossing its limit.
   */
  static async recordIncident(
    params: {
      taskId: string;
      taskName: string;
      type: typeof TaskIncidentTypeValue;
      reason: string;
      metadata?: IncidentMetadata;
      runStartedAt?: Date | null;
    },
    logger: EndpointLogger,
  ): Promise<ResponseType<TaskIncidentRow | null>> {
    const runStartedAt = params.runStartedAt?.toISOString();
    const metadata = {
      ...params.metadata,
      ...(runStartedAt && { runStartedAt }),
    };
    try {
      const row = await db.transaction(async (tx) => {
        const key = JSON.stringify([params.taskId, params.type]);
        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtextextended(${key}, 0))`,
        );
        const [open] = await tx
          .select({ id: taskIncidents.id })
          .from(taskIncidents)
          .where(
            and(
              eq(taskIncidents.taskId, params.taskId),
              eq(taskIncidents.type, params.type),
              params.runStartedAt
                ? or(
                    sql`${taskIncidents.metadata}->>'runStartedAt' = ${runStartedAt}`,
                    and(
                      sql`${taskIncidents.metadata}->>'runStartedAt' is null`,
                      gte(taskIncidents.createdAt, params.runStartedAt),
                    ),
                  )
                : and(
                    isNull(taskIncidents.resolvedAt),
                    gte(
                      taskIncidents.createdAt,
                      new Date(Date.now() - 60 * 60 * 1000),
                    ),
                  ),
            ),
          )
          .limit(1);
        if (open) {
          return null;
        }
        const [incident] = await tx
          .insert(taskIncidents)
          .values({
            taskId: params.taskId,
            taskName: params.taskName,
            type: params.type,
            reason: params.reason,
            metadata,
          })
          .returning();
        return incident ?? null;
      });
      if (row || !params.runStartedAt) {
        logger.error(
          `[TaskWatchdog] ${params.type.split(".").pop() ?? params.type}: ${params.reason}`,
          {
            taskId: params.taskId,
            taskName: params.taskName,
            incidentType: params.type,
            ...metadata,
          },
        );
      }
      return success(row);
    } catch (error) {
      logger.error("[TaskWatchdog] Failed to persist incident", {
        error: parseError(error).message,
        taskId: params.taskId,
        incidentType: params.type,
        reason: params.reason,
      });
      return failInline({
        message: "Failed to persist task incident",
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  // ─── Spend ledger ─────────────────────────────────────────────────────────

  static async recordSpend(
    params: {
      taskId: string;
      goal: string | null;
      threadId: string | null;
      kind: typeof SpendKindValue;
      amount: number;
    },
    logger: EndpointLogger,
  ): Promise<ResponseType<null>> {
    try {
      await db.insert(taskSpendLedger).values({
        taskId: params.taskId,
        goal: params.goal,
        threadId: params.threadId,
        kind: params.kind,
        amount: params.amount,
      });
      return success(null);
    } catch (error) {
      logger.error("[TaskWatchdog] Failed to record spend", {
        error: parseError(error).message,
        taskId: params.taskId,
      });
      return failInline({
        message: "Failed to record task spend",
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  /** Turns / tool calls / spend of one task since `since`. */
  static async runStats(
    taskId: string,
    since: Date,
  ): Promise<RunStats & { lastBilledAt: Date | null }> {
    const [row] = await db
      .select({
        turns: sql<number>`count(*) filter (where ${taskSpendLedger.kind} = ${SpendKind.MODEL})::int`,
        toolCalls: sql<number>`count(*) filter (where ${taskSpendLedger.kind} = ${SpendKind.TOOL})::int`,
        spend: sql<number>`coalesce(sum(${taskSpendLedger.amount}), 0)::float8`,
        lastBilledAt: max(taskSpendLedger.createdAt),
      })
      .from(taskSpendLedger)
      .where(
        and(
          eq(taskSpendLedger.taskId, taskId),
          gte(taskSpendLedger.createdAt, since),
        ),
      );
    return {
      turns: row?.turns ?? 0,
      toolCalls: row?.toolCalls ?? 0,
      spend: row?.spend ?? 0,
      lastBilledAt: row?.lastBilledAt ?? null,
    };
  }

  static async daySpend(now: Date): Promise<number> {
    const [row] = await db
      .select({
        spend: sql<number>`coalesce(sum(${taskSpendLedger.amount}), 0)::float8`,
      })
      .from(taskSpendLedger)
      .where(
        and(
          gte(taskSpendLedger.createdAt, utcDayStart(now)),
          sql`${taskSpendLedger.goal} is distinct from ${TASK_WATCHDOG_CONFIG.movedFromChatGoal}`,
          sql`${taskSpendLedger.goal} is distinct from ${TASK_WATCHDOG_CONFIG.chatHelperGoal}`,
        ),
      );
    return row?.spend ?? 0;
  }

  static async goalSpend(goal: string, now: Date): Promise<number> {
    const [row] = await db
      .select({
        spend: sql<number>`coalesce(sum(${taskSpendLedger.amount}), 0)::float8`,
      })
      .from(taskSpendLedger)
      .where(
        and(
          eq(taskSpendLedger.goal, goal),
          gte(taskSpendLedger.createdAt, utcDayStart(now)),
        ),
      );
    return row?.spend ?? 0;
  }

  /** Enabled cap rows. */
  static async loadCaps(): Promise<BudgetCap[]> {
    const rows = await db
      .select({
        scope: taskBudgetCaps.scope,
        key: taskBudgetCaps.key,
        maxCredits: taskBudgetCaps.maxCredits,
      })
      .from(taskBudgetCaps)
      .where(eq(taskBudgetCaps.enabled, true));
    return rows;
  }

  /** Credits a run may still spend before one of its caps stops it. */
  static async creditsLeft(taskId: string, now: Date): Promise<number> {
    const [task] = await db
      .select({ tags: cronTasks.tags, runStartedAt: cronTasks.runStartedAt })
      .from(cronTasks)
      .where(eq(cronTasks.id, taskId))
      .limit(1);
    const goal = task ? goalFromTags(task.tags) : null;
    const [stats, day, goalSpent, caps] = await Promise.all([
      TaskGuard.runStats(taskId, task?.runStartedAt ?? utcDayStart(now)),
      TaskGuard.daySpend(now),
      goal === null ? null : TaskGuard.goalSpend(goal, now),
      TaskGuard.loadCaps(),
    ]);
    return creditsLeft(resolveApplicableCaps(caps, taskId, goal), {
      task: stats.spend,
      day,
      goal: goalSpent,
    });
  }

  // ─── The check ────────────────────────────────────────────────────────────

  /**
   * Check a task against its run limits and every applicable cap.
   * Pure read + (on breach) one incident. `since` defaults to the task's
   * current run start.
   */
  static async check(
    taskId: string,
    logger: EndpointLogger,
    now: Date = new Date(),
    checkPhase: GuardCheckPhase = "preflight",
  ): Promise<GuardVerdict> {
    return TaskGuard.evaluate(taskId, logger, now, checkPhase);
  }

  /** Check accrued turn model usage against the ledger without recording a debit. */
  static async beforeModelDispatch(
    params: {
      taskId: string;
      accruedModelCredits: number;
      /** The turn's thread: its accrual is shared with the task's other turns. */
      threadId: string;
      /** The least the prepared step can cost (its prompt alone). */
      nextStepMinCredits?: number;
    },
    logger: EndpointLogger,
  ): Promise<GuardVerdict> {
    const { taskId, accruedModelCredits, threadId, nextStepMinCredits } =
      params;
    if (!Number.isFinite(accruedModelCredits) || accruedModelCredits < 0) {
      logger.error("[TaskWatchdog] Invalid accrued model spend", {
        taskId,
        accruedModelCredits,
      });
      return guardEvaluationFailed();
    }
    return TaskGuard.evaluate(
      taskId,
      logger,
      new Date(),
      "before-model-dispatch",
      { accruedModelCredits, threadId, nextStepMinCredits },
    );
  }

  /** The turn ended: its unsettled credits no longer count for other turns. */
  static endModelAccrual(taskId: string, threadId: string): void {
    clearInFlightModelSpend(taskId, threadId);
  }

  private static async evaluate(
    taskId: string,
    logger: EndpointLogger,
    now: Date,
    checkPhase: GuardCheckPhase,
    {
      billedStep,
      accruedModelCredits = 0,
      threadId,
      nextStepMinCredits = 0,
    }: {
      billedStep?: BilledStep;
      accruedModelCredits?: number;
      /** Set by the dispatch check: the turn whose accrual this is. */
      threadId?: string;
      nextStepMinCredits?: number;
    } = {},
  ): Promise<GuardVerdict> {
    let stepHandled = false;
    try {
      const [task] = await db
        .select({
          routeId: cronTasks.routeId,
          tags: cronTasks.tags,
          timeout: cronTasks.timeout,
          runStartedAt: cronTasks.runStartedAt,
        })
        .from(cronTasks)
        .where(eq(cronTasks.id, taskId))
        .limit(1);
      const taskName = task?.routeId ?? taskId;
      const goal = task ? goalFromTags(task.tags) : null;
      const movedFromChat = goal === TASK_WATCHDOG_CONFIG.movedFromChatGoal;
      const chatHelper = goal === TASK_WATCHDOG_CONFIG.chatHelperGoal;
      const since = task?.runStartedAt ?? utcDayStart(now);
      for (const step of takeUnrecordedSteps(taskId)) {
        if (!(await TaskGuard.recordSpend({ ...step, goal }, logger)).success) {
          keepUnrecordedStep(step);
        }
      }
      if (billedStep) {
        stepHandled = true;
        const recorded = await TaskGuard.recordSpend(
          { ...billedStep, goal },
          logger,
        );
        if (!recorded.success) {
          // The debit has already posted. Keep the step and write it with the
          // task's next one, so a short outage loses neither work nor count.
          keepUnrecordedStep(billedStep);
          return { ok: true };
        }
        if (billedStep.kind === SpendKind.MODEL && billedStep.threadId) {
          // The turn's model credits are in the ledger now.
          clearInFlightModelSpend(taskId, billedStep.threadId);
        }
      }
      if (movedFromChat) {
        return { ok: true };
      }
      // A chat helper's accrual must not count towards other tasks' day cap.
      if (threadId !== undefined && !chatHelper) {
        noteInFlightModelSpend({
          taskId,
          goal,
          threadId,
          credits: accruedModelCredits,
        });
      }
      const concurrent = otherInFlightModelSpend({
        taskId,
        goal,
        threadId: threadId ?? billedStep?.threadId ?? null,
      });

      const evaluatedAt = billedStep ? new Date() : now;

      const [stats, daySpent, goalSpent, caps] = await Promise.all([
        TaskGuard.runStats(taskId, since),
        TaskGuard.daySpend(evaluatedAt),
        goal === null
          ? Promise.resolve(null)
          : TaskGuard.goalSpend(goal, evaluatedAt),
        TaskGuard.loadCaps(),
      ]);

      const budget = evaluateBudget(
        chatHelper ? [] : resolveApplicableCaps(caps, taskId, goal),
        {
          task: stats.spend + accruedModelCredits + concurrent.task,
          day: daySpent + accruedModelCredits + concurrent.day,
          goal:
            goalSpent === null
              ? null
              : goalSpent + accruedModelCredits + concurrent.goal,
        },
        nextStepMinCredits,
      );
      if (!budget.ok) {
        await TaskGuard.recordIncident(
          {
            taskId,
            taskName,
            type: TaskIncidentType.BUDGET,
            reason: budget.reason,
            metadata: {
              scope: budget.scope,
              capKey: budget.key,
              spent: budget.spent,
              cap: budget.cap,
              overCapCredits: Math.max(0, budget.spent - budget.cap),
              enforcementPhase: checkPhase,
              ...(checkPhase === "before-model-dispatch" && {
                accruedModelCredits,
                nextStepMinCredits,
              }),
              // Unsettled model credits of the task's other running turns.
              ...(concurrent.turns > 0 && {
                concurrentTurns: concurrent.turns,
                concurrentTaskModelCredits: concurrent.task,
              }),
              billedStepKind: billedStep?.kind ?? null,
              billedStepCredits: billedStep?.amount ?? null,
              turns: stats.turns,
              toolCalls: stats.toolCalls,
            },
          },
          logger,
        );
        return {
          ok: false,
          abortReason: AbortReason.BUDGET_EXCEEDED,
          incidentType: TaskIncidentType.BUDGET,
          reason: budget.reason,
        };
      }

      const ageMs = task?.runStartedAt
        ? evaluatedAt.getTime() - task.runStartedAt.getTime()
        : 0;
      const configuredTimeoutMs = task?.timeout ?? null;
      const localAsyncMode =
        task?.tags.includes("local") &&
        task.tags.find((tag) => tag === "detach" || tag === "wakeup");
      const maxDurationMs = maxDurationFor(
        task?.routeId ?? "",
        configuredTimeoutMs,
      );
      const lastBilledStepAgeMs = stats.lastBilledAt
        ? Math.max(0, evaluatedAt.getTime() - stats.lastBilledAt.getTime())
        : null;
      const limits = evaluateRunLimits({
        ageMs,
        idleMs: lastBilledStepAgeMs ?? ageMs,
        maxDurationMs,
        turns: stats.turns,
        toolCalls: stats.toolCalls,
      });
      if (
        !limits.ok &&
        !(
          limits.kind === "duration" &&
          (await TaskGuard.showsLife({
            threadIds: [
              ...(threadId ? [threadId] : []),
              ...(await TaskGuard.taskThreadIds(taskId, since, task?.tags)),
            ],
            since: new Date(evaluatedAt.getTime() - maxDurationMs),
          }))
        )
      ) {
        const type =
          limits.kind === "duration"
            ? TaskIncidentType.TIMEOUT
            : TaskIncidentType.LOOP;
        await TaskGuard.recordIncident(
          {
            taskId,
            taskName,
            type,
            reason: limits.reason,
            runStartedAt: task?.runStartedAt,
            metadata: {
              limit: limits.kind,
              ...(limits.kind === "duration" && {
                checkPhase,
                ageMs,
                maxDurationMs,
                // Older local async rows inherited the cron timeout default.
                // Only the watchdog runs for these in-process tool calls.
                configuredTimeoutMs: localAsyncMode
                  ? null
                  : configuredTimeoutMs,
                ...(localAsyncMode && { localAsyncMode }),
                lastBilledStepAgeMs,
              }),
              turns: stats.turns,
              toolCalls: stats.toolCalls,
              spend: stats.spend,
            },
          },
          logger,
        );
        return {
          ok: false,
          abortReason: AbortReason.TASK_WATCHDOG,
          incidentType: type,
          reason: limits.reason,
        };
      }
      return { ok: true };
    } catch (error) {
      // A failed read says nothing about the task: a short database outage
      // must not end paid work. The next step checks again.
      if (billedStep && !stepHandled) {
        keepUnrecordedStep(billedStep);
      }
      logger.error(
        "[TaskWatchdog] Task guard could not evaluate limits - checking again at the next step",
        {
          error: parseError(error).message,
          taskId,
          checkPhase,
        },
      );
      return { ok: true };
    }
  }

  /** Name the chat a running one-off task streams on, before its first bill. */
  static async nameThread(
    taskId: string,
    threadId: string,
    logger: EndpointLogger,
  ): Promise<void> {
    const tag = JSON.stringify([
      `${TASK_WATCHDOG_CONFIG.threadTagPrefix}${threadId}`,
    ]);
    try {
      await db
        .update(cronTasks)
        .set({ tags: sql`${cronTasks.tags} || ${tag}::jsonb` })
        .where(
          and(
            eq(cronTasks.id, taskId),
            eq(cronTasks.runOnce, true),
            sql`not ${cronTasks.tags} @> ${tag}::jsonb`,
          ),
        );
    } catch (error) {
      logger.error("[TaskWatchdog] Could not name the task's chat", {
        taskId,
        error: parseError(error).message,
      });
    }
  }

  /**
   * True when one of the chats a task streams on changed since `since`: model
   * output and tool results are written there while a turn runs. The bill is
   * no sign of life, a turn pays only when it ends.
   */
  static async showsLife(params: {
    threadIds: readonly string[];
    since: Date;
  }): Promise<boolean> {
    if (params.threadIds.length === 0) {
      return false;
    }
    const [changed] = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          inArray(chatMessages.threadId, [...new Set(params.threadIds)]),
          or(
            gte(chatMessages.updatedAt, params.since),
            gte(chatMessages.createdAt, params.since),
          ),
        ),
      )
      .limit(1);
    return changed !== undefined;
  }

  /**
   * Called by the db-writer after every billed step of a background task:
   * ledger first (so the check sees this step), then the verdict.
   */
  static async afterBilledStep(
    params: BilledStep,
    logger: EndpointLogger,
  ): Promise<GuardVerdict> {
    return TaskGuard.evaluate(
      params.taskId,
      logger,
      new Date(),
      "after-billed-step",
      { billedStep: params },
    );
  }

  /**
   * Distinct threads a task streamed on since `since` (for cancel fan-out): the
   * billed ones, and the one its tags name before its first bill.
   */
  static async taskThreadIds(
    taskId: string,
    since: Date,
    tags: readonly string[] = [],
  ): Promise<string[]> {
    const prefix = TASK_WATCHDOG_CONFIG.threadTagPrefix;
    const named = tags.flatMap((tag) =>
      tag.startsWith(prefix) ? [tag.slice(prefix.length)] : [],
    );
    const rows = await db
      .selectDistinct({ threadId: taskSpendLedger.threadId })
      .from(taskSpendLedger)
      .where(
        and(
          eq(taskSpendLedger.taskId, taskId),
          gte(taskSpendLedger.createdAt, since),
        ),
      );
    return [
      ...new Set([
        ...named,
        ...rows.flatMap((r) => (r.threadId ? [r.threadId] : [])),
      ]),
    ];
  }

  /** Spend / turns for several running tasks at once (health widget). */
  static async statsForTasks(
    taskIds: readonly string[],
    since: Date,
  ): Promise<Map<string, RunStats>> {
    const out = new Map<string, RunStats>();
    if (taskIds.length === 0) {
      return out;
    }
    const rows = await db
      .select({
        taskId: taskSpendLedger.taskId,
        turns: sql<number>`count(*) filter (where ${taskSpendLedger.kind} = ${SpendKind.MODEL})::int`,
        toolCalls: sql<number>`count(*) filter (where ${taskSpendLedger.kind} = ${SpendKind.TOOL})::int`,
        spend: sql<number>`coalesce(sum(${taskSpendLedger.amount}), 0)::float8`,
      })
      .from(taskSpendLedger)
      .where(
        and(
          inArray(taskSpendLedger.taskId, [...taskIds]),
          gte(taskSpendLedger.createdAt, since),
        ),
      )
      .groupBy(taskSpendLedger.taskId);
    for (const r of rows) {
      out.set(r.taskId, {
        turns: r.turns,
        toolCalls: r.toolCalls,
        spend: r.spend,
      });
    }
    return out;
  }
}
