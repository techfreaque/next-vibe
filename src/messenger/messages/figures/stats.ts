import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { comparedFigure } from "next-vibe/dataflow/dashboard/analytics";
import {
  coveredDays,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";

import { MessageStatusFilter, MessageType, MessageTypeFilter } from "../enum";
import { scopedTranslation as mailTranslation } from "../i18n";
import statsDefinition, {
  type EmailStatsGetResponseTypeOutput,
} from "../stats/definition";
import { DateRangePreset, TimePeriod } from "../stats/enum";
import type { StatsT } from "../stats/i18n";
import { EmailStatsRepository } from "../stats/repository";
import type {
  MailFiguresRequestOutput,
  MailFiguresResponseOutput,
} from "./definition";

const COUNT: SenseUnit = { kind: "count" };
const RATE: SenseUnit = { kind: "ratio" };

const fields = {
  total: "totalEmails",
  sent: "sentEmails",
  delivered: "deliveredEmails",
  opened: "openedEmails",
  clicked: "clickedEmails",
  bounced: "bouncedEmails",
  failed: "failedEmails",
  errors: "emailsWithErrors",
  deliveryRate: "deliveryRate",
  openRate: "openRate",
  clickRate: "clickRate",
  bounceRate: "bounceRate",
  failureRate: "failureRate",
  averageRetryCount: "averageRetryCount",
  averageDeliveryTime: "averageDeliveryTime",
} as const satisfies Record<string, keyof EmailStatsGetResponseTypeOutput>;

type Figure = keyof typeof fields;
type MailFigures = MailFiguresResponseOutput;

export function usesEmailStats(data: MailFiguresRequestOutput): boolean {
  return (
    data.statsView === true ||
    data.status !== MessageStatusFilter.ANY ||
    data.type !== MessageTypeFilter.ANY ||
    Boolean(data.search) ||
    Boolean(
      data.figures?.some(
        (figure) =>
          (Object.hasOwn(fields, figure) &&
            !["sent", "bounced", "failed", "bounceRate"].includes(figure)) ||
          figure === "byStatus",
      ),
    )
  );
}

export async function readEmailStatsFigures(
  data: MailFiguresRequestOutput,
  t: StatsT,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<MailFigures>> {
  const { t: translateMail } = mailTranslation.scopedT(locale);
  const wants = (name: keyof MailFigures): boolean =>
    wantsFigure(data.figures, name);
  const from = data.statsFrom ? new Date(data.statsFrom) : data.range?.from;
  const to = data.statsTo
    ? new Date(data.statsTo)
    : data.range
      ? new Date(data.range.to.getTime() - 1)
      : undefined;
  // Sense charts display day buckets, so aggregate hourly mail at the source.
  const timePeriod =
    data.timePeriod === TimePeriod.hour ? TimePeriod.day : data.timePeriod;
  const request = statsDefinition.GET.requestSchema.parse({
    status: data.status,
    type: data.type,
    search: data.search,
    timePeriod,
    ...(from && to
      ? { dateRangePreset: DateRangePreset.custom, dateFrom: from, dateTo: to }
      : {}),
  });
  const result = await EmailStatsRepository.getStats(request, logger, t);
  if (!result.success) {
    return result;
  }
  const now = result.data;
  const range = {
    from: now.dataRange.from,
    to: new Date(now.dataRange.to.getTime() + 1),
  };
  const last = range.to.getTime() - range.from.getTime();
  const previous = data.compare
    ? await EmailStatsRepository.getStats(
        {
          ...request,
          dateRangePreset: DateRangePreset.custom,
          dateFrom: new Date(range.from.getTime() - last),
          dateTo: new Date(range.from.getTime() - 1),
        },
        logger,
        t,
      )
    : undefined;
  if (previous && !previous.success) {
    return previous;
  }
  const before = previous?.data;
  const number = (
    name: Figure,
    unit: SenseUnit = COUNT,
    better?: "higher" | "lower",
  ): MailFigures[Figure] => {
    const key = fields[name];
    return wants(name)
      ? comparedFigure({ value: now[key], previous: before?.[key] }, unit, {
          range,
          better,
          ...(now[key] === null ? { note: t("widget.notMeasured") } : {}),
        })
      : undefined;
  };
  const granularity =
    timePeriod === TimePeriod.week
      ? "week"
      : timePeriod === TimePeriod.day
        ? "day"
        : "month";
  const overTime: MailFigures["overTime"] = wants("overTime")
    ? {
        kind: "series",
        granularity,
        range: coveredDays(range),
        lines: (["sentEmails", "bouncedEmails", "failedEmails"] as const).map(
          (key) => {
            const label = t(`get.response.metrics.${key}`);
            const series = now.historicalData.series.find(
              (item) => item.name === label,
            );
            return {
              key,
              label,
              unit: COUNT,
              points: (series?.data ?? []).slice(-1500).map((point) => ({
                at: point.date.toISOString(),
                value: point.value,
                state: "ready" as const,
              })),
            };
          },
        ),
      }
    : undefined;
  return success({
    overTime,
    total: number("total"),
    sent: number("sent"),
    delivered: number("delivered"),
    opened: number("opened"),
    clicked: number("clicked"),
    bounced: number("bounced", COUNT, "lower"),
    failed: number("failed", COUNT, "lower"),
    errors: number("errors", COUNT, "lower"),
    deliveryRate: number("deliveryRate", RATE, "higher"),
    openRate: number("openRate", RATE),
    clickRate: number("clickRate", RATE),
    bounceRate: number("bounceRate", RATE, "lower"),
    failureRate: number("failureRate", RATE, "lower"),
    averageRetryCount: number("averageRetryCount", COUNT, "lower"),
    averageDeliveryTime: number(
      "averageDeliveryTime",
      { kind: "duration", scale: "ms" },
      "lower",
    ),
    byStatus: wants("byStatus")
      ? {
          kind: "groups",
          range: coveredDays(range),
          columns: [
            textColumn("status", t("get.response.groupedStats.status")),
            numberColumn("count", t("widget.total")),
          ],
          rows: now.groupedStats.byStatus.map((row) => ({
            key: row.status,
            cells: { status: translateMail(row.status), count: row.count },
          })),
          filteredTotal: now.groupedStats.byStatus.length,
          nextCursor: null,
        }
      : undefined,
    byType: wants("byType")
      ? {
          kind: "groups",
          range: coveredDays(range),
          columns: [
            textColumn("type", t("get.response.groupedStats.type")),
            numberColumn("count", t("widget.total")),
          ],
          rows: now.groupedStats.byType.map((row) => ({
            key: row.type,
            cells: {
              type: isValidEnumValue(MessageType, row.type)
                ? translateMail(row.type)
                : row.type,
              count: row.count,
            },
          })),
          filteredTotal: now.groupedStats.byType.length,
          nextCursor: null,
        }
      : undefined,
  });
}
