import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { platformKv } from "../../../agent/cortex/db";
import { defaultLocale } from "../../../core/i18n/core/config";
import { openLocalSqlite } from "../../../core/utils/local-sqlite";
import { finishedRuns } from "../../../tasks/watchdog/phase-tracker";
import { createLogger } from "../../create-logger";
import * as dbPersist from "../../db-persist";
import { openOutcomeSpool, OUTCOME_SPOOL_FILE } from "../../error-spool";
import {
  HOST_CPU_STEAL_DAILY_WARNING,
  OperationalOutcome,
} from "../../operational-outcomes";
import {
  dimensionedOutcomeKey,
  outcomeDimensionForSample,
  searchSourceDimension,
  type SearchSourceResult,
} from "../../outcome-dimension";
import { createEndpointLogger } from "../../server";
import type { EndpointLogger } from "../../types";
import { errorLogs, operationalOutcomeHourly } from "../db";
import {
  recordOperationalOutcome,
  replayOperationalOutcomes,
} from "../operational-outcome-counter";
import { errorLogAlertState } from "./db";
import type { SystemAlertSignal } from "./facts";
import type {
  checkErrorLogAlert as CheckErrorLogAlert,
  checkLiveConnectionAlert as CheckLiveConnectionAlert,
  checkOperationalOutcomeAlert as CheckOperationalOutcomeAlert,
  checkScheduledTaskSilence as CheckScheduledTaskSilence,
} from "./repository";

const pg = new PGlite();
const db = drizzle(pg);
const spoolDirectory = mkdtempSync(join(tmpdir(), "outcome-alert-test-"));
const previousSpoolDirectory = process.env["VIBE_ERROR_SPOOL_DIR"];
process.env["VIBE_ERROR_SPOOL_DIR"] = spoolDirectory;
const signals: SystemAlertSignal[] = [];
mock.module("../../../database", () => ({ db }));
mock.module("@/messenger/alert-cases/system/raise", () => ({
  raiseSystemAlert: async (signal: SystemAlertSignal): Promise<void> => {
    signals.push(signal);
  },
}));

let checkErrorLogAlert: typeof CheckErrorLogAlert;
let checkLiveConnectionAlert: typeof CheckLiveConnectionAlert;
let checkOperationalOutcomeAlert: typeof CheckOperationalOutcomeAlert;
let checkScheduledTaskSilence: typeof CheckScheduledTaskSilence;
const logger = createEndpointLogger(false, defaultLocale);
const startedAt = new Date("2026-11-29T09:00:00Z");
const oneDay = 24 * 60 * 60 * 1000;

beforeAll(async () => {
  ({
    checkErrorLogAlert,
    checkLiveConnectionAlert,
    checkOperationalOutcomeAlert,
    checkScheduledTaskSilence,
  } = await import("./repository"));
  await pg.exec(`
    CREATE TABLE error_logs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      message text NOT NULL,
      fingerprint text NOT NULL UNIQUE,
      error_type text,
      stack_trace text,
      metadata jsonb,
      recent_evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
      occurrences integer NOT NULL DEFAULT 1,
      resolved boolean NOT NULL DEFAULT false,
      resolution_note text,
      resolved_by text,
      resolved_at timestamp,
      level text NOT NULL DEFAULT 'error',
      first_seen timestamp NOT NULL DEFAULT now(),
      last_seen timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE operational_outcome_hourly (
      hour timestamptz NOT NULL,
      outcome text NOT NULL,
      occurrences integer NOT NULL,
      PRIMARY KEY (hour, outcome)
    );
    CREATE TABLE platform_kv (
      key text PRIMARY KEY, value text NOT NULL,
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE cron_tasks (enabled boolean, last_executed_at timestamp, id text);
    CREATE TABLE cron_task_executions (
      id text, task_id text, triggered_by text, started_at timestamp, scheduled_at timestamp
    );
    CREATE TABLE error_log_alert_state (
      id text PRIMARY KEY,
      last_attempt_at timestamp NOT NULL
    );
  `);
});

beforeEach(async () => {
  signals.length = 0;
  await db.delete(errorLogAlertState);
  await db.delete(operationalOutcomeHourly);
  await db.delete(errorLogs);
});

