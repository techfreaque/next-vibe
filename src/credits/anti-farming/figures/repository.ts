/** Blocked free credit farming as results every dashboard can show. */

import "server-only";

import { and, count, notInArray, sql } from "drizzle-orm";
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
import { wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  fillBuckets,
  recordedWindow,
} from "next-vibe/unified-ui/analytics/window";
import {
  bucketSql,
  inPreviousWindowSql,
  inWindowSql,
} from "next-vibe/unified-ui/analytics/window-sql";

import { antiFarmingEvents, nonBlockingEventKinds } from "../db";
import { ANTI_FARMING_REPORT_ALIAS } from "../report/constants";
import { scopedTranslation } from "../report/i18n";
import type {
  FarmingFiguresRequestOutput,
  FarmingFiguresResponseOutput,
} from "./definition";

type Figures = FarmingFiguresResponseOutput;

const COUNT: SenseUnit = { kind: "count" };
const { createdAt, kind } = antiFarmingEvents;
/** Signals and markers are no blocked attempts. */
const isBlocked = notInArray(kind, [...nonBlockingEventKinds]);

/** The reasons the farming report counts, with its labels. */
const reasons = {
  subnet_account_limit: "subnetAccountLimit",
  subnet_guest_limit: "subnetGuestLimit",
  subnet_signup_limit: "subnetSignupLimit",
  duplicate_email: "duplicateEmail",
  disposable_email: "disposableEmail",
} as const;

export class FarmingFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: FarmingFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => FarmingFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: FarmingFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    try {
      const [first] = await db
        .select({ at: sql`min(${createdAt})`.mapWith(createdAt) })
        .from(antiFarmingEvents);
      const win = recordedWindow(
        analyticsSourceWindow(data),
        first?.at ?? null,
      );
      const total = (
        period: ReturnType<typeof inWindowSql>,
      ): Promise<{ total: number }[]> =>
        db
          .select({ total: count() })
          .from(antiFarmingEvents)
          .where(and(period, isBlocked));
      const [now, before, days] = await Promise.all([
        wants("blocked") ? total(inWindowSql(createdAt, win)) : [],
        wants("blocked") && win.previousFrom
          ? total(inPreviousWindowSql(createdAt, win))
          : [],
        wants("overTime")
          ? db
              .select({
                bucket: bucketSql(createdAt, win.bucket),
                kind,
                value: count(),
              })
              .from(antiFarmingEvents)
              .where(and(inWindowSql(createdAt, win), isBlocked))
              .groupBy(sql`1`, kind)
          : [],
      ]);
      const about = {
        range: win,
        link: { tool: ANTI_FARMING_REPORT_ALIAS, label: t("get.titleShort") },
      };
      return success({
        blocked: wants("blocked")
          ? comparedFigure(
              { value: now[0]?.total ?? 0, previous: before[0]?.total },
              COUNT,
              about,
            )
          : undefined,
        overTime: wants("overTime")
          ? linesFigure(
              win,
              [
                ...Object.entries(reasons).map(([key, label]) => ({
                  key,
                  label: t(`widget.kpi.${label}`),
                  rows: days.filter((day) => day.kind === key),
                })),
                {
                  key: "other",
                  label: t("figures.other"),
                  rows: days.filter((day) => !Object.hasOwn(reasons, day.kind)),
                },
              ].map(({ rows, ...line }) => ({
                ...line,
                unit: COUNT,
                values: fillBuckets(win.buckets, rows),
              })),
              about,
            )
          : undefined,
      });
    } catch (error) {
      logger.error("Farming figures failed", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
