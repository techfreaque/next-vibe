import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, spyOn, test } from "bun:test";
import { and, asc, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";

import { notifications } from "@/notifications/db";
import { NotificationType } from "@/notifications/enum";

import { AI_RUN_ALIAS } from "../../agent/ai-stream/run/constants";
import { CORTEX_DREAM_RUN_ALIAS } from "../../agent/cortex/dream/constants";
import { scopedTranslation as streamTranslation } from "../../agent/ai-stream/stream/i18n";
import { defaultLocale } from "../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  failInline,
  success,
} from "../../core/route/response.schema";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import * as drain from "../../platforms/web/drain";
import { cronTaskExecutions, cronTasks } from "../cron/db";
import {
  CronTaskPriority,
  CronTaskStatus,
  PulseHealthStatus,
  TaskCategory,
  TaskOutputMode,
} from "../enum";
import { NOTHING_NEW } from "../cron/history/constants";
import { type ScheduleColumns, scheduleColumns } from "../schedule/stored";
import { TASK_WATCHDOG_SELF_ID } from "../watchdog/config";
import { TASK_WATCHDOG_SWEEP_ALIAS } from "../watchdog/constants";
import { pulseExecutions, pulseHealth } from "./db";

const pg = new PGlite();
const db = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const admin: JwtPrivatePayloadType = {
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
};
const sweep = mock(async () => success({ checked: 0, cancelled: 0 }));
async function failedForumRun() {
  const { shapeRunResult } = await import("../../agent/ai-stream/repository/run-result");
  return shapeRunResult({
    headlessResult: {
      lastAiMessageId: "fixture",
      lastAiMessageContent: null,
      providerErrorText: "malformed tool call data that could not be repaired",
      totalCreditsDeducted: 2,
      pinnedToolCount: 0,
    },
    isIncognito: true,
    headlessThreadMode: "none",
    preCallResults: [],
    files: undefined,
    logger,
    t: streamTranslation.scopedT(defaultLocale).t,
  });
}

const slowTaskId = "pulse-concurrency-slow";
const sameTickTaskId = "pulse-concurrency-same-tick";
const nextTickTaskId = "pulse-concurrency-next-tick";
const slowRoute = "storage-purge";
const sameTickRoute = "db-health";
const nextTickRoute = "guest-media-cleanup";
const burstRoute = "geo-ip-update";
const creditSkipRoute = "credits-expired";
let burstInFlight = 0;
let burstPeak = 0;
let burstClaimedPeak = 0;
const slowStarted = Promise.withResolvers<void>();
const releaseSlow = Promise.withResolvers<void>();
const sameTickStarted = Promise.withResolvers<void>();
const slowTask = mock(async () => {
  slowStarted.resolve();
  await releaseSlow.promise;
  return success({ ran: true });
});

