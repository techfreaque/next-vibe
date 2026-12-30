/**
 * Daily Status Report - data collection + plain-text composition.
 * Collection is defensive: every section checks its table exists and is
 * skipped (with a reason) on any failure, so one missing table never blocks
 * the report. Composition is pure and unit-tested.
 */

import { sql } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { publicLink } from "next-vibe/core/i18n/core/public-link";

import { CreditTransactionType } from "@/credits/enum";
import { notSignupCarryoverRaw } from "@/credits/usage-filter";
import { collectFinanceDigestLines } from "@/finance/digest";
import { scopedTranslation as acquisitionTranslation } from "@/leads/analytics/acquisition/i18n";
import {
  automatedSignupsSql,
  describeSignupWave,
} from "@/leads/analytics/automated-signups-sql";
import { isBotFamilySql } from "@/leads/analytics/bot-sql";
import { BotFamily } from "@/leads/analytics/enum";
import { leadTrafficSql } from "@/leads/analytics/segment-sql";
import { renderInternalMail } from "@/messenger/internal-mail";
import { SubscriptionStatus } from "@/subscription/enum";

import { scopedTranslation, type SystemMailboxT } from "../i18n";

export type ReportRow = Record<string, string | number | null>;

/** Minimal query surface so tests can run the collector without a database. */
export interface ReportQueryRunner {
  tableExists(table: string): Promise<boolean>;
  /** `since` is the window start; queries reference it as `{{since}}`. */
  rows(query: string, since: Date): Promise<ReportRow[]>;
}

export interface ReportSection {
  key: string;
  title: string;
  lines: string[];
}

export interface ReportSkip {
  key: string;
  reason: string;
}

export interface ReportData {
  generatedAt: Date;
  locale: CountryLanguage;
  windowHours: number;
  instance: string;
  sections: ReportSection[];
  skipped: ReportSkip[];
}

export interface ComposedReport {
  subject: string;
  body: string;
  sectionKeys: string[];
  skippedKeys: string[];
}

