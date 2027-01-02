import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { AI_RUN_ALIAS } from "../agent/ai-stream/run/constants";
import { chatSettings } from "../agent/chat/settings/db";
import {
  AUTOPILOT_DEFAULT_SCHEDULE,
  defaultAutopilotScheduleForUser,
  defaultDreamerScheduleForUser,
  DREAM_DEFAULT_PROMPT,
  LEGACY_AUTOPILOT_DEFAULT_SCHEDULE,
  LEGACY_MAMA_DEFAULT_SCHEDULE,
  MAMA_DEFAULT_SCHEDULE,
} from "../agent/chat/settings/pulse/constants";
import {
  CORTEX_DREAM_RUN_ALIAS,
  DREAM_SKILL_ID,
} from "../agent/cortex/dream/constants";
import { cronTasks } from "./cron/db";
import { isCronTaskDue } from "./cron-formatter";
import { CronTaskPriority, TaskCategory } from "./enum";

const pg = new PGlite();
const db = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);

mock.module("../database", () => ({ db }));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE cron_tasks (
      id text PRIMARY KEY,
      short_id text,
      route_id text NOT NULL,
      display_name text NOT NULL,
      description text,
      version text DEFAULT '1.0.0' NOT NULL,
      category text NOT NULL,
      schedule text NOT NULL,
      timezone text DEFAULT 'UTC',
      enabled boolean DEFAULT true NOT NULL,
      hidden boolean DEFAULT false NOT NULL,
      priority text NOT NULL,
      timeout integer DEFAULT 300000,
      retries integer DEFAULT 3,
      retry_delay integer DEFAULT 30000,
      task_input jsonb DEFAULT '{}' NOT NULL,
      run_once boolean DEFAULT false NOT NULL,
      output_mode text DEFAULT 'store_only' NOT NULL,
      notification_targets jsonb DEFAULT '[]' NOT NULL,
      repeat_rule text, schedule_valid_from timestamp DEFAULT now(),
      last_ran_at timestamp,
      last_skipped_at timestamp,
      last_skip_reason text,
      last_executed_at timestamp,
      last_execution_status text,
      last_execution_duration integer,
      run_started_at timestamp,
      run_owner text,
      next_execution_at timestamp,
      history_interval integer,
      last_history_logged_at timestamp,
      execution_count integer DEFAULT 0 NOT NULL,
      success_count integer DEFAULT 0 NOT NULL,
      error_count integer DEFAULT 0 NOT NULL,
      average_execution_time integer,
      consecutive_failures integer DEFAULT 0 NOT NULL,
      target_instance text,
      tags jsonb DEFAULT '[]' NOT NULL,
      user_id uuid,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    ${looseTable(chatSettings)}
    ALTER TABLE chat_settings ADD UNIQUE (user_id);
  `);
});

afterAll(async () => {
  await pg.close();
});

test("migrateLegacyMinuteZeroSchedules migrates untouched defaults, preserves custom schedules, and avoids deploy re-fire", async () => {
  const { migrateDailyDreamDefaults, migrateLegacyMinuteZeroSchedules } =
    await import("./seeds");
  const deployTime = new Date("2026-12-06T07:15:00Z");
  const ranAt0602 = new Date("2026-12-06T06:02:30Z");
  const userA = "11111111-1111-4111-8111-111111111111";
  const userB = "22222222-2222-4222-8222-222222222222";
  const userC = "33333333-3333-4333-8333-333333333333";

  await db.insert(chatSettings).values([
    {
      userId: userA,
      dreamerSchedule: "0 2 * * *",
      autopilotSchedule: LEGACY_AUTOPILOT_DEFAULT_SCHEDULE,
    },
    {
      userId: userB,
      dreamerSchedule: "0 */2 * * *",
      autopilotSchedule: "15 9 * * 1-5",
    },
    {
      userId: userC,
      dreamerSchedule: "17 2 * * *",
      autopilotSchedule: AUTOPILOT_DEFAULT_SCHEDULE,
    },
  ]);

  await db.insert(cronTasks).values([
    {
      id: "guest-media-cleanup",
      shortId: "guest-media-cleanup",
      routeId: "guest-media-cleanup",
      displayName: "guest-media-cleanup",
      category: TaskCategory.MAINTENANCE,
      schedule: "0 6 * * *",
      priority: CronTaskPriority.LOW,
      lastExecutedAt: ranAt0602,
      userId: null,
    },
    {
      id: "indexnow-submit",
      shortId: "indexnow-submit",
      routeId: "indexnow-submit",
      displayName: "indexnow-submit",
      category: TaskCategory.MAINTENANCE,
      // Prod DB still carried the old hourly :00 schedule
      schedule: "0 * * * *",
      priority: CronTaskPriority.LOW,
      lastExecutedAt: null,
      userId: null,
    },
    {
      id: "finance-balances-hourly",
      shortId: "finance-balances-hourly",
      routeId: "finance-ingest",
      displayName: "finance-balances-hourly",
      category: TaskCategory.MONITORING,
      // Operator customized this schedule — must NOT be overwritten
      schedule: "27 * * * *",
      priority: CronTaskPriority.MEDIUM,
      lastExecutedAt: ranAt0602,
      userId: null,
    },
    {
      id: "thea-mama",
      shortId: "thea-mama",
      routeId: "ai-run",
      displayName: "Mama Heartbeat",
      category: TaskCategory.SYSTEM,
      schedule: LEGACY_MAMA_DEFAULT_SCHEDULE,
      priority: CronTaskPriority.LOW,
      lastExecutedAt: ranAt0602,
      userId: null,
    },
    {
      id: `dream-${userA.slice(0, 8)}`,
      shortId: `dream-${userA.slice(0, 8)}`,
      routeId: "ai-run",
      displayName: "Dreaming",
      category: TaskCategory.SYSTEM,
      schedule: "0 2 * * *",
      priority: CronTaskPriority.LOW,
      lastExecutedAt: new Date("2026-12-06T02:01:00Z"),
      userId: userA,
    },
    {
      id: `autopilot-${userA.slice(0, 8)}`,
      shortId: `autopilot-${userA.slice(0, 8)}`,
      routeId: "ai-run",
      displayName: "Autopilot",
      category: TaskCategory.SYSTEM,
      schedule: LEGACY_AUTOPILOT_DEFAULT_SCHEDULE,
      priority: CronTaskPriority.LOW,
      lastExecutedAt: new Date("2026-12-04T08:02:00Z"),
      userId: userA,
    },
    {
      id: `dream-${userB.slice(0, 8)}`,
      shortId: `dream-${userB.slice(0, 8)}`,
      routeId: "ai-run",
      displayName: "Dreaming",
      category: TaskCategory.SYSTEM,
      schedule: "0 */2 * * *",
      priority: CronTaskPriority.LOW,
      lastExecutedAt: ranAt0602,
      userId: userB,
    },
    {
      id: `dream-${userC.slice(0, 8)}`,
      shortId: `dream-${userC.slice(0, 8)}`,
      routeId: "ai-run",
      displayName: "Dreaming",
      category: TaskCategory.SYSTEM,
      schedule: "17 2 * * *",
      priority: CronTaskPriority.LOW,
      lastExecutedAt: new Date("2026-12-06T02:18:00Z"),
      userId: userC,
    },
    {
      id: `autopilot-${userC.slice(0, 8)}`,
      shortId: `autopilot-${userC.slice(0, 8)}`,
      routeId: "ai-run",
      displayName: "Autopilot",
      category: TaskCategory.SYSTEM,
      schedule: AUTOPILOT_DEFAULT_SCHEDULE,
      priority: CronTaskPriority.LOW,
      lastExecutedAt: new Date("2026-12-04T08:24:00Z"),
      userId: userC,
    },
  ]);

  const first = await migrateLegacyMinuteZeroSchedules(
    [
      { id: "guest-media-cleanup", schedule: "22 6 * * *" },
      { id: "indexnow-submit", schedule: "14,29,44,59 * * * *" },
      { id: "finance-balances-hourly", schedule: "11 * * * *" },
    ],
    logger,
    deployTime,
  );
  expect(first).toEqual({ systemMigrated: 3, userPulseMigrated: 2 });
  expect(await migrateDailyDreamDefaults(logger, deployTime)).toBe(2);

  const [guest] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, "guest-media-cleanup"));
  expect(guest?.schedule).toBe("22 6 * * *");
  // Watermark advanced to deployTime -> NOT due immediately after deploy!
  expect(guest?.lastExecutedAt?.getTime()).toBe(deployTime.getTime());
  expect(
    isCronTaskDue(
      logger,
      guest?.schedule ?? "",
      deployTime,
      guest?.lastExecutedAt,
    ),
  ).toBe(false);

  const [indexnow] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, "indexnow-submit"));
  expect(indexnow?.schedule).toBe("14,29,44,59 * * * *");
  // Never-run task keeps null lastExecutedAt
  expect(indexnow?.lastExecutedAt).toBeNull();

  const [finance] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, "finance-balances-hourly"));
  // Operator custom schedule untouched
  expect(finance?.schedule).toBe("27 * * * *");
  expect(finance?.lastExecutedAt?.getTime()).toBe(ranAt0602.getTime());

  const [mama] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, "thea-mama"));
  expect(mama?.schedule).toBe(MAMA_DEFAULT_SCHEDULE);

  const [dreamA] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, `dream-${userA.slice(0, 8)}`));
  expect(dreamA?.schedule).toBe(defaultDreamerScheduleForUser(userA));
  expect(
    isCronTaskDue(
      logger,
      dreamA?.schedule ?? "",
      deployTime,
      dreamA?.lastExecutedAt,
    ),
  ).toBe(false);

  const [autopilotA] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, `autopilot-${userA.slice(0, 8)}`));
  expect(autopilotA?.schedule).toBe(defaultAutopilotScheduleForUser(userA));

  const [settingsA] = await db
    .select()
    .from(chatSettings)
    .where(eq(chatSettings.userId, userA));
  expect(settingsA?.dreamerSchedule).toBe(defaultDreamerScheduleForUser(userA));
  expect(settingsA?.autopilotSchedule).toBe(
    defaultAutopilotScheduleForUser(userA),
  );

  // User B custom schedules untouched
  const [dreamB] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, `dream-${userB.slice(0, 8)}`));
  expect(dreamB?.schedule).toBe("0 */2 * * *");

  // User C shared single-minute defaults spread onto deterministic per-user slots
  const [dreamC] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, `dream-${userC.slice(0, 8)}`));
  expect(dreamC?.schedule).toBe(defaultDreamerScheduleForUser(userC));
  const [autopilotC] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, `autopilot-${userC.slice(0, 8)}`));
  expect(autopilotC?.schedule).toBe(defaultAutopilotScheduleForUser(userC));
  const [settingsC] = await db
    .select()
    .from(chatSettings)
    .where(eq(chatSettings.userId, userC));
  expect(settingsC?.dreamerSchedule).toBe(defaultDreamerScheduleForUser(userC));
  expect(settingsC?.autopilotSchedule).toBe(
    defaultAutopilotScheduleForUser(userC),
  );

  // Re-running is a no-op (idempotent)
  const second = await migrateLegacyMinuteZeroSchedules(
    [
      { id: "guest-media-cleanup", schedule: "22 6 * * *" },
      { id: "indexnow-submit", schedule: "14,29,44,59 * * * *" },
      { id: "finance-balances-hourly", schedule: "11 * * * *" },
    ],
    logger,
    deployTime,
  );
  expect(second).toEqual({ systemMigrated: 0, userPulseMigrated: 0 });
  expect(await migrateDailyDreamDefaults(logger, deployTime)).toBe(0);
});

test("migrateLegacyTaskInputs moves an untouched legacy default input and keeps a custom one", async () => {
  const { migrateLegacyTaskInputs } = await import("./seeds");
  const base = {
    routeId: "provider-cost-settle",
    displayName: "provider-cost-settle",
    category: TaskCategory.MAINTENANCE,
    schedule: "7/10 * * * *",
    priority: CronTaskPriority.LOW,
  };
  await db.insert(cronTasks).values([
    {
      ...base,
      id: "provider-cost-settle",
      shortId: "provider-cost-settle",
      taskInput: { dryRun: false, batchSize: 50 },
      userId: null,
    },
  ]);
  const current = { batchSize: 500, dryRun: false };

  const first = await migrateLegacyTaskInputs(
    [{ id: "provider-cost-settle", taskInput: current }],
    logger,
  );
  expect(first).toBe(1);
  const [row] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, "provider-cost-settle"));
  expect(row?.taskInput).toEqual(current);

  // A customised input is never overwritten.
  await db
    .update(cronTasks)
    .set({ taskInput: { batchSize: 120, dryRun: false } })
    .where(eq(cronTasks.id, "provider-cost-settle"));
  const second = await migrateLegacyTaskInputs(
    [{ id: "provider-cost-settle", taskInput: current }],
    logger,
  );
  expect(second).toBe(0);
  const [custom] = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.id, "provider-cost-settle"));
  expect(custom?.taskInput).toEqual({ batchSize: 120, dryRun: false });
});

test("migrateMemoryRunTasks gives the memory run its own route and leaves every other run", async () => {
  const { migrateMemoryRunTasks } = await import("./seeds");
  const userId = "44444444-4444-4444-8444-444444444444";
  const folder = "55555555-5555-4555-8555-555555555555";
  const favorite = "66666666-6666-4666-8666-666666666666";
  const ours = {
    skill: DREAM_SKILL_ID,
    prompt: DREAM_DEFAULT_PROMPT,
    maxTurns: 10,
    subFolderId: folder,
    excludeMemories: false,
  };
  const inputs: Record<string, Record<string, WidgetData>> = {
    "memory-plain": ours,
    "memory-favorite": { ...ours, favoriteId: favorite },
    "memory-null": { ...ours, favoriteId: null },
    "memory-own-words": { ...ours, prompt: "Sort my recipes." },
    "memory-other-skill": { ...ours, skill: "hermes-autopilot" },
  };
  const lastExecutedAt = new Date("2026-12-31T02:17:00Z");
  await db.insert(cronTasks).values(
    Object.entries(inputs).map(([id, taskInput]) => ({
      id,
      shortId: id,
      routeId: AI_RUN_ALIAS,
      displayName: "Dreaming",
      category: TaskCategory.SYSTEM,
      schedule: "17 2 * * *",
      priority: CronTaskPriority.LOW,
      taskInput,
      lastExecutedAt,
      userId,
    })),
  );

  expect(await migrateMemoryRunTasks(logger)).toBe(3);
  expect(await migrateMemoryRunTasks(logger)).toBe(0);

  const rows = await db
    .select()
    .from(cronTasks)
    .where(eq(cronTasks.userId, userId));
  expect(
    Object.fromEntries(
      rows.map(({ id, routeId, taskInput }) => [id, { routeId, taskInput }]),
    ),
  ).toEqual({
    "memory-plain": {
      routeId: CORTEX_DREAM_RUN_ALIAS,
      taskInput: { subFolderId: folder },
    },
    "memory-favorite": {
      routeId: CORTEX_DREAM_RUN_ALIAS,
      taskInput: { favoriteId: favorite, subFolderId: folder },
    },
    "memory-null": {
      routeId: CORTEX_DREAM_RUN_ALIAS,
      taskInput: { subFolderId: folder },
    },
    "memory-own-words": {
      routeId: AI_RUN_ALIAS,
      taskInput: inputs["memory-own-words"],
    },
    "memory-other-skill": {
      routeId: AI_RUN_ALIAS,
      taskInput: inputs["memory-other-skill"],
    },
  });
  // It must not start at once because it moved.
  expect(rows.map((row) => row.lastExecutedAt)).toEqual(
    rows.map(() => lastExecutedAt),
  );
});
