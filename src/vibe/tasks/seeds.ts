/**
 * Task System Seeds
 * Upserts all cron task definitions into the database on startup.
 * Task runners (dev-only infrastructure) are excluded.
 * Runs for both dev and prod so the UI always shows all tasks.
 */

/* eslint-disable i18next/no-literal-string */

import { and, eq, inArray, isNotNull, isNull, like, sql } from "drizzle-orm";

import { AI_RUN_ALIAS } from "../agent/ai-stream/run/constants";
import { chatSettings } from "../agent/chat/settings/db";
import {
  AUTOPILOT_DEFAULT_SCHEDULE,
  defaultAutopilotScheduleForUser,
  defaultDreamerScheduleForUser,
  DREAM_DEFAULT_PROMPT,
  isFormerDreamDefault,
  LEGACY_AUTOPILOT_DEFAULT_SCHEDULE,
  LEGACY_MAMA_DEFAULT_SCHEDULE,
  MAMA_DEFAULT_SCHEDULE,
} from "../agent/chat/settings/pulse/constants";
import {
  STORAGE_PURGE_OWNER_AUDIT_TASK_ID,
  STORAGE_PURGE_TASK_ID,
} from "../agent/chat/storage/storage-purge/constants";
import {
  CORTEX_DREAM_RUN_ALIAS,
  DREAM_SKILL_ID,
} from "../agent/cortex/dream/constants";
import { getPreferredToolName } from "../core/core-utils/path";
import type { WidgetData } from "../core/utils/json";
import { db } from "../database";
import type { EndpointLogger } from "../logger/types";
import type { NewCronTask } from "./cron/db";
import { cronTasks } from "./cron/db";
import { CronTaskPriority } from "./enum";
import {
  LEGACY_MINUTE_ZERO_SCHEDULES,
  LEGACY_TASK_INPUTS,
} from "./legacy-schedules";

/**
 * Upsert all cron tasks from the task registry into the DB.
 * Upserts by id (primary key) - each task has a hardcoded stable identity.
 * Task runners are excluded (dev-only infrastructure tasks).
 */
