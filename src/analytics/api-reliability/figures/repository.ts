/** How /v1 requests went as results every dashboard can show. */

import "server-only";

import { sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  analyticsSourceWindow,
  comparedFigure,
  linesFigure,
} from "next-vibe/dataflow/dashboard/analytics";
import {
  coveredDays,
  numberColumn,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  type AnalyticsWindow,
  fillBuckets,
  recordedWindow,
} from "next-vibe/unified-ui/analytics/window";
import {
  bucketSql,
  inPreviousWindowSql,
  inWindowSql,
} from "next-vibe/unified-ui/analytics/window-sql";

import { v1RequestOutcomes } from "@/v1/request-outcomes/db";

import { scopedTranslation } from "../i18n";
import { ApiReliabilityRepository } from "../repository";
import type {
  ApiFiguresRequestOutput,
  ApiFiguresResponseOutput,
} from "./definition";

type Figures = ApiFiguresResponseOutput;

const COUNT: SenseUnit = { kind: "count" };
const SHARE: SenseUnit = { kind: "ratio" };
const TIME: SenseUnit = { kind: "duration", scale: "ms" };

function rateTone(
  rate: number | null,
): "critical" | "warning" | "good" | undefined {
  if (rate === null) {
    return undefined;
  }
  return rate < 0.9 ? "critical" : rate < 0.98 ? "warning" : "good";
}

const { createdAt, status } = v1RequestOutcomes;
const outcomes = {
  succeeded: sql<number>`count(*) filter (where ${status} = 'ok')::int`,
  failed: sql<number>`count(*) filter (where ${status} not in ('ok', 'client_error'))::int`,
  callerError: sql<number>`count(*) filter (where ${status} = 'client_error')::int`,
};

/** Old requests are deleted, so a long period starts with the first one left. */
async function readWindow(
  data: ApiFiguresRequestOutput,
): Promise<AnalyticsWindow> {
  const [first] = await db
    .select({ at: sql`min(${createdAt})`.mapWith(createdAt) })
    .from(v1RequestOutcomes);
  const win = analyticsSourceWindow(data);
  if (!data.range || data.compare === false) {
    return recordedWindow({ ...win, ...data.range }, first?.at ?? null);
  }
  const { from, to } = data.range;
  const previousFrom = new Date(
    from.getTime() - (to.getTime() - from.getTime()),
  );
  return recordedWindow(
    { ...win, from, to, previousFrom, previousTo: from },
    first?.at ?? null,
  );
}