function num(row: ReportRow | undefined, key: string): number {
  const value = row?.[key];
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function str(row: ReportRow | undefined, key: string): string {
  const value = row?.[key];
  return value === null || value === undefined ? "" : String(value);
}

interface SectionSpec {
  key: string;
  title: Parameters<SystemMailboxT>[0];
  tables: string[];
  collect: (
    run: ReportQueryRunner,
    since: Date,
    context: {
      now: Date;
      t: SystemMailboxT;
      fmt: (value: number) => string;
      locale: CountryLanguage;
    },
  ) => Promise<string[]>;
}

const SECTION_SPECS: SectionSpec[] = [
  {
    key: "finance",
    title: "dailyMail.finance",
    tables: ["finance_source_status", "finance_daily_rollups"],
    collect: (run, since, { now, locale }) =>
      collectFinanceDigestLines(run, now, since, locale),
  },
  {
    key: "signups",
    title: "dailyMail.signups",
    tables: ["users", "user_lead_links", "leads", "anti_farming_events"],
    collect: async (run, since, { now, t, fmt }) => {
      const previousStart = new Date(2 * since.getTime() - now.getTime());
      const [row] = await run.rows(
        `SELECT count(*) FILTER (WHERE created_at >= '{{since}}') AS new_users,
          count(*) FILTER (WHERE created_at >= '${previousStart.toISOString()}' AND created_at < '{{since}}') AS previous_users,
          count(*) AS total_users FROM users`,
        since,
      );
      const [waves] = await run.rows(
        `SELECT count(*) AS automated FROM (${automatedSignupsSql(
          "timestamp '{{since}}'",
          `timestamp '${now.toISOString()}'`,
        )}) automated_signups`,
        since,
      );
      const pooled = await run.rows(
        `SELECT subnet AS wave, count(*) AS accounts FROM anti_farming_events WHERE kind = 'signup_wave_pool' AND created_at >= '{{since}}' GROUP BY 1 ORDER BY 1`,
        since,
      );
      return [
        `${t("dailyMail.newUsers")}: ${fmt(num(row, "new_users"))} · ${t("dailyMail.previous")}: ${fmt(num(row, "previous_users"))}`,
        `${t("dailyMail.totalUsers")}: ${fmt(num(row, "total_users"))}`,
        ...(num(waves, "automated") > 0
          ? [t("dailyMail.automated", { count: fmt(num(waves, "automated")) })]
          : []),
        ...pooled.map((wave) =>
          t("dailyMail.wave", {
            count: fmt(num(wave, "accounts")),
            wave: describeSignupWave(str(wave, "wave")),
            command: `vibe signup-waves --undo=${str(wave, "wave")} --dryRun=false`,
          }),
        ),
      ];
    },
  },
  {
    key: "subscriptions",
    title: "dailyMail.subscriptions",
    tables: ["subscriptions"],
    collect: async (run, since, { now, t, fmt }) => {
      const previousStart = new Date(2 * since.getTime() - now.getTime());
      const [row] = await run.rows(
        `SELECT count(*) FILTER (WHERE status IN ('${SubscriptionStatus.ACTIVE}','${SubscriptionStatus.TRIALING}')) AS active_subs,
          count(*) FILTER (WHERE created_at >= '{{since}}') AS new_subs,
          count(*) FILTER (WHERE canceled_at >= '{{since}}') AS canceled,
          count(*) FILTER (WHERE created_at >= '${previousStart.toISOString()}' AND created_at < '{{since}}') AS previous_subs,
          count(*) FILTER (WHERE canceled_at >= '${previousStart.toISOString()}' AND canceled_at < '{{since}}') AS previous_canceled
          FROM subscriptions`,
        since,
      );
      return [
        `${t("dailyMail.activeSubs")}: ${fmt(num(row, "active_subs"))}`,
        `${t("dailyMail.newSubs")}: ${fmt(num(row, "new_subs"))} · ${t("dailyMail.previous")}: ${fmt(num(row, "previous_subs"))}`,
        `${t("dailyMail.canceled")}: ${fmt(num(row, "canceled"))} · ${t("dailyMail.previous")}: ${fmt(num(row, "previous_canceled"))}`,
      ];
    },
  },
  {
    key: "credits",
    title: "dailyMail.credits",
    tables: ["credit_transactions"],
    collect: async (run, since, { t, fmt }) => {
      const [row] = await run.rows(
        `SELECT coalesce(-sum(amount) FILTER (WHERE type = '${CreditTransactionType.USAGE}' AND ${notSignupCarryoverRaw()}), 0) AS spent, coalesce(sum(amount) FILTER (WHERE type = '${CreditTransactionType.PURCHASE}'), 0) AS bought, count(*) FILTER (WHERE type = '${CreditTransactionType.USAGE}' AND ${notSignupCarryoverRaw()}) AS usage_events FROM credit_transactions WHERE created_at >= '{{since}}'`,
        since,
      );
      return [
        t("dailyMail.spent", {
          credits: fmt(num(row, "spent")),
          events: fmt(num(row, "usage_events")),
        }),
        `${t("dailyMail.purchased")}: ${fmt(num(row, "bought"))}`,
      ];
    },
  },
  {
    key: "funnel",
    title: "dailyMail.funnel",
    tables: [
      "growth_journeys",
      "growth_visits",
      "leads",
      "chat_threads",
      "crawler_visits",
    ],
    collect: async (run, since, { t, fmt, locale, now }) => {
      const start = sql`timestamp ${since.toISOString()}`;
      const end = sql`timestamp ${now.toISOString()}`;
      const visits = sql`WITH arrivals AS MATERIALIZED (
        SELECT lead_id FROM growth_visits WHERE visited_at >= ${start} AND visited_at < ${end}
      ), traffic AS MATERIALIZED (${leadTrafficSql(
        sql`l.id IN (SELECT lead_id FROM arrivals)`,
      )})
      SELECT count(*) FILTER (WHERE traffic.bot_family = ${BotFamily.HUMAN}) AS human_visits,
        count(*) FILTER (WHERE ${isBotFamilySql(sql`traffic.bot_family`)}) +
        (SELECT coalesce(sum(visit_count), 0) FROM crawler_visits
         WHERE bucket_hour >= ${start} AND bucket_hour < ${end}) AS bot_visits
      FROM arrivals JOIN traffic ON traffic.id = arrivals.lead_id`;
      const [visitCounts] = await run.rows(
        new PgDialect().sqlToQuery(visits.inlineParams()).sql,
        since,
      );
      const { t: acquisitionT } = acquisitionTranslation.scopedT(locale);
      const [row] = await run.rows(
        `SELECT count(*) FILTER (WHERE first_chat_at >= '{{since}}') AS chats, count(*) FILTER (WHERE signed_up_at >= '{{since}}') AS signups, count(*) FILTER (WHERE first_paid_at >= '{{since}}') AS paid, count(*) FILTER (WHERE retained_at >= '{{since}}') AS retained FROM growth_journeys`,
        since,
      );
      return [
        [
          `${t("dailyMail.visits")} ${fmt(num(visitCounts, "human_visits"))}`,
          `${t("dailyMail.chats")} ${fmt(num(row, "chats"))}`,
          `${t("dailyMail.signup")} ${fmt(num(row, "signups"))}`,
          `${t("dailyMail.paid")} ${fmt(num(row, "paid"))}`,
          `${t("dailyMail.retained")} ${fmt(num(row, "retained"))}`,
        ].join(" > "),
        `${acquisitionT("widget.botVisits")}: ${fmt(num(visitCounts, "bot_visits"))}`,
      ];
    },
  },
  {
    key: "incidents",
    title: "dailyMail.incidents",
    tables: ["task_incidents"],
    collect: async (run, since, { t, fmt }) => {
      const [counts] = await run.rows(
        `SELECT count(*) FILTER (WHERE created_at >= '{{since}}') AS opened, count(*) FILTER (WHERE resolved_at IS NULL) AS open_now FROM task_incidents`,
        since,
      );
      const open = await run.rows(
        `SELECT task_name, type, reason FROM task_incidents WHERE resolved_at IS NULL ORDER BY created_at DESC LIMIT 5`,
        since,
      );
      const lines = [
        `${t("dailyMail.opened")}: ${fmt(num(counts, "opened"))}, ${t("dailyMail.open")}: ${fmt(num(counts, "open_now"))}`,
      ];
      for (const item of open) {
        lines.push(
          `- ${str(item, "task_name")} [${str(item, "type")}] ${str(item, "reason").slice(0, 120)}`,
        );
      }
      return lines;
    },
  },
  {
    key: "tasks",
    title: "dailyMail.tasks",
    tables: ["cron_task_executions"],
    collect: async (run, since, { t, fmt }) => {
      const [row] = await run.rows(
        `SELECT count(*) AS runs, count(*) FILTER (WHERE status IN ('status.failed','status.timeout')) AS failed FROM cron_task_executions WHERE started_at >= '{{since}}'`,
        since,
      );
      return [
        `${t("dailyMail.runs")}: ${fmt(num(row, "runs"))}, ${t("dailyMail.failedRuns")}: ${fmt(num(row, "failed"))}`,
      ];
    },
  },
  {
    key: "errors",
    title: "dailyMail.errors",
    tables: ["error_logs"],
    collect: async (run, since, { t, fmt }) => {
      const [row] = await run.rows(
        `SELECT count(*) AS distinct_errors, coalesce(sum(occurrences), 0) AS occurrences FROM error_logs WHERE level = 'error' AND created_at >= '{{since}}'`,
        since,
      );
      const top = await run.rows(
        `SELECT message, occurrences FROM error_logs WHERE level = 'error' AND created_at >= '{{since}}' ORDER BY occurrences DESC LIMIT 3`,
        since,
      );
      const lines: string[] = [
        t("dailyMail.distinct", {
          count: fmt(num(row, "distinct_errors")),
          total: fmt(num(row, "occurrences")),
        }),
      ];
      for (const item of top) {
        lines.push(
          `- ${t("dailyMail.occurrences", { count: fmt(num(item, "occurrences")) })}: ${str(item, "message").slice(0, 120)}`,
        );
      }
      return lines;
    },
  },
];

export async function collectReportData(
  run: ReportQueryRunner,
  options: {
    now: Date;
    windowHours: number;
    instance: string;
    locale?: CountryLanguage;
  },
): Promise<ReportData> {
  const locale = options.locale ?? defaultLocale;
  const { t } = scopedTranslation.scopedT(locale);
  const numbers = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 1,
  });
  const fmt = (value: number): string => numbers.format(value);
  const since = new Date(options.now.getTime() - options.windowHours * 3600000);
  const sections: ReportSection[] = [];
  const skipped: ReportSkip[] = [];

  for (const spec of SECTION_SPECS) {
    try {
      let missing: string | null = null;
      for (const table of spec.tables) {
        if (!(await run.tableExists(table))) {
          missing = table;
          break;
        }
      }
      if (missing) {
        skipped.push({
          key: spec.key,
          reason: t("dailyMail.missing", { table: missing }),
        });
        continue;
      }
      const lines = await spec.collect(run, since, {
        now: options.now,
        t,
        fmt,
        locale,
      });
      sections.push({ key: spec.key, title: t(spec.title), lines });
    } catch (error) {
      skipped.push({
        key: spec.key,
        reason:
          error instanceof Error
            ? error.message.slice(0, 120)
            : t("dailyMail.failed"),
      });
    }
  }

  return {
    generatedAt: options.now,
    locale,
    windowHours: options.windowHours,
    instance: options.instance,
    sections,
    skipped,
  };
}

