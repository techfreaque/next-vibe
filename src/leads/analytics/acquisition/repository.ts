import "server-only";

/**
 * Acquisition report: where visitors and leads come from, humans vs bots.
 *
 * Every metric counts events inside the window (leads created, visits,
 * signups, first chats, first payments) for leads matching the segment.
 */
import { type SQL, sql } from "drizzle-orm";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { EndpointLogger } from "next-vibe/logger/types";
import type {
  BreakdownRow,
  Kpi,
  TimeSeries,
} from "next-vibe/unified-ui/analytics/schema";
import type { AnalyticsWindow } from "next-vibe/unified-ui/analytics/window";
import {
  fillBuckets,
  resolveAnalyticsWindow,
  serializeWindow,
} from "next-vibe/unified-ui/analytics/window";
import {
  bucketSql,
  inPreviousWindowSql,
  inWindowSql,
  utcSql,
} from "next-vibe/unified-ui/analytics/window-sql";
import type { QueryResultRow } from "pg";

import { usdSql } from "@/payment/analytics/money-sql";
import { PaymentStatus } from "@/payment/enum";

import { isBotFamilySql, notBotFamilySql } from "../bot-sql";
import {
  BotFamily,
  isBotFamily,
  LeadChannelFilter,
  LeadDeviceFilter,
  LeadDimension,
  TrafficFilter,
} from "../enum";
import type { LeadSegmentFilters } from "../filters";
import {
  hasSegmentFilters,
  LEAD_SEGMENT_TEXT_KEYS,
  pickSegmentFilters,
} from "../filters";
import {
  andAll,
  dimensionColumn,
  leadFactsSql,
  segmentConditions,
} from "../segment-sql";
import { leadDataFloor, relevantLeadsCondition } from "../window-sql";
import type {
  AcquisitionReportRequestOutput,
  AcquisitionReportResponseOutput,
} from "./definition";
import type { AcquisitionReportT } from "./i18n";

type LeadDimensionValue = (typeof LeadDimension)[keyof typeof LeadDimension];

export interface AcquisitionKpis {
  visits: Kpi;
  humanVisits: Kpi;
  botVisits: Kpi;
  /** Visits of leads without a recorded user agent (neither human nor bot). */
  unknownVisits: Kpi;
  visitors: Kpi;
  humanLeads: Kpi;
  botLeads: Kpi;
  unknownLeads: Kpi;
  signups: Kpi;
  firstChats: Kpi;
  payers: Kpi;
}

export interface AcquisitionCore {
  kpis: AcquisitionKpis;
  trend: TimeSeries;
}

interface AcquisitionTotals {
  humanLeads: number;
  botLeads: number;
  unknownLeads: number;
  signups: number;
  firstChats: number;
  payers: number;
  prevHumanLeads: number;
  prevBotLeads: number;
  prevUnknownLeads: number;
  prevSignups: number;
  prevFirstChats: number;
  prevPayers: number;
  visits: number;
  visitors: number;
  prevVisits: number;
  prevVisitors: number;
  humanVisits: number;
  prevHumanVisits: number;
  botVisits: number;
  prevBotVisits: number;
  unknownVisits: number;
  prevUnknownVisits: number;
}

/** `WITH seg AS (...)`: lead facts restricted to the win and the segment. */
function segmentCte(
  win: AnalyticsWindow,
  filters: LeadSegmentFilters,
  columns: SQL,
  classifyDistinctAgents = false,
): SQL {
  return sql`seg AS (
    SELECT ${columns} FROM (${leadFactsSql(relevantLeadsCondition(win), classifyDistinctAgents)}) f
    WHERE ${andAll(segmentConditions(filters))}
  ),
  seg_users AS (
    SELECT user_id, min(signed_up_at) AS signed_up_at, min(first_paid_at) AS first_paid_at
    FROM seg WHERE user_id IS NOT NULL GROUP BY user_id
  )`;
}

const HUMAN = BotFamily.HUMAN;
/** One person: the account when the lead has one, else the lead. */
const PERSON = sql`coalesce(user_id::text, id::text)`;
const NO_UA = BotFamily.NO_UA;
/** Known bot (unknown / no user agent is neither human nor bot). */
const isBot = (family: SQL): SQL => isBotFamilySql(family);

