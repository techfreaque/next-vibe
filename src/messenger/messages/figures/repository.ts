/** Outgoing mails as results every dashboard can show. */

import "server-only";

import { count, eq, type SQL, sql } from "drizzle-orm";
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

import { emails } from "../db";
import { MessageStatus } from "../enum";
import { EMAIL_STATS_ALIAS } from "../stats/constants";
import { DateRangePreset } from "../stats/enum";
import { scopedTranslation } from "../stats/i18n";
import { messageBounced, messageSent } from "../stats/repository";
import type {
  MailFiguresRequestOutput,
  MailFiguresResponseOutput,
} from "./definition";
import { readEmailStatsFigures, usesEmailStats } from "./stats";

type Figures = MailFiguresResponseOutput;

const COUNT: SenseUnit = { kind: "count" };
const SHARE: SenseUnit = { kind: "ratio" };

/**
 * Delivery receipts can cover only part of the outbound mail. Keep these
 * figures to counts that apply across the whole period.
 */
const counts = {
  sent: sql<number>`count(*) filter (where ${messageSent})::int`,
  bounced: sql<number>`count(*) filter (where ${messageBounced})::int`,
  failed: sql<number>`count(*) filter (where ${eq(emails.status, MessageStatus.FAILED)})::int`,
};

async function readCounts(
  condition: SQL,
): Promise<Record<keyof typeof counts, number>> {
  const [row] = await db.select(counts).from(emails).where(condition);
  return row ?? { sent: 0, bounced: 0, failed: 0 };
}

async function readWindow(
  data: MailFiguresRequestOutput,
): Promise<AnalyticsWindow> {
  const [first] = await db
    .select({ at: sql`min(${emails.createdAt})`.mapWith(emails.createdAt) })
    .from(emails);
  return recordedWindow(analyticsSourceWindow(data), first?.at ?? null);
}

export class MailFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: MailFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => MailFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: MailFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    try {
      if (usesEmailStats(data)) {
        return await readEmailStatsFigures(data, t, logger, locale);
      }
      const win = await readWindow(data);
      const inWindow = inWindowSql(emails.createdAt, win);
      const numbers = (
        ["sent", "bounced", "bounceRate", "failed"] as const
      ).some(wants);
      const [now, before, days, types] = await Promise.all([
        numbers ? readCounts(inWindow) : null,
        numbers && win.previousFrom
          ? readCounts(inPreviousWindowSql(emails.createdAt, win))
          : null,
        wants("overTime")
          ? db
              .select({
                bucket: bucketSql(emails.createdAt, win.bucket),
                ...counts,
              })
              .from(emails)
              .where(inWindow)
              .groupBy(sql`1`)
          : [],
        wants("byType")
          ? db
              .select({ type: emails.type, total: count(), ...counts })
              .from(emails)
              .where(inWindow)
              .groupBy(emails.type)
              .orderBy(sql`2 desc`)
          : [],
      ]);
      const link = {
        tool: EMAIL_STATS_ALIAS,
        label: t("widget.title"),
        data: {
          dateRangePreset: DateRangePreset.custom,
          dateFrom: win.from.toISOString(),
          dateTo: new Date(win.to.getTime() - 1).toISOString(),
        },
      };
      const number = (
        name: "sent" | "bounced" | "failed",
      ): Figures[typeof name] =>
        now && wants(name)
          ? comparedFigure(
              { value: now[name], previous: before?.[name] },
              COUNT,
              {
                range: win,
                link,
                better: name === "sent" ? undefined : "lower",
              },
            )
          : undefined;
      const share = (row: typeof now): number | null =>
        row && row.sent > 0 ? row.bounced / row.sent : null;
      return success({
        sent: number("sent"),
        bounced: number("bounced"),
        bounceRate: wants("bounceRate")
          ? comparedFigure(
              { value: share(now), previous: share(before) },
              SHARE,
              {
                range: win,
                link,
                better: "lower",
              },
            )
          : undefined,
        failed: number("failed"),
        overTime: wants("overTime")
          ? linesFigure(
              win,
              (["sent", "bounced", "failed"] as const).map((key) => ({
                key,
                label: t(`widget.${key}`),
                unit: COUNT,
                values: fillBuckets(
                  win.buckets,
                  days.map((day) => ({ bucket: day.bucket, value: day[key] })),
                ),
              })),
              { range: win, link },
            )
          : undefined,
        byType: wants("byType")
          ? {
              kind: "groups",
              range: coveredDays(win),
              link,
              columns: [
                textColumn("type", t("get.response.groupedStats.type")),
                numberColumn("sent", t("widget.sent")),
                numberColumn("bounced", t("widget.bounced")),
                numberColumn("failed", t("widget.failed")),
              ],
              rows: types.map(({ type, sent, bounced, failed }) => ({
                key: type,
                cells: { type: t(type), sent, bounced, failed },
              })),
              filteredTotal: types.length,
              nextCursor: null,
            }
          : undefined,
      });
    } catch (error) {
      logger.error("Mail figures failed", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
