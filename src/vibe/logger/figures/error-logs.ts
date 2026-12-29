import "server-only";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { stableIntlLocale } from "../../core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import {
  analyticsLink,
  comparedFigure,
  linesFigure,
} from "../../dataflow/dashboard/analytics";
import {
  countFigure,
  coveredDays,
  numberColumn,
  textColumn,
  wantsFigure,
} from "../../dataflow/dashboard/figures";
import { AnalyticsRange } from "../../unified-ui/analytics/enum";
import { toDayKey, utcDay } from "../../unified-ui/analytics/window";
import { dailyHistoryWindow } from "../error-monitor/daily";
import { ERROR_LOGS_ALIAS } from "../error-monitor/logs/constants";
import {
  ERROR_LOG_TREND_SERIES,
  ErrorLogLevelFilter,
  ErrorLogSort,
  ErrorLogSourceFilter,
  ErrorLogStatusFilter,
} from "../error-monitor/logs/enum";
import { scopedTranslation } from "../error-monitor/logs/i18n";
import { ErrorLogsRepository } from "../error-monitor/logs/repository";
import type { EndpointLogger } from "../types";
import type {
  OperationsFiguresRequestOutput,
  OperationsFiguresResponseOutput,
} from "./definition";

const COUNT = { kind: "count" } as const;
const SERIES_LABEL = {
  [ERROR_LOG_TREND_SERIES.NEW]: "widget.series.new",
  [ERROR_LOG_TREND_SERIES.RECURRING]: "widget.series.recurring",
  [ERROR_LOG_TREND_SERIES.ERROR]: "widget.series.error",
  [ERROR_LOG_TREND_SERIES.WARN]: "widget.series.warn",
  [ERROR_LOG_TREND_SERIES.CLIENT]: "widget.series.client",
  [ERROR_LOG_TREND_SERIES.SERVER]: "widget.series.server",
} as const;

function isSeriesKey(key: string): key is keyof typeof SERIES_LABEL {
  return Object.hasOwn(SERIES_LABEL, key);
}

export async function readErrorFigures(
  data: OperationsFiguresRequestOutput,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<OperationsFiguresResponseOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  const wants = (name: keyof OperationsFiguresResponseOutput): boolean =>
    wantsFigure(data.figures, name);
  try {
    const from = data.range ? toDayKey(data.range.from) : undefined;
    const to = data.range
      ? toDayKey(new Date(data.range.to.getTime() - 1))
      : undefined;
    const inheritedAllTime =
      from !== undefined &&
      from === data.allTimeFrom &&
      to === toDayKey(utcDay(new Date()));
    const win = await ErrorLogsRepository.window(
      data.range && !inheritedAllTime && data.compare !== false
        ? {
            range: AnalyticsRange.CUSTOM,
            from,
            to,
            granularity: data.granularity,
          }
        : {
            range:
              inheritedAllTime || data.compare === false
                ? AnalyticsRange.ALL_TIME
                : undefined,
            granularity: data.granularity,
          },
    );
    const { kpis, trend, byEndpoint, historySince } =
      await ErrorLogsRepository.stats(data, win);
    const full = {
      status: data.status,
      level: data.level,
      source: data.source,
      search: data.search ?? "",
      endpoint: data.endpoint ?? "",
      errorType: data.errorType ?? "",
      fingerprint: data.fingerprint ?? "",
      split: data.split,
    };
    const link = analyticsLink(win, data.granularity);
    const daily = dailyHistoryWindow(win);
    const note =
      historySince === null
        ? t("widget.chart.historyNone")
        : historySince > toDayKey(win.from)
          ? t("widget.chart.historyNote", {
              date: new Date(historySince).toLocaleDateString(
                stableIntlLocale(locale),
                {
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                },
              ),
            })
          : t("widget.chart.trendSubtitle");
    const rows = byEndpoint.map(({ key, metrics }) => ({
      key: JSON.stringify(key),
      cells: { endpoint: key ?? t("widget.chart.noEndpoint"), ...metrics },
      link: key
        ? link(ERROR_LOGS_ALIAS, { ...full, endpoint: key })
        : undefined,
    }));
    const spark = trend.series.reduce<number[]>(
      (totals, line) =>
        line.values.map((value, index) => value + (totals[index] ?? 0)),
      [],
    );
    return success({
      unresolvedInView: wants("unresolvedInView")
        ? countFigure(kpis.unresolvedInView ?? 0, { range: win })
        : undefined,
      occurrences: wants("occurrences")
        ? {
            ...comparedFigure(kpis.occurrences, COUNT, {
              range: daily,
              better: "lower",
            }),
            trend: spark.some((value) => value > 0) ? spark : undefined,
          }
        : undefined,
      newClasses: wants("newClasses")
        ? comparedFigure(kpis.newClasses, COUNT, {
            range: win,
            better: "lower",
            link: link(ERROR_LOGS_ALIAS, {
              ...full,
              sort: ErrorLogSort.FIRST_SEEN,
            }),
          })
        : undefined,
      affectedUsers: wants("affectedUsers")
        ? comparedFigure(kpis.affectedUsers, COUNT, {
            range: daily,
            better: "lower",
          })
        : undefined,
      affectedLeads: wants("affectedLeads")
        ? comparedFigure(kpis.affectedLeads, COUNT, {
            range: daily,
            better: "lower",
          })
        : undefined,
      trend: wants("trend")
        ? linesFigure(
            win,
            trend.series.map(({ key, values }) => ({
              key,
              label: isSeriesKey(key) ? t(SERIES_LABEL[key]) : key,
              unit: COUNT,
              values,
            })),
            {
              range: win,
              note,
              pointLink: {
                tool: ERROR_LOGS_ALIAS,
                data: { ...full, range: AnalyticsRange.CUSTOM },
                from: "from",
                to: "to",
              },
            },
          )
        : undefined,
      byEndpoint: wants("byEndpoint")
        ? {
            kind: "records",
            range: coveredDays(win),
            note: t("widget.chart.endpointSubtitle"),
            columns: [
              textColumn("endpoint", t("widget.chart.endpoint")),
              numberColumn("occurrences", t("widget.chart.occurrences")),
              numberColumn("classes", t("widget.chart.classes")),
              numberColumn("unresolved", t("widget.chart.unresolved")),
            ],
            rows,
            filteredTotal: rows.length,
            nextCursor: null,
          }
        : undefined,
      unresolved: wants("unresolved")
        ? countFigure(kpis.unresolved, {
            link: {
              tool: ERROR_LOGS_ALIAS,
              label: t("widget.kpi.unresolvedAllTimeLink", {
                count: kpis.unresolved.toLocaleString(stableIntlLocale(locale)),
              }),
              data: {
                range: AnalyticsRange.ALL_TIME,
                ...full,
                status: ErrorLogStatusFilter.ACTIVE,
                level: ErrorLogLevelFilter.ALL,
                source: ErrorLogSourceFilter.ALL,
                endpoint: "",
                errorType: "",
                fingerprint: "",
                search: "",
              },
            },
          })
        : undefined,
    });
  } catch (error) {
    logger.error("Error monitoring figures failed", parseError(error));
    return fail({
      message: t("get.errors.server.title"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