/**
 * Filter condition on `crawler_visits` (`cv` alias) matching `filters`.
 * Returns `sql\`FALSE\`` when filters exclude leadless crawler visits (e.g.
 * humans-only, non-bot device, channel/attribution/geo text filters).
 */
function crawlerVisitsCondition(filters: LeadSegmentFilters): SQL {
  const picked = pickSegmentFilters(filters);
  if (
    picked.traffic === TrafficFilter.HUMANS ||
    picked.traffic === TrafficFilter.UNKNOWN ||
    picked.traffic === TrafficFilter.NOT_BOTS
  ) {
    return sql`FALSE`;
  }
  if (picked.botFamily && !isBotFamily(picked.botFamily)) {
    return sql`FALSE`;
  }
  if (picked.device && picked.device !== LeadDeviceFilter.BOT) {
    return sql`FALSE`;
  }
  if (picked.channelType) {
    return sql`FALSE`;
  }
  if (LEAD_SEGMENT_TEXT_KEYS.some((key) => picked[key] !== undefined)) {
    return sql`FALSE`;
  }
  return picked.botFamily
    ? sql`cv.bot_family = ${picked.botFamily}`
    : isBot(sql`cv.bot_family`);
}

function kpi(value: number, previous: number, win: AnalyticsWindow): Kpi {
  return { value, previous: win.previousFrom ? previous : null };
}

/**
 * Accounts with no lead at all (no journey, no converted lead): the lead facts
 * cannot see them, so unfiltered signup counts add them as UNATTRIBUTED.
 */
const UNLINKED_USERS = sql`users u
  WHERE NOT EXISTS (SELECT 1 FROM growth_journeys uj WHERE uj.user_id = u.id)
    AND NOT EXISTS (SELECT 1 FROM leads ul WHERE ul.converted_user_id = u.id)`;

async function unlinkedSignups(win: AnalyticsWindow): Promise<{
  current: number;
  previous: number;
  buckets: { bucket: string; value: number }[];
}> {
  const w = inWindowSql(sql`u.created_at`, win);
  const p = inPreviousWindowSql(sql`u.created_at`, win);
  const [totals, buckets] = await Promise.all([
    db.execute<QueryResultRow & { current: number; previous: number }>(sql`
      SELECT count(*) FILTER (WHERE ${w})::int AS current,
        count(*) FILTER (WHERE ${p})::int AS previous
      FROM ${UNLINKED_USERS}
    `),
    db.execute<QueryResultRow & { bucket: string; value: number }>(sql`
      SELECT ${bucketSql(sql`u.created_at`, win.bucket)} AS bucket, count(*)::int AS value
      FROM ${UNLINKED_USERS} AND ${w} GROUP BY 1
    `),
  ]);
  return {
    current: totals.rows[0]?.current ?? 0,
    previous: totals.rows[0]?.previous ?? 0,
    buckets: buckets.rows,
  };
}