afterAll(async () => {
  if (previousSpoolDirectory === undefined) {
    delete process.env["VIBE_ERROR_SPOOL_DIR"];
  } else {
    process.env["VIBE_ERROR_SPOOL_DIR"] = previousSpoolDirectory;
  }
  rmSync(spoolDirectory, { recursive: true, force: true });
  await pg.close();
});

async function addGroups(count: number, offset = 0): Promise<void> {
  await db.insert(errorLogs).values(
    Array.from(Array<void>(count).keys(), (index) => ({
      message: `Private sample ${index + offset} must stay in the error log`,
      fingerprint: `group-${index + offset}`,
      errorType: "Private client-provided type",
      occurrences: index + offset + 1,
    })),
  );
}

it("reports open errors above the limit, the most frequent group first", async () => {
  await addGroups(100);
  await db.insert(errorLogs).values({
    message: "Resolved group",
    fingerprint: "resolved-group",
    occurrences: 100_000,
    resolved: true,
  });
  await checkErrorLogAlert(100, logger, startedAt);
  expect(signals).toEqual([]);

  await addGroups(1, 100);
  const sharedMessage = "[Proxy] Upstream returned an HTTP failure";
  await db.insert(errorLogs).values([
    { message: sharedMessage, fingerprint: "proxy-1", occurrences: 60 },
    { message: sharedMessage, fingerprint: "proxy-2", occurrences: 60 },
  ]);
  await checkErrorLogAlert(100, logger, startedAt);
  const [signal] = signals;
  expect(signal).toMatchObject({
    key: "errors",
    severity: 1,
    // The two proxy rows are one error to a reader.
    facts: { about: "errors", open: 102, hits: 5271, calmBelow: 80 },
  });
  if (signal?.facts.about !== "errors") {
    expect.unreachable("not the error case");
  }
  expect(signal.facts.top).toHaveLength(10);
  expect(signal.facts.top[0]).toMatchObject({
    message: sharedMessage,
    fingerprint: "proxy-1",
    hits: 120,
  });
  // Every further multiple of the limit is news.
  await checkErrorLogAlert(50, logger, startedAt);
  expect(signals[1]?.severity).toBe(2);
});

it("ends the error case below its recovery level, not at the limit", async () => {
  const { systemAlert } = await import("@/messenger/alert-cases/system/report");
  const over = async (): Promise<boolean> =>
    await systemAlert.isOver(
      {
        about: "errors",
        calmBelow: 80,
        open: 101,
        hits: 1,
        fresh: 1,
        freshBefore: 0,
        top: [],
      },
      startedAt,
      startedAt,
    );
  await addGroups(80);
  expect(await over()).toBe(false);
  await db.delete(errorLogs);
  await addGroups(79);
  expect(await over()).toBe(true);
});

it("counts completed recoveries across concurrent writes and alerts for one closed-hour spike", async () => {
  const hour = 60 * 60 * 1_000;
  const outcome = OperationalOutcome.CHUNK_RELOAD;
  const thisHour = startedAt.getTime();
  await Promise.all([
    recordOperationalOutcome(outcome, 9, thisHour - 1),
    recordOperationalOutcome(outcome, 12, thisHour - hour + 500),
    recordOperationalOutcome(outcome, 24, thisHour - 3 * hour),
    recordOperationalOutcome(outcome, 98, thisHour + 1),
  ]);
  const rows = await db.select().from(operationalOutcomeHourly);
  expect(rows).toContainEqual({
    hour: new Date(thisHour - hour),
    outcome,
    occurrences: 21,
  });
  expect(await db.select().from(errorLogs)).toEqual([]);

  await checkOperationalOutcomeAlert(logger, startedAt);
  expect(signals).toMatchObject([
    {
      key: "recovery",
      causes: [outcome],
      facts: {
        hour: new Date(thisHour - hour).toISOString(),
        repairs: [{ name: outcome, count: 21, perHour: 1 }],
      },
    },
  ]);
  await checkErrorLogAlert(1, logger, startedAt);
  expect(signals).toHaveLength(1);
});

