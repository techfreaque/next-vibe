/**
 * Error Logs Repository
 * Data access layer for browsing error logs and toggling resolved status.
 * Each fingerprint = one row (dedup on write), so no GROUP BY needed.
 */

import "server-only";

import type { SQL } from "drizzle-orm";
import {
  and,
  count,
  desc,
  eq,
  ilike,
  inArray,
  min,
  or,
  sql,
} from "drizzle-orm";
import type { QueryResultRow } from "pg";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { ResponseType } from "../../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../../core/route/response.schema";
import type { WidgetData } from "../../../core/utils/json";
import { WidgetDataSchema } from "../../../core/utils/json";
import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import { SenseDashboardRepository } from "../../../dataflow/dashboard/repository";
import { sensePeriodRange } from "../../../dataflow/dashboard/schema";
import type { JwtPrivatePayloadType } from "../../../identity/auth/types";
import { AnalyticsRange } from "../../../unified-ui/analytics/enum";
import type { Kpi } from "../../../unified-ui/analytics/schema";
import type { AnalyticsWindow } from "../../../unified-ui/analytics/window";
import {
  type AnalyticsWindowInput,
  fillBuckets,
  nextBucket,
  resolveAnalyticsWindow,
  serializeWindow,
  toDayKey,
} from "../../../unified-ui/analytics/window";
import {
  bucketSql,
  inPreviousWindowSql,
  inWindowSql,
  utcSql,
} from "../../../unified-ui/analytics/window-sql";
import { reportRefusal, withRouteFailureSource } from "../../security-event";
import type { EndpointLogger } from "../../types";
import type { LoggerMetadata } from "../../types";
import {
  clearedMessageSql,
  clearedMetadataSql,
  isClearedMark,
  readClearedDetails,
} from "../cleared-details";
import { dailyHistoryWindow, ERROR_LOG_DAILY_SINCE } from "../daily";
import { errorLogDaily, errorLogs } from "../db";
import { errorLogResolution } from "../resolution";
import { readErrorOccurrenceTotals } from "../statistics";
import {
  ERROR_LOGS_ENDPOINT_LIMIT,
  ERROR_LOGS_PAGE_SIZE,
  ERROR_LOGS_SAMPLE_IDS,
} from "./constants";
import type {
  ErrorLogsPatchRequestOutput,
  ErrorLogsPatchResponseOutput,
  ErrorLogsRequestOutput,
  ErrorLogsResponseOutput,
  ErrorStatsFilters,
} from "./definition";
import {
  ERROR_LOG_TREND_SERIES,
  ErrorLogLevelFilter,
  ErrorLogSort,
  ErrorLogSourceFilter,
  ErrorLogStatusFilter,
  ErrorLogTrendSplit,
} from "./enum";
import type { ErrorLogsT } from "./i18n";
import { errorDashboard } from "./layout";

/** Escape LIKE wildcards in user input. */
function escapeLike(v: string): string {
  return v.replace(/[\\%_]/g, "\\$&");
}

/** Distinct ids across the given member fingerprints. */
function idsForAll(
  list: ReadonlyArray<{ fingerprint: string; ids: string[] | null }>,
  fingerprints: readonly string[],
): string[] {
  const out = new Set<string>();
  for (const row of list) {
    if (fingerprints.includes(row.fingerprint)) {
      for (const id of row.ids ?? []) {
        out.add(id);
      }
    }
  }
  return [...out].toSorted();
}

type ErrorLogReport = Omit<ErrorLogsResponseOutput, "view">;
type ErrorStats = Pick<
  ErrorLogReport,
  "kpis" | "trend" | "byEndpoint" | "historySince"
>;

/** 8 characters or more of a fingerprint, short of the full 16. */
function isFingerprintPrefix(value: string): boolean {
  return /^[A-Za-z0-9_-]{8,15}$/.test(value);
}

/** Not LIKE: `_` belongs to the fingerprint alphabet. */
function startsWithSql(prefix: string): SQL {
  return sql`starts_with(${errorLogs.fingerprint}, ${prefix})`;
}

export class ErrorLogsRepository {
  /**
   * Metadata is JSONB — at rest it is plain JSON (Errors/Dates already
   * serialized). A malformed legacy entry should never hide its error group.
   */
  private static normalizeMetadata(
    raw: LoggerMetadata[] | null | undefined,
  ): WidgetData[] | null {
    const arr = Array.isArray(raw)
      ? raw
      : raw !== null && raw !== undefined
        ? [raw]
        : null;
    const valid = arr?.flatMap((entry) => {
      const result = WidgetDataSchema.safeParse(entry);
      return result.success ? [result.data] : [];
    });
    return valid?.length ? valid : null;
  }

  /** First endpoint-like value in the row's metadata (endpoint > path > alias > route). */
  private static endpointKeySql(): SQL<string | null> {
    return sql<
      string | null
    >`(SELECT regexp_replace(COALESCE(e->>'endpoint', e->>'endpointPath', e->>'alias', regexp_replace(e->>'route', '^/[a-z]{2}-[A-Za-z]+', '')), '/(GET|POST|PUT|PATCH|DELETE)$', '') FROM jsonb_array_elements(CASE WHEN jsonb_typeof(${errorLogs.metadata}) = 'array' THEN ${errorLogs.metadata} ELSE '[]'::jsonb END) e WHERE jsonb_typeof(e) = 'object' AND COALESCE(e->>'endpoint', e->>'endpointPath', e->>'alias', e->>'route') IS NOT NULL LIMIT 1)`;
  }

