import "server-only";

import {
  and,
  desc,
  eq,
  gte,
  inArray,
  lt,
  lte,
  max,
  notExists,
  notLike,
  sql,
} from "drizzle-orm";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";

import { renderBurstAlertEmailHtml } from "@/credits/anti-farming/burst-alert-mail-html";
import { CampaignType } from "@/messenger/accounts/enum";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import { coreEnv } from "../../../core/env";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { stableIntlLocale } from "../../../core/i18n/core/language-utils";
import { ErrorResponseTypes } from "../../../core/route/response.schema";
import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import { databaseFailureDiagnostics } from "../../../database/error-diagnostics";
import { cronTaskExecutions, cronTasks } from "../../../tasks/cron/db";
import { STANDBY_TRIGGER } from "../../../tasks/cron/history/constants";
import {
  activePhases,
  finishedRuns,
} from "../../../tasks/watchdog/phase-tracker";
import { DAILY_TASK_MISSED } from "../../fingerprint-evidence";
import {
  HOST_CPU_STEAL_DAILY_WARNING,
  OperationalOutcome,
} from "../../operational-outcomes";
import {
  dimensionedOutcomeKey,
  SEARCH_SOURCES,
  searchSourceDimension,
  type SearchSourceResult,
  UNINTERRUPTED_RECOVERY_KEYS,
} from "../../outcome-dimension";
import type { EndpointLogger } from "../../types";
import { errorLogs, operationalOutcomeHourly } from "../db";
import { type ErrorLogsT, scopedTranslation } from "../logs/i18n";
import { OUTCOME_HOUR_MS } from "../operational-outcome-counter";
import { errorLogAlertState } from "./db";

const ALERT_ID = "error-log-backlog";
const REMINDER_INTERVAL_MS = 24 * 60 * 60 * 1000;
const REARM_BELOW = 80;
const TOP_GROUPS_LIMIT = 10;
const ALERT_SENDER = "hi@unbottled.ai";
const OPS_RECIPIENT = "thea@unbottled.ai";
const ALERT_RECIPIENTS = [ALERT_SENDER, OPS_RECIPIENT];

const GROUP_LABELS: [string, Parameters<ErrorLogsT>[0]][] = [
  ["[AI Stream] Upstream cost missing", "monitorOpsMail.billing"],
  [
    "[AI Stream] OpenUncensored host tariff unavailable",
    "monitorOpsMail.billing",
  ],
  [
    "[AI Stream] OpenUncensored token usage incomplete",
    "monitorOpsMail.billing",
  ],
  ["[AiStream] Setup failed", "monitorOpsMail.setup"],
  ["[EventLoop] Elevated lag", "monitorOpsMail.lag"],
  ["[WS] Closed idle socket", "monitorOpsMail.idle"],
  ["[client] [WS Client] Connection lost", "monitorOpsMail.noConnection"],
  ["[Proxy] Upstream returned an HTTP failure", "monitorOpsMail.upstream"],
  ["[Next] Server render error", "monitorOpsMail.render"],
  ["[client] Stream failed", "monitorOpsMail.clientStream"],
  ["[client] Uncaught error", "monitorOpsMail.clientError"],
  ["[client] Form validation blocked submit", "monitorOpsMail.validation"],
  ["[client] Error in submitForm", "monitorOpsMail.submission"],
  ["[client] Checkout returned canceled", "monitorOpsMail.checkout"],
];

function errorGroupLabel(message: string, t: ErrorLogsT): string {
  const match = GROUP_LABELS.find(([prefix]) => message.startsWith(prefix));
  return t(
    match?.[1] ??
      (message.startsWith("[client]")
        ? "monitorOpsMail.client"
        : "monitorOpsMail.server"),
  );
}

