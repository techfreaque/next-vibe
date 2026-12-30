import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  beforeEach,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { CampaignType } from "@/messenger/accounts/enum";

import { platformKv } from "../../../agent/cortex/db";
import { defaultLocale } from "../../../core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
} from "../../../core/route/response.schema";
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
import type {
  checkErrorLogAlert as CheckErrorLogAlert,
  checkOperationalOutcomeAlert as CheckOperationalOutcomeAlert,
  checkScheduledTaskSilence as CheckScheduledTaskSilence,
} from "./repository";

const pg = new PGlite();
const db = drizzle(pg);
const spoolDirectory = mkdtempSync(join(tmpdir(), "outcome-alert-test-"));
const previousSpoolDirectory = process.env["VIBE_ERROR_SPOOL_DIR"];
process.env["VIBE_ERROR_SPOOL_DIR"] = spoolDirectory;
const sendEmail = mock<
  (params: {
    subject: string;
    text?: string;
    html?: string;
    toEmail: string;
    toName: string;
    campaignType?: string;
    singleAttempt?: { fromEmail: string };
  }) => Promise<
    | { success: true }
    | {
        success: false;
        errorType: ErrorResponseType["errorType"];
        message: string;
      }
  >
>(async () => ({ success: true }));
mock.module("../../../database", () => ({ db }));
mock.module("@/messenger/internal-mail-locale", () => ({
  getInternalMailLocale: () => defaultLocale,
}));
mock.module(
  "@/messenger/providers/email/smtp-client/email-sending/repository",
  () => ({
    EmailSendingRepository: { sendEmail },
  }),
);

let checkErrorLogAlert: typeof CheckErrorLogAlert;
let checkOperationalOutcomeAlert: typeof CheckOperationalOutcomeAlert;
let checkScheduledTaskSilence: typeof CheckScheduledTaskSilence;
const logger = createEndpointLogger(false, defaultLocale);
const startedAt = new Date("2026-11-29T09:00:00Z");
const oneDay = 24 * 60 * 60 * 1000;

