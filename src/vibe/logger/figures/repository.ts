/** The health of the platform as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import {
  analyticsLink,
  analyticsSourceWindow,
  comparedFigure,
} from "../../dataflow/dashboard/analytics";
import { countFigure, wantsFigure } from "../../dataflow/dashboard/figures";
import { getUnhealthyConnectionCount } from "../../remote-connection/health-summary";
import { getFailingTaskCount } from "../../tasks/cron/health-summary";
import { AnalyticsRange } from "../../unified-ui/analytics/enum";
import { dailyHistoryWindow } from "../error-monitor/daily";
import { ERROR_LOGS_ALIAS } from "../error-monitor/logs/constants";
import {
  ErrorLogLevelFilter,
  ErrorLogSourceFilter,
  ErrorLogStatusFilter,
} from "../error-monitor/logs/enum";
import { getErrorOccurrencesKpi } from "../error-monitor/overview";
import { readErrorActivityCounts } from "../error-monitor/statistics";
import { scopedTranslation } from "../operations-summary/i18n";
import { countOpenErrors } from "../operations-summary/repository";
import { openErrors } from "../operations-summary/summary";
import type { EndpointLogger } from "../types";
import type {
  OperationsFiguresRequestOutput,
  OperationsFiguresResponseOutput,
} from "./definition";
import { readErrorFigures } from "./error-logs";

/** Without a range: what is wrong now, whatever period is shown. */
function now(
  count: number | undefined,
  tool: string,
  extras: Parameters<typeof countFigure>[1] = {},
): ReturnType<typeof countFigure> | undefined {
  return count === undefined
    ? undefined
    : countFigure(count, { better: "lower", link: { tool }, ...extras });
}

export class OperationsFiguresRepository {
  static async read(
    data: OperationsFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<OperationsFiguresResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const win = analyticsSourceWindow(data);
    const wants = (name: keyof OperationsFiguresResponseOutput): boolean =>
      wantsFigure(data.figures, name);
    try {
      const filtered =
        data.status !== ErrorLogStatusFilter.ACTIVE ||
        data.level !== ErrorLogLevelFilter.ALL ||
        data.source !== ErrorLogSourceFilter.ALL ||
        Boolean(
          data.search || data.endpoint || data.errorType || data.fingerprint,
        );
      const hasLogFigures =
        (wants("occurrences") && (filtered || Boolean(data.allTimeFrom))) ||
        wants("unresolvedInView") ||
        wants("newClasses") ||
        wants("affectedUsers") ||
        wants("affectedLeads") ||
        wants("trend") ||
        wants("byEndpoint");
      const [errors, occurrences, tasks, connections, logs, activity] =
        await Promise.all([
          wants("openErrors") ? countOpenErrors() : undefined,
          wants("occurrences") && !hasLogFigures
            ? getErrorOccurrencesKpi(win)
            : undefined,
          wants("failingTasks") ? getFailingTaskCount() : undefined,
          wants("unhealthyConnections")
            ? getUnhealthyConnectionCount()
            : undefined,
          hasLogFigures ? readErrorFigures(data, locale, logger) : undefined,
          (wants("unresolved") && !hasLogFigures) || wants("recentUnresolved")
            ? readErrorActivityCounts()
            : undefined,
        ]);
      if (logs && !logs.success) {
        return logs;
      }
      return success({
        ...logs?.data,
        openErrors: now(errors, openErrors.alias, {
          note: t("figures.withoutWarnings"),
          link: { tool: openErrors.alias, data: openErrors.args },
        }),
        occurrences:
          logs?.data.occurrences ??
          (occurrences &&
            comparedFigure(
              occurrences,
              { kind: "count" },
              {
                range: dailyHistoryWindow(win),
                better: "lower",
                note: t("figures.onlyOpen"),
                link: analyticsLink(win)(ERROR_LOGS_ALIAS),
              },
            )),
        unresolved:
          logs?.data.unresolved ??
          (wants("unresolved")
            ? now(activity?.open, ERROR_LOGS_ALIAS, {
                link: {
                  tool: ERROR_LOGS_ALIAS,
                  data: { range: AnalyticsRange.ALL_TIME, endpoint: "" },
                },
              })
            : undefined),
        recentUnresolved: wants("recentUnresolved")
          ? now(activity?.recent, ERROR_LOGS_ALIAS)
          : undefined,
        failingTasks: now(tasks, "task-health"),
        unhealthyConnections: now(connections, "remote-connections"),
      });
    } catch (error) {
      logger.error("Operations figures failed", parseError(error));
      return fail({
        message: t("unavailable"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