export async function computeAcquisitionCore(
  win: AnalyticsWindow,
  filters: LeadSegmentFilters,
): Promise<AcquisitionCore> {
  const w = (column: SQL): SQL => inWindowSql(column, win);
  const p = (column: SQL): SQL => inPreviousWindowSql(column, win);
  const created = sql`created_at`;
  const signed = sql`signed_up_at`;
  const chat = sql`first_chat_at`;
  const paid = sql`first_paid_at`;
  const visited = sql`v.visited_at`;
  const crawlerFilter = crawlerVisitsCondition(filters);
  const crawlerBucket = sql`cv.bucket_hour`;
  // Totals and time buckets share the same filtered lead facts and snapshot.
  // Carry only the fields both aggregates need.
  const segment = segmentCte(
    win,
    filters,
    sql`f.id, f.user_id, f.created_at, f.signed_up_at, f.first_chat_at, f.first_paid_at, f.bot_family`,
  );

  const bucket = win.bucket;
  const {
    rows: [{ totals, series }],
  } = await db.execute<
    QueryResultRow & {
      totals: AcquisitionTotals;
      series: { key: string; bucket: string; value: number }[];
    }
  >(sql`
    WITH ${segment},
    visit_totals AS (
      SELECT
        count(*) FILTER (WHERE ${w(visited)})::int AS visits,
        count(DISTINCT v.lead_id) FILTER (WHERE ${w(visited)})::int AS visitors,
        count(*) FILTER (WHERE ${p(visited)})::int AS "prevVisits",
        count(DISTINCT v.lead_id) FILTER (WHERE ${p(visited)})::int AS "prevVisitors",
        count(*) FILTER (WHERE ${w(visited)} AND seg.bot_family = ${HUMAN})::int AS "humanVisits",
        count(*) FILTER (WHERE ${p(visited)} AND seg.bot_family = ${HUMAN})::int AS "prevHumanVisits",
        count(*) FILTER (WHERE ${w(visited)} AND ${isBot(sql`seg.bot_family`)})::int AS "botVisits",
        count(*) FILTER (WHERE ${p(visited)} AND ${isBot(sql`seg.bot_family`)})::int AS "prevBotVisits",
        count(*) FILTER (WHERE ${w(visited)} AND seg.bot_family = ${NO_UA})::int AS "unknownVisits",
        count(*) FILTER (WHERE ${p(visited)} AND seg.bot_family = ${NO_UA})::int AS "prevUnknownVisits"
      FROM growth_visits v JOIN seg ON seg.id = v.lead_id
      WHERE ${w(visited)} OR ${p(visited)}
    ),
    crawler_visit_totals AS (
      SELECT
        coalesce(sum(cv.visit_count) FILTER (WHERE ${w(crawlerBucket)}), 0)::int AS visits,
        coalesce(sum(cv.visit_count) FILTER (WHERE ${p(crawlerBucket)}), 0)::int AS "prevVisits"
      FROM crawler_visits cv
      WHERE (${crawlerFilter}) AND (${w(crawlerBucket)} OR ${p(crawlerBucket)})
    ),
    totals AS (
      SELECT
        count(*) FILTER (WHERE ${w(created)} AND bot_family = ${HUMAN})::int AS "humanLeads",
        count(*) FILTER (WHERE ${w(created)} AND ${isBot(sql`bot_family`)})::int AS "botLeads",
        count(*) FILTER (WHERE ${w(created)} AND bot_family = ${NO_UA})::int AS "unknownLeads",
        (SELECT count(*)::int FROM seg_users WHERE ${w(signed)}) AS signups,
        count(DISTINCT ${PERSON}) FILTER (WHERE ${w(chat)})::int AS "firstChats",
        (SELECT count(*)::int FROM seg_users WHERE ${w(paid)}) AS payers,
        count(*) FILTER (WHERE ${p(created)} AND bot_family = ${HUMAN})::int AS "prevHumanLeads",
        count(*) FILTER (WHERE ${p(created)} AND ${isBot(sql`bot_family`)})::int AS "prevBotLeads",
        count(*) FILTER (WHERE ${p(created)} AND bot_family = ${NO_UA})::int AS "prevUnknownLeads",
        (SELECT count(*)::int FROM seg_users WHERE ${p(signed)}) AS "prevSignups",
        count(DISTINCT ${PERSON}) FILTER (WHERE ${p(chat)})::int AS "prevFirstChats",
        (SELECT count(*)::int FROM seg_users WHERE ${p(paid)}) AS "prevPayers",
        ((SELECT visits FROM visit_totals) + (SELECT visits FROM crawler_visit_totals))::int AS visits,
        (SELECT visitors FROM visit_totals) AS visitors,
        ((SELECT "prevVisits" FROM visit_totals) + (SELECT "prevVisits" FROM crawler_visit_totals))::int AS "prevVisits",
        (SELECT "prevVisitors" FROM visit_totals) AS "prevVisitors",
        (SELECT "humanVisits" FROM visit_totals) AS "humanVisits",
        (SELECT "prevHumanVisits" FROM visit_totals) AS "prevHumanVisits",
        ((SELECT "botVisits" FROM visit_totals) + (SELECT visits FROM crawler_visit_totals))::int AS "botVisits",
        ((SELECT "prevBotVisits" FROM visit_totals) + (SELECT "prevVisits" FROM crawler_visit_totals))::int AS "prevBotVisits",
        (SELECT "unknownVisits" FROM visit_totals) AS "unknownVisits",
        (SELECT "prevUnknownVisits" FROM visit_totals) AS "prevUnknownVisits"
      FROM seg
    ),
    visits_by_bucket AS (
      SELECT bucket,
        sum(visits)::int AS visits,
        sum(human_visits)::int AS human_visits,
        sum(bot_visits)::int AS bot_visits,
        sum(visitors)::int AS visitors
      FROM (
        SELECT ${bucketSql(visited, bucket)} AS bucket,
          count(*)::int AS visits,
          count(*) FILTER (WHERE seg.bot_family = ${HUMAN})::int AS human_visits,
          count(*) FILTER (WHERE ${isBot(sql`seg.bot_family`)})::int AS bot_visits,
          count(DISTINCT v.lead_id)::int AS visitors
        FROM growth_visits v JOIN seg ON seg.id = v.lead_id
        WHERE ${w(visited)}
        GROUP BY 1
        UNION ALL
        SELECT ${bucketSql(crawlerBucket, bucket)} AS bucket,
          sum(cv.visit_count)::int AS visits,
          0::int AS human_visits,
          sum(cv.visit_count)::int AS bot_visits,
          0::int AS visitors
        FROM crawler_visits cv
        WHERE (${crawlerFilter}) AND ${w(crawlerBucket)}
        GROUP BY 1
      ) combined_visits
      GROUP BY 1
    ),
    series AS (
      SELECT 'humanLeads' AS key, ${bucketSql(created, bucket)} AS bucket, count(*)::int AS value
        FROM seg WHERE ${w(created)} AND bot_family = ${HUMAN} GROUP BY 2
      UNION ALL
      SELECT 'botLeads', ${bucketSql(created, bucket)}, count(*)::int
        FROM seg WHERE ${w(created)} AND ${isBot(sql`bot_family`)} GROUP BY 2
      UNION ALL
      SELECT 'signups', ${bucketSql(signed, bucket)}, count(*)::int
        FROM seg_users WHERE ${w(signed)} GROUP BY 2
      UNION ALL
      SELECT 'firstChats', ${bucketSql(chat, bucket)}, count(DISTINCT ${PERSON})::int
        FROM seg WHERE ${w(chat)} GROUP BY 2
      UNION ALL
      SELECT 'payers', ${bucketSql(paid, bucket)}, count(*)::int
        FROM seg_users WHERE ${w(paid)} GROUP BY 2
      UNION ALL
      SELECT metric.key, v.bucket, metric.value
        FROM visits_by_bucket v
        CROSS JOIN LATERAL (VALUES
          ('visits', v.visits),
          ('humanVisits', v.human_visits),
          ('botVisits', v.bot_visits),
          ('visitors', v.visitors)
        ) AS metric(key, value)
    )
    SELECT to_jsonb(totals) AS totals,
      coalesce((SELECT jsonb_agg(to_jsonb(series)) FROM series), '[]'::jsonb) AS series
    FROM totals
  `);

  // Unfiltered signups include accounts without any lead (UNATTRIBUTED).
  const unlinked = hasSegmentFilters(filters)
    ? { current: 0, previous: 0, buckets: [] }
    : await unlinkedSignups(win);
  const seriesRows = [
    ...series,
    ...unlinked.buckets.map((row) => ({ key: "signups", ...row })),
  ];

  const seriesKeys = [
    "humanLeads",
    "botLeads",
    "visits",
    "humanVisits",
    "botVisits",
    "visitors",
    "signups",
    "firstChats",
    "payers",
  ] as const;

  return {
    kpis: {
      visits: kpi(totals.visits, totals.prevVisits, win),
      humanVisits: kpi(totals.humanVisits, totals.prevHumanVisits, win),
      botVisits: kpi(totals.botVisits, totals.prevBotVisits, win),
      unknownVisits: kpi(totals.unknownVisits, totals.prevUnknownVisits, win),
      visitors: kpi(totals.visitors, totals.prevVisitors, win),
      humanLeads: kpi(totals.humanLeads, totals.prevHumanLeads, win),
      botLeads: kpi(totals.botLeads, totals.prevBotLeads, win),
      unknownLeads: kpi(totals.unknownLeads, totals.prevUnknownLeads, win),
      signups: kpi(
        totals.signups + unlinked.current,
        totals.prevSignups + unlinked.previous,
        win,
      ),
      firstChats: kpi(totals.firstChats, totals.prevFirstChats, win),
      payers: kpi(totals.payers, totals.prevPayers, win),
    },
    trend: {
      buckets: win.buckets,
      series: seriesKeys.map((key) => ({
        key,
        values: fillBuckets(
          win.buckets,
          seriesRows.filter((row) => row.key === key),
        ),
      })),
    },
  };
}