beforeAll(async () => {
  ({
    checkErrorLogAlert,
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
      id text, task_id text, triggered_by text, started_at timestamp
    );
    CREATE TABLE error_log_alert_state (
      id text PRIMARY KEY,
      last_attempt_at timestamp NOT NULL
    );
  `);
});

beforeEach(async () => {
  sendEmail.mockClear();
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

it("sends one system message to each recipient when concurrent checks cross the threshold", async () => {
  await addGroups(100);
  await db.insert(errorLogs).values({
    message: "Resolved group",
    fingerprint: "resolved-group",
    occurrences: 100_000,
    resolved: true,
  });
  await checkErrorLogAlert(100, logger, startedAt);
  expect(sendEmail).not.toHaveBeenCalled();

  await addGroups(1, 100);
  await Promise.all([
    checkErrorLogAlert(100, logger, startedAt),
    checkErrorLogAlert(100, logger, startedAt),
  ]);

  expect(sendEmail).toHaveBeenCalledTimes(2);
  const mail = sendEmail.mock.calls[0]?.[0];
  expect(mail?.subject).toBe("Error log above 100: 101 unresolved");
  expect(mail?.campaignType).toBe(CampaignType.SYSTEM);
  expect(mail?.singleAttempt).toEqual({ fromEmail: "hi@unbottled.ai" });
  expect(sendEmail.mock.calls.map(([delivery]) => delivery.toEmail)).toEqual([
    "hi@unbottled.ai",
    "thea@unbottled.ai",
  ]);
  expect(sendEmail.mock.calls[1]?.[0].text).toBe(mail?.text);
  expect(mail?.toName).toBe("");
  expect(mail?.text).toContain("5,151 occurrences");
  expect(mail?.html).toContain("/tools/error-logs?arg.fingerprint=group-100");
  const groups = mail?.text
    ?.split("\n")
    .filter((line) => line.includes("[group-"));
  expect(groups).toEqual(
    Array.from(
      Array<void>(10).keys(),
      (index) => `${101 - index}  Server log  [group-${100 - index}]`,
    ),
  );
  expect(mail?.text).not.toContain("Private sample");
  expect(mail?.text).not.toContain("Private client-provided type");
  expect(mail?.text).not.toContain("Resolved group");
});

it("ranks groups by summed occurrences and omits private message content", async () => {
  await addGroups(101);
  const sharedMessage =
    "[Proxy] Upstream returned an HTTP failure with private account detail";
  await db.insert(errorLogs).values([
    { message: sharedMessage, fingerprint: "proxy-1", occurrences: 60 },
    { message: sharedMessage, fingerprint: "proxy-2", occurrences: 60 },
    {
      message: sharedMessage,
      fingerprint: "proxy-resolved",
      occurrences: 500,
      resolved: true,
    },
  ]);
  await checkErrorLogAlert(100, logger, startedAt);
  const mail = sendEmail.mock.calls[0]?.[0];
  expect(mail?.subject).toBe("Error log above 100: 103 unresolved");
  expect(mail?.text).toContain("5,271 occurrences");
  expect(mail?.text?.split("\n")[3]).toBe(
    "120  Upstream HTTP failure  [proxy-1]",
  );
  expect(mail?.text).not.toContain("private account detail");
  expect(mail?.text).not.toContain("proxy-2");
});

it("reminds once per day and only rearms immediately after falling below 80", async () => {
  await addGroups(101);
  await checkErrorLogAlert(100, logger, startedAt);
  await checkErrorLogAlert(
    100,
    logger,
    new Date(startedAt.getTime() + oneDay - 1),
  );
  expect(sendEmail).toHaveBeenCalledTimes(2);

  const reminderAt = new Date(startedAt.getTime() + oneDay);
  await checkErrorLogAlert(100, logger, reminderAt);
  await checkErrorLogAlert(100, logger, reminderAt);
  expect(sendEmail).toHaveBeenCalledTimes(4);

  await db.delete(errorLogs);
  await addGroups(80);
  await checkErrorLogAlert(100, logger, reminderAt);
  await addGroups(21, 80);
  await checkErrorLogAlert(100, logger, reminderAt);
  expect(sendEmail).toHaveBeenCalledTimes(4);

  await db.delete(errorLogs);
  await addGroups(79);
  await checkErrorLogAlert(100, logger, reminderAt);
  await addGroups(22, 79);
  await checkErrorLogAlert(100, logger, reminderAt);
  expect(sendEmail).toHaveBeenCalledTimes(6);
});

it("honors a configured threshold and a recovery level below it", async () => {
  await addGroups(4);
  await checkErrorLogAlert(3, logger, startedAt);
  expect(sendEmail.mock.calls[0]?.[0].subject).toBe(
    "Error log above 3: 4 unresolved",
  );

  await db.delete(errorLogs);
  await addGroups(2);
  await checkErrorLogAlert(3, logger, startedAt);
  await addGroups(2, 2);
  await checkErrorLogAlert(3, logger, startedAt);
  expect(sendEmail).toHaveBeenCalledTimes(4);
});

it("retries missing SMTP setup and retains cooldown for ambiguous failures", async () => {
  await addGroups(101);
  sendEmail.mockResolvedValueOnce({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
    message: "No SMTP account",
  });
  sendEmail.mockResolvedValueOnce({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
    message: "No SMTP account",
  });
  sendEmail.mockResolvedValueOnce({
    success: false,
    errorType: ErrorResponseTypes.EMAIL_ERROR,
    message: "Delivery status unknown",
  });
  await checkErrorLogAlert(100, logger, startedAt);
  await checkErrorLogAlert(
    100,
    logger,
    new Date(startedAt.getTime() + 900_000),
  );
  await checkErrorLogAlert(
    100,
    logger,
    new Date(startedAt.getTime() + 1_800_000),
  );
  expect(sendEmail).toHaveBeenCalledTimes(4);
});

it("keeps the cooldown when one recipient succeeds after an account lookup failure", async () => {
  await addGroups(101);
  sendEmail.mockResolvedValueOnce({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
    message: "No SMTP account",
  });
  await checkErrorLogAlert(100, logger, startedAt);
  await checkErrorLogAlert(
    100,
    logger,
    new Date(startedAt.getTime() + 900_000),
  );
  expect(sendEmail).toHaveBeenCalledTimes(2);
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

  await Promise.all([
    checkOperationalOutcomeAlert(logger, startedAt),
    checkOperationalOutcomeAlert(logger, startedAt),
  ]);
  expect(sendEmail).toHaveBeenCalledTimes(2);
  expect(sendEmail.mock.calls[0]?.[0].subject).toBe(
    "Recovery volume above baseline",
  );
  expect(sendEmail.mock.calls[0]?.[0].text).toContain(
    `${outcome}  21 (previous 24-hour mean 1.0)`,
  );
  await checkErrorLogAlert(1, logger, startedAt);
  expect(sendEmail).toHaveBeenCalledTimes(2);
});

it("alerts for realtime recoveries after an interruption, not for pages that reopened on purpose", async () => {
  const hour = 60 * 60 * 1_000;
  const outcome = OperationalOutcome.WS_REPLAY_RESTORED;
  const count = async (
    sample: { reconnectHandshakeMs?: number; realtimeTransport: string },
    occurrences: number,
  ): Promise<void> => {
    const key = dimensionedOutcomeKey(
      outcome,
      outcomeDimensionForSample(outcome, sample) ?? "",
    );
    expect(key).not.toBeNull();
    await recordOperationalOutcome(
      outcome,
      occurrences,
      startedAt.getTime() - hour,
    );
    await recordOperationalOutcome(
      key ?? outcome,
      occurrences,
      startedAt.getTime() - hour,
    );
  };
  await recordOperationalOutcome(
    outcome,
    24 * 10,
    startedAt.getTime() - 3 * hour,
  );
  await count({ realtimeTransport: "websocket" }, 300);
  await count({ realtimeTransport: "event-stream" }, 100);
  await count(
    { reconnectHandshakeMs: 200, realtimeTransport: "websocket" },
    40,
  );
  await checkOperationalOutcomeAlert(logger, startedAt);
  expect(sendEmail).not.toHaveBeenCalled();

  await count(
    { reconnectHandshakeMs: 200, realtimeTransport: "event-stream" },
    20,
  );
  await checkOperationalOutcomeAlert(logger, startedAt);
  expect(sendEmail).toHaveBeenCalledTimes(2);
  expect(sendEmail.mock.calls[0]?.[0].text).toContain(
    `${outcome}  60 (previous 24-hour mean 10.0)`,
  );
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
  expect(sendEmail).not.toHaveBeenCalled();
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
      "INSERT INTO cron_task_executions VALUES ('main', 'covered', 'pulse', $1), ('cover', 'covered', 'standby', $2)",
      [stamp(0), stamp(4)],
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
    expect(sendEmail).toHaveBeenCalledTimes(2);
    for (const [mail] of sendEmail.mock.calls) {
      expect(mail.subject).toContain("The main scheduler");
      expect(mail.text).toContain("The standby scheduler last started a task");
    }
  } finally {
    phases.splice(phaseCount, 2);
    errors.mockRestore();
    await pg.exec(
      "DELETE FROM cron_tasks; DELETE FROM cron_task_executions; DELETE FROM error_log_alert_state",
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
    expect(sendEmail).not.toHaveBeenCalled();

    // Both nodes look in the same minute, then again a minute later.
    await Promise.all([
      checkScheduledTaskSilence(logger, at(5)),
      checkScheduledTaskSilence(logger, at(5)),
    ]);
    await checkScheduledTaskSilence(logger, at(6));
    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(errors).toHaveBeenCalledTimes(1);
    for (const [mail] of sendEmail.mock.calls) {
      expect(mail.text).toContain(
        "The standby scheduler started no tasks in the last 5 minutes.",
      );
    }

    // Tasks run again; the next stop is reported anew.
    await pg.query("UPDATE cron_tasks SET last_executed_at = $1", [
      at(7).toISOString().replace("Z", ""),
    ]);
    await checkScheduledTaskSilence(logger, at(8));
    await checkScheduledTaskSilence(logger, at(13));
    expect(errors).toHaveBeenCalledTimes(2);
    expect(sendEmail).toHaveBeenCalledTimes(4);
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
    expect(sendEmail).not.toHaveBeenCalled();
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
