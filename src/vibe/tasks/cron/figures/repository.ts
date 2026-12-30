/** The task health report as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "../../../core/route/response.schema";
import {
  analyticsLink,
  analyticsSourceWindow,
  comparedFigure,
  linesFigure,
} from "../../../dataflow/dashboard/analytics";
import { wantsFigure } from "../../../dataflow/dashboard/figures";
import type { SenseUnit } from "../../../dataflow/views/contracts/schema";
import type { JwtPayloadType } from "../../../identity/auth/types";
import type { EndpointLogger } from "../../../logger/types";
import type { Kpi, TimeSeries } from "../../../unified-ui/analytics/schema";
import { PULSE_FIGURES } from "../../pulse/status/layout";
import { CRON_STATS_ALIAS } from "../stats/constants";
import statsDefinition from "../stats/definition";
import { scopedTranslation } from "../stats/i18n";
import { CronStatsRepository } from "../stats/repository";
import type {
  TaskFiguresRequestOutput,
  TaskFiguresResponseOutput,
} from "./definition";

type Figures = TaskFiguresResponseOutput;

const COUNT: SenseUnit = { kind: "count" };

export class TaskFiguresRepository {
  static async read(
    data: TaskFiguresRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const [pulse, cron] = await Promise.all([
      wantsFigure(data.figures, ...PULSE_FIGURES)
        ? this.readPulse(locale, logger)
        : success({}),
      data.figures?.length &&
      data.figures.every((name) =>
        PULSE_FIGURES.some((figure) => figure === name),
      )
        ? success({})
        : this.readCron(data, user, logger, locale),
    ]);
    if (!pulse.success) {
      return pulse;
    }
    return cron.success ? success({ ...pulse.data, ...cron.data }) : cron;
  }

  private static async readPulse(
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<Figures>> {
    const { PulseHealthRepository } = await import("../../pulse/repository");
    const { pulseFigures } = await import("../../pulse/status/figures");
    const snapshot = await PulseHealthRepository.getHealthStatus(
      locale,
      logger,
    );
    return snapshot.success
      ? success(pulseFigures(snapshot.data, locale))
      : snapshot;
  }

  private static async readCron(
    data: TaskFiguresRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const win = analyticsSourceWindow(data);
    const link = analyticsLink(win, data.granularity)(
      CRON_STATS_ALIAS,
      undefined,
      t("get.title"),
    );
    const answer = await CronStatsRepository.getStats(
      statsDefinition.GET.requestSchema.parse(link.data),
      user,
      locale,
      t,
      logger,
    );
    if (!answer.success) {
      return answer;
    }
    const { kpis, taskOptions, runsTrend, failuresByTask } = answer.data;
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    const about = { range: win, link, note: t("figures.enabledOnly") };
    const count = (
      name: "runs" | "failedRuns" | "timedOut",
      kpi: Kpi,
    ): Figures[typeof name] =>
      wants(name)
        ? comparedFigure(kpi, COUNT, {
            ...about,
            better: name === "runs" ? undefined : "lower",
          })
        : undefined;
    const lines = (
      name: "runsOverTime" | "failuresByTask",
      { series }: TimeSeries,
      labelOf: (key: string) => string,
    ): Figures[typeof name] =>
      wants(name)
        ? linesFigure(
            win,
            series.map(({ key, values }) => ({
              key,
              values,
              unit: COUNT,
              label: labelOf(key),
            })),
            about,
          )
        : undefined;
    const outcomes: Record<string, string> = {
      completed: t("widget.chart.completed"),
      failed: t("widget.chart.failed"),
      other: t("widget.chart.other"),
    };
    const names = new Map(taskOptions.map(({ id, name }) => [id, name]));
    const { successRate, failedRuns, p95DurationMs } = kpis;
    return success({
      runs: count("runs", kpis.runs),
      failedRuns: count("failedRuns", failedRuns),
      timedOut: count("timedOut", kpis.timedOutRuns),
      // The report writes 0 when no run finished. A rate of 0 has failures.
      successRate: wants("successRate")
        ? comparedFigure(
            {
              value:
                failedRuns.value > 0
                  ? successRate.value
                  : successRate.value || null,
              previous: failedRuns.previous
                ? successRate.previous
                : successRate.previous || null,
            },
            { kind: "ratio" },
            { ...about, better: "higher" },
          )
        : undefined,
      slowRuns: wants("slowRuns")
        ? comparedFigure(
            {
              value: p95DurationMs.value || null,
              previous: p95DurationMs.previous || null,
            },
            { kind: "duration", scale: "ms" },
            { ...about, better: "lower" },
          )
        : undefined,
      runsOverTime: lines(
        "runsOverTime",
        runsTrend,
        (key) => outcomes[key] ?? key,
      ),
      failuresByTask: lines(
        "failuresByTask",
        failuresByTask,
        (key) => names.get(key) ?? t("widget.chart.otherTasks"),
      ),
    });
  }
}