  private static isClientSql(): SQL<boolean> {
    return sql<boolean>`(${errorLogs.message} LIKE '[client]%')`;
  }

  /** Every filter except the period, applied to error_logs columns. */
  private static buildFilters(data: ErrorStatsFilters): SQL[] {
    const conditions: SQL[] = [];
    if (data.status === ErrorLogStatusFilter.ACTIVE) {
      conditions.push(eq(errorLogs.resolved, false));
    } else if (data.status === ErrorLogStatusFilter.RESOLVED) {
      conditions.push(eq(errorLogs.resolved, true));
    }
    if (data.level === ErrorLogLevelFilter.ERROR) {
      conditions.push(eq(errorLogs.level, "error"));
    } else if (data.level === ErrorLogLevelFilter.WARN) {
      conditions.push(eq(errorLogs.level, "warn"));
    }
    if (data.source === ErrorLogSourceFilter.CLIENT) {
      conditions.push(ErrorLogsRepository.isClientSql());
    } else if (data.source === ErrorLogSourceFilter.SERVER) {
      conditions.push(sql`NOT ${ErrorLogsRepository.isClientSql()}`);
    }
    const search = data.search?.trim();
    if (search) {
      const term = escapeLike(search);
      const match = or(
        ilike(errorLogs.message, `%${term}%`),
        ilike(errorLogs.fingerprint, `${term}%`),
        ilike(sql`${errorLogs.id}::text`, `${term}%`),
      );
      if (match) {
        conditions.push(match);
      }
    }
    const errorType = data.errorType?.trim();
    if (errorType) {
      conditions.push(ilike(errorLogs.errorType, `%${escapeLike(errorType)}%`));
    }
    const endpoint = data.endpoint?.trim();
    if (endpoint) {
      conditions.push(
        sql`${ErrorLogsRepository.endpointKeySql()} ILIKE ${`%${escapeLike(endpoint)}%`}`,
      );
    }
    const fingerprint = data.fingerprint?.trim();
    if (fingerprint) {
      conditions.push(
        isFingerprintPrefix(fingerprint)
          ? startsWithSql(fingerprint)
          : eq(errorLogs.fingerprint, fingerprint),
      );
    }
    return conditions;
  }

  /** The class had an occurrence that can fall inside [from, to). */
  private static seenInWindowSql(win: AnalyticsWindow): SQL {
    return sql`(${errorLogs.createdAt} >= ${utcSql(win.from)} AND ${errorLogs.firstSeen} < ${utcSql(win.to)})`;
  }

  private static orderBy(
    sort: ErrorLogsRequestOutput["sort"],
    windowOccurrences: SQL<number>,
  ): SQL[] {
    switch (sort) {
      case ErrorLogSort.LAST_SEEN:
        return [desc(errorLogs.createdAt), desc(errorLogs.id)];
      case ErrorLogSort.FIRST_SEEN:
        return [desc(errorLogs.firstSeen), desc(errorLogs.id)];
      case ErrorLogSort.TOTAL_OCCURRENCES:
        return [desc(errorLogs.occurrences), desc(errorLogs.createdAt)];
      default:
        return [
          desc(windowOccurrences),
          desc(errorLogs.occurrences),
          desc(errorLogs.createdAt),
        ];
    }
  }

  static async window(data: AnalyticsWindowInput): Promise<AnalyticsWindow> {
    const floor =
      data.range === AnalyticsRange.ALL_TIME
        ? (
            await db.select({ floor: min(errorLogs.firstSeen) }).from(errorLogs)
          )[0]?.floor
        : null;
    return resolveAnalyticsWindow(data, new Date(), floor);
  }