const idleTaskId = "pulse-nothing-new";
mock.module("../../database", () => ({ db }));
mock.module("../../agent/chat/settings/pulse/new-input", () => ({
  hasNothingNew: async ({ id }: { id: string }) => id === idleTaskId,
}));
mock.module("../../identity/auth/repository", () => ({
  AuthRepository: { authenticateUserByEmail: async () => success(admin) },
}));
mock.module("../cron/resolve-task-user", () => ({
  resolveTaskOwnerUser: async () => ({ user: admin, locale: defaultLocale }),
}));
mock.module("@/generated/routes/handlers", () => ({
  getRouteHandler: async (path: string) => {
    if (path === slowRoute) {
      return slowTask;
    }
    if (path === nextTickRoute) {
      return async () => success({ ran: true });
    }
    if (path === creditSkipRoute) {
      return async () =>
        failInline({
          message: "Fixture has insufficient credits",
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
    }
    if (path === burstRoute) {
      return async () => {
        burstInFlight += 1;
        burstPeak = Math.max(burstPeak, burstInFlight);
        const claimed = await db
          .select({ id: cronTasks.id })
          .from(cronTasks)
          .where(
            and(
              eq(cronTasks.routeId, burstRoute),
              eq(cronTasks.lastExecutionStatus, CronTaskStatus.RUNNING),
            ),
          );
        burstClaimedPeak = Math.max(burstClaimedPeak, claimed.length);
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 15);
        });
        burstInFlight -= 1;
        return success({ ran: true });
      };
    }
    if (path === sameTickRoute) {
      return async () => {
        sameTickStarted.resolve();
        return success({ ran: true });
      };
    }
    return path === AI_RUN_ALIAS || path === CORTEX_DREAM_RUN_ALIAS
      ? failedForumRun
      : sweep;
  },
}));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE pulse_health (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), status text, last_pulse_at timestamp,
      consecutive_failures integer DEFAULT 0, avg_execution_time_ms integer, success_rate integer,
      total_executions integer DEFAULT 0, total_successes integer DEFAULT 0,
      total_failures integer DEFAULT 0, metadata jsonb, alerts_sent integer DEFAULT 0,
      last_alert_at timestamp, is_maintenance_mode boolean DEFAULT false,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE pulse_executions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), pulse_id text, execution_id text,
      status text, health_status text, started_at timestamp, completed_at timestamp,
      duration_ms integer, total_tasks_discovered integer, tasks_due jsonb,
      tasks_executed jsonb, tasks_succeeded jsonb, tasks_failed jsonb, tasks_skipped jsonb,
      total_execution_time_ms integer, result jsonb, errors jsonb, environment text,
      triggered_by text, created_at timestamp DEFAULT now()
    );
    CREATE TABLE task_incidents (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), task_id text, task_name text, type text,
      reason text, metadata jsonb, created_at timestamp DEFAULT now(), resolved_at timestamp
    );
    CREATE TABLE users (id uuid PRIMARY KEY, locale text);
    CREATE TABLE instance_identities (
      user_id uuid PRIMARY KEY REFERENCES users(id), instance_id text NOT NULL,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE notifications (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, type text, title text,
      body text, link text, read boolean DEFAULT false, dedupe_key text,
      metadata jsonb, created_at timestamp DEFAULT now(), UNIQUE(user_id, dedupe_key)
    );
    CREATE TABLE cron_tasks (
      id text PRIMARY KEY, short_id text, route_id text, display_name text,
      description text, version text DEFAULT '1.0.0', category text, schedule text,
      timezone text DEFAULT 'UTC', enabled boolean DEFAULT true, hidden boolean DEFAULT false,
      priority text, timeout integer DEFAULT 60000, retries integer DEFAULT 0,
      retry_delay integer DEFAULT 30000, task_input jsonb DEFAULT '{}',
      run_once boolean DEFAULT false, output_mode text, notification_targets jsonb DEFAULT '[]',
      last_executed_at timestamp, last_execution_status text, last_execution_duration integer,
      repeat_rule text, schedule_valid_from timestamp DEFAULT now(), last_ran_at timestamp, last_skipped_at timestamp, last_skip_reason text,
      run_started_at timestamp, run_owner text, next_execution_at timestamp, history_interval integer,
      last_history_logged_at timestamp, execution_count integer DEFAULT 0, success_count integer DEFAULT 0,
      error_count integer DEFAULT 0, average_execution_time integer, consecutive_failures integer DEFAULT 0,
      target_instance text, tags jsonb DEFAULT '[]', user_id uuid,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE cron_task_executions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), task_id text REFERENCES cron_tasks(id),
      task_name text, execution_id text UNIQUE, status text, priority text,
      scheduled_at timestamp, started_at timestamp, completed_at timestamp, duration_ms integer, config jsonb,
      result jsonb, error jsonb, is_manual boolean DEFAULT false, is_dry_run boolean DEFAULT false,
      retry_attempt integer DEFAULT 0, parent_execution_id text, server_timezone text,
      executed_by_instance text, triggered_by text, environment text, created_at timestamp DEFAULT now()
    );
  `);
  await pg.query("INSERT INTO users (id, locale) VALUES ($1, $2)", [admin.id, defaultLocale]);
  await pg.query(
    "INSERT INTO instance_identities (user_id, instance_id) VALUES ($1, $2)",
    [admin.id, "pulse-fixture"],
  );
});

afterAll(async () => {
  await pg.close();
});

test("pulse status logs a database failure but keeps a missing health row quiet", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const error = mock<typeof logger.error>();
  const getStatus = () =>
    PulseHealthRepository.getHealthStatus(defaultLocale, { ...logger, error });
  const unknownStatus = success({
    status: "UNKNOWN",
    lastPulseAt: null,
    successRate: null,
    totalExecutions: 0,
  });

  expect(await getStatus()).toEqual(unknownStatus);
  expect(error).not.toHaveBeenCalled();

  await pg.exec(
    "ALTER TABLE pulse_health RENAME TO unavailable_pulse_health",
  );
  try {
    expect(await getStatus()).toEqual(unknownStatus);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Failed to read pulse health record",
      expect.objectContaining({ databaseCode: "42P01" }),
    );
  } finally {
    await pg.exec(
      "ALTER TABLE unavailable_pulse_health RENAME TO pulse_health",
    );
  }
});

test("pulse discovery preserves the driver code without exposing SQL", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const error = mock<typeof logger.error>();
  const run = () =>
    PulseHealthRepository.executePulse(
      { dryRun: true, overdueMs: 90_000, systemLocale: defaultLocale },
      { ...logger, error },
      defaultLocale,
    );

  await pg.exec("ALTER TABLE cron_tasks RENAME TO unavailable_cron_tasks");
  try {
    const result = await run();
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).not.toContain("cron_tasks");
      expect(result.message).not.toContain("Failed query");
    }
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Scheduled task pulse failed",
      expect.objectContaining({
        databaseCode: "42P01",
        role: "standby",
        dryRun: true,
      }),
    );
    expect(JSON.stringify(error.mock.calls)).not.toContain("cron_tasks");
  } finally {
    await pg.exec("ALTER TABLE unavailable_cron_tasks RENAME TO cron_tasks");
  }
  expect((await run()).success).toBe(true);
});

test("due tasks dispatch during a long run on the same and following pulses", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const addTask = (
    id: string,
    routeId: string,
    priority: typeof CronTaskPriority.LOW | typeof CronTaskPriority.HIGH,
  ) =>
    db.insert(cronTasks).values({
      id,
      shortId: id,
      routeId,
      displayName: id,
      schedule: "* * * * *",
      category: TaskCategory.MONITORING,
      priority,
      userId: admin.id,
    });
  await addTask(slowTaskId, slowRoute, CronTaskPriority.HIGH);
  await addTask(sameTickTaskId, sameTickRoute, CronTaskPriority.LOW);
  const pulse = (taskNames: string[]) =>
    PulseHealthRepository.executePulse(
      { taskNames, systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );

  const firstPulse = pulse([slowRoute, sameTickRoute]);
  let deadline: ReturnType<typeof setTimeout> | undefined;
  try {
    const bothDispatched = await Promise.race([
      Promise.all([slowStarted.promise, sameTickStarted.promise]).then(() => true),
      new Promise<false>((resolve) => {
        deadline = setTimeout(() => resolve(false), 2000);
      }),
    ]);
    expect(bothDispatched).toBe(true);

    // This task becomes due after the first pulse took its snapshot.
    await addTask(nextTickTaskId, nextTickRoute, CronTaskPriority.LOW);
    const followingPulse = await pulse([slowRoute, nextTickRoute]);
    expect(followingPulse.success && followingPulse.data.summary).toMatchObject({
      tasksExecuted: [nextTickTaskId],
      tasksSucceeded: [nextTickTaskId],
      tasksSkipped: [slowTaskId],
    });
    expect(slowTask).toHaveBeenCalledTimes(1);
    const [running] = await db.select().from(cronTasks).where(eq(cronTasks.id, slowTaskId));
    expect(running?.lastExecutionStatus).toBe(CronTaskStatus.RUNNING);
  } finally {
    clearTimeout(deadline);
    releaseSlow.resolve();
    await firstPulse;
    const fixtureIds = [slowTaskId, sameTickTaskId, nextTickTaskId];
    await db
      .delete(cronTaskExecutions)
      .where(inArray(cronTaskExecutions.taskId, fixtureIds));
    await db.delete(cronTasks).where(inArray(cronTasks.id, fixtureIds));
  }
  const first = await firstPulse;
  expect(first.success && first.data.summary.tasksSucceeded.toSorted()).toEqual(
    [slowTaskId, sameTickTaskId].toSorted(),
  );
});

test("pulse leaves a live watchdog claim alone and completes a replacement for an abandoned claim", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const pulse = () =>
    PulseHealthRepository.executePulse(
      {
        force: true,
        taskNames: [TASK_WATCHDOG_SWEEP_ALIAS],
        systemLocale: defaultLocale,
      },
      logger,
      defaultLocale,
    );
  const taskFilter = eq(cronTasks.id, TASK_WATCHDOG_SELF_ID);
  const liveStart = new Date();
  await db.insert(cronTasks).values({
    id: TASK_WATCHDOG_SELF_ID,
    shortId: TASK_WATCHDOG_SELF_ID,
    routeId: TASK_WATCHDOG_SWEEP_ALIAS,
    displayName: "Watchdog",
    category: TaskCategory.MONITORING,
    priority: CronTaskPriority.CRITICAL,
    schedule: "* * * * *",
    lastExecutionStatus: CronTaskStatus.RUNNING,
    runStartedAt: liveStart,
    historyInterval: 15 * 60_000,
  });

  const live = await pulse();
  expect(live.success && live.data.summary.tasksSkipped).toEqual([TASK_WATCHDOG_SELF_ID]);
  expect(sweep).not.toHaveBeenCalled();

  const abandonedAt = new Date(liveStart.getTime() - 20 * 60_000);
  await db.update(cronTasks).set({ runStartedAt: null, updatedAt: abandonedAt }).where(taskFilter);

  const recovered = await pulse();
  expect(recovered.success && recovered.data.summary.tasksSucceeded).toEqual([TASK_WATCHDOG_SELF_ID]);
  expect(sweep).toHaveBeenCalledTimes(1);

  const [task] = await db.select().from(cronTasks).where(taskFilter);
  expect(task?.lastExecutionStatus).toBe(CronTaskStatus.COMPLETED);
  expect(task?.runStartedAt).toBeNull();
  expect(task?.executionCount).toBe(2);
  expect(task?.successCount).toBe(1);
  const history = await db
    .select()
    .from(cronTaskExecutions)
    .orderBy(asc(cronTaskExecutions.startedAt));
  expect(history.map((run) => run.status)).toEqual([
    CronTaskStatus.TIMEOUT,
    CronTaskStatus.COMPLETED,
  ]);
  expect(history.map((run) => run.taskName)).toEqual([
    TASK_WATCHDOG_SWEEP_ALIAS,
    TASK_WATCHDOG_SWEEP_ALIAS,
  ]);
  expect(history[0]?.startedAt).toEqual(abandonedAt);
  expect(history[1]?.completedAt).toBeInstanceOf(Date);
  expect(history[1]?.result).toEqual({ checked: 0, cancelled: 0 });
});

test("pulse updates one frequent receipt and keeps distinct daily slots despite the old throttle", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const taskId = "pulse-recovery-history-fixture";
  const taskFilter = eq(cronTasks.id, taskId);
  const pulse = () =>
    PulseHealthRepository.executePulse(
      { taskNames: [nextTickRoute], systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );
  await db.insert(cronTasks).values({
    id: taskId,
    shortId: taskId,
    routeId: nextTickRoute,
    displayName: "Recovery history fixture",
    category: TaskCategory.TEST,
    priority: CronTaskPriority.LOW,
    schedule: "* * * * *",
    lastExecutionStatus: CronTaskStatus.FAILED,
    consecutiveFailures: 1,
    historyInterval: 60 * 60_000,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60_000),
    lastHistoryLoggedAt: new Date(),
  });
  try {
    const recovered = await pulse();
    expect(recovered.success && recovered.data.summary.tasksSucceeded).toEqual([
      taskId,
    ]);
    await db.update(cronTasks).set({ lastExecutedAt: new Date(Date.now() - 120_000) }).where(taskFilter);
    const routine = await pulse();
    expect(routine.success && routine.data.summary.tasksSucceeded).toEqual([
      taskId,
    ]);
    const history = await db
      .select({ status: cronTaskExecutions.status })
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, taskId));
    expect(history).toEqual([{ status: CronTaskStatus.COMPLETED }]);

    // A daily scan can finish slightly earlier today than yesterday.
    // It still needs its success receipt inside the old 24-hour interval.
    // Half an hour off the clock: at the same minute the two slots are one.
    const halfHourAgo = new Date(Date.now() - 30 * 60_000);
    const dailySchedule = `${halfHourAgo.getUTCMinutes()} ${halfHourAgo.getUTCHours()} * * *`;
    await db
      .update(cronTasks)
      .set({ schedule: dailySchedule, historyInterval: 24 * 60 * 60_000, lastExecutedAt: new Date(Date.now() - 48 * 60 * 60_000) })
      .where(taskFilter);
    const daily = await pulse();
    expect(daily.success && daily.data.summary.tasksSucceeded).toEqual([taskId]);
    await db.update(cronTasks).set({ lastExecutedAt: new Date(Date.now() - 48 * 60 * 60_000) }).where(taskFilter);
    const repeatedSlot = await pulse();
    expect(repeatedSlot.success).toBe(true);
    await db.update(cronTasks).set({ lastExecutedAt: new Date(Date.now() - 72 * 60 * 60_000) }).where(taskFilter);
    const previousDay = await PulseHealthRepository.executePulse(
      { overdueMs: 24 * 60 * 60_000, taskNames: [nextTickRoute], systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );
    expect(previousDay.success && previousDay.data.summary.tasksSucceeded).toEqual([taskId]);
    const dailyHistory = await db
      .select({ status: cronTaskExecutions.status, slot: cronTaskExecutions.scheduledAt })
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, taskId));
    expect(dailyHistory).toHaveLength(3);
    expect(dailyHistory.every(({ slot, status }) => slot !== null && status === CronTaskStatus.COMPLETED)).toBe(true);
    expect(new Set(dailyHistory.map(({ slot }) => slot?.getTime())).size).toBe(3);
  } finally {
    await db
      .delete(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, taskId));
    await db.delete(cronTasks).where(taskFilter);
  }
});

test("pulse runs a rule for every two weeks once in its week and never in the one between", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const day = 24 * 60 * 60_000;
  const taskId = "pulse-two-weeks-fixture";
  const taskFilter = eq(cronTasks.id, taskId);
  const pulse = async (): Promise<string[] | false> => {
    const result = await PulseHealthRepository.executePulse(
      { taskNames: [nextTickRoute], systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );
    return result.success && result.data.summary.tasksSucceeded;
  };
  const slot = new Date(Date.now() - 30 * 60_000);
  const weekday = slot.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
  const columnsFrom = (daysAgo: number): ScheduleColumns => {
    const first = new Date(slot.getTime() - daysAgo * day).toISOString().slice(0, 10);
    const columns = scheduleColumns(
      `every 2 weeks on ${weekday.toLowerCase()} at ${slot.toISOString().slice(11, 16)} from ${first} in UTC`,
      "UTC",
    );
    if (!columns) {
      expect.unreachable("the rule is valid");
    }
    return columns;
  };
  await db.insert(cronTasks).values({
    id: taskId,
    shortId: taskId,
    routeId: nextTickRoute,
    displayName: "Every two weeks",
    category: TaskCategory.TEST,
    priority: CronTaskPriority.LOW,
    ...columnsFrom(7),
    scheduleValidFrom: new Date(Date.now() - 30 * day),
    lastExecutedAt: new Date(slot.getTime() - 7 * day + 60_000),
  });
  try {
    // Its cron line for an older build, once a week, would be due now.
    expect(await pulse()).toEqual([]);
    await db
      .update(cronTasks)
      .set({
        ...columnsFrom(14),
        scheduleValidFrom: new Date(Date.now() - 30 * day),
        lastExecutedAt: new Date(slot.getTime() - 14 * day + 60_000),
      })
      .where(taskFilter);
    // Both servers ask at the same moment: one of them runs it.
    expect((await Promise.all([pulse(), pulse()])).flat()).toEqual([taskId]);
    // A restart asks again: the run of this week is done.
    expect(await pulse()).toEqual([]);
  } finally {
    await db.delete(cronTaskExecutions).where(eq(cronTaskExecutions.taskId, taskId));
    await db.delete(cronTasks).where(taskFilter);
  }
});

test("pulse updates credit-skip receipts even after the previous run also skipped", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const dailyId = "pulse-credit-skip-daily";
  const frequentId = "pulse-credit-skip-frequent";
  const ids = [dailyId, frequentId];
  await db.insert(cronTasks).values(
    ids.map((id) => ({
      id,
      shortId: id,
      routeId: creditSkipRoute,
      displayName: "Credit skip fixture",
      category: TaskCategory.TEST,
      priority: CronTaskPriority.LOW,
      schedule: id === dailyId ? "17 2 * * *" : "* * * * *",
      lastExecutionStatus: CronTaskStatus.SKIPPED,
    })),
  );
  const run = () => PulseHealthRepository.executePulse(
      { taskNames: [creditSkipRoute], systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );
  try {
    const report = await run();
    expect(report.success && report.data.summary.tasksSkipped.sort()).toEqual(ids);
    const dayBefore = new Date(Date.now() - 48 * 60 * 60_000);
    await db.update(cronTasks).set({ lastExecutedAt: dayBefore }).where(inArray(cronTasks.id, ids));
    await PulseHealthRepository.executePulse(
      { taskNames: [creditSkipRoute], systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );
    const receipts = await db
      .select({
        taskId: cronTaskExecutions.taskId,
        status: cronTaskExecutions.status,
        triggeredBy: cronTaskExecutions.triggeredBy,
      })
      .from(cronTaskExecutions)
      .where(inArray(cronTaskExecutions.taskId, ids));
    expect(receipts.toSorted((a, b) => a.taskId.localeCompare(b.taskId))).toEqual([
      { taskId: dailyId, status: CronTaskStatus.SKIPPED, triggeredBy: "pulse" },
      { taskId: frequentId, status: CronTaskStatus.SKIPPED, triggeredBy: "pulse" },
    ]);
    const summaries = await db.select({ lastSkipReason: cronTasks.lastSkipReason }).from(cronTasks).where(inArray(cronTasks.id, ids));
    expect(summaries).toEqual([{ lastSkipReason: "credits" }, { lastSkipReason: "credits" }]);
  } finally {
    await db.delete(cronTaskExecutions).where(inArray(cronTaskExecutions.taskId, ids));
    await db.delete(cronTasks).where(inArray(cronTasks.id, ids));
  }
});

test("pulse dry run reports due tasks without recording a pulse", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const taskId = "dry-run-fixture";
  const before = await db.select().from(pulseHealth);
  await db.insert(cronTasks).values({
    id: taskId,
    shortId: taskId,
    routeId: taskId,
    displayName: "Dry run fixture",
    category: TaskCategory.TEST,
    priority: CronTaskPriority.LOW,
    schedule: "* * * * *",
  });
  try {
    const report = await PulseHealthRepository.executePulse(
      {
        dryRun: true,
        force: true,
        taskNames: [taskId],
        systemLocale: defaultLocale,
      },
      logger,
      defaultLocale,
    );
    expect(report.success && report.data.summary.tasksDue).toEqual([taskId]);
    expect(report.success && report.data.summary.tasksExecuted).toEqual([]);
    const [task] = await db.select().from(cronTasks).where(eq(cronTasks.id, taskId));
    expect(task?.executionCount).toBe(0);
    expect(await db.select().from(pulseHealth)).toEqual(before);
  } finally {
    await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
  }
});

test("pulse history localizes task ids and handles shared legacy keys", async () => {
  const { loadPulseTaskNames } = await import("./i18n-utils");
  const sessionId = "pulse-history-session-cleanup";
  const signupId = "pulse-history-signup-reminder";
  await db.insert(cronTasks).values(
    [
      { id: sessionId, routeId: "user_session-cleanup_POST" },
      { id: signupId, routeId: "user_signup-reminder_POST" },
    ].map((task) => ({
      ...task,
      shortId: task.id,
      displayName: "task.name",
      schedule: "0 7 * * *",
      category: TaskCategory.MAINTENANCE,
      priority: CronTaskPriority.LOW,
    })),
  );

  const unavailableName = "Nazwa zadania niedostępna";
  const names = await loadPulseTaskNames(
    [sessionId, signupId, "task.name", "Custom task"],
    "pl-PL",
    unavailableName,
  );
  expect(names.get(sessionId)).toBe("Czyszczenie sesji");
  expect(names.get(signupId)).toBe("Przypomnienie o rejestracji");
  expect(names.get("task.name")).toBe(unavailableName);
  expect(names.get("Custom task")).toBeUndefined();
});

test("seeding the replacement disables the legacy cleanup and keeps its history", async () => {
  const retiredTaskId = "incognito-media-cleanup";
  const replacementTaskId = "guest-media-cleanup";
  const unrelatedTaskId = "custom-media-cleanup";
  const schedule = "0 7 * * *";
  const category = TaskCategory.MAINTENANCE;
  const priority = CronTaskPriority.LOW;

  await db.insert(cronTasks).values([
    {
      id: retiredTaskId,
      shortId: retiredTaskId,
      routeId: retiredTaskId,
      displayName: retiredTaskId,
      category,
      priority,
      schedule,
      nextExecutionAt: new Date(),
    },
    {
      id: replacementTaskId,
      shortId: replacementTaskId,
      routeId: replacementTaskId,
      displayName: replacementTaskId,
      category,
      priority,
      schedule,
      enabled: false,
    },
    {
      id: unrelatedTaskId,
      shortId: unrelatedTaskId,
      routeId: retiredTaskId,
      displayName: unrelatedTaskId,
      category,
      priority,
      schedule,
      userId: admin.id,
    },
  ]);
  await db.insert(cronTaskExecutions).values({
    taskId: retiredTaskId,
    taskName: retiredTaskId,
    executionId: retiredTaskId,
    startedAt: new Date(),
    status: CronTaskStatus.COMPLETED,
    priority,
    config: {},
  });
  void mock.module("@/generated/tasks/index", () => ({
    taskRegistry: {
      cronTasks: [{
        id: replacementTaskId,
        name: "task.name",
        definition: { aliases: [replacementTaskId] },
        category,
        schedule: "0 6 * * *",
        enabled: true,
        priority,
      }],
    },
  }));

  const { dev, prod } = await import("../seeds");
  await dev(logger);
  await prod(logger);

  const tasks = await db.select({
    id: cronTasks.id,
    enabled: cronTasks.enabled,
    nextExecutionAt: cronTasks.nextExecutionAt,
    schedule: cronTasks.schedule,
  }).from(cronTasks).where(inArray(cronTasks.id, [
    retiredTaskId,
    replacementTaskId,
    unrelatedTaskId,
  ]));
  expect(tasks.find((task) => task.id === retiredTaskId)).toMatchObject({
    enabled: false,
    nextExecutionAt: null,
  });
  expect(tasks.find((task) => task.id === replacementTaskId)).toMatchObject({
    enabled: false,
    schedule,
  });
  expect(tasks.find((task) => task.id === unrelatedTaskId)?.enabled).toBe(true);
  const history = await db.select({ taskId: cronTaskExecutions.taskId })
    .from(cronTaskExecutions)
    .where(eq(cronTaskExecutions.taskId, retiredTaskId));
  expect(history).toEqual([{ taskId: retiredTaskId }]);
});

test.each(["node", "runner"])("a %s drain during a pulse leaves the task unclaimed unless forced", async (source) => {
  const { PulseHealthRepository } = await import("./repository");
  const taskId = "pulse-drain-during-claim";
  const routeId = "tool-help";
  const lastExecutedAt = new Date(Date.now() - 10 * 60_000);
  await db.insert(cronTasks).values({
    id: taskId,
    shortId: taskId,
    routeId,
    displayName: "Drain during claim fixture",
    category: TaskCategory.MONITORING,
    priority: CronTaskPriority.LOW,
    schedule: "* * * * *",
    userId: admin.id,
    lastExecutedAt,
  });
  const controller = new AbortController();
  const checkDrain = spyOn(drain, "isDrainRequested").mockReturnValueOnce(false);
  if (source === "runner") {
    checkDrain.mockImplementationOnce(() => {
      // The runner drains after the pre-lock check yields to the database.
      queueMicrotask(() => controller.abort());
      return false;
    }).mockReturnValue(false);
  } else {
    checkDrain.mockReturnValueOnce(false).mockReturnValue(true);
  }
  const execute = (force = false) =>
    PulseHealthRepository.executePulse(
      {
        force,
        taskNames: [routeId],
        systemLocale: defaultLocale,
        drainSignal: source === "runner" ? controller.signal : undefined,
      },
      logger,
      defaultLocale,
    );
  try {
    const report = await execute();
    expect(report.success && report.data.summary.tasksSkipped).toEqual([
      taskId,
    ]);
    expect(report.success && report.data.summary.tasksExecuted).toEqual([]);
    const [task] = await db
      .select()
      .from(cronTasks)
      .where(eq(cronTasks.id, taskId));
    expect(task).toMatchObject({
      lastExecutedAt,
      runStartedAt: null,
      runOwner: null,
    });
    expect(
      await db
        .select()
        .from(cronTaskExecutions)
        .where(eq(cronTaskExecutions.taskId, taskId)),
    ).toEqual([]);
    const forced = await execute(true);
    expect(forced.success && forced.data.summary.tasksSucceeded).toEqual([
      taskId,
    ]);
  } finally {
    checkDrain.mockRestore();
    await db
      .delete(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, taskId));
    await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
  }
});

test("scheduled ai-run records an empty provider error and notifies the owner once per failed run", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const taskId = "fixture-forum-host";
  await db.insert(cronTasks).values({
    id: taskId,
    shortId: taskId,
    routeId: AI_RUN_ALIAS,
    displayName: "Forum host fixture",
    category: TaskCategory.MONITORING,
    priority: CronTaskPriority.CRITICAL,
    schedule: "* * * * *",
    userId: admin.id,
    outputMode: TaskOutputMode.NOTIFY_ON_FAILURE,
    taskInput: { prompt: "fixture", rootFolderId: "incognito" },
  });
  const pulse = () => PulseHealthRepository.executePulse(
    { force: true, taskNames: [AI_RUN_ALIAS], systemLocale: defaultLocale }, logger, defaultLocale,
  );
  for (let run = 0; run < 2; run++) {
    const result = await pulse();
    expect(result.success && result.data.summary.tasksFailed).toEqual([taskId]);
  }
  const history = await db.select().from(cronTaskExecutions).where(eq(cronTaskExecutions.taskId, taskId));
  expect(history).toHaveLength(2);
  for (const execution of history) {
    expect(execution).toMatchObject({ status: CronTaskStatus.FAILED, result: null, error: { success: false } });
  }
  const bell = await db.select().from(notifications).where(eq(notifications.userId, admin.id));
  expect(bell).toHaveLength(2);
  expect(new Set(bell.map((row) => row.dedupeKey)).size).toBe(2);
  expect(bell[0]).toMatchObject({ type: NotificationType.TASK_FAILED, link: null });
  await db.update(cronTasks).set({ outputMode: TaskOutputMode.STORE_ONLY }).where(eq(cronTasks.id, taskId));
  const silent = await pulse();
  expect(silent.success && silent.data.summary.tasksFailed).toEqual([taskId]);
  expect(await db.select().from(notifications).where(eq(notifications.userId, admin.id))).toHaveLength(2);
});

test("every pulse of the main node moves the recorded health, and silence turns it critical", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const { TASK_SILENCE_MS } = await import("./timing");
  const taskId = "pulse-health-fixture";
  const pulse = (taskNames: string[], overdueMs?: number) =>
    PulseHealthRepository.executePulse(
      { force: true, taskNames, overdueMs, systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );
  const read = async () => {
    const [row] = await db.select().from(pulseHealth);
    return row;
  };
  const status = async () => {
    const result = await PulseHealthRepository.getHealthStatus(defaultLocale, logger);
    return result.success ? result.data.status : null;
  };
  await db.delete(pulseHealth);
  await db.insert(cronTasks).values({
    id: taskId,
    shortId: taskId,
    routeId: taskId,
    displayName: "Pulse health fixture",
    category: TaskCategory.MONITORING,
    priority: CronTaskPriority.LOW,
    schedule: "* * * * *",
    userId: admin.id,
    outputMode: TaskOutputMode.STORE_ONLY,
  });
  const historyBefore = (await db.select().from(pulseExecutions)).length;
  try {
    await pulse([taskId]);
    expect(await read()).toMatchObject({
      status: PulseHealthStatus.WARNING,
      consecutiveFailures: 1,
      totalFailures: 1,
      successRate: 0,
    });

    const failedAt = new Date(Date.now() - 2 * TASK_SILENCE_MS);
    await db.update(pulseHealth).set({ lastPulseAt: failedAt });
    expect(await status()).toBe(PulseHealthStatus.CRITICAL);

    // A standby must not hide that the main node stopped.
    await pulse(["no-such-task"], 90_000);
    expect((await read())?.lastPulseAt).toEqual(failedAt);

    const before = Date.now();
    await pulse(["no-such-task"]);
    const recovered = await read();
    expect(recovered).toMatchObject({
      status: PulseHealthStatus.HEALTHY,
      consecutiveFailures: 0,
      totalExecutions: 2,
      totalSuccesses: 1,
      totalFailures: 1,
      successRate: 5000,
    });
    expect(recovered?.lastPulseAt?.getTime()).toBeGreaterThanOrEqual(before);
    expect(await status()).toBe(PulseHealthStatus.HEALTHY);
    expect(await db.select().from(pulseExecutions)).toHaveLength(historyBefore + 1);

    const later = new Date(Date.now() + 60_000);
    await db.update(pulseHealth).set({ lastPulseAt: later });
    await pulse(["no-such-task"]);
    expect((await read())?.lastPulseAt).toEqual(later);
  } finally {
    await db.delete(pulseHealth);
    await db.delete(cronTaskExecutions).where(eq(cronTaskExecutions.taskId, taskId));
    await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
  }
});

test("pulse logs rejected history and health writes while preserving the task result", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const taskId = "pulse-write-failure-fixture";
  await db.insert(cronTasks).values({
    id: taskId,
    shortId: taskId,
    routeId: taskId,
    displayName: "Pulse write failure fixture",
    category: TaskCategory.MONITORING,
    priority: CronTaskPriority.LOW,
    schedule: "* * * * *",
    userId: admin.id,
    outputMode: TaskOutputMode.STORE_ONLY,
  });
  const error = mock<typeof logger.error>();
  const healthFixtureId = crypto.randomUUID();
  await db.insert(pulseHealth).values({
    id: healthFixtureId,
    status: PulseHealthStatus.WARNING,
    totalExecutions: 1,
    totalFailures: 1,
  });
  const historyBefore = await db.select().from(pulseExecutions);
  const healthBefore = await db.select().from(pulseHealth);
  await pg.exec(`
    ALTER TABLE pulse_executions ADD CONSTRAINT fixture_reject_execution CHECK (false) NOT VALID;
    ALTER TABLE pulse_health ADD CONSTRAINT fixture_reject_health CHECK (false) NOT VALID;
  `);
  try {
    const result = await PulseHealthRepository.executePulse(
      { force: true, taskNames: [taskId], systemLocale: defaultLocale },
      { ...logger, error },
      defaultLocale,
    );

    expect(result.success && result.data.summary.tasksFailed).toEqual([taskId]);
    const [receipt] = await db
      .select()
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, taskId));
    expect(receipt).toMatchObject({
      status: CronTaskStatus.FAILED,
      triggeredBy: "pulse",
      error: { success: false },
    });
    const writeErrors = error.mock.calls.filter(
      ([message]) =>
        message === "Failed to persist pulse execution history" ||
        message === "Failed to update pulse health record",
    );
    expect(writeErrors).toHaveLength(2);
    expect(writeErrors).toContainEqual([
      "Failed to persist pulse execution history",
      expect.objectContaining({ databaseCode: "23514" }),
    ]);
    expect(writeErrors).toContainEqual([
      "Failed to update pulse health record",
      expect.objectContaining({ databaseCode: "23514" }),
    ]);
    expect(JSON.stringify(writeErrors)).not.toContain(taskId);
    expect(await db.select().from(pulseExecutions)).toEqual(historyBefore);
    expect(await db.select().from(pulseHealth)).toEqual(healthBefore);
  } finally {
    await pg.exec(`
      ALTER TABLE pulse_executions DROP CONSTRAINT fixture_reject_execution;
      ALTER TABLE pulse_health DROP CONSTRAINT fixture_reject_health;
    `);
    await db.delete(pulseHealth).where(eq(pulseHealth.id, healthFixtureId));
    await db.delete(cronTaskExecutions).where(eq(cronTaskExecutions.taskId, taskId));
    await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
  }
});

test("pulse bounds concurrent due tasks to prevent post-boot event-loop stampedes", async () => {
  const { MAX_CONCURRENT_PULSE_TASKS, PulseHealthRepository } =
    await import("./repository");
  const ids = Array.from({ length: 7 }, (_, i) => `pulse-burst-task-${i}`);
  burstInFlight = 0;
  burstPeak = 0;
  burstClaimedPeak = 0;
  await db.insert(cronTasks).values(
    ids.map((id) => ({
      id,
      shortId: id,
      routeId: burstRoute,
      displayName: `Burst fixture ${id}`,
      category: TaskCategory.MONITORING,
      priority: CronTaskPriority.LOW,
      schedule: "* * * * *",
      userId: admin.id,
      outputMode: TaskOutputMode.STORE_ONLY,
    })),
  );
  try {
    const result = await PulseHealthRepository.executePulse(
      { force: true, taskNames: [burstRoute], systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.summary.tasksSucceeded.sort()).toEqual(ids.sort());
    }
    expect(burstPeak).toBeGreaterThan(1);
    expect(burstPeak).toBeLessThanOrEqual(MAX_CONCURRENT_PULSE_TASKS);
    // A task that waits for its turn is not marked as running.
    expect(burstClaimedPeak).toBeLessThanOrEqual(MAX_CONCURRENT_PULSE_TASKS);
  } finally {
    await db
      .delete(cronTaskExecutions)
      .where(inArray(cronTaskExecutions.taskId, ids));
    await db.delete(cronTasks).where(inArray(cronTasks.id, ids));
  }
});

test.each([
  ["the next pulse", undefined],
  ["the standby", 90_000],
] as const)(
  "tasks that wait in one pulse run once when %s takes them too",
  async (...[, overdueMs]) => {
    const { MAX_CONCURRENT_PULSE_TASKS, PulseHealthRepository } =
      await import("./repository");
    const ids = Array.from({ length: 11 }, (_, i) => `pulse-overlap-${i}`);
    const longAgo = new Date(Date.now() - 800 * 24 * 60 * 60_000);
    await db.insert(cronTasks).values(
      ids.map((id) => ({
        id,
        shortId: id,
        routeId: burstRoute,
        displayName: `Overlap fixture ${id}`,
        category: TaskCategory.MONITORING,
        priority: CronTaskPriority.LOW,
        // One slot a year: a second run is never due.
        schedule: "0 0 1 1 *",
        createdAt: longAgo,
        lastExecutedAt: longAgo,
        userId: admin.id,
        outputMode: TaskOutputMode.STORE_ONLY,
      })),
    );
    const pulse = (overdue?: number) =>
      PulseHealthRepository.executePulse(
        {
          taskNames: [burstRoute],
          overdueMs: overdue,
          systemLocale: defaultLocale,
        },
        logger,
        defaultLocale,
      );
    burstInFlight = 0;
    try {
      const first = pulse();
      while (burstInFlight < MAX_CONCURRENT_PULSE_TASKS) {
        await Bun.sleep(1);
      }
      const results = await Promise.all([first, pulse(overdueMs)]);

      const succeeded = results.map((result) =>
        result.success ? result.data.summary.tasksSucceeded : [],
      );
      expect(succeeded.flat().toSorted()).toEqual(ids.toSorted());
      // Both took part, so the second one really met waiting tasks.
      expect(succeeded.every((taken) => taken.length > 0)).toBe(true);
      const rows = await db
        .select({ runs: cronTasks.executionCount })
        .from(cronTasks)
        .where(inArray(cronTasks.id, ids));
      expect(rows).toEqual(ids.map(() => ({ runs: 1 })));
    } finally {
      await db
        .delete(cronTaskExecutions)
        .where(inArray(cronTaskExecutions.taskId, ids));
      await db.delete(cronTasks).where(inArray(cronTasks.id, ids));
    }
  },
);

test("a task whose claim fails stays due and does not stop the others", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const ids = ["pulse-claim-rejected", "pulse-claim-accepted"];
  await db.insert(cronTasks).values(
    ids.map((id) => ({
      id,
      shortId: id,
      routeId: burstRoute,
      displayName: `Claim fixture ${id}`,
      category: TaskCategory.MONITORING,
      priority: CronTaskPriority.LOW,
      schedule: "* * * * *",
      userId: admin.id,
      outputMode: TaskOutputMode.STORE_ONLY,
    })),
  );
  await pg.exec(
    `ALTER TABLE cron_task_executions ADD CONSTRAINT fixture_reject_claim CHECK (task_id <> '${ids[0]}') NOT VALID`,
  );
  try {
    const result = await PulseHealthRepository.executePulse(
      { force: true, taskNames: [burstRoute], systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );
    expect(result.success && result.data.summary).toMatchObject({
      tasksFailed: [ids[0]],
      tasksSucceeded: [ids[1]],
    });
    const [rejected] = await db
      .select()
      .from(cronTasks)
      .where(eq(cronTasks.id, "pulse-claim-rejected"));
    expect(rejected).toMatchObject({
      lastExecutedAt: null,
      lastExecutionStatus: null,
      runStartedAt: null,
    });
  } finally {
    await pg.exec(
      "ALTER TABLE cron_task_executions DROP CONSTRAINT fixture_reject_claim",
    );
    await db
      .delete(cronTaskExecutions)
      .where(inArray(cronTaskExecutions.taskId, ids));
    await db.delete(cronTasks).where(inArray(cronTasks.id, ids));
  }
});

test("a task of a newer build waits for the node that has its route", async () => {
  const { PulseHealthRepository } = await import("./repository");
  const { realtimeEnv } = await import("../../realtime/server/env");
  const { leftByBothNodesMs, mainPulseIntervalMs, MINUTE_MS } = await import(
    "./timing"
  );
  const id = "pulse-route-of-newer-build";
  const nodeBefore = realtimeEnv.HA_NODE;
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  const row = async () => {
    const [task] = await db.select().from(cronTasks).where(eq(cronTasks.id, id));
    return task;
  };
  const pulse = async (overdueMs?: number) => {
    const result = await PulseHealthRepository.executePulse(
      { taskNames: [id], overdueMs, systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );
    return result.success ? result.data.summary : null;
  };
  await db.insert(cronTasks).values({
    id,
    shortId: id,
    routeId: id,
    displayName: id,
    category: TaskCategory.MONITORING,
    priority: CronTaskPriority.LOW,
    schedule: "* * * * *",
    outputMode: TaskOutputMode.STORE_ONLY,
  });
  try {
    realtimeEnv.HA_NODE = "s1";
    // Just stored by the other node, for either role of this one.
    expect(await pulse()).toMatchObject({ tasksSkipped: [id], tasksDue: [] });
    const longAgo = new Date(
      Date.now() - leftByBothNodesMs(mainPulseIntervalMs()) - 2 * MINUTE_MS,
    );
    await db
      .update(cronTasks)
      .set({ createdAt: longAgo })
      .where(eq(cronTasks.id, id));
    expect(await pulse(0)).toMatchObject({ tasksSkipped: [id], tasksDue: [] });
    expect(await row()).toMatchObject({
      lastExecutedAt: null,
      lastExecutionStatus: null,
      errorCount: 0,
    });
    expect(errors).not.toHaveBeenCalled();

    // Both nodes had their turn: the route exists nowhere.
    expect(await pulse()).toMatchObject({ tasksFailed: [id] });
    expect(await row()).toMatchObject({
      lastExecutionStatus: CronTaskStatus.FAILED,
    });
    expect(errors.mock.calls[0]?.[0]).toContain("unknown routeId");
  } finally {
    realtimeEnv.HA_NODE = nodeBefore;
    errors.mockRestore();
    await db.delete(cronTaskExecutions).where(eq(cronTaskExecutions.taskId, id));
    await db.delete(cronTasks).where(eq(cronTasks.id, id));
  }
});

test("a memory run with nothing new is recorded without asking a model", async () => {
  const routeId = CORTEX_DREAM_RUN_ALIAS;
  const { PulseHealthRepository } = await import("./repository");
  await db.insert(cronTasks).values({
    id: idleTaskId,
    shortId: idleTaskId,
    routeId,
    displayName: "Dreaming",
    category: TaskCategory.SYSTEM,
    priority: CronTaskPriority.LOW,
    schedule: "* * * * *",
    userId: admin.id,
    outputMode: TaskOutputMode.NOTIFY_ALWAYS,
  });
  try {
    const result = await PulseHealthRepository.executePulse(
      { taskNames: [routeId], systemLocale: defaultLocale },
      logger,
      defaultLocale,
    );
    // The handler of this route fails in this file: it was not called.
    expect(result.success && result.data.summary).toMatchObject({
      tasksSkipped: expect.arrayContaining([idleTaskId]),
      tasksFailed: [],
    });
    const rows = await db
      .select()
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, idleTaskId));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      status: CronTaskStatus.SKIPPED,
      result: { outcome: NOTHING_NEW },
      error: null,
    });
    const [after] = await db
      .select()
      .from(cronTasks)
      .where(eq(cronTasks.id, idleTaskId));
    expect(after).toMatchObject({
      lastExecutionStatus: CronTaskStatus.SKIPPED,
      lastSkipReason: "nothingNew",
      runStartedAt: null,
    });
    expect(after?.lastExecutedAt).not.toBeNull();
  } finally {
    await db
      .delete(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, idleTaskId));
    await db.delete(cronTasks).where(eq(cronTasks.id, idleTaskId));
  }
});