describe("live connections that broke", () => {
  const hour = 60 * 60 * 1_000;
  const lastHour = startedAt.getTime() - hour;
  const lost = async (
    dropCause: string,
    occurrences: number,
    at = lastHour,
    firstInterruption = true,
  ): Promise<void> => {
    const outcome = OperationalOutcome.WS_REPLAY_RESTORED;
    const sample = {
      reconnectHandshakeMs: 200,
      realtimeTransport: "websocket",
      dropCause,
      firstInterruption,
    };
    await recordOperationalOutcome(
      dimensionedOutcomeKey(
        outcome,
        outcomeDimensionForSample(outcome, sample) ?? "",
      ) ?? outcome,
      occurrences,
      at,
    );
  };

  it("alerts for a few that our side broke, and names them", async () => {
    await recordOperationalOutcome(OperationalOutcome.WS_OPENED, 800, lastHour);
    await lost("silent-drop", 30);
    await lost("device-suspended", 10);
    await lost("server-close", 4);
    await checkLiveConnectionAlert(logger, startedAt);
    expect(signals).toEqual([]);

    await lost("subscriptions-unanswered", 3, lastHour, false);
    // The hub saw six of the cut lines end in the same second.
    await recordOperationalOutcome(
      OperationalOutcome.WS_CUT_TOGETHER,
      6,
      lastHour,
    );
    await checkLiveConnectionAlert(logger, startedAt);
    expect(signals).toMatchObject([
      {
        key: "connections",
        severity: 1,
        causes: ["cut-together", "server-close", "subscriptions-unanswered"],
        facts: {
          opened: 800,
          pages: 44,
          lost: [
            { cause: "silent-drop", side: "line", count: 24 },
            { cause: "device-suspended", side: "visitor", count: 10 },
            { cause: "cut-together", side: "ours", count: 6 },
            { cause: "server-close", side: "ours", count: 4 },
            { cause: "subscriptions-unanswered", side: "ours", count: 3 },
          ],
        },
      },
    ]);
  });

  it("compares the share of opened connections, not the number", async () => {
    const before = lastHour - 2 * hour;
    await recordOperationalOutcome(OperationalOutcome.WS_OPENED, 100, before);
    await lost("silent-drop", 5, before);
    // A busy hour: ten times the losses, ten times the connections.
    await recordOperationalOutcome(
      OperationalOutcome.WS_OPENED,
      1_000,
      lastHour,
    );
    await lost("silent-drop", 50);
    await checkLiveConnectionAlert(logger, startedAt);
    expect(signals).toEqual([]);

    await lost("silent-drop", 120);
    await checkLiveConnectionAlert(logger, startedAt);
    expect(signals).toMatchObject([
      { key: "connections", causes: ["spread"] },
    ]);
  });
});

it("does not alert for a typical completed hour or a spike in the in-progress hour", async () => {
  const hour = 60 * 60 * 1_000;
  const outcome = OperationalOutcome.FETCH_REQUEST;
  await recordOperationalOutcome(
    outcome,
    24 * 10,
    startedAt.getTime() - 3 * hour,
  );
  await recordOperationalOutcome(outcome, 25, startedAt.getTime() - hour);
  await recordOperationalOutcome(outcome, 50, startedAt.getTime() + 1);
  await checkOperationalOutcomeAlert(logger, startedAt);
  expect(signals).toEqual([]);
});