  static async stats(
    data: ErrorStatsFilters,
    win: AnalyticsWindow,
  ): Promise<ErrorStats> {
    const filters = this.buildFilters(data);
    const filterSql = filters.length > 0 ? and(...filters) : sql`TRUE`;
    const listWhere = and(filterSql, this.seenInWindowSql(win));
    const endpointKey = this.endpointKeySql();
    const dailyWin = dailyHistoryWindow(win);
    const dailyJoin = eq(errorLogDaily.fingerprint, errorLogs.fingerprint);
    // Per-day numbers only from live daily history (see ERROR_LOG_DAILY_SINCE).
    const dailyInWindow = sql`${inWindowSql(errorLogDaily.day, dailyWin)}`;
    const hasPrevious = win.previousFrom !== null;
    const kpi = (current: number, previous: number): Kpi => ({
      value: current,
      previous: hasPrevious ? previous : null,
    });
    const dailyKpi = (current: number, previous: number): Kpi => ({
      value: current,
      previous: dailyWin.previousFrom !== null ? previous : null,
    });

    const [
      [unresolvedRow],
      occurrenceTotals,
      [newClassesRow],
      [affectedUsersRow],
      [affectedLeadsRow],
      trendRows,
      endpointRows,
      [historyRow],
    ] = await Promise.all([
      db
        .select({
          unresolved: count(),
          occurrences: sql<string>`COALESCE(SUM(${errorLogs.occurrences}), 0)`,
          outside: sql<string>`COUNT(*) FILTER (WHERE NOT ${ErrorLogsRepository.seenInWindowSql(win)})`,
          messages: sql<string>`COUNT(DISTINCT ${errorLogs.message})`,
          matching: sql<string>`COUNT(*) FILTER (WHERE ${filterSql})`,
          inView: sql<string>`COUNT(*) FILTER (WHERE ${listWhere})`,
        })
        .from(errorLogs)
        .where(eq(errorLogs.resolved, false)),
      readErrorOccurrenceTotals(dailyWin, filterSql),
      db
        .select({
          current: sql<string>`COUNT(*) FILTER (WHERE ${inWindowSql(errorLogs.firstSeen, win)})`,
          previous: sql<string>`COUNT(*) FILTER (WHERE ${inPreviousWindowSql(errorLogs.firstSeen, win)})`,
        })
        .from(errorLogs)
        .where(filterSql),
      ErrorLogsRepository.affectedKpi("user_ids", filterSql, dailyWin),
      ErrorLogsRepository.affectedKpi("lead_ids", filterSql, dailyWin),
      db
        .select({
          bucket: bucketSql(errorLogDaily.day, win.bucket),
          series: ErrorLogsRepository.seriesKeySql(data.split),
          value: sql<string>`SUM(${errorLogDaily.occurrences})`,
        })
        .from(errorLogDaily)
        .innerJoin(errorLogs, dailyJoin)
        .where(and(filterSql, dailyInWindow))
        .groupBy(sql`1`, sql`2`),
      db
        .select({
          key: endpointKey,
          occurrences: sql<string>`SUM(${errorLogDaily.occurrences})`,
          classes: sql<string>`COUNT(DISTINCT ${errorLogs.fingerprint})`,
          unresolved: sql<string>`COUNT(DISTINCT ${errorLogs.fingerprint}) FILTER (WHERE NOT ${errorLogs.resolved})`,
        })
        .from(errorLogDaily)
        .innerJoin(errorLogs, dailyJoin)
        .where(and(filterSql, dailyInWindow))
        .groupBy(sql`1`)
        .orderBy(sql`2 DESC`)
        .limit(ERROR_LOGS_ENDPOINT_LIMIT),
      db.select({ since: min(errorLogDaily.day) }).from(errorLogDaily),
    ]);
    const series = ErrorLogsRepository.seriesKeys(data.split).map((key) => ({
      key,
      values: fillBuckets(
        win.buckets,
        trendRows
          .filter((r) => r.series === key)
          .map((r) => ({ bucket: r.bucket, value: Number(r.value) })),
      ),
    }));

    return {
      kpis: {
        unresolved: unresolvedRow?.unresolved ?? 0,
        unresolvedOccurrences: Number(unresolvedRow?.occurrences ?? 0),
        unresolvedOutsideWindow: Number(unresolvedRow?.outside ?? 0),
        unresolvedMessages: Number(unresolvedRow?.messages ?? 0),
        unresolvedMatching: Number(unresolvedRow?.matching ?? 0),
        unresolvedInView: Number(unresolvedRow?.inView ?? 0),
        occurrences: dailyKpi(
          occurrenceTotals.current,
          occurrenceTotals.previous,
        ),
        newClasses: kpi(
          Number(newClassesRow?.current ?? 0),
          Number(newClassesRow?.previous ?? 0),
        ),
        activeClasses: dailyKpi(
          occurrenceTotals.activeCurrent,
          occurrenceTotals.activePrevious,
        ),
        affectedUsers: dailyKpi(
          Number(affectedUsersRow?.current ?? 0),
          Number(affectedUsersRow?.previous ?? 0),
        ),
        affectedLeads: dailyKpi(
          Number(affectedLeadsRow?.current ?? 0),
          Number(affectedLeadsRow?.previous ?? 0),
        ),
      },
      trend: { buckets: win.buckets, series },
      byEndpoint: endpointRows.map((r) => ({
        key: r.key,
        metrics: {
          occurrences: Number(r.occurrences),
          classes: Number(r.classes),
          unresolved: Number(r.unresolved),
        },
      })),
      historySince: historyRow?.since
        ? new Date(
            Math.max(
              historyRow.since.getTime(),
              ERROR_LOG_DAILY_SINCE.getTime(),
            ),
          )
            .toISOString()
            .slice(0, 10)
        : null,
    };
  }

