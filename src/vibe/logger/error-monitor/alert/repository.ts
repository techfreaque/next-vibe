import "server-only";

import {
  and,
  desc,
  eq,
  gte,
  inArray,
  like,
  lt,
  lte,
  max,
  notExists,
  or,
  type SQL,
  sql,
} from "drizzle-orm";

import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import { databaseFailureDiagnostics } from "../../../database/error-diagnostics";
import { wsDropSide } from "../../../realtime/core/drop-side";
import { cronTaskExecutions, cronTasks } from "../../../tasks/cron/db";
import { STANDBY_TRIGGER } from "../../../tasks/cron/history/constants";
import {
  mainPulseIntervalMs,
  standbyOverdueMs,
  TASK_SILENCE_MS,
} from "../../../tasks/pulse/timing";
import {
  activePhases,
  finishedRuns,
} from "../../../tasks/watchdog/phase-tracker";
import {
  HOST_CPU_STEAL_DAILY_WARNING,
  OperationalOutcome,
} from "../../operational-outcomes";
import {
  dimensionedOutcomeKey,
  readLostConnection,
  SEARCH_SOURCES,
  searchSourceDimension,
  type SearchSourceResult,
} from "../../outcome-dimension";
import type { EndpointLogger } from "../../types";
import { errorLogs, operationalOutcomeHourly } from "../db";
import { OUTCOME_HOUR_MS } from "../operational-outcome-counter";
import { errorLogAlertState } from "./db";
import {
  CAUSE_UNSAID,
  CUT_TOGETHER,
  type SystemAlertFacts,
  type SystemAlertSignal,
} from "./facts";
import { openErrorRows, processStartedAt } from "./state";

/** The case ends below this many open errors, not at the limit itself. */
const CALM_BELOW = 80;
const TOP_GROUPS_LIMIT = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

export async function checkErrorLogAlert(
  threshold: number,
  logger: EndpointLogger,
  now = new Date(),
): Promise<void> {
  try {
    const firstSeen = sql<Date>`min(${errorLogs.firstSeen})`.mapWith(
      errorLogs.firstSeen,
    );
    // Match the monitor's grouped view. Fingerprints distinguish samples
    // with different metadata even when they share the same message.
    const grouped = db
      .select({
        message: errorLogs.message,
        fingerprint: sql<string>`min(${errorLogs.fingerprint})`.as(
          "fingerprint",
        ),
        occurrences: sql<number>`sum(${errorLogs.occurrences})`.as(
          "occurrences",
        ),
        firstSeen: firstSeen.as("first_seen"),
        lastSeen: sql<Date>`max(${errorLogs.lastSeen})`
          .mapWith(errorLogs.lastSeen)
          .as("last_seen"),
      })
      .from(errorLogs)
      .where(openErrorRows)
      .groupBy(errorLogs.message)
      .as("groups");
    const since = (days: number): SQL =>
      sql`${grouped.firstSeen} >= ${new Date(now.getTime() - days * DAY_MS).toISOString()}::timestamp`;
    const groups = await db
      .select({
        message: grouped.message,
        fingerprint: grouped.fingerprint,
        firstSeen: grouped.firstSeen,
        lastSeen: grouped.lastSeen,
        hits: sql<number>`${grouped.occurrences}`.mapWith(Number),
        open: sql<number>`count(*) over ()`.mapWith(Number),
        allHits: sql<number>`sum(${grouped.occurrences}) over ()`.mapWith(
          Number,
        ),
        fresh: sql<number>`count(*) filter (where ${since(1)}) over ()`.mapWith(
          Number,
        ),
        freshTwoDays:
          sql<number>`count(*) filter (where ${since(2)}) over ()`.mapWith(
            Number,
          ),
      })
      .from(grouped)
      .orderBy(desc(grouped.occurrences), grouped.fingerprint)
      .limit(TOP_GROUPS_LIMIT);
    const [totals] = groups;
    if (!totals || totals.open <= threshold) {
      return;
    }
    await raiseSystemAlert(
      {
        key: "errors",
        // Every further multiple of the limit is news.
        severity: Math.floor(totals.open / threshold),
        causes: ["backlog"],
        facts: {
          about: "errors",
          calmBelow: Math.min(CALM_BELOW, threshold),
          open: totals.open,
          hits: totals.allHits,
          fresh: totals.fresh,
          freshBefore: totals.freshTwoDays - totals.fresh,
          top: groups.map((group) => ({
            message: group.message.slice(0, 200),
            fingerprint: group.fingerprint,
            hits: group.hits,
            firstSeen: group.firstSeen.toISOString(),
            lastSeen: group.lastSeen.toISOString(),
          })),
        },
      },
      logger,
      now,
    );
  } catch (error) {
    logger.error("Error log alert check failed", parseError(error));
  }
}