export class ApiFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: ApiFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => ApiFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: ApiFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    try {
      const win = await readWindow(data);
      const inWindow = inWindowSql(createdAt, win);
      const names = [
        "requests",
        "successRate",
        "slowRequests",
        "firstToken",
        "medianLatency",
        "medianFirstToken",
        "credits",
      ] as const;
      const numbers = names.some(wants);
      const full =
        wants("byKey") || wants("byFailure")
          ? await ApiReliabilityRepository.readRange({
              ...(data.range ?? win),
              locale,
              logger,
            })
          : undefined;
      if (full && !full.success) {
        return full;
      }
      const report = full?.data;
      const [now, before, days, models] = await Promise.all([
        report ?? (numbers ? ApiReliabilityRepository.totals(inWindow) : null),
        numbers && win.previousFrom
          ? ApiReliabilityRepository.totals(inPreviousWindowSql(createdAt, win))
          : null,
        wants("overTime")
          ? db
              .select({ bucket: bucketSql(createdAt, win.bucket), ...outcomes })
              .from(v1RequestOutcomes)
              .where(inWindow)
              .groupBy(sql`1`)
          : [],
        report?.models ??
          (wants("byModel") ? ApiReliabilityRepository.byModel(inWindow) : []),
      ]);
      const number = (
        name: (typeof names)[number],
        field:
          | "requests"
          | "successRate"
          | "p50Ms"
          | "p95Ms"
          | "ttftP50Ms"
          | "ttftP95Ms"
          | "credits",
        unit: SenseUnit,
        extras: { better?: "higher" | "lower"; note?: string } = {},
      ): Figures[typeof name] =>
        now && wants(name)
          ? comparedFigure(
              { value: now[field], previous: before?.[field] },
              unit,
              { range: win, ...extras },
            )
          : undefined;
      const modelColumns = [
        numberColumn("requests", t("get.columns.requests")),
        statusColumn("successRate", t("get.columns.successRate"), SHARE),
        numberColumn("p50Ms", t("get.columns.p50Ms"), TIME),
        numberColumn("p95Ms", t("get.columns.p95Ms"), TIME),
      ];
      const footerColumns = [
        textColumn("topErrorClass", t("get.columns.topErrorClass")),
        numberColumn("credits", t("get.columns.credits")),
      ];
      const keys = report?.keys ?? [];
      const failures = report?.errors ?? [];
      return success({
        requests: number("requests", "requests", COUNT),
        successRate: number("successRate", "successRate", SHARE, {
          better: "higher",
          note: t("get.successRateHint"),
        }),
        medianLatency: number("medianLatency", "p50Ms", TIME, {
          better: "lower",
        }),
        medianFirstToken: number("medianFirstToken", "ttftP50Ms", TIME, {
          better: "lower",
        }),
        credits: number("credits", "credits", COUNT),
        byKey: wants("byKey")
          ? {
              kind: "records",
              range: coveredDays(win),
              columns: [
                textColumn("key", t("get.columns.key")),
                textColumn("user", t("get.columns.user")),
                ...modelColumns,
                ...footerColumns,
              ],
              rows: keys.map((row) => ({
                key: JSON.stringify([row.apiKeyId, row.userId]),
                tone: rateTone(row.successRate),
                cells: {
                  ...row,
                  key: row.keyLabel ?? row.apiKeyId,
                  user: row.userId,
                },
              })),
              filteredTotal: keys.length,
              nextCursor: null,
            }
          : undefined,
        byFailure: wants("byFailure")
          ? {
              kind: "records",
              range: coveredDays(win),
              columns: [
                statusColumn("status", t("get.columns.status")),
                textColumn("errorClass", t("get.columns.errorClass")),
                textColumn("errorCode", t("get.columns.errorCode")),
                numberColumn("count", t("get.columns.count")),
              ],
              rows: failures.map((row) => ({
                key: JSON.stringify([
                  row.status,
                  row.errorClass,
                  row.errorCode,
                ]),
                tone:
                  row.status === "client_error" || row.status === "rate_limited"
                    ? "warning"
                    : row.status === "aborted"
                      ? "quiet"
                      : "critical",
                cells: { ...row },
              })),
              filteredTotal: failures.length,
              nextCursor: null,
            }
          : undefined,
        slowRequests: number("slowRequests", "p95Ms", TIME, {
          better: "lower",
        }),
        firstToken: number("firstToken", "ttftP95Ms", TIME, {
          better: "lower",
        }),
        overTime: wants("overTime")
          ? linesFigure(
              win,
              (["succeeded", "failed", "callerError"] as const).map((key) => ({
                key,
                label: t(`figures.${key}`),
                unit: COUNT,
                values: fillBuckets(
                  win.buckets,
                  days.map((day) => ({ bucket: day.bucket, value: day[key] })),
                ),
              })),
              { range: win },
            )
          : undefined,
        byModel: wants("byModel")
          ? {
              kind: "groups",
              range: coveredDays(win),
              columns: [
                textColumn("model", t("get.columns.model")),
                textColumn("provider", t("get.columns.provider")),
                ...modelColumns,
                numberColumn("ttftP50Ms", t("get.columns.ttftP50Ms"), TIME),
                numberColumn("ttftP95Ms", t("get.columns.ttftP95Ms"), TIME),
                numberColumn("retries", t("get.columns.retries")),
                ...footerColumns,
              ],
              rows: models.map((row) => ({
                key: `${row.provider}:${row.model}`,
                tone: rateTone(row.successRate),
                cells: { ...row, p95: row.p95Ms },
              })),
              filteredTotal: models.length,
              nextCursor: null,
            }
          : undefined,
      });
    } catch (error) {
      logger.error("API figures failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
