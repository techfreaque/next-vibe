import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { defaultLocale } from "../../../core/i18n/core/config";
import { shouldRecordSuccessfulExecution } from "../../../tasks/cron/create-execution";
import { NOTHING_NEW, STANDBY_TRIGGER } from "../../../tasks/cron/history/constants";
import { isDailySchedule } from "../../../tasks/cron-formatter";
import { CronTaskStatus } from "../../../tasks/enum";
import { createLogger } from "../../create-logger";
import type { EndpointLogger } from "../../types";
import { DAILY_TASK_MISSED, fingerprintFromEvidence } from "../../fingerprint-evidence";

const pg = new PGlite();
const db = drizzle(pg);
const raiseSystemAlert = mock<typeof import("./repository").raiseSystemAlert>(
  async () => {},
);
mock.module("../../../database", () => ({ db }));
mock.module("./repository", () => ({ raiseSystemAlert }));
mock.module("../../../remote-connection/repository", () => ({
  RemoteConnectionRepository: { resolveSystemInstanceId: async () => "local" },
}));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE error_log_alert_state (id text PRIMARY KEY, last_attempt_at timestamptz NOT NULL);
    CREATE TABLE cron_tasks (
      id text PRIMARY KEY, schedule text NOT NULL, route_id text DEFAULT 'test-task',
      timezone text DEFAULT 'UTC', enabled boolean DEFAULT true, run_once boolean DEFAULT false,
      repeat_rule text, schedule_valid_from timestamp DEFAULT '2026-12-01', target_instance text
    );
    CREATE TABLE cron_task_executions (
      task_id text NOT NULL, status text DEFAULT 'status.completed',
      started_at timestamp NOT NULL, completed_at timestamp,
      scheduled_at timestamp, created_at timestamp NOT NULL,
      is_manual boolean DEFAULT false, is_dry_run boolean DEFAULT false,
      triggered_by text, result jsonb
    );
  `);
});

afterAll(async () => {
  await pg.close();
});

it("starts after the first receipt and reports only proven gaps across a restart and standby takeover", async () => {
  const { checkDailyTaskCompletion } = await import("./daily-completion");
  const primary = createLogger(false, defaultLocale);
  const primaryErrors = mock<EndpointLogger["error"]>();
  primary.error = primaryErrors;
  const standby = createLogger(false, defaultLocale);
  const standbyErrors = mock<EndpointLogger["error"]>();
  standby.error = standbyErrors;

  await pg.exec(`
    INSERT INTO cron_tasks (id, schedule) VALUES
      ('job', '42 6 * * *'), ('catalog', '40 6 * * *'), ('hourly', '42 * * * *'),
      ('edited', '42 6 * * *'), ('disabled', '42 6 * * *'), ('one-shot', '42 6 * * *');
    UPDATE cron_tasks SET schedule_valid_from = '2026-12-28 07:00' WHERE id = 'edited';
    UPDATE cron_tasks SET enabled = false WHERE id = 'disabled';
    UPDATE cron_tasks SET run_once = true WHERE id = 'one-shot';
    INSERT INTO cron_task_executions (task_id, started_at, created_at)
      VALUES ('job', '2026-12-19 06:42', '2026-12-19 06:42');
  `);
  await checkDailyTaskCompletion(primary, new Date("2026-12-21T01:00:00Z"));
  expect(primaryErrors).toHaveBeenCalledTimes(0);
  expect(raiseSystemAlert).toHaveBeenCalledTimes(0);

  await pg.exec(`
    INSERT INTO cron_task_executions
      (task_id, scheduled_at, started_at, created_at, completed_at, status, is_dry_run, triggered_by, result)
    VALUES
      ('hourly', '2026-12-21 16:42', '2026-12-21 16:42', '2026-12-21 16:42',
        '2026-12-21 16:43', 'status.completed', false, 'pulse', null),
      ('job', '2026-12-22 06:42', '2026-12-22 06:42', '2026-12-22 06:42',
        '2026-12-22 06:43', 'status.completed', false, 'pulse', null),
      ('job', '2026-12-23 06:42', '2026-12-23 06:42', '2026-12-23 06:42',
        '2026-12-23 06:43', 'status.skipped', false, 'pulse', '{"outcome":"${NOTHING_NEW}"}'),
      ('job', '2026-12-24 06:42', '2026-12-24 06:42', '2026-12-24 06:42',
        '2026-12-24 06:43', 'status.failed', false, 'pulse', null),
      ('job', '2026-12-25 06:42', '2026-12-25 06:42', '2026-12-25 06:42',
        '2026-12-25 06:43', 'status.completed', true, 'pulse', null),
      ('job', '2026-12-26 06:42', '2026-12-26 07:10', '2026-12-26 07:10',
        '2026-12-26 07:11', 'status.completed', false, '${STANDBY_TRIGGER}', null),
      ('job', '2026-12-27 06:42', '2026-12-27 23:59', '2026-12-27 23:59',
        '2026-12-28 00:01', 'status.completed', false, 'pulse', null),
      ('job', '2026-12-28 06:42', '2026-12-28 06:42', '2026-12-28 06:42',
        '2026-12-28 06:43', 'status.completed', false, 'pulse', null);
    INSERT INTO cron_task_executions (task_id, scheduled_at, started_at, created_at, result)
    SELECT 'catalog', day + interval '6h 40m', day + interval '6h 40m', day + interval '6h 40m',
      jsonb_build_object('skipped', true, 'scan', jsonb_build_object('scannedAt',
        to_char(CASE WHEN day = '2026-12-22' THEN day - interval '1 day' ELSE day END,
          'YYYY-MM-DD"T"HH24:MI:SS"Z"')))
    FROM generate_series(timestamp '2026-12-22', timestamp '2026-12-28', interval '1 day') AS day;
  `);

  await checkDailyTaskCompletion(primary, new Date("2026-12-23T00:59:00Z"));
  expect(primaryErrors).toHaveBeenCalledTimes(0);
  expect(raiseSystemAlert).toHaveBeenCalledTimes(0);
  const activation = await pg.query(
    "SELECT extract(epoch FROM last_attempt_at)::double precision AS cutoff FROM error_log_alert_state",
  );
  expect(activation.rows).toEqual([{ cutoff: Date.parse("2026-12-22T00:00:00Z") / 1000 }]);

  const firstDayClosed = new Date("2026-12-23T01:00:00Z");
  await checkDailyTaskCompletion(primary, firstDayClosed);
  expect(primaryErrors.mock.calls).toEqual([
    [`${DAILY_TASK_MISSED} (catalog)`, {
      taskId: "catalog",
      routeId: "test-task",
      scheduledAt: "2026-12-22T06:40:00.000Z",
    }],
  ]);
  expect(raiseSystemAlert).toHaveBeenCalledTimes(1);

  // S2 evaluates the days that closed while the monitor was offline.
  const weekClosed = new Date("2026-12-29T01:00:00Z");
  await Promise.all([
    checkDailyTaskCompletion(standby, weekClosed),
    checkDailyTaskCompletion(standby, weekClosed),
  ]);
  await checkDailyTaskCompletion(primary, weekClosed);
  expect(primaryErrors).toHaveBeenCalledTimes(1);
  expect(standbyErrors.mock.calls).toEqual(
    ["24", "25"].map<Parameters<EndpointLogger["error"]>>((day) => [
      `${DAILY_TASK_MISSED} (job)`,
      {
        taskId: "job",
        routeId: "test-task",
        scheduledAt: `2026-12-${day}T06:42:00.000Z`,
      },
    ]),
  );
  expect(raiseSystemAlert).toHaveBeenCalledTimes(2);
  expect(raiseSystemAlert.mock.lastCall?.[0]).toMatchObject({
    key: "missed:2026-12-29",
    facts: { tasks: [{ taskId: "job" }, { taskId: "job" }] },
  });
});

it("retains a daily completion when history throttling would hide it", () => {
  const recentlyLogged = {
    repeatRule: null,
    consecutiveFailures: 0,
    lastExecutionStatus: CronTaskStatus.COMPLETED,
    lastHistoryLoggedAt: new Date(),
    historyInterval: 24 * 60 * 60 * 1000,
  };
  expect(shouldRecordSuccessfulExecution({ ...recentlyLogged, schedule: "@daily" })).toBe(true);
  expect(shouldRecordSuccessfulExecution({ ...recentlyLogged, schedule: "42 * * * *" })).toBe(false);
});

it("recognizes daily expressions without treating weekdays or monthly jobs as daily", () => {
  expect(isDailySchedule("42 6 */1 */1 */1")).toBe(true);
  expect(isDailySchedule("42 6 1 * 1-7")).toBe(true);
  expect(isDailySchedule("42 6 * * 1-5")).toBe(false);
  expect(isDailySchedule("42 6 L * *")).toBe(false);
});

it("keeps a separate error fingerprint for each task and missed day", () => {
  const fingerprint = (taskId: string, scheduledAt: string): string | undefined =>
    fingerprintFromEvidence("error", null, DAILY_TASK_MISSED, [{ taskId, scheduledAt }]);
  const first = fingerprint("00000000-0000-4000-8000-000000000001", "2026-12-29T06:42:00.000Z");
  expect(first).toBeDefined();
  expect(first).not.toBe(fingerprint("00000000-0000-4000-8000-000000000002", "2026-12-29T06:42:00.000Z"));
  expect(first).not.toBe(fingerprint("00000000-0000-4000-8000-000000000001", "2026-12-30T06:42:00.000Z"));
});