/** Mails are written by the case, see ./report.ts. */
export async function raiseSystemAlert(
  signal: SystemAlertSignal,
  logger: EndpointLogger,
  now: Date,
): Promise<void> {
  // The case list reaches every report, and this module starts with the app.
  const cases = await import("@/messenger/alert-cases/system/raise");
  await cases.raiseSystemAlert(signal, logger, now);
}

const OUTCOME_HOURLY_FLOORS = new Map<string, number>([
  [OperationalOutcome.CHUNK_RELOAD, 20],
  [OperationalOutcome.FETCH_REQUEST, 20],
  [OperationalOutcome.FETCH_BROWSER, 20],
  [OperationalOutcome.FETCH_STATUSLESS_PAGE, 20],
]);
const BASELINE_HOURS = 24;
const BASELINE_MULTIPLIER = 3;

export async function checkOperationalOutcomeAlert(
  logger: EndpointLogger,
  now = new Date(),
): Promise<void> {
  try {
    const currentHour =
      Math.floor(now.getTime() / OUTCOME_HOUR_MS) * OUTCOME_HOUR_MS;
    const closedHour = new Date(currentHour - OUTCOME_HOUR_MS);
    const baselineStart = new Date(
      closedHour.getTime() - BASELINE_HOURS * OUTCOME_HOUR_MS,
    );
    const { hour, outcome, occurrences } = operationalOutcomeHourly;
    const groups = await db
      .select({
        outcome,
        latest:
          sql<number>`coalesce(sum(${occurrences}) filter (where ${hour} = ${closedHour.toISOString()}::timestamptz), 0)`.mapWith(
            Number,
          ),
        baseline:
          sql<number>`coalesce(sum(${occurrences}) filter (where ${hour} < ${closedHour.toISOString()}::timestamptz), 0)`.mapWith(
            Number,
          ),
      })
      .from(operationalOutcomeHourly)
      .where(and(gte(hour, baselineStart), lte(hour, closedHour)))
      .groupBy(outcome);
    const spikes = groups.filter(({ outcome: name, latest, baseline }) => {
      const floor = OUTCOME_HOURLY_FLOORS.get(name);
      return (
        floor !== undefined &&
        latest >= floor &&
        latest * BASELINE_HOURS >= BASELINE_MULTIPLIER * baseline
      );
    });
    if (spikes.length === 0) {
      return;
    }
    await raiseSystemAlert(
      {
        key: "recovery",
        severity: 1,
        causes: spikes.map(({ outcome: name }) => name),
        facts: {
          about: "recovery",
          hour: closedHour.toISOString(),
          startedAt: processStartedAt(now),
          repairs: spikes.map(({ outcome: name, latest, baseline }) => ({
            name,
            count: latest,
            perHour: baseline / BASELINE_HOURS,
          })),
        },
      },
      logger,
      now,
    );
  } catch (error) {
    logger.error("Operational outcome alert check failed", parseError(error));
  }
}

/** Our own servers should break none. This many in an hour is no single slip. */
const OWN_LOSSES_FLOOR = 5;
/** All losses together, when their share also multiplied. */
const LOSSES_FLOOR = 50;