export async function checkErrorLogAlert(
  threshold: number,
  logger: EndpointLogger,
  now = new Date(),
): Promise<void> {
  try {
    const groups = await db.transaction(async (tx) => {
      // Keep recovery and alert claims serialized across production runners.
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtextextended(${ALERT_ID}, 0))`,
      );
      // Match the monitor's grouped view. Fingerprints distinguish samples
      // with different metadata even when they share the same message.
      const grouped = tx
        .select({
          message: errorLogs.message,
          fingerprint: sql<string>`min(${errorLogs.fingerprint})`.as(
            "fingerprint",
          ),
          occurrences: sql<number>`sum(${errorLogs.occurrences})`.as(
            "occurrences",
          ),
          rows: sql<number>`count(*)`.as("rows"),
          firstSeen: sql<Date>`min(${errorLogs.firstSeen})`
            .mapWith(errorLogs.firstSeen)
            .as("first_seen"),
          lastSeen: sql<Date>`max(${errorLogs.lastSeen})`
            .mapWith(errorLogs.lastSeen)
            .as("last_seen"),
        })
        .from(errorLogs)
        .where(
          and(
            eq(errorLogs.resolved, false),
            notLike(errorLogs.message, `${DAILY_TASK_MISSED} (%`),
          ),
        )
        .groupBy(errorLogs.message)
        .as("groups");
      const topGroups = await tx
        .select({
          message: grouped.message,
          fingerprint: grouped.fingerprint,
          firstSeen: grouped.firstSeen,
          lastSeen: grouped.lastSeen,
          occurrences: sql<number>`${grouped.occurrences}`.mapWith(Number),
          unresolved: sql<number>`sum(${grouped.rows}) over ()`.mapWith(Number),
          totalOccurrences:
            sql<number>`sum(${grouped.occurrences}) over ()`.mapWith(Number),
        })
        .from(grouped)
        .orderBy(desc(grouped.occurrences), grouped.fingerprint)
        .limit(TOP_GROUPS_LIMIT);
      const unresolved = topGroups[0]?.unresolved ?? 0;

      if (unresolved < Math.min(REARM_BELOW, threshold)) {
        await tx
          .delete(errorLogAlertState)
          .where(eq(errorLogAlertState.id, ALERT_ID));
      }
      if (unresolved <= threshold) {
        return [];
      }

      const [last] = await tx
        .select({ at: errorLogAlertState.lastAttemptAt })
        .from(errorLogAlertState)
        .where(eq(errorLogAlertState.id, ALERT_ID));
      if (last && now.getTime() - last.at.getTime() < REMINDER_INTERVAL_MS) {
        return [];
      }

      // Persist before SMTP. If delivery is ambiguous, wait for the next
      // reminder window instead of risking duplicate mail.
      await tx
        .insert(errorLogAlertState)
        .values({ id: ALERT_ID, lastAttemptAt: now })
        .onConflictDoUpdate({
          target: errorLogAlertState.id,
          set: { lastAttemptAt: now },
        });
      return topGroups;
    });

    const totals = groups[0];
    if (!totals) {
      return;
    }

    const locale = getInternalMailLocale();
    const { t } = scopedTranslation.scopedT(locale);
    const numbers = new Intl.NumberFormat(stableIntlLocale(locale));
    const count = numbers.format(totals.unresolved);
    const date = new Intl.DateTimeFormat(stableIntlLocale(locale), {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    });
    const subject = t("monitorOpsMail.subject", {
      threshold: numbers.format(threshold),
      count,
    });
    const body = [
      t("monitorOpsMail.summary", {
        count,
        total: numbers.format(totals.totalOccurrences),
      }),
      "",
      t("monitorOpsMail.groups"),
      ...groups.flatMap((group) => [
        `${numbers.format(group.occurrences)}  ${errorGroupLabel(group.message, t)}  [${group.fingerprint}]`,
        `${t("widget.list.firstSeen", { date: date.format(group.firstSeen) })} · ${t("widget.list.lastSeen", { date: date.format(group.lastSeen) })}`,
      ]),
    ].join("\n");

    await sendOperationalAlert(
      ALERT_ID,
      now,
      subject,
      body,
      logger,
      locale,
      totals.fingerprint,
    );
  } catch (error) {
    logger.error("Error log alert check failed", parseError(error));
  }
}

export async function sendOperationalAlert(
  alertId: string | null,
  now: Date,
  subject: string,
  body: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  fingerprint?: string,
  audience: "all" | "ops" = "all",
): Promise<void> {
  const { t } = scopedTranslation.scopedT(locale);
  const href = adminToolUrl(
    coreEnv.NEXT_PUBLIC_APP_URL,
    locale,
    "error-logs",
    fingerprint ? { fingerprint } : {},
  );
  const label = t("get.titleShort");
  const action = t("monitorOpsMail.nextStep");
  const html = renderBurstAlertEmailHtml({
    subject,
    body,
    locale,
    action,
    buttons: [{ label, href }],
  });
  const recipients = audience === "ops" ? [OPS_RECIPIENT] : ALERT_RECIPIENTS;
  let missingAccounts = 0;
  for (const [recipientIndex, toEmail] of recipients.entries()) {
    const result = await EmailSendingRepository.sendEmail(
      {
        html,
        subject,
        text: [body.trimEnd(), action, `${label}: ${href}`].join("\n\n"),
        toEmail,
        toName: "",
        locale,
        campaignType: CampaignType.SYSTEM,
        skipRateLimitCheck: true,
        singleAttempt: { fromEmail: ALERT_SENDER },
      },
      logger,
      locale,
    );
    if (!result.success) {
      logger.error("Error log alert mail failed", {
        recipientIndex,
        errorType: result.errorType,
      });
      if (result.errorType === ErrorResponseTypes.NOT_FOUND) {
        missingAccounts++;
      }
    }
  }

  // Retry a missing SMTP setup only when neither send reached SMTP.
  // A partial or ambiguous delivery keeps the shared cooldown.
  if (alertId !== null && missingAccounts === recipients.length) {
    await db
      .delete(errorLogAlertState)
      .where(
        and(
          eq(errorLogAlertState.id, alertId),
          eq(errorLogAlertState.lastAttemptAt, now),
        ),
      );
  }
}

const OUTCOME_ALERT_ID = "operational-outcome-spike";
const OUTCOME_HOURLY_FLOORS = new Map<string, number>([
  [OperationalOutcome.CHUNK_RELOAD, 20],
  [OperationalOutcome.FETCH_REQUEST, 20],
  [OperationalOutcome.FETCH_BROWSER, 20],
  [OperationalOutcome.FETCH_STATUSLESS_PAGE, 20],
  [OperationalOutcome.WS_REPLAY_RESTORED, 50],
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
    // The total also counts pages that reopened on purpose. Those come off it,
    // so the alert compares recoveries after an interruption.
    const counts = await db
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
    const reopenedOnPurpose = counts.filter((row) =>
      UNINTERRUPTED_RECOVERY_KEYS.has(row.outcome),
    );
    const groups = counts.map((row) =>
      row.outcome === OperationalOutcome.WS_REPLAY_RESTORED
        ? reopenedOnPurpose.reduce(
            (rest, { latest, baseline }) => ({
              ...rest,
              latest: rest.latest - latest,
              baseline: rest.baseline - baseline,
            }),
            row,
          )
        : row,
    );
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
    const [claimed] = await db
      .insert(errorLogAlertState)
      .values({ id: OUTCOME_ALERT_ID, lastAttemptAt: now })
      .onConflictDoUpdate({
        target: errorLogAlertState.id,
        set: { lastAttemptAt: now },
        setWhere: lte(
          errorLogAlertState.lastAttemptAt,
          new Date(now.getTime() - REMINDER_INTERVAL_MS),
        ),
      })
      .returning({ id: errorLogAlertState.id });
    if (!claimed) {
      return;
    }
    const locale = getInternalMailLocale();
    const { t } = scopedTranslation.scopedT(locale);
    const intlLocale = stableIntlLocale(locale);
    const numbers = new Intl.NumberFormat(intlLocale);
    const averages = new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    const time = new Intl.DateTimeFormat(intlLocale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    });
    await sendOperationalAlert(
      OUTCOME_ALERT_ID,
      now,
      t("monitorOpsMail.recovery"),
      [
        t("monitorOpsMail.starting", { date: time.format(closedHour) }),
        "",
        ...spikes.map(({ outcome: name, latest, baseline }) =>
          t("monitorOpsMail.mean", {
            name,
            current: numbers.format(latest),
            hours: numbers.format(BASELINE_HOURS),
            average: averages.format(baseline / BASELINE_HOURS),
          }),
        ),
      ].join("\n"),
      logger,
      locale,
    );
  } catch (error) {
    logger.error("Operational outcome alert check failed", parseError(error));
  }
}

const HOST_CPU_STEAL_SUMMARY_ID = "host-cpu-steal-daily-summary";
const DAY_MS = 24 * OUTCOME_HOUR_MS;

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
/** Several tasks are due every minute, so five minutes without one is a stop. */
export const TASK_SILENCE_MS = 5 * 60 * 1000;
const TASK_SILENCE_REMINDER_MS = 60 * 60 * 1000;
let lastTaskSilenceReadFailure: Date | undefined;

/**
 * Error row and mail when the main scheduler starts no tasks for five minutes.
 * It runs on a timer of the serving process on every node: a check
 * that stops together with the tasks cannot report them. The stored claim
 * sends one mail per silence and hour, whichever node notices it first.
 * Runs the standby node took over do not count: the main node is still silent.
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
    const standbyStart = executions.find(
      ({ trigger }) => trigger === STANDBY_TRIGGER,
    )?.lastStart;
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
    const lastStart = [task?.lastStart, mainStart]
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
    const locale = getInternalMailLocale();
    const { t } = scopedTranslation.scopedT(locale);
    const intlLocale = stableIntlLocale(locale);
    const formatNumber = new Intl.NumberFormat(intlLocale);
    const utc = new Intl.DateTimeFormat(intlLocale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    });
    const standbyStatus =
      standbyStart && now.getTime() - standbyStart.getTime() < TASK_SILENCE_MS
        ? t("monitorOpsMail.tasksStandbySince", {
            date: utc.format(standbyStart),
          })
        : t("monitorOpsMail.tasksStandbySilent", {
            minutes: formatNumber.format(TASK_SILENCE_MS / 60_000),
          });
    await sendOperationalAlert(
      TASK_SILENCE_ID,
      now,
      t("monitorOpsMail.tasksSilent", {
        minutes: formatNumber.format(minutes),
      }),
      [
        t("monitorOpsMail.tasksSilentSince", { date: utc.format(lastStart) }),
        standbyStatus,
      ].join(" "),
      logger,
      locale,
    );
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