/**
 * Breakdown rows by one dimension. Metrics: visits, leads, humanLeads,
 * botLeads, botShare (ratio), signups, payers.
 */
export async function computeAcquisitionBreakdown(
  win: AnalyticsWindow,
  filters: LeadSegmentFilters,
  dimension: LeadDimensionValue,
  limit = 50,
): Promise<BreakdownRow[]> {
  const w = (column: SQL): SQL => inWindowSql(column, win);
  const key = dimensionColumn(dimension);
  const crawlerDimKey =
    dimension === LeadDimension.BOT_FAMILY
      ? sql`cv.bot_family`
      : dimension === LeadDimension.DEVICE
        ? sql`${LeadDeviceFilter.BOT}`
        : null;
  const crawlerFilter = crawlerDimKey
    ? crawlerVisitsCondition(filters)
    : sql`FALSE`;
  // This CTE is reused by the lead and revenue aggregates. Keep only the
  // selected dimension and the fields they both can need.
  const segment = segmentCte(
    win,
    filters,
    sql`${key} AS key, f.id, f.user_id, f.created_at, f.signed_up_at, f.first_paid_at, f.bot_family`,
    dimension === LeadDimension.BOT_FAMILY,
  );
  const { rows } = await db.execute<
    QueryResultRow & {
      key: string | null;
      visits: number;
      leads: number;
      humanLeads: number;
      botLeads: number;
      signups: number;
      payers: number;
      revenueUsd: number;
    }
  >(sql`
    WITH ${segment},
    user_revenue AS (
      SELECT p.user_id, sum(${usdSql("p.amount", "p.currency")})::float8 AS usd
      FROM payment_transactions p
      WHERE p.status = ${PaymentStatus.SUCCEEDED} AND p.amount > 0
        AND ${w(sql`p.created_at`)}
      GROUP BY p.user_id
    ),
    row_revenue AS (
      SELECT ru.key, coalesce(sum(ur.usd), 0)::float8 AS usd
      FROM (SELECT DISTINCT key, user_id FROM seg WHERE user_id IS NOT NULL) ru
      JOIN user_revenue ur ON ur.user_id = ru.user_id
      GROUP BY ru.key
    ),
    visit_counts AS (
      SELECT v.lead_id, count(*)::int AS n FROM growth_visits v
      WHERE ${w(sql`v.visited_at`)} GROUP BY v.lead_id
    ),
    lead_rows AS (
      SELECT f.key AS key,
        coalesce(sum(vc.n), 0)::int AS visits,
        count(*) FILTER (WHERE ${w(sql`f.created_at`)})::int AS leads,
        count(*) FILTER (WHERE ${w(sql`f.created_at`)} AND f.bot_family = ${HUMAN})::int AS "humanLeads",
        count(*) FILTER (WHERE ${w(sql`f.created_at`)} AND ${isBot(sql`f.bot_family`)})::int AS "botLeads",
        count(DISTINCT f.user_id) FILTER (WHERE ${w(sql`f.signed_up_at`)})::int AS signups,
        count(DISTINCT f.user_id) FILTER (WHERE ${w(sql`f.first_paid_at`)})::int AS payers
      FROM seg f
      LEFT JOIN visit_counts vc ON vc.lead_id = f.id
      GROUP BY 1
    ),
    crawler_rows AS (
      SELECT ${crawlerDimKey ?? sql`NULL::text`} AS key,
        coalesce(sum(cv.visit_count), 0)::int AS visits
      FROM crawler_visits cv
      WHERE (${crawlerFilter}) AND ${w(sql`cv.bucket_hour`)}
      GROUP BY 1
    ),
    rows AS (
      SELECT coalesce(lr.key, cr.key) AS key,
        (coalesce(lr.visits, 0) + coalesce(cr.visits, 0))::int AS visits,
        coalesce(lr.leads, 0)::int AS leads,
        coalesce(lr."humanLeads", 0)::int AS "humanLeads",
        coalesce(lr."botLeads", 0)::int AS "botLeads",
        coalesce(lr.signups, 0)::int AS signups,
        coalesce(lr.payers, 0)::int AS payers
      FROM lead_rows lr
      FULL OUTER JOIN crawler_rows cr ON lr.key = cr.key
    )
    SELECT rows.*, coalesce(rr.usd, 0)::float8 AS "revenueUsd"
    FROM rows LEFT JOIN row_revenue rr ON rr.key IS NOT DISTINCT FROM rows.key
    WHERE rows.leads > 0 OR rows.visits > 0 OR rows.signups > 0 OR rows.payers > 0
    ORDER BY (rows.key IS NULL), rows.leads DESC, rows.visits DESC, rows.signups DESC, rows.key
    LIMIT ${limit}
  `);
  return rows.map((row) => ({
    key: row.key,
    metrics: {
      visits: row.visits,
      leads: row.leads,
      humanLeads: row.humanLeads,
      botLeads: row.botLeads,
      botShare: row.leads > 0 ? row.botLeads / row.leads : 0,
      signups: row.signups,
      payers: row.payers,
      revenueUsd: Math.round(row.revenueUsd * 100) / 100,
    },
  }));
}