  static async openDashboard(
    data: ErrorLogsRequestOutput,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    t: ErrorLogsT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ErrorLogsResponseOutput>> {
    const preset = data.period ? sensePeriodRange(data.period) : null;
    const report = await ErrorLogsRepository.getLogs(
      preset
        ? {
            ...data,
            range: AnalyticsRange.CUSTOM,
            from: toDayKey(preset.from),
            to: toDayKey(new Date(preset.to.getTime() - 1)),
          }
        : data,
      t,
      logger,
    );
    if (!report.success) {
      return report;
    }
    const reportRange = report.data.window;
    const {
      level,
      status,
      source,
      search,
      endpoint,
      errorType,
      fingerprint,
      split,
      granularity,
    } = data;
    const opened = await SenseDashboardRepository.open({
      shipped: errorDashboard,
      title: t("widget.title"),
      actor: { user, locale },
      companyId: null,
      canShare: true,
      period: data.period,
      editing: data.editing,
      defaultRange: {
        from: new Date(reportRange.from),
        to: nextBucket(new Date(reportRange.to), "day"),
      },
      sourceParams: {
        level,
        status,
        source,
        ...(search ? { search } : {}),
        ...(endpoint ? { endpoint } : {}),
        ...(errorType ? { errorType } : {}),
        ...(fingerprint ? { fingerprint } : {}),
        split,
        granularity,
        ...(reportRange.previousFrom === null
          ? { allTimeFrom: reportRange.from }
          : {}),
      },
      logger,
    });
    return opened.success
      ? success({ ...report.data, ...opened.data })
      : opened;
  }

  static async getLogs(
    data: ErrorLogsRequestOutput,
    t: ErrorLogsT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ErrorLogReport>> {
    try {
      const limit = data.limit || ERROR_LOGS_PAGE_SIZE;
      const offset = data.offset ?? 0;

      const win = await this.window(data);

      const filters = ErrorLogsRepository.buildFilters(data);
      const filterSql = filters.length > 0 ? and(...filters) : sql`TRUE`;
      const listWhere = and(
        filterSql,
        ErrorLogsRepository.seenInWindowSql(win),
      );
      const dailyWin = dailyHistoryWindow(win);
      const dailyInWindow = inWindowSql(errorLogDaily.day, dailyWin);

      const grouped = data.group;
      const windowOccurrences = sql<number>`COALESCE((SELECT SUM(d.occurrences) FROM ${errorLogDaily} d WHERE d.fingerprint = "error_logs"."fingerprint" AND ${inWindowSql(sql`d.day`, dailyWin)}), 0)::int`;
      // Grouped: one row per message + resolved state, represented by its
      // biggest class; ranking and numbers cover the whole group. One pass
      // with GROUP BY (no per-row subqueries).
      const groupPage = grouped
        ? await ErrorLogsRepository.groupPage(
            listWhere ?? sql`TRUE`,
            dailyWin,
            data.sort,
            limit,
            offset,
          )
        : null;
      const listWhereFinal = groupPage
        ? inArray(
            errorLogs.fingerprint,
            groupPage.reps.length > 0 ? groupPage.reps : [""],
          )
        : listWhere;
      const endpointKey = ErrorLogsRepository.endpointKeySql();

      const [unorderedRows, [countResult], statistics] = await Promise.all([
        db
          .select({
            id: errorLogs.id,
            message: errorLogs.message,
            errorType: errorLogs.errorType,
            stackTrace: errorLogs.stackTrace,
            metadata: errorLogs.metadata,
            fingerprint: errorLogs.fingerprint,
            occurrences: errorLogs.occurrences,
            resolved: errorLogs.resolved,
            // The most frequent class can change after the group gets a note.
            resolutionNote: grouped
              ? sql<string | null>`COALESCE(${errorLogs.resolutionNote}, (
                  SELECT sibling.resolution_note FROM ${errorLogs} sibling
                  WHERE NOT "error_logs"."resolved"
                    AND NOT sibling.resolved
                    AND sibling.message = "error_logs"."message"
                    AND sibling.resolution_note IS NOT NULL
                  ORDER BY sibling.occurrences DESC, sibling.fingerprint
                  LIMIT 1
                ))`
              : errorLogs.resolutionNote,
            resolvedBy: errorLogs.resolvedBy,
            resolvedAt: errorLogs.resolvedAt,
            level: errorLogs.level,
            firstSeen: errorLogs.firstSeen,
            createdAt: errorLogs.createdAt,
            isClient: ErrorLogsRepository.isClientSql(),
            endpoint: endpointKey,
            windowOccurrences,
            similar: sql<number>`(SELECT COUNT(*) FROM ${errorLogs} e2 WHERE e2.message = "error_logs"."message" AND e2.fingerprint <> "error_logs"."fingerprint" AND e2.resolved = "error_logs"."resolved")::int`,
          })
          .from(errorLogs)
          .where(listWhereFinal)
          .orderBy(...ErrorLogsRepository.orderBy(data.sort, windowOccurrences))
          .limit(limit)
          .offset(groupPage ? 0 : offset),
        db.select({ count: count() }).from(errorLogs).where(listWhereFinal),
        this.stats(data, win),
      ]);

      const rows = groupPage
        ? groupPage.reps.flatMap((fp) =>
            unorderedRows.filter((r) => r.fingerprint === fp),
          )
        : unorderedRows;
      const totalCount = groupPage
        ? groupPage.total
        : (countResult?.count ?? 0);
      // Member classes per row (grouped: every class with the same message
      // and resolved state; else the row itself).
      const memberRows = grouped
        ? rows.length === 0
          ? []
          : await db
              .select({
                fingerprint: errorLogs.fingerprint,
                message: errorLogs.message,
                resolved: errorLogs.resolved,
                occurrences: errorLogs.occurrences,
                firstSeen: errorLogs.firstSeen,
                lastSeen: errorLogs.createdAt,
              })
              .from(errorLogs)
              .where(
                inArray(
                  errorLogs.message,
                  rows.map((r) => r.message),
                ),
              )
        : [];
      const membersOf = (row: {
        fingerprint: string;
        message: string;
        resolved: boolean;
      }): string[] =>
        grouped
          ? memberRows
              .filter(
                (m) => m.message === row.message && m.resolved === row.resolved,
              )
              .map((m) => m.fingerprint)
          : [row.fingerprint];
      const fingerprints = [...new Set(rows.flatMap((r) => membersOf(r)))];
      const [sparkRows, userRows, leadRows] =
        fingerprints.length === 0
          ? [[], [], []]
          : await Promise.all([
              db
                .select({
                  fingerprint: errorLogDaily.fingerprint,
                  bucket: bucketSql(errorLogDaily.day, win.bucket),
                  value: sql<string>`SUM(${errorLogDaily.occurrences})`,
                })
                .from(errorLogDaily)
                .where(
                  and(
                    inArray(errorLogDaily.fingerprint, fingerprints),
                    dailyInWindow,
                  ),
                )
                .groupBy(sql`1`, sql`2`),
              ErrorLogsRepository.affectedIds(
                "user_ids",
                fingerprints,
                dailyWin,
              ),
              ErrorLogsRepository.affectedIds(
                "lead_ids",
                fingerprints,
                dailyWin,
              ),
            ]);

      logger.debug(`Fetched ${rows.length.toString()} error log entries`);

      const response: ErrorLogReport = {
        window: serializeWindow(win),
        ...statistics,
        logs: rows.map((row) => {
          const members = membersOf(row);
          const userIds = idsForAll(userRows, members);
          const leadIds = idsForAll(leadRows, members);
          const memberStats = memberRows.filter((m) =>
            members.includes(m.fingerprint),
          );
          return {
            id: row.id,
            message: row.message,
            errorType: row.errorType,
            stackTrace: row.stackTrace,
            metadata: ErrorLogsRepository.normalizeMetadata(
              Array.isArray(row.metadata)
                ? row.metadata.filter((entry) => !isClearedMark(entry))
                : row.metadata,
            ),
            detailsCleared: readClearedDetails(row.metadata),
            fingerprint: row.fingerprint,
            occurrences:
              memberStats.length > 0
                ? memberStats.reduce((sum, m) => sum + m.occurrences, 0)
                : row.occurrences,
            resolved: row.resolved,
            resolutionNote: row.resolutionNote,
            resolvedBy: row.resolvedBy,
            resolvedAt: row.resolvedAt?.toISOString() ?? null,
            level: row.level,
            source: row.isClient ? "client" : "server",
            endpoint: row.endpoint,
            firstSeen: new Date(
              Math.min(
                row.firstSeen.getTime(),
                ...memberStats.map((m) => m.firstSeen.getTime()),
              ),
            ).toISOString(),
            createdAt: new Date(
              Math.max(
                row.createdAt.getTime(),
                ...memberStats.map((m) => m.lastSeen.getTime()),
              ),
            ).toISOString(),
            windowOccurrences:
              groupPage?.windowByRep.get(row.fingerprint) ??
              row.windowOccurrences,
            spark: fillBuckets(
              win.buckets,
              sparkRows
                .filter((r) => members.includes(r.fingerprint))
                .map((r) => ({ bucket: r.bucket, value: Number(r.value) })),
            ),
            affectedUsers: userIds.length,
            affectedLeads: leadIds.length,
            similar: row.similar,
            userIds: userIds.slice(0, ERROR_LOGS_SAMPLE_IDS),
            leadIds: leadIds.slice(0, ERROR_LOGS_SAMPLE_IDS),
          };
        }),
        totalCount,
        hasMore: totalCount > offset + limit,
        unresolvedCount: statistics.kpis.unresolved,
        pageSize: limit,
      };

      return success(response);
    } catch (error) {
      const parsedError = parseError(error);
      logger.error("Failed to fetch error logs", {
        error: parsedError.message,
      });

      return fail({
        message: t("errors.fetchErrorLogs", { error: parsedError.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** One page of message groups: representative fingerprints in order. */
  private static async groupPage(
    where: SQL,
    win: AnalyticsWindow,
    sort: ErrorLogsRequestOutput["sort"],
    limit: number,
    offset: number,
  ): Promise<{
    reps: string[];
    windowByRep: Map<string, number>;
    total: number;
  }> {
    const orderBy =
      sort === ErrorLogSort.LAST_SEEN
        ? sql`last_seen DESC`
        : sort === ErrorLogSort.FIRST_SEEN
          ? sql`first_seen DESC`
          : sort === ErrorLogSort.TOTAL_OCCURRENCES
            ? sql`total DESC, last_seen DESC`
            : sql`hits DESC, total DESC, last_seen DESC`;
    const { rows } = await db.execute<
      QueryResultRow & { rep: string; hits: string; total_groups: string }
    >(sql`
      WITH base AS (
        SELECT "error_logs"."fingerprint" AS fingerprint, "error_logs"."message" AS message,
          "error_logs"."resolved" AS resolved, "error_logs"."occurrences" AS occurrences,
          "error_logs"."created_at" AS created_at, "error_logs"."first_seen" AS first_seen
        FROM ${errorLogs} WHERE ${where}
      ),
      hits AS (
        SELECT d.fingerprint, SUM(d.occurrences) AS w FROM ${errorLogDaily} d
        WHERE ${inWindowSql(sql`d.day`, win)} GROUP BY d.fingerprint
      ),
      g AS (
        SELECT (array_agg(b.fingerprint ORDER BY b.occurrences DESC, b.fingerprint))[1] AS rep,
          COALESCE(SUM(h.w), 0) AS hits, SUM(b.occurrences) AS total,
          MAX(b.created_at) AS last_seen, MAX(b.first_seen) AS first_seen
        FROM base b LEFT JOIN hits h ON h.fingerprint = b.fingerprint
        GROUP BY b.message, b.resolved
      )
      SELECT rep, hits, COUNT(*) OVER () AS total_groups FROM g
      ORDER BY ${orderBy}, rep
      LIMIT ${limit} OFFSET ${offset}
    `);
    let total = Number(rows[0]?.total_groups ?? 0);
    if (rows.length === 0 && offset > 0) {
      const { rows: countRows } = await db.execute<
        QueryResultRow & { n: string }
      >(
        sql`SELECT COUNT(*) AS n FROM (SELECT 1 FROM ${errorLogs} WHERE ${where} GROUP BY "error_logs"."message", "error_logs"."resolved") s`,
      );
      total = Number(countRows[0]?.n ?? 0);
    }
    return {
      reps: rows.map((r) => r.rep),
      windowByRep: new Map(rows.map((r) => [r.rep, Number(r.hits)])),
      total,
    };
  }

  private static seriesKeySql(
    split: ErrorLogsRequestOutput["split"],
  ): SQL<string> {
    switch (split) {
      case ErrorLogTrendSplit.LEVEL:
        return sql<string>`${errorLogs.level}`;
      case ErrorLogTrendSplit.SOURCE:
        return sql<string>`CASE WHEN ${ErrorLogsRepository.isClientSql()} THEN ${ERROR_LOG_TREND_SERIES.CLIENT} ELSE ${ERROR_LOG_TREND_SERIES.SERVER} END`;
      default:
        return sql<string>`CASE WHEN date_trunc('day', ${errorLogs.firstSeen}) = ${errorLogDaily.day} THEN ${ERROR_LOG_TREND_SERIES.NEW} ELSE ${ERROR_LOG_TREND_SERIES.RECURRING} END`;
    }
  }

  private static seriesKeys(
    split: ErrorLogsRequestOutput["split"],
  ): readonly string[] {
    switch (split) {
      case ErrorLogTrendSplit.LEVEL:
        return [ERROR_LOG_TREND_SERIES.ERROR, ERROR_LOG_TREND_SERIES.WARN];
      case ErrorLogTrendSplit.SOURCE:
        return [ERROR_LOG_TREND_SERIES.SERVER, ERROR_LOG_TREND_SERIES.CLIENT];
      default:
        return [ERROR_LOG_TREND_SERIES.NEW, ERROR_LOG_TREND_SERIES.RECURRING];
    }
  }

  /** Distinct users or leads hit by the filtered classes, period vs previous. */
  private static async affectedKpi(
    column: "user_ids" | "lead_ids",
    filterSql: SQL | undefined,
    win: AnalyticsWindow,
  ): Promise<Array<{ current: string; previous: string }>> {
    const ids = sql.raw(`d.${column}`);
    const { rows } = await db.execute<
      QueryResultRow & { current: string; previous: string }
    >(sql`
      SELECT
        COUNT(DISTINCT x.v) FILTER (WHERE ${inWindowSql(sql`d.day`, win)}) AS current,
        COUNT(DISTINCT x.v) FILTER (WHERE ${inPreviousWindowSql(sql`d.day`, win)}) AS previous
      FROM ${errorLogDaily} d
      CROSS JOIN LATERAL jsonb_array_elements_text(${ids}) AS x(v)
      JOIN ${errorLogs} ON ${errorLogs.fingerprint} = d.fingerprint
      WHERE ${filterSql ?? sql`TRUE`}
    `);
    return rows;
  }

  /** Distinct user or lead ids per fingerprint inside the period. */
  private static async affectedIds(
    column: "user_ids" | "lead_ids",
    fingerprints: string[],
    win: AnalyticsWindow,
  ): Promise<Array<{ fingerprint: string; ids: string[] | null }>> {
    const ids = sql.raw(`d.${column}`);
    const { rows } = await db.execute<
      QueryResultRow & { fingerprint: string; ids: string[] | null }
    >(sql`
      SELECT d.fingerprint, array_agg(DISTINCT x.v ORDER BY x.v) AS ids
      FROM ${errorLogDaily} d
      CROSS JOIN LATERAL jsonb_array_elements_text(${ids}) AS x(v)
      WHERE d.fingerprint IN (${sql.join(
        fingerprints.map((f) => sql`${f}`),
        sql`, `,
      )})
        AND ${inWindowSql(sql`d.day`, win)}
      GROUP BY d.fingerprint
    `);
    return rows;
  }

  private static unmatchedStatusSelector(
    selectorKind: "id" | "fingerprint" | "fingerprints" | "similarTo",
    selectorValues: readonly string[],
    logger: EndpointLogger,
    t: ErrorLogsT,
  ): ResponseType<ErrorLogsPatchResponseOutput> {
    const distinctSelectors = [...new Set(selectorValues)];
    const fingerprintShapedCount = distinctSelectors.filter((value) =>
      /^[A-Za-z0-9_-]{16}$/.test(value),
    ).length;
    const rowIdShapedCount = distinctSelectors.filter((value) =>
      /^(?:[\da-f]{8}|[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})$/i.test(value),
    ).length;
    return reportRefusal(
      logger,
      "warn",
      "[ErrorLogs] Status update selector matched no rows",
      {
        selectorKind,
        refusalDetail: {
          selectorCount: selectorValues.length,
          distinctSelectorCount: distinctSelectors.length,
          fingerprintShapedCount,
          rowIdShapedCount,
          // Tells a shortened value from a mistyped one without storing it.
          selectorLengths: distinctSelectors
            .slice(0, 20)
            .map((value) => value.length),
          matchedRows: 0,
        },
      },
      fail({
        message:
          selectorKind !== "id" && rowIdShapedCount > 0
            ? t("patch.fields.id.description")
            : t("errors.selectorUnmatched", {
                selector: distinctSelectors.slice(0, 5).join(", "),
              }),
        errorType: ErrorResponseTypes.NOT_FOUND,
      }),
    );
  }

  /**
   * Listings print the first 8 characters of a fingerprint, so every selector
   * takes such a prefix when it fits exactly one group. A value that fits none
   * stays as it is and is reported as unmatched.
   */
  private static async completeFingerprints(
    data: ErrorLogsPatchRequestOutput,
    t: ErrorLogsT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ErrorLogsPatchRequestOutput>> {
    const prefixes = [
      ...new Set(
        [data.fingerprint, data.similarTo, ...(data.fingerprints ?? [])].filter(
          (value): value is string =>
            value !== undefined && isFingerprintPrefix(value),
        ),
      ),
    ];
    if (prefixes.length === 0) {
      return success(data);
    }
    let known: string[];
    try {
      const rows = await db
        .select({ fingerprint: errorLogs.fingerprint })
        .from(errorLogs)
        .where(or(...prefixes.map(startsWithSql)));
      known = rows.map((row) => row.fingerprint);
    } catch (error) {
      const parsedError = parseError(error);
      logger.error("Failed to look up error log fingerprints", {
        error: parsedError.message,
      });
      return fail({
        message: t("errors.updateErrorLog", { error: parsedError.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const complete = new Map<string, string>();
    for (const prefix of prefixes) {
      const matches = known.filter((value) => value.startsWith(prefix));
      if (matches.includes(prefix) || matches.length === 0) {
        continue;
      }
      if (matches.length > 1) {
        return withRouteFailureSource(
          fail({
            message: t("errors.fingerprintNotUnique", {
              fingerprint: prefix,
              count: matches.length,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "error-log-update-ambiguous-fingerprint",
        );
      }
      complete.set(prefix, matches[0]);
    }
    const full = (value: string): string => complete.get(value) ?? value;
    return success({
      ...data,
      ...(data.fingerprint && { fingerprint: full(data.fingerprint) }),
      ...(data.similarTo && { similarTo: full(data.similarTo) }),
      ...(data.fingerprints && { fingerprints: data.fingerprints.map(full) }),
    });
  }

  /**
   * The columns a status change writes. A resolve records who, when and why
   * (a resolve without a note clears the previous one, which described an
   * earlier fix); a reopen keeps the last resolution for the next reader,
   * unless it brings its own note.
   */
  static statusChange(
    data: { resolved: boolean; resolutionNote?: string },
    userId: string | undefined,
    now: Date,
  ): {
    resolved: boolean;
    resolutionNote?: string | null;
    resolvedBy?: string | null;
    resolvedAt?: Date;
  } {
    if (!data.resolved) {
      return {
        resolved: false,
        ...(data.resolutionNote !== undefined && {
          resolutionNote: data.resolutionNote,
        }),
      };
    }
    return errorLogResolution(data.resolutionNote, userId, now);
  }

  /**
   * Remove what a group stored about its occurrences (metadata, evidence,
   * stack, on request the message), for the case that private text got in.
   * Counts, times, level, status and notes stay. Neither the answer nor the
   * log repeats the content, and there is no way back.
   */
  private static async clearDetails(
    data: ErrorLogsPatchRequestOutput,
    userId: string | undefined,
    t: ErrorLogsT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ErrorLogsPatchResponseOutput>> {
    if (
      !data.clearDetails ||
      data.resolved !== undefined ||
      data.handoverNote !== undefined ||
      data.resolutionNote !== undefined
    ) {
      return withRouteFailureSource(
        fail({
          message: t("errors.clearAlone"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "error-log-update-clear-must-be-separate",
      );
    }
    const named = [
      ...new Set([
        ...(data.fingerprint ? [data.fingerprint] : []),
        ...(data.fingerprints ?? []),
      ]),
    ];
    if (named.length === 0 || data.similarTo || data.id) {
      return withRouteFailureSource(
        fail({
          message: t("errors.clearNeedsFingerprint"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "error-log-update-clear-needs-fingerprint",
      );
    }
    const detailsClearedAt = new Date().toISOString();
    try {
      const cleared = await db
        .update(errorLogs)
        .set({
          metadata: clearedMetadataSql({
            detailsClearedAt,
            detailsClearedBy: userId ?? null,
          }),
          recentEvidence: [],
          stackTrace: null,
          ...(data.clearMessage && { message: clearedMessageSql }),
        })
        .where(inArray(errorLogs.fingerprint, named))
        .returning({ fingerprint: errorLogs.fingerprint });
      if (cleared.length === 0) {
        return ErrorLogsRepository.unmatchedStatusSelector(
          "fingerprints",
          named,
          logger,
          t,
        );
      }
      const fingerprints = cleared.map((row) => row.fingerprint);
      logger.info("[ErrorLogs] Stored details cleared", {
        fingerprints,
        clearedBy: userId ?? null,
        messageCleared: data.clearMessage === true,
      });
      return success({
        responseFingerprint: fingerprints.join(","),
        detailsClearedAt,
        affectedRows: fingerprints.length,
        affectedFingerprints: fingerprints,
      });
    } catch (error) {
      const parsedError = parseError(error);
      logger.error("Failed to clear stored error details", {
        error: parsedError.message,
      });
      return fail({
        message: t("errors.updateErrorLog", { error: parsedError.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async updateStatus(
    request: ErrorLogsPatchRequestOutput,
    userId: string | undefined,
    t: ErrorLogsT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ErrorLogsPatchResponseOutput>> {
    const completed = await ErrorLogsRepository.completeFingerprints(
      request,
      t,
      logger,
    );
    if (!completed.success) {
      return completed;
    }
    const data = completed.data;
    if (data.clearDetails || data.clearMessage) {
      return ErrorLogsRepository.clearDetails(data, userId, t, logger);
    }
    // A note beside a status is that status's note (prod jc9G1fCiH8glhObF
    // 2026-12-27: two calls refused with "set a status or enter a note";
    // the old rule refused a status with a handoverNote and any call that
    // named its note resolutionNote without a status). A note without a status is saved on open groups; both note
    // fields mean the same, whichever name the caller used.
    const note = data.resolutionNote ?? data.handoverNote;
    const noteOnly = data.resolved === undefined && note !== undefined;
    if (data.resolved === undefined && !noteOnly) {
      return withRouteFailureSource(
        fail({
          message: t("errors.chooseUpdate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "error-log-update-needs-one-operation",
      );
    }
    const resolved = data.resolved ?? false;
    const change = noteOnly
      ? { resolutionNote: note }
      : ErrorLogsRepository.statusChange(
          { resolved, resolutionNote: note },
          userId,
          new Date(),
        );
    try {
      if (data.similarTo) {
        const updated = await db
          .update(errorLogs)
          .set(change)
          .where(
            and(
              sql`${errorLogs.message} = (SELECT e.message FROM ${errorLogs} e WHERE e.fingerprint = ${data.similarTo})`,
              // A note sent with "open" is also for the groups open already.
              resolved || noteOnly
                ? eq(errorLogs.resolved, false)
                : note === undefined
                  ? eq(errorLogs.resolved, true)
                  : undefined,
            ),
          )
          .returning({ fingerprint: errorLogs.fingerprint });
        if (updated.length === 0) {
          if (noteOnly) {
            return ErrorLogsRepository.unmatchedStatusSelector(
              "similarTo",
              [data.similarTo],
              logger,
              t,
            );
          }
          const [target] = await db
            .select({ fingerprint: errorLogs.fingerprint })
            .from(errorLogs)
            .where(eq(errorLogs.fingerprint, data.similarTo))
            .limit(1);
          if (!target) {
            return ErrorLogsRepository.unmatchedStatusSelector(
              "similarTo",
              [data.similarTo],
              logger,
              t,
            );
          }
        }
        return success({
          responseFingerprint: data.similarTo,
          responseResolved: resolved,
          affectedRows: updated.length,
          affectedFingerprints: updated.map((row) => row.fingerprint),
        });
      }
      // A script that filtered its list down to nothing asked to change nothing
      // (prod 2027-01-01 4zDt95Cf); a target named another way still counts.
      if (data.fingerprints?.length === 0 && !data.fingerprint && !data.id) {
        return success({
          responseFingerprint: "",
          responseResolved: resolved,
          affectedRows: 0,
        });
      }
      if (data.fingerprints && data.fingerprints.length > 0) {
        const updated = await db
          .update(errorLogs)
          .set(change)
          .where(
            and(
              inArray(errorLogs.fingerprint, data.fingerprints),
              noteOnly ? eq(errorLogs.resolved, false) : undefined,
            ),
          )
          .returning({ fingerprint: errorLogs.fingerprint });
        if (updated.length === 0) {
          return ErrorLogsRepository.unmatchedStatusSelector(
            "fingerprints",
            data.fingerprints,
            logger,
            t,
          );
        }
        return success({
          responseFingerprint: updated.map((r) => r.fingerprint).join(","),
          responseResolved: resolved,
          affectedRows: updated.length,
        });
      }
      let fingerprint = data.fingerprint;
      if (!fingerprint && data.id) {
        // Row id from the list: full uuid or a short prefix (the list and
        // agents print the first 8 characters). Resolve to the fingerprint,
        // refusing an ambiguous prefix.
        const idPrefix = data.id.toLowerCase();
        const matches = await db
          .select({ fingerprint: errorLogs.fingerprint })
          .from(errorLogs)
          .where(sql`${errorLogs.id}::text LIKE ${`${idPrefix}%`}`)
          .limit(2);
        if (matches.length > 1) {
          return withRouteFailureSource(
            fail({
              message: t("errors.idNotUnique", {
                id: data.id,
                count: matches.length,
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            }),
            "handler-result",
            "error-log-update-ambiguous-id",
          );
        }
        fingerprint = matches[0]?.fingerprint;
        if (!fingerprint) {
          return ErrorLogsRepository.unmatchedStatusSelector(
            "id",
            [data.id],
            logger,
            t,
          );
        }
      }
      if (!fingerprint) {
        return withRouteFailureSource(
          fail({
            message: t("errors.missingTarget"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "error-log-update-missing-target",
        );
      }

      const result = await db
        .update(errorLogs)
        .set(change)
        .where(
          and(
            eq(errorLogs.fingerprint, fingerprint),
            noteOnly ? eq(errorLogs.resolved, false) : undefined,
          ),
        )
        .returning({ id: errorLogs.id });

      if (result.length === 0) {
        // Fingerprint matched no row - report it instead of a false success,
        // which previously made a typo'd/stale fingerprint indistinguishable
        // from a real update (both rendered the same "success" response).
        return ErrorLogsRepository.unmatchedStatusSelector(
          data.fingerprint ? "fingerprint" : "id",
          [data.fingerprint || data.id || fingerprint],
          logger,
          t,
        );
      }

      logger.debug(
        `Updated ${result.length.toString()} rows for fingerprint ${fingerprint}`,
      );

      return success({
        responseFingerprint: fingerprint,
        responseResolved: resolved,
        affectedRows: result.length,
      });
    } catch (error) {
      const parsedError = parseError(error);
      logger.error("Failed to update error log status", {
        error: parsedError.message,
      });

      return fail({
        message: t("errors.updateErrorLog", { error: parsedError.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