it("records host contention by UTC hour and emits one daily warning outside the error inventory", async () => {
  const { reportDailyHostCpuSteal } = await import("./repository");
  const hour = 60 * 60 * 1_000;
  const dayEnd = Date.parse("2026-11-29T00:00:00Z");
  const outcome = OperationalOutcome.HOST_CPU_STEAL;
  await Promise.all([
    recordOperationalOutcome(outcome, 9, dayEnd - 1),
    recordOperationalOutcome(outcome, 12, dayEnd - hour + 500),
    recordOperationalOutcome(outcome, 24, dayEnd - 3 * hour),
    recordOperationalOutcome(outcome, 98, dayEnd + 1),
  ]);
  const persist = mock((): void => undefined);
  const writeLog = mock((): void => undefined);
  const summaryLogger = createLogger(false, defaultLocale, persist, writeLog);

  await reportDailyHostCpuSteal(summaryLogger, new Date(dayEnd + hour - 1));
  expect(writeLog).not.toHaveBeenCalled();
  await Promise.all([
    reportDailyHostCpuSteal(summaryLogger, new Date(dayEnd + hour)),
    reportDailyHostCpuSteal(summaryLogger, new Date(dayEnd + hour)),
  ]);
  expect(writeLog).toHaveBeenCalledTimes(1);
  expect(writeLog).toHaveBeenCalledWith(
    expect.stringContaining(HOST_CPU_STEAL_DAILY_WARNING),
    { metadata: [{ dayUtc: "2026-11-28", lagWindows: 45, affectedHours: 2 }] },
  );
  expect(persist).not.toHaveBeenCalled();

  summaryLogger.error(
    "[EventLoop] High lag - requests may be timing out while the host stole CPU",
    { maxMs: 603 },
  );
  expect(persist).toHaveBeenCalledTimes(1);
});

it("writes one error row for a full day on which a search source never answered", async () => {
  const { reportSilentSearchSources } = await import("./repository");
  const hour = 60 * 60 * 1_000;
  const dayEnd = Date.parse("2026-11-29T00:00:00Z");
  const count = async (
    source: string,
    result: SearchSourceResult,
    occurrences: number,
    at: number,
  ): Promise<void> => {
    const key = dimensionedOutcomeKey(
      OperationalOutcome.SEARCH_SOURCE_ASKED,
      searchSourceDimension(source, result),
    );
    if (!key) {
      expect.unreachable("not a counted source");
    }
    await recordOperationalOutcome(key, occurrences, at);
  };
  await count("brave", "delivered", 12, dayEnd - 2 * hour);
  await count("mojeek", "left-behind", 9, dayEnd - 5 * hour);
  await count("mojeek", "failed", 2, dayEnd - 1);
  // Finding nothing for a query is a proper answer.
  await count("yep", "no-results", 1, dayEnd - hour);
  // The next day it works again.
  await count("brave", "delivered", 3, dayEnd + 1);
  await count("mojeek", "delivered", 3, dayEnd + 1);
  const persist = mock((): void => undefined);
  const error = mock<EndpointLogger["error"]>();
  const dayLogger = { ...createLogger(false, defaultLocale, persist), error };

  await reportSilentSearchSources(dayLogger, new Date(dayEnd + hour - 1));
  expect(error).not.toHaveBeenCalled();
  await Promise.all([
    reportSilentSearchSources(dayLogger, new Date(dayEnd + hour)),
    reportSilentSearchSources(dayLogger, new Date(dayEnd + hour)),
  ]);
  expect(error.mock.calls).toEqual([
    [
      "A web search source gave no answer for a whole day",
      {
        dayUtc: "2026-11-28",
        silent: ["mojeek"],
        sources: [
          {
            source: "brave",
            delivered: 12,
            noResults: 0,
            failed: 0,
            leftBehind: 0,
          },
          {
            source: "mojeek",
            delivered: 0,
            noResults: 0,
            failed: 2,
            leftBehind: 9,
          },
          {
            source: "yep",
            delivered: 0,
            noResults: 1,
            failed: 0,
            leftBehind: 0,
          },
        ],
      },
    ],
  ]);
  await reportSilentSearchSources(dayLogger, new Date(dayEnd + oneDay + hour));
  expect(error).toHaveBeenCalledTimes(1);
});