/** Pure: report data in, subject + plain-text body out. */
export function composeReport(data: ReportData): ComposedReport {
  const { locale, generatedAt } = data;
  const { t } = scopedTranslation.scopedT(locale);
  const intlLocale = stableIntlLocale(locale);
  const day = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const timestamp = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  const subject = `[${data.instance}] ${t("dailyMail.subject")} ${day.format(generatedAt)}`;
  const out: string[] = [
    t("dailyMail.window", {
      hours: data.windowHours.toLocaleString(intlLocale),
    }),
    `${t("dailyMail.generated")}: ${timestamp.format(generatedAt)} UTC`,
    "",
  ];
  for (const section of data.sections) {
    out.push(section.title.toLocaleUpperCase(intlLocale));
    for (const line of section.lines) {
      out.push(`  ${line}`);
    }
    out.push("");
  }
  if (data.skipped.length > 0) {
    out.push(t("dailyMail.skipped").toLocaleUpperCase(intlLocale));
    for (const item of data.skipped) {
      out.push(`  ${item.key}: ${item.reason}`);
    }
    out.push("");
  }
  return {
    subject,
    body: `${out.join("\n").trimEnd()}\n`,
    sectionKeys: data.sections.map((s) => s.key),
    skippedKeys: data.skipped.map((s) => s.key),
  };
}

export function renderStatusReportMail(
  report: ReportData,
  subject: string,
  appUrl: string,
): ReturnType<typeof renderInternalMail> {
  const locale = report.locale;
  const { t: copy } = scopedTranslation.scopedT(locale);
  const page = (path: string): string =>
    publicLink(path, { origin: appUrl, reader: locale });
  return renderInternalMail({
    locale,
    headline: subject,
    action: { title: "", text: copy("dailyMail.action") },
    buttons: [
      { label: copy("dailyMail.errors"), href: page("/ops/error-log") },
      { label: copy("dailyMail.finance"), href: page("/ops/finance") },
    ],
    sections: [
      ...report.sections.map((section) => ({
        title: section.title,
        paragraphs: section.lines,
      })),
      {
        title: copy("dailyMail.skipped"),
        paragraphs: report.skipped.map(
          ({ key, reason }) => `${key}: ${reason}`,
        ),
      },
    ],
  });
}
