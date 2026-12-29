/** Blocked free credit farming as results every dashboard can show. */

import "server-only";

import { and, count, notInArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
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
  countFigure,
  coveredDays,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  fillBuckets,
  recordedWindow,
} from "next-vibe/unified-ui/analytics/window";
import {
  bucketSql,
  inWindowSql,
} from "next-vibe/unified-ui/analytics/window-sql";

import { antiFarmingEvents, nonBlockingEventKinds } from "../db";
import { ANTI_FARMING_REPORT_ALIAS } from "../report/constants";
import { scopedTranslation } from "../report/i18n";
import {
  AntiFarmingReportRepository,
  FARMING_DAY_MS,
} from "../report/repository";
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
      const requested = analyticsSourceWindow(data);
      const range = data.range ?? requested;
      const duration = range.to.getTime() - range.from.getTime();
      const previousFrom = requested.previousFrom
        ? new Date(range.from.getTime() - duration)
        : null;
      const win = recordedWindow(
        {
          ...requested,
          ...range,
          previousFrom,
          previousTo: previousFrom ? range.from : null,
        },
        first?.at ?? null,
      );
      const detail =
        wants("subnetsByBlocked") ||
        wants("subnetsByClaims") ||
        wants("emailDomains") ||
        wants("thresholds");
      const showCounts = wants("blocked") || Object.values(reasons).some(wants);
      const prevRange =
        win.previousFrom && win.previousTo
          ? { from: win.previousFrom, to: win.previousTo }
          : null;
      const [report, current, previous, days] = await Promise.all([
        detail
          ? AntiFarmingReportRepository.read({
              ...range,
              days: Math.max(
                1,
                Math.ceil(
                  (range.to.getTime() - range.from.getTime()) / FARMING_DAY_MS,
                ),
              ),
              logger,
              locale,
            })
          : undefined,
        !detail && showCounts
          ? AntiFarmingReportRepository.counts(range)
          : undefined,
        wants("blocked") && prevRange
          ? AntiFarmingReportRepository.counts(prevRange)
          : undefined,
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
      if (report && !report.success) {
        return report;
      }
      const totals = report?.data.totals ?? current;
      const about = {
        range: report ? range : win,
        ...(detail
          ? {}
          : {
              link: {
                tool: ANTI_FARMING_REPORT_ALIAS,
                label: t("get.titleShort"),
              },
            }),
      };
      const countReason = (
        name: (typeof reasons)[keyof typeof reasons],
      ): Figures[typeof name] =>
        totals && wants(name) ? countFigure(totals[name], about) : undefined;
      const lastSeen = textColumn("lastSeen", t("widget.col.lastSeen"));
      const subnetTable = (
        name: "subnetsByBlocked" | "subnetsByClaims",
      ): Figures[typeof name] => {
        if (!report || !wants(name)) {
          return undefined;
        }
        const rows = report.data[name];
        return {
          kind: "records",
          range: coveredDays(range),
          note: t("widget.colHint"),
          columns: [
            textColumn("subnet", t("widget.col.subnet")),
            numberColumn("blocked", t("widget.col.blocked")),
            numberColumn("accountGranted", t("widget.col.accountGranted")),
            numberColumn("accountBlocked", t("widget.col.accountBlocked")),
            numberColumn("guestGranted", t("widget.col.guestGranted")),
            numberColumn("guestBlocked", t("widget.col.guestBlocked")),
            lastSeen,
          ],
          rows: rows.map((row) => ({
            key: row.subnet,
            cells: { ...row, lastSeen: formatTimestamp(row.lastSeen, locale) },
          })),
          filteredTotal: rows.length,
          nextCursor: null,
        };
      };
      const thresholds = report?.data.thresholds;
      const limits = thresholds
        ? [
            {
              key: "account",
              label: t("widget.limits.accountPerSubnet"),
              value: String(thresholds.accountPoolsPerSubnetPerMonth),
            },
            {
              key: "guest",
              label: t("widget.limits.guestPerSubnet"),
              value: String(thresholds.guestPoolsPerSubnetPerDay),
            },
            {
              key: "signups",
              label: t("widget.limits.signupsPerSubnet"),
              value: String(thresholds.signupsPerSubnetPerDay),
            },
            {
              key: "guestIp",
              label: t("widget.limits.guestIpWindow"),
              value: String(thresholds.guestIpPoolWindowHours),
            },
            {
              key: "lookback",
              label: t("widget.limits.signupLookback"),
              value: String(thresholds.signupGuestSpendLookbackHours),
            },
            {
              key: "prefix",
              label: t("widget.limits.subnetPrefix"),
              value: `IPv4 /${thresholds.subnetPrefixV4}, IPv6 /${thresholds.subnetPrefixV6}`,
            },
          ]
        : [];
      const domains = report?.data.emailDomains ?? [];
      return success({
        blocked:
          wants("blocked") && totals
            ? comparedFigure(
                { value: totals.total, previous: previous?.total },
                COUNT,
                {
                  ...about,
                  note: totals.shadowHits
                    ? t("widget.shadowHits", totals.shadowHits)
                    : undefined,
                },
              )
            : undefined,
        subnetAccountLimit: countReason("subnetAccountLimit"),
        subnetGuestLimit: countReason("subnetGuestLimit"),
        subnetSignupLimit: countReason("subnetSignupLimit"),
        duplicateEmail: countReason("duplicateEmail"),
        disposableEmail: countReason("disposableEmail"),
        subnetsByBlocked: subnetTable("subnetsByBlocked"),
        subnetsByClaims: subnetTable("subnetsByClaims"),
        emailDomains: wants("emailDomains")
          ? {
              kind: "records",
              range: coveredDays(range),
              columns: [
                textColumn("domain", t("widget.col.domain")),
                numberColumn("duplicate", t("widget.col.duplicate")),
                numberColumn("disposable", t("widget.col.disposable")),
                numberColumn("total", t("widget.col.total")),
                lastSeen,
              ],
              rows: domains.map((row) => ({
                key: row.domain,
                cells: {
                  ...row,
                  lastSeen: formatTimestamp(row.lastSeen, locale),
                },
              })),
              filteredTotal: domains.length,
              nextCursor: null,
            }
          : undefined,
        thresholds: wants("thresholds")
          ? {
              kind: "records",
              columns: [
                textColumn("label", t("get.response.thresholds")),
                textColumn("value", t("widget.col.value")),
              ],
              rows: limits.map(({ key, label, value }) => ({
                key,
                cells: { label, value },
              })),
              filteredTotal: limits.length,
              nextCursor: null,
            }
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