it("reports a silent main node while the standby node runs its tasks", async () => {
  const at = (minutes: number): Date =>
    new Date(startedAt.getTime() + minutes * 60_000);
  const stamp = (minutes: number): string =>
    at(minutes).toISOString().replace("Z", "");
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  const phases = finishedRuns();
  const phaseCount = phases.length;
  phases.push(
    {
      label: "pulse:main:dispatch",
      startedAt: at(-3).getTime(),
      endedAt: at(-2).getTime(),
    },
    {
      label: "pulse:standby:draining",
      startedAt: at(3).getTime(),
      endedAt: at(3.1).getTime(),
    },
  );
  try {
    await pg.query("INSERT INTO cron_tasks VALUES (true, $1, 'covered')", [
      stamp(4),
    ]);
    await pg.query(
      "INSERT INTO cron_task_executions VALUES ('main', 'covered', 'pulse', $1, $1), ('cover', 'covered', 'standby', $2, $3)",
      [stamp(0), stamp(4), stamp(2)],
    );
    await checkScheduledTaskSilence(logger, at(4.5));
    expect(errors).not.toHaveBeenCalled();
    await checkScheduledTaskSilence(logger, at(5));
    expect(errors.mock.calls).toEqual([
      [
        "Main scheduler started no tasks for five minutes",
        {
          lastStart: at(0).toISOString(),
          minutes: 5,
          latestTaskStateStart: null,
          latestMainHistoryStart: at(0).toISOString(),
          latestStandbyHistoryStart: at(4).toISOString(),
          localPulsePhases: [
            {
              phase: "pulse:standby:draining",
              startedAt: at(3).toISOString(),
              endedAt: at(3.1).toISOString(),
            },
          ],
        },
      ],
    ]);
    expect(signals).toMatchObject([
      {
        key: "scheduler",
        facts: {
          lastStart: at(0).toISOString(),
          standbyStart: at(4).toISOString(),
        },
      },
    ]);
  } finally {
    phases.splice(phaseCount, 2);
    errors.mockRestore();
    await pg.exec(
      "DELETE FROM cron_tasks; DELETE FROM cron_task_executions; DELETE FROM error_log_alert_state",
    );
  }
});

it("counts the standby node's runs while the main node hands over for a release", async () => {
  const at = (minutes: number): Date =>
    new Date(startedAt.getTime() + minutes * 60_000);
  const stamp = (minutes: number): string =>
    at(minutes).toISOString().replace("Z", "");
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    // Release of 2027-01-01: last run of the main node, then the standby's on time.
    await pg.query(
      "INSERT INTO cron_task_executions VALUES ('main', 'a', 'pulse', $1, $1), ('handover', 'b', 'standby', $2, $3)",
      [stamp(0), stamp(5), stamp(4.5)],
    );
    await checkScheduledTaskSilence(logger, at(5.5));
    expect(errors).not.toHaveBeenCalled();
    expect(signals).toEqual([]);

    // Nobody came back after the hand-over.
    await checkScheduledTaskSilence(logger, at(10));
    expect(errors).toHaveBeenCalledTimes(1);
  } finally {
    errors.mockRestore();
    await pg.exec(
      "DELETE FROM cron_task_executions; DELETE FROM error_log_alert_state",
    );
  }
});

it("reports once when no scheduled task starts for five minutes", async () => {
  const minute = 60_000;
  const at = (minutes: number): Date =>
    new Date(startedAt.getTime() + minutes * minute);
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    await pg.query("INSERT INTO cron_tasks VALUES (true, $1), (false, $2)", [
      startedAt.toISOString().replace("Z", ""),
      at(4).toISOString().replace("Z", ""),
    ]);
    await checkScheduledTaskSilence(logger, at(4));
    expect(signals).toEqual([]);

    // Both nodes look in the same minute, then again a minute later.
    await Promise.all([
      checkScheduledTaskSilence(logger, at(5)),
      checkScheduledTaskSilence(logger, at(5)),
    ]);
    await checkScheduledTaskSilence(logger, at(6));
    expect(errors).toHaveBeenCalledTimes(1);
    // Every check keeps the case open. One case is one mail.
    expect(signals).toHaveLength(3);
    for (const signal of signals) {
      expect(signal).toMatchObject({
        key: "scheduler",
        facts: { standbyStart: null },
      });
    }

    // Tasks run again; the next stop is reported anew.
    await pg.query("UPDATE cron_tasks SET last_executed_at = $1", [
      at(7).toISOString().replace("Z", ""),
    ]);
    await checkScheduledTaskSilence(logger, at(8));
    await checkScheduledTaskSilence(logger, at(13));
    expect(errors).toHaveBeenCalledTimes(2);
    expect(signals).toHaveLength(4);
  } finally {
    errors.mockRestore();
    await pg.exec("DELETE FROM cron_tasks");
  }
});