async function upsertTaskDefinitions(logger: EndpointLogger): Promise<void> {
  const { taskRegistry } = await import("@/generated/tasks/index");

  // Only cron tasks go into cronTasks DB table
  // task-runners are dev-only and not persisted
  const { cronTasks: cronTaskDefs } = taskRegistry;

  if (cronTaskDefs.length === 0) {
    logger.debug("No cron tasks to seed");
    return;
  }

  logger.debug(
    `Upserting ${cronTaskDefs.length} cron task definitions into DB`,
  );

  const taskRows: NewCronTask<Record<string, WidgetData>>[] = cronTaskDefs.map(
    (task) => ({
      // id: stable identity - multiple tasks can share the same routeId (endpoint)
      id: task.id,
      // shortId: system tasks mirror their id (already a short slug like "db-health")
      shortId: task.id,
      // routeId: which endpoint to call - first alias or canonical path
      routeId: getPreferredToolName(task.definition),
      displayName: task.name,
      description: task.description,
      category: task.category,
      schedule: task.schedule,
      enabled: task.enabled,
      priority: task.priority ?? CronTaskPriority.MEDIUM,
      timeout: task.timeout ?? 300000,
      // taskInput is a flat merge of all inputs the task executes with.
      // splitTaskArgs() splits by schema at execution time.
      taskInput: task.taskInput ?? {},
      runOnce: task.runOnce ?? false,
      historyInterval: task.historyInterval ?? null,
      hidden: task.hidden ?? false,
      // System tasks have no user owner (null userId)
      userId: null,
    }),
  );

  // Upsert by id (primary key).
  // Do NOT overwrite enabled/schedule/priority/timeout/taskInput - those are user-overridable.
  for (const row of taskRows) {
    await db
      .insert(cronTasks)
      .values(row)
      .onConflictDoUpdate({
        target: [cronTasks.id],
        set: {
          routeId: sql`excluded.route_id`,
          shortId: sql`excluded.short_id`,
          displayName: sql`excluded.display_name`,
          description: sql`excluded.description`,
          category: sql`excluded.category`,
          historyInterval: sql`excluded.history_interval`,
          hidden: sql`excluded.hidden`,
          updatedAt: new Date(),
        },
      });
  }

  // Migrate untouched legacy minute-0 default schedules onto staggered slots so
  // existing installs move off the top-of-hour burst without clobbering custom
  // operator or user schedules.
  await migrateLegacyMinuteZeroSchedules(taskRows, logger);
  await migrateLegacyTaskInputs(taskRows, logger);
  await migrateMemoryRunTasks(logger);
  await migrateDailyDreamDefaults(logger);

  // The renamed cleanup endpoint has its own seeded task. Retire the old
  // schedule while keeping its execution history and the replacement's settings.
  const guestMediaCleanupId = "guest-media-cleanup";
  const guestMediaCleanup = taskRows.find(
    (row) => row.id === guestMediaCleanupId,
  );
  if (guestMediaCleanup) {
    // Existing dev/preview rows predate the production-only registration.
    if (!guestMediaCleanup.enabled) {
      await db
        .update(cronTasks)
        .set({ enabled: false, nextExecutionAt: null, updatedAt: new Date() })
        .where(
          and(
            eq(cronTasks.id, guestMediaCleanupId),
            eq(cronTasks.enabled, true),
            isNull(cronTasks.userId),
          ),
        );
    }
    const [retired] = await db
      .update(cronTasks)
      .set({ enabled: false, nextExecutionAt: null, updatedAt: new Date() })
      .where(
        and(
          eq(cronTasks.id, "incognito-media-cleanup"),
          eq(cronTasks.routeId, "incognito-media-cleanup"),
          eq(cronTasks.enabled, true),
          isNull(cronTasks.userId),
        ),
      )
      .returning({ id: cronTasks.id });
    if (retired) {
      logger.info("Retired replaced system cron task", {
        taskId: retired.id,
        replacementTaskId: guestMediaCleanupId,
      });
    }
  }

  // The regular storage purge now drains the audit backlog from the owner index.
  // Keep the retired task's execution history.
  await db
    .update(cronTasks)
    .set({ enabled: false, nextExecutionAt: null, updatedAt: new Date() })
    .where(
      and(
        eq(cronTasks.id, STORAGE_PURGE_OWNER_AUDIT_TASK_ID),
        eq(cronTasks.routeId, STORAGE_PURGE_TASK_ID),
        eq(cronTasks.enabled, true),
        isNull(cronTasks.userId),
      ),
    );

  logger.debug(
    `Successfully upserted ${taskRows.length} cron task definitions`,
  );
}

/**
 * The nightly memory run has a route of its own. Until 2027-01 it was an AI run
 * of the Dreamer with our instructions. One with the person's own stays that.
 */
export async function migrateMemoryRunTasks(
  logger: EndpointLogger,
): Promise<number> {
  const input = cronTasks.taskInput;
  const moved = await db
    .update(cronTasks)
    .set({
      routeId: CORTEX_DREAM_RUN_ALIAS,
      taskInput: sql`jsonb_strip_nulls(jsonb_build_object('favoriteId', ${input}->'favoriteId', 'subFolderId', ${input}->'subFolderId'))`,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(cronTasks.routeId, AI_RUN_ALIAS),
        isNotNull(cronTasks.userId),
        sql`${input}->>'skill' = ${DREAM_SKILL_ID}`,
        sql`${input}->>'prompt' = ${DREAM_DEFAULT_PROMPT}`,
      ),
    )
    .returning({ id: cronTasks.id });
  if (moved.length > 0) {
    logger.info("Moved memory runs to their own route", {
      moved: moved.length,
    });
  }
  return moved.length;
}