type LostConnections = Extract<SystemAlertFacts, { about: "connections" }>;

/**
 * Live connections that broke in the last full hour, by the side that ended
 * them. A page counts its loss when it is back and has what it missed.
 */
export async function checkLiveConnectionAlert(
  logger: EndpointLogger,
  now = new Date(),
): Promise<void> {
  try {
    const currentHour =
      Math.floor(now.getTime() / OUTCOME_HOUR_MS) * OUTCOME_HOUR_MS;
    const closedHour = currentHour - OUTCOME_HOUR_MS;
    const { hour, outcome, occurrences } = operationalOutcomeHourly;
    const rows = await db
      .select({ hour, outcome, occurrences })
      .from(operationalOutcomeHourly)
      .where(
        and(
          gte(hour, new Date(closedHour - BASELINE_HOURS * OUTCOME_HOUR_MS)),
          lte(hour, new Date(closedHour)),
          or(
            inArray(outcome, [
              OperationalOutcome.WS_OPENED,
              OperationalOutcome.WS_CUT_TOGETHER,
            ]),
            like(outcome, `${OperationalOutcome.WS_REPLAY_RESTORED} [%`),
          ),
        ),
      );
    const byHour = Map.groupBy(rows, (row) => row.hour.getTime());
    const latest = lostConnections(byHour.get(closedHour) ?? []);
    byHour.delete(closedHour);
    // Only hours that know how many connections were opened can be compared.
    const before = [...byHour.values()]
      .map(lostConnections)
      .filter(({ opened }) => opened > 0);
    const shareBefore =
      before.reduce((sum, { lost }) => sum + countOf(lost), 0) /
      Math.max(
        1,
        before.reduce((sum, { opened }) => sum + opened, 0),
      );
    const ours = latest.lost.filter(({ side }) => side === "ours");
    const all = countOf(latest.lost);
    const spread =
      all >= LOSSES_FLOOR &&
      all / Math.max(1, latest.opened) >= BASELINE_MULTIPLIER * shareBefore;
    if (countOf(ours) < OWN_LOSSES_FLOOR && !spread) {
      return;
    }
    await raiseSystemAlert(
      {
        key: "connections",
        severity: 1 + Math.floor(countOf(ours) / LOSSES_FLOOR),
        causes: ours.length > 0 ? ours.map(({ cause }) => cause) : ["spread"],
        facts: {
          about: "connections",
          hour: new Date(closedHour).toISOString(),
          ...latest,
        },
      },
      logger,
      now,
    );
  } catch (error) {
    logger.error("Live connection alert check failed", parseError(error));
  }
}

function countOf(lost: LostConnections["lost"]): number {
  return lost.reduce((sum, { count }) => sum + count, 0);
}

function lostConnections(
  rows: readonly { outcome: string; occurrences: number }[],
): Pick<LostConnections, "opened" | "lost" | "pages"> {
  const total = (name: string): number =>
    rows.find(({ outcome }) => outcome === name)?.occurrences ?? 0;
  const causes = new Map<string, LostConnections["lost"][number]>();
  let pages = 0;
  for (const { outcome, occurrences } of rows) {
    const loss = readLostConnection(outcome);
    if (loss === null) {
      continue;
    }
    pages += loss.first ? occurrences : 0;
    const cause = loss.cause ?? CAUSE_UNSAID;
    causes.set(cause, {
      cause,
      side: loss.cause === null ? "unknown" : wsDropSide(loss.cause),
      count: (causes.get(cause)?.count ?? 0) + occurrences,
    });
  }
  // Pages read a cut of our edge as their own line. The hub saw it hit
  // several visitors at once, so these move to our side.
  const cut = causes.get("silent-drop");
  const together = Math.min(
    total(OperationalOutcome.WS_CUT_TOGETHER),
    cut?.count ?? 0,
  );
  if (cut && together > 0) {
    cut.count -= together;
    causes.set(CUT_TOGETHER, {
      cause: CUT_TOGETHER,
      side: "ours",
      count: together,
    });
  }
  return {
    opened: total(OperationalOutcome.WS_OPENED),
    lost: [...causes.values()]
      .filter(({ count }) => count > 0)
      .toSorted((a, b) => b.count - a.count),
    pages,
  };
}