it("pairs a schedule read timeout with one recovery on the next successful check", async () => {
  const recoveredAt = new Date(startedAt.getTime() + 60_000);
  const laterCheckAt = new Date(recoveredAt.getTime() + 60_000);
  await pg.query("INSERT INTO cron_tasks VALUES (true, $1, 'scheduled')", [
    startedAt.toISOString().replace("Z", ""),
  ]);
  const read = spyOn(pg, "query").mockRejectedValueOnce(
    new Error("Query read timeout"),
  );
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  const receipts = spyOn(logger, "info").mockImplementation(() => undefined);
  try {
    await checkScheduledTaskSilence(logger, startedAt);
    expect(errors).toHaveBeenCalledTimes(1);
    expect(errors).toHaveBeenCalledWith(
      "Scheduled task silence check failed",
      expect.objectContaining({
        driverFailure: "Query read timeout",
        failedCheckAt: startedAt.toISOString(),
        stage: "read-schedule",
      }),
    );
    expect(receipts).not.toHaveBeenCalled();

    await checkScheduledTaskSilence(logger, recoveredAt);
    await checkScheduledTaskSilence(logger, laterCheckAt);
    expect(receipts.mock.calls).toEqual([
      [
        "Scheduled task silence check read recovered",
        {
          failedCheckAt: startedAt.toISOString(),
          checkAt: recoveredAt.toISOString(),
          latestTaskStateStart: startedAt.toISOString(),
          latestMainHistoryStart: null,
        },
      ],
    ]);
    expect(errors).toHaveBeenCalledTimes(1);
    expect(signals).toEqual([]);
  } finally {
    read.mockRestore();
    errors.mockRestore();
    receipts.mockRestore();
    await pg.exec("DELETE FROM cron_tasks");
  }
});

it("replays weighted outcomes in their original hour after checkout failure and lost acknowledgement", async () => {
  const hour = new Date("2026-11-29T08:00:00Z");
  const outcome = OperationalOutcome.CHUNK_RELOAD;
  const rejected = new Error("Connection terminated unexpectedly");
  const transaction = spyOn(db, "transaction").mockRejectedValueOnce(rejected);
  const persist = spyOn(dbPersist, "persistErrorLog").mockImplementation(() => {});
  const local = openOutcomeSpool(spoolDirectory);
  const clock = spyOn(Date, "now").mockReturnValue(startedAt.getTime());
  try {
    await recordOperationalOutcome(outcome, 7, hour.getTime() + 1);
    await recordOperationalOutcome(outcome, 3, hour.getTime() + 2);
    expect(await db.select().from(operationalOutcomeHourly)).toEqual([]);
    expect(persist).toHaveBeenCalledTimes(1);

    const pending = local.oldest();
    expect(pending?.row).toEqual({ outcome, occurrences: 7 });
    expect(pending?.at).toEqual(hour);
    expect(pending).not.toBeNull();
    if (!pending) {
      return;
    }
    clock.mockReturnValue(startedAt.getTime() + dbPersist.LOG_REPLAY_INTERVAL_MS);
    await replayOperationalOutcomes();
    expect(local.oldest()).toBeNull();

    // Reproduce a committed PostgreSQL write whose local deletion did not land.
    const file = openLocalSqlite(spoolDirectory, OUTCOME_SPOOL_FILE);
    try {
      file.prepare("INSERT INTO events(seq,at,payload) VALUES (?,?,?)")
        .run(pending.seq, pending.at.getTime(), JSON.stringify(pending.row));
    } finally {
      file.close();
    }
    await replayOperationalOutcomes();
    expect(local.oldest()).toBeNull();
    expect(await db.select().from(operationalOutcomeHourly)).toEqual([
      { hour, outcome, occurrences: 10 },
    ]);
    expect(await db.select().from(platformKv)).toHaveLength(1);
  } finally {
    local.close();
    clock.mockRestore();
    persist.mockRestore();
    transaction.mockRestore();
  }
});
