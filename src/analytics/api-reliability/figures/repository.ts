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
  return recordedWindow(analyticsSourceWindow(data), first?.at ?? null);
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
      const numbers = (
        ["requests", "successRate", "slowRequests", "firstToken"] as const
      ).some(wants);
      const [now, before, days, models] = await Promise.all([
        numbers ? ApiReliabilityRepository.totals(inWindow) : null,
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
        wants("byModel") ? ApiReliabilityRepository.byModel(inWindow) : [],
      ]);
      const number = (
        name: "requests" | "successRate" | "slowRequests" | "firstToken",
        field: "requests" | "successRate" | "p95Ms" | "ttftP95Ms",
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
      return success({
        requests: number("requests", "requests", COUNT),
        successRate: number("successRate", "successRate", SHARE, {
          better: "higher",
          note: t("get.successRateHint"),
        }),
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
                numberColumn("requests", t("get.columns.requests")),
                numberColumn(
                  "successRate",
                  t("get.columns.successRate"),
                  SHARE,
                ),
                numberColumn("p95", t("get.columns.p95Ms"), TIME),
                numberColumn("credits", t("get.columns.credits")),
              ],
              rows: models.map((row) => ({
                key: `${row.provider}:${row.model}`,
                cells: {
                  model: row.model,
                  provider: row.provider,
                  requests: row.requests,
                  successRate: row.successRate,
                  p95: row.p95Ms,
                  credits: row.credits,
                },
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
