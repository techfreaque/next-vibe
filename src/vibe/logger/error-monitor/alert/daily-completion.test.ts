import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { defaultLocale } from "../../../core/i18n/core/config";
import { shouldRecordSuccessfulExecution } from "../../../tasks/cron/create-execution";
import { dailyCronExpression } from "../../../tasks/cron-formatter";
import { CronTaskStatus } from "../../../tasks/enum";
import { createLogger } from "../../create-logger";
import { DAILY_TASK_MISSED, fingerprintFromEvidence } from "../../fingerprint-evidence";

const pg = new PGlite();
const db = drizzle(pg);
const sendOperationalAlert = mock(async () => {});
mock.module("../../../database", () => ({ db }));
mock.module("./repository", () => ({ sendOperationalAlert }));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE error_log_alert_state (id text PRIMARY KEY, last_attempt_at timestamptz NOT NULL);
    CREATE TABLE cron_tasks (
      id text PRIMARY KEY, schedule text NOT NULL, route_id text DEFAULT 'test-task',
      timezone text DEFAULT 'UTC', enabled boolean DEFAULT true, run_once boolean DEFAULT false,
      created_at timestamp DEFAULT '2026-12-01'
    );
    CREATE TABLE cron_task_executions (
      task_id text NOT NULL, status text DEFAULT 'status.completed',
      started_at timestamp NOT NULL, completed_at timestamp,
      is_dry_run boolean DEFAULT false, result jsonb
    );
  `);
});

afterAll(async () => {
  await pg.close();
});

it("reports each closed daily deadline once, including after a monitor outage", async () => {
  const { checkDailyTaskCompletion } = await import("./daily-completion");
  const logger = createLogger(false, defaultLocale);
  const errors = mock(() => {});
  logger.error = errors;
  await pg.exec(`
    INSERT INTO error_log_alert_state VALUES ('daily-task-completion', '2026-12-28');
    INSERT INTO cron_tasks (id, schedule) VALUES
      ('valid', '42 6 * * *'), ('silent', '@daily'), ('skips', '42 6 * * *'),
      ('late', '42 6 * * *'), ('hourly', '42 * * * *'), ('new-task', '42 6 * * *'),
      ('disabled', '42 6 * * *'), ('one-shot', '42 6 * * *'),
      ('credit-limited', '42 6 * * *');
    UPDATE cron_tasks SET created_at='2026-12-29 08:00' WHERE id='new-task';
    UPDATE cron_tasks SET enabled=false WHERE id='disabled';
    UPDATE cron_tasks SET run_once=true WHERE id='one-shot';
    INSERT INTO cron_task_executions (task_id, started_at, completed_at, status, is_dry_run, result) VALUES
      ('valid', '2026-12-28 06:43', '2026-12-28 06:44', 'status.completed', false, null),
      ('valid', '2026-12-29 06:43', '2026-12-29 06:44', 'status.completed', false, null),
      ('skips', '2026-12-28 06:43', '2026-12-28 06:44', 'status.completed', false, '{"skipped":true}'),
      ('skips', '2026-12-29 06:43', '2026-12-29 06:44', 'status.completed', true, null),
      ('credit-limited', '2026-12-28 06:43', '2026-12-28 06:44', 'status.skipped', false, null),
      ('credit-limited', '2026-12-29 06:43', '2026-12-29 06:44', 'status.skipped', false, null),
      ('late', '2026-12-28 23:59', '2026-12-29 00:01', 'status.completed', false, null),
      ('late', '2026-12-29 06:43', '2026-12-29 06:44', 'status.failed', false, null),
      ('silent', '2026-12-30 00:00', '2026-12-30 00:01', 'status.completed', false, null);
  `);
  const now = new Date("2026-12-30T00:02:00Z");
  await Promise.all([
    checkDailyTaskCompletion(logger, now),
    checkDailyTaskCompletion(logger, now),
  ]);
  expect(errors.mock.calls).toHaveLength(6);
  expect(errors.mock.calls).toEqual(expect.arrayContaining(
    ["silent", "skips", "late"].flatMap((taskId) =>
      ["28", "29"].map((day) => [
        `Daily scheduled task did not complete (${taskId})`,
        {
          taskId,
          routeId: "test-task",
          scheduledAt: `2026-12-${day}T${taskId === "silent" ? "00:00" : "06:42"}:00.000Z`,
        },
      ]),
    ),
  ));
  expect(sendOperationalAlert).toHaveBeenCalledTimes(1);
});

it("retains a daily completion when history throttling would hide it", () => {
  const recentlyLogged = {
    consecutiveFailures: 0,
    lastExecutionStatus: CronTaskStatus.COMPLETED,
    lastHistoryLoggedAt: new Date(),
    historyInterval: 24 * 60 * 60 * 1000,
  };
  expect(shouldRecordSuccessfulExecution({ ...recentlyLogged, schedule: "@daily" })).toBe(true);
  expect(shouldRecordSuccessfulExecution({ ...recentlyLogged, schedule: "42 * * * *" })).toBe(false);
});

it("recognizes daily expressions without treating weekdays or monthly jobs as daily", () => {
  expect(dailyCronExpression("42 6 */1 */1 */1")).not.toBeNull();
  expect(dailyCronExpression("42 6 1 * 1-7")).not.toBeNull();
  expect(dailyCronExpression("42 6 * * 1-5")).toBeNull();
  expect(dailyCronExpression("42 6 L * *")).toBeNull();
});

it("keeps a separate error fingerprint for each task and missed day", () => {
  const fingerprint = (taskId: string, scheduledAt: string): string | undefined =>
    fingerprintFromEvidence("error", null, DAILY_TASK_MISSED, [{ taskId, scheduledAt }]);
  const first = fingerprint("00000000-0000-4000-8000-000000000001", "2026-12-29T06:42:00.000Z");
  expect(first).toBeDefined();
  expect(first).not.toBe(fingerprint("00000000-0000-4000-8000-000000000002", "2026-12-29T06:42:00.000Z"));
  expect(first).not.toBe(fingerprint("00000000-0000-4000-8000-000000000001", "2026-12-30T06:42:00.000Z"));
});