const HOST_CPU_STEAL_SUMMARY_ID = "host-cpu-steal-daily-summary";

export async function reportDailyHostCpuSteal(
  logger: EndpointLogger,
  now = new Date(),
): Promise<void> {
  try {
    // Use the last full UTC day and allow one closed hour for straddling
    // windows to finish writing to the previous day's hourly counters.
    const end = new Date(
      Math.floor((now.getTime() - OUTCOME_HOUR_MS) / DAY_MS) * DAY_MS,
    );
    const start = new Date(end.getTime() - DAY_MS);
    const { hour, outcome, occurrences } = operationalOutcomeHourly;
    const [summary] = await db
      .select({
        lagWindows: sql<number>`coalesce(sum(${occurrences}), 0)`.mapWith(
          Number,
        ),
        affectedHours: sql<number>`count(*)`.mapWith(Number),
      })
      .from(operationalOutcomeHourly)
      .where(
        and(
          eq(outcome, OperationalOutcome.HOST_CPU_STEAL),
          gte(hour, start),
          lt(hour, end),
        ),
      );
    if (!summary?.lagWindows) {
      return;
    }
    const [claim] = await db
      .insert(errorLogAlertState)
      .values({ id: HOST_CPU_STEAL_SUMMARY_ID, lastAttemptAt: start })
      .onConflictDoUpdate({
        target: errorLogAlertState.id,
        set: { lastAttemptAt: start },
        setWhere: lt(errorLogAlertState.lastAttemptAt, start),
      })
      .returning({ id: errorLogAlertState.id });
    if (claim) {
      logger.warn(HOST_CPU_STEAL_DAILY_WARNING, {
        dayUtc: start.toISOString().slice(0, 10),
        ...summary,
      });
    }
  } catch (error) {
    logger.error("Host CPU steal daily summary failed", parseError(error));
  }
}

const SILENT_SEARCH_SOURCES_ID = "silent-search-sources";

function searchSourceKey(source: string, result: SearchSourceResult): string {
  return (
    dimensionedOutcomeKey(
      OperationalOutcome.SEARCH_SOURCE_ASKED,
      searchSourceDimension(source, result),
    ) ?? ""
  );
}

/**
 * One error row for each full UTC day on which a search source never gave a
 * proper answer while another one did. Finding nothing for a query is a proper
 * answer. People still got answers from the others, so no search of that day
 * failed and nothing else says that the source is dead.
 */
export async function reportSilentSearchSources(
  logger: EndpointLogger,
  now = new Date(),
): Promise<void> {
  try {
    const end = new Date(
      Math.floor((now.getTime() - OUTCOME_HOUR_MS) / DAY_MS) * DAY_MS,
    );
    const start = new Date(end.getTime() - DAY_MS);
    const { hour, outcome, occurrences } = operationalOutcomeHourly;
    const rows = await db
      .select({
        outcome,
        total: sql<number>`sum(${occurrences})`.mapWith(Number),
      })
      .from(operationalOutcomeHourly)
      .where(
        and(
          inArray(
            outcome,
            SEARCH_SOURCES.flatMap((source) => [
              searchSourceKey(source, "delivered"),
              searchSourceKey(source, "no-results"),
              searchSourceKey(source, "failed"),
              searchSourceKey(source, "left-behind"),
            ]),
          ),
          gte(hour, start),
          lt(hour, end),
        ),
      )
      .groupBy(outcome);
    const total = (source: string, result: SearchSourceResult): number =>
      rows.find((row) => row.outcome === searchSourceKey(source, result))
        ?.total ?? 0;
    const sources = SEARCH_SOURCES.map((source) => ({
      source,
      delivered: total(source, "delivered"),
      noResults: total(source, "no-results"),
      failed: total(source, "failed"),
      leftBehind: total(source, "left-behind"),
    }));
    const answered = sources.filter(
      (entry) => entry.delivered + entry.noResults > 0,
    );
    const silent = sources.filter(
      (entry) =>
        !answered.includes(entry) && entry.failed + entry.leftBehind > 0,
    );
    if (silent.length === 0 || answered.length === 0) {
      return;
    }
    const [claim] = await db
      .insert(errorLogAlertState)
      .values({ id: SILENT_SEARCH_SOURCES_ID, lastAttemptAt: start })
      .onConflictDoUpdate({
        target: errorLogAlertState.id,
        set: { lastAttemptAt: start },
        setWhere: lt(errorLogAlertState.lastAttemptAt, start),
      })
      .returning({ id: errorLogAlertState.id });
    if (claim) {
      logger.error("A web search source gave no answer for a whole day", {
        dayUtc: start.toISOString().slice(0, 10),
        silent: silent.map(({ source }) => source),
        sources,
      });
    }
  } catch (error) {
    logger.error("Search source check failed", parseError(error));
  }
}