/**
 * Move untouched legacy minute-0 default schedules onto their staggered slots.
 *
 * Advances `lastExecutedAt` to `GREATEST(last_executed_at, now)` for rows that
 * have already run so moving a schedule later in the hour (e.g. 06:00 -> 06:22)
 * does not trigger an immediate catch-up re-run on deploy.
 */
/**
 * Move system task rows whose stored taskInput still equals an earlier code
 * default onto the current default. Customised inputs stay untouched.
 */
export async function migrateLegacyTaskInputs(
  taskRows: ReadonlyArray<{
    id: string;
    taskInput?: Record<string, WidgetData>;
  }>,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<number> {
  let migrated = 0;
  for (const row of taskRows) {
    const legacyInputs = LEGACY_TASK_INPUTS[row.id];
    if (!legacyInputs || !row.taskInput) {
      continue;
    }
    for (const legacy of legacyInputs) {
      const updated = await db
        .update(cronTasks)
        .set({ taskInput: row.taskInput, updatedAt: now })
        .where(
          and(
            eq(cronTasks.id, row.id),
            isNull(cronTasks.userId),
            sql`${cronTasks.taskInput} = ${JSON.stringify(legacy)}::jsonb`,
          ),
        )
        .returning({ id: cronTasks.id });
      migrated += updated.length;
    }
  }
  if (migrated > 0) {
    logger.info("Moved system cron tasks off a legacy default input", {
      migrated,
    });
  }
  return migrated;
}

export async function migrateLegacyMinuteZeroSchedules(
  taskRows: ReadonlyArray<{ id: string; schedule: string }>,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<{ systemMigrated: number; userPulseMigrated: number }> {
  const watermarkSql = sql`CASE WHEN ${cronTasks.lastExecutedAt} IS NOT NULL THEN GREATEST(${cronTasks.lastExecutedAt}, ${now.toISOString()}::timestamp) ELSE NULL END`;
  let systemMigrated = 0;

  for (const row of taskRows) {
    const legacySchedules = LEGACY_MINUTE_ZERO_SCHEDULES[row.id];
    if (!legacySchedules || legacySchedules.includes(row.schedule)) {
      continue;
    }
    const updated = await db
      .update(cronTasks)
      .set({
        schedule: row.schedule,
        nextExecutionAt: null,
        lastExecutedAt: watermarkSql,
        updatedAt: now,
      })
      .where(
        and(
          eq(cronTasks.id, row.id),
          isNull(cronTasks.userId),
          inArray(cronTasks.schedule, [...legacySchedules]),
        ),
      )
      .returning({ id: cronTasks.id });
    systemMigrated += updated.length;
  }

  // Migrate the shared Mama heartbeat if it is still on legacy "0 */4 * * *".
  const migratedMama = await db
    .update(cronTasks)
    .set({
      schedule: MAMA_DEFAULT_SCHEDULE,
      nextExecutionAt: null,
      lastExecutedAt: watermarkSql,
      updatedAt: now,
    })
    .where(
      and(
        eq(cronTasks.id, "thea-mama"),
        isNull(cronTasks.userId),
        eq(cronTasks.schedule, LEGACY_MAMA_DEFAULT_SCHEDULE),
      ),
    )
    .returning({ id: cronTasks.id });
  systemMigrated += migratedMama.length;

  // Spread user-owned Autopilot rows still on exact legacy minute-0 or shared
  // single-minute defaults onto deterministic per-user minutes (5..54), and keep
  // chat_settings aligned so a later settings save does not revert them.
  const sharedAutopilotSchedules = [
    LEGACY_AUTOPILOT_DEFAULT_SCHEDULE,
    AUTOPILOT_DEFAULT_SCHEDULE,
  ];
  let userPulseMigrated = 0;

  const legacyAutopilotRows = await db
    .select({
      id: cronTasks.id,
      userId: cronTasks.userId,
      schedule: cronTasks.schedule,
    })
    .from(cronTasks)
    .where(
      and(
        like(cronTasks.id, "autopilot-%"),
        isNotNull(cronTasks.userId),
        inArray(cronTasks.schedule, sharedAutopilotSchedules),
      ),
    );
  for (const autopilot of legacyAutopilotRows) {
    if (!autopilot.userId) {
      continue;
    }
    const nextSchedule = defaultAutopilotScheduleForUser(autopilot.userId);
    if (nextSchedule === autopilot.schedule) {
      continue;
    }
    const updated = await db
      .update(cronTasks)
      .set({
        schedule: nextSchedule,
        nextExecutionAt: null,
        lastExecutedAt: watermarkSql,
        updatedAt: now,
      })
      .where(
        and(
          eq(cronTasks.id, autopilot.id),
          eq(cronTasks.schedule, autopilot.schedule),
        ),
      )
      .returning({ id: cronTasks.id });
    if (updated.length > 0) {
      userPulseMigrated += updated.length;
      await db
        .update(chatSettings)
        .set({ autopilotSchedule: nextSchedule, updatedAt: now })
        .where(
          and(
            eq(chatSettings.userId, autopilot.userId),
            inArray(chatSettings.autopilotSchedule, sharedAutopilotSchedules),
          ),
        );
    }
  }

  if (systemMigrated > 0 || userPulseMigrated > 0) {
    logger.info("Migrated legacy minute-0 cron schedules to staggered slots", {
      systemMigrated,
      userPulseMigrated,
    });
  }

  return { systemMigrated, userPulseMigrated };
}

/**
 * Dreaming ran every night unless the person chose otherwise; now once a week.
 * Moves the tasks and settings still on that former default. A chosen time,
 * "every day" included, is written differently and stays. No run is due by it.
 */
export async function migrateDailyDreamDefaults(
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<number> {
  const watermarkSql = sql`CASE WHEN ${cronTasks.lastExecutedAt} IS NOT NULL THEN GREATEST(${cronTasks.lastExecutedAt}, ${now.toISOString()}::timestamp) ELSE NULL END`;
  const rows = await db
    .select({
      id: cronTasks.id,
      userId: cronTasks.userId,
      schedule: cronTasks.schedule,
    })
    .from(cronTasks)
    .where(
      and(
        like(cronTasks.id, "dream-%"),
        isNotNull(cronTasks.userId),
        like(cronTasks.schedule, "% 2 * * *"),
      ),
    );
  let migrated = 0;
  for (const { id, userId, schedule } of rows) {
    if (!userId || !isFormerDreamDefault(schedule)) {
      continue;
    }
    const next = defaultDreamerScheduleForUser(userId);
    const updated = await db
      .update(cronTasks)
      .set({
        schedule: next,
        nextExecutionAt: null,
        lastExecutedAt: watermarkSql,
        updatedAt: now,
      })
      .where(and(eq(cronTasks.id, id), eq(cronTasks.schedule, schedule)))
      .returning({ id: cronTasks.id });
    if (updated.length === 0) {
      continue;
    }
    migrated += 1;
    await db
      .update(chatSettings)
      .set({ dreamerSchedule: next, updatedAt: now })
      .where(
        and(
          eq(chatSettings.userId, userId),
          // The setting may still hold an older shared default than the task.
          inArray(chatSettings.dreamerSchedule, [
            schedule,
            "0 2 * * *",
            "17 2 * * *",
          ]),
        ),
      );
  }
  if (migrated > 0) {
    logger.info("Moved nightly Dreaming defaults to once a week", { migrated });
  }
  return migrated;
}

export async function dev(logger: EndpointLogger): Promise<void> {
  logger.debug("🌱 Seeding task definitions (dev)...");
  await upsertTaskDefinitions(logger);
}

export async function prod(logger: EndpointLogger): Promise<void> {
  logger.debug("🌱 Seeding task definitions (prod)...");
  await upsertTaskDefinitions(logger);
}

export async function test(logger: EndpointLogger): Promise<void> {
  logger.debug("🌱 Seeding task definitions (test)...");
  await upsertTaskDefinitions(logger);
}

// Run early so tasks are in DB before other seeds that may depend on them
export const priority = 1;