/**
 * Signups in the window per first-touch channel type (LeadChannelFilter key),
 * one row per user with the same rule as kpis.signups, so the values sum to it.
 */
export async function computeSignupsByChannel(
  win: AnalyticsWindow,
): Promise<Map<string, number>> {
  const { rows } = await db.execute<
    QueryResultRow & { key: string; signups: number }
  >(sql`
    WITH first_signup AS (
      SELECT DISTINCT ON (u.id) u.id, j.first_channel_type AS channel_type
      FROM leads l
      LEFT JOIN growth_journeys j ON j.lead_id = l.id
      JOIN users u ON u.id = coalesce(j.user_id, l.converted_user_id)
      WHERE ${inWindowSql(sql`u.created_at`, win)} AND l.created_at < ${utcSql(win.to)}
      ORDER BY u.id, l.created_at, l.id
    ), counts AS (
      SELECT ${dimensionColumn(LeadDimension.CHANNEL_TYPE)} AS key, count(*) AS n
      FROM first_signup f GROUP BY 1
      UNION ALL
      SELECT ${LeadChannelFilter.UNATTRIBUTED}, count(*)
      FROM ${UNLINKED_USERS} AND ${inWindowSql(sql`u.created_at`, win)}
      HAVING count(*) > 0
    )
    SELECT key, sum(n)::int AS signups FROM counts GROUP BY key
  `);
  return new Map(rows.map((row) => [row.key, row.signups]));
}