const TASK_SILENCE_ID = "scheduled-task-silence";
const TASK_SILENCE_REMINDER_MS = 60 * 60 * 1000;
let lastTaskSilenceReadFailure: Date | undefined;

/**
 * Alert case and error row when the main scheduler starts no tasks for five minutes.
 * It runs on a timer of the serving process on every node: a check
 * that stops together with the tasks cannot report them. The stored claim
 * writes one error row per silence and hour, whichever node notices it first.
 * Runs the standby node took over late do not count: the main node is silent.
 * Runs it started on time do: it only does that while the main node drains for
 * a release, and then the schedule is in its hands.
 */
export async function checkScheduledTaskSilence(
  logger: EndpointLogger,
  now = new Date(),
): Promise<void> {
  const pendingReadFailure = lastTaskSilenceReadFailure;
  let scheduleReadComplete = false;
  try {
    const sinceYesterday = gte(
      cronTaskExecutions.startedAt,
      new Date(now.getTime() - 24 * 60 * 60 * 1000),
    );
    const [[task], executions] = await Promise.all([
      db
        .select({ lastStart: max(cronTasks.lastExecutedAt) })
        .from(cronTasks)
        .where(
          and(
            eq(cronTasks.enabled, true),
            notExists(
              db
                .select({ id: cronTaskExecutions.id })
                .from(cronTaskExecutions)
                .where(
                  and(
                    eq(cronTaskExecutions.taskId, cronTasks.id),
                    eq(cronTaskExecutions.triggeredBy, STANDBY_TRIGGER),
                    gte(cronTaskExecutions.startedAt, cronTasks.lastExecutedAt),
                    sinceYesterday,
                  ),
                ),
            ),
          ),
        ),
      db
        .select({
          trigger: cronTaskExecutions.triggeredBy,
          lastStart: max(cronTaskExecutions.startedAt),
          lastOnTime:
            sql<Date | null>`max(${cronTaskExecutions.startedAt}) filter (where ${cronTaskExecutions.startedAt} - ${cronTaskExecutions.scheduledAt} < make_interval(secs => ${standbyOverdueMs(mainPulseIntervalMs()) / 1000}))`.mapWith(
              cronTaskExecutions.startedAt,
            ),
        })
        .from(cronTaskExecutions)
        .where(
          and(
            inArray(cronTaskExecutions.triggeredBy, ["pulse", STANDBY_TRIGGER]),
            sinceYesterday,
            lte(cronTaskExecutions.startedAt, now),
          ),
        )
        .groupBy(cronTaskExecutions.triggeredBy),
    ]);
    const mainStart = executions.find(
      ({ trigger }) => trigger === "pulse",
    )?.lastStart;
    const standby = executions.find(
      ({ trigger }) => trigger === STANDBY_TRIGGER,
    );
    const standbyStart = standby?.lastStart;
    scheduleReadComplete = true;
    if (
      pendingReadFailure !== undefined &&
      pendingReadFailure === lastTaskSilenceReadFailure &&
      now > pendingReadFailure
    ) {
      lastTaskSilenceReadFailure = undefined;
      logger.info("Scheduled task silence check read recovered", {
        failedCheckAt: pendingReadFailure.toISOString(),
        checkAt: now.toISOString(),
        latestTaskStateStart: task?.lastStart?.toISOString() ?? null,
        latestMainHistoryStart: mainStart?.toISOString() ?? null,
      });
    }
    const lastStart = [task?.lastStart, mainStart, standby?.lastOnTime]
      .filter((start) => start instanceof Date)
      .toSorted((a, b) => b.getTime() - a.getTime())[0];
    if (!lastStart) {
      return;
    }
    const silentMs = now.getTime() - lastStart.getTime();
    if (silentMs < TASK_SILENCE_MS) {
      await db
        .delete(errorLogAlertState)
        .where(eq(errorLogAlertState.id, TASK_SILENCE_ID));
      return;
    }
    const standbyRuns =
      standbyStart && now.getTime() - standbyStart.getTime() < TASK_SILENCE_MS;
    await raiseSystemAlert(
      {
        key: "scheduler",
        // Worse once the standby node starts no tasks either.
        severity: standbyRuns ? 1 : 2,
        causes: ["silent"],
        facts: {
          about: "scheduler",
          at: now.toISOString(),
          lastStart: lastStart.toISOString(),
          startedAt: processStartedAt(now),
          standbyStart: standbyRuns ? standbyStart.toISOString() : null,
        },
      },
      logger,
      now,
    );
    const [claim] = await db
      .insert(errorLogAlertState)
      .values({ id: TASK_SILENCE_ID, lastAttemptAt: now })
      .onConflictDoUpdate({
        target: errorLogAlertState.id,
        set: { lastAttemptAt: now },
        setWhere: lte(
          errorLogAlertState.lastAttemptAt,
          new Date(now.getTime() - TASK_SILENCE_REMINDER_MS),
        ),
      })
      .returning({ id: errorLogAlertState.id });
    if (!claim) {
      return;
    }
    const minutes = Math.floor(silentMs / 60_000);
    // The winning node may be standby, so this receipt describes only its own pulses.
    const localPulsePhases = [
      ...finishedRuns(),
      ...Array.from(activePhases().values(), (phase) => ({
        ...phase,
        endedAt: null,
      })),
    ]
      .filter(
        ({ label, startedAt, endedAt }) =>
          label.startsWith("pulse:") &&
          startedAt <= now.getTime() &&
          (endedAt === null || endedAt >= lastStart.getTime()),
      )
      .toSorted((a, b) => b.startedAt - a.startedAt)
      .slice(0, 8)
      .map(({ label, startedAt, endedAt }) => ({
        phase: label,
        startedAt: new Date(startedAt).toISOString(),
        endedAt: endedAt === null ? null : new Date(endedAt).toISOString(),
      }));
    logger.error("Main scheduler started no tasks for five minutes", {
      lastStart: lastStart.toISOString(),
      minutes,
      latestTaskStateStart: task?.lastStart?.toISOString() ?? null,
      latestMainHistoryStart: mainStart?.toISOString() ?? null,
      latestStandbyHistoryStart: standbyStart?.toISOString() ?? null,
      localPulsePhases,
    });
  } catch (error) {
    if (scheduleReadComplete) {
      logger.error("Scheduled task silence check failed", parseError(error));
      return;
    }
    if (!lastTaskSilenceReadFailure || now > lastTaskSilenceReadFailure) {
      lastTaskSilenceReadFailure = now;
    }
    logger.error("Scheduled task silence check failed", {
      ...databaseFailureDiagnostics(
        error instanceof Error ? error : parseError(error),
      ),
      failedCheckAt: now.toISOString(),
      stage: "read-schedule",
    });
  }
}