/** Earliest tracked visit / journey (tells the operator what the data covers). */
async function coverage(): Promise<{
  visitsSince: string | null;
  journeysSince: string | null;
}> {
  const {
    rows: [row],
  } = await db.execute<
    QueryResultRow & {
      visitsSince: string | null;
      journeysSince: string | null;
    }
  >(sql`
    SELECT to_char(min(visited_at), 'YYYY-MM-DD') AS "visitsSince",
      (SELECT to_char(min(first_touch_at), 'YYYY-MM-DD') FROM growth_journeys) AS "journeysSince"
    FROM growth_visits
  `);
  return {
    visitsSince: row?.visitsSince ?? null,
    journeysSince: row?.journeysSince ?? null,
  };
}

export interface PrimaryLanguageCount {
  language: string;
  count: number;
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Count non-bot leads per primary browser language (`leads.accept_language`)
 * over the last 30 days, independent of URL locale.
 */
export async function computePrimaryLanguagesLast30Days(
  now: Date = new Date(),
  limit = 50,
): Promise<PrimaryLanguageCount[]> {
  const since = new Date(now.getTime() - THIRTY_DAYS_MS);
  const { rows } = await db.execute<
    QueryResultRow & { language: string; count: number }
  >(sql`
    SELECT f.browser_language AS language, count(*)::int AS count
    FROM (${leadFactsSql(sql`
      l.created_at >= ${utcSql(since)}
      AND l.created_at <= ${utcSql(now)}
      AND NOT l.is_bot
      AND l.accept_language IS NOT NULL
    `)}) f
    WHERE ${notBotFamilySql(sql`f.bot_family`)}
    GROUP BY f.browser_language
    ORDER BY count DESC, f.browser_language ASC
    LIMIT ${limit}
  `);
  return rows;
}

export async function resolveLeadWindow(
  data: Parameters<typeof resolveAnalyticsWindow>[0],
): Promise<AnalyticsWindow> {
  return resolveAnalyticsWindow(data, new Date(), await leadDataFloor());
}

export class AcquisitionReportRepository {
  static async getReport(
    data: AcquisitionReportRequestOutput,
    t: AcquisitionReportT,
    logger: EndpointLogger,
  ): Promise<ResponseType<AcquisitionReportResponseOutput>> {
    const dimension = data.dimension ?? LeadDimension.CHANNEL;
    const reportStartedAt = performance.now();
    let failedQuery: { phase: string; elapsedMs: number } | undefined;
    const reportQuery = <T>(
      phase:
        | "window"
        | "core"
        | "breakdown"
        | "agents"
        | "browserLanguages"
        | "coverage",
      query: Promise<T>,
    ): Promise<T> => {
      const queryStartedAt = performance.now();
      return query.catch((error) => {
        failedQuery ??= {
          phase,
          elapsedMs: Math.round(performance.now() - queryStartedAt),
        };
        return Promise.reject(error);
      });
    };
    let reportWindow: AnalyticsWindow | undefined;
    try {
      const win = await reportQuery("window", resolveLeadWindow(data));
      reportWindow = win;
      const coreQuery = reportQuery("core", computeAcquisitionCore(win, data));
      const breakdownQuery = reportQuery(
        "breakdown",
        computeAcquisitionBreakdown(win, data, dimension),
      );
      const [
        core,
        breakdown,
        agents,
        browserLanguagesLast30Days,
        dataCoverage,
      ] = await Promise.all([
        coreQuery,
        breakdownQuery,
        dimension === LeadDimension.BOT_FAMILY
          ? breakdownQuery.then((rows) => rows.slice(0, 20))
          : reportQuery(
              "agents",
              computeAcquisitionBreakdown(
                win,
                data,
                LeadDimension.BOT_FAMILY,
                20,
              ),
            ),
        reportQuery("browserLanguages", computePrimaryLanguagesLast30Days()),
        reportQuery("coverage", coverage()),
      ]);
      return success({
        dimensionUsed: dimension,
        window: serializeWindow(win),
        kpis: core.kpis,
        trend: core.trend,
        breakdown,
        agents,
        browserLanguagesLast30Days,
        coverage: dataCoverage,
      });
    } catch (error) {
      logger.error("Acquisition report failed", {
        ...databaseFailureDiagnostics(parseError(error)),
        queryPhase: failedQuery?.phase ?? "window",
        queryElapsedMs: failedQuery?.elapsedMs,
        reportElapsedMs: Math.round(performance.now() - reportStartedAt),
        dimension,
        queryDimension:
          failedQuery?.phase === "agents"
            ? LeadDimension.BOT_FAMILY
            : dimension,
        range: reportWindow?.range ?? data.range,
        bucketCount: reportWindow?.buckets.length,
        hasSegmentFilters: hasSegmentFilters(data),
      });
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
