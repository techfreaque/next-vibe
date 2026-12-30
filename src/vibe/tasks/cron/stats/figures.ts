import {
  comparedFigure,
  linesFigure,
} from "../../../dataflow/dashboard/analytics";
import {
  context,
  countFigure,
  numberColumn,
  type Scalar,
  textColumn,
  wantsFigure,
} from "../../../dataflow/dashboard/figures";
import type {
  SenseLink,
  SenseResult,
  SenseUnit,
} from "../../../dataflow/views/contracts/schema";
import type { Kpi, TimeSeries } from "../../../unified-ui/analytics/schema";
import { CronTaskStatus } from "../../enum";
import { CRON_HISTORY_ALIAS } from "../history/constants";
import { TaskHistoryScope } from "../history/enum";
import { CRON_STATS_ALIAS } from "./constants";
import type {
  cronStatsFigureFields,
  CronStatsGetResponseOutput,
} from "./definition";
import { FAILED_TASK_STATUSES, TaskHealth, TaskHealthFilter } from "./enum";
import type { CronStatsT } from "./i18n";

const COUNT: SenseUnit = { kind: "count" };
const RATIO: SenseUnit = { kind: "ratio" };
const DURATION: SenseUnit = { kind: "duration", scale: "ms" };

type Series = Extract<SenseResult, { kind: "series" }>;
type CronStatsFigures = Pick<
  CronStatsGetResponseOutput,
  keyof typeof cronStatsFigureFields
>;

export function cronStatsFigures(
  report: CronStatsGetResponseOutput,
  requested: readonly string[] | undefined,
  t: CronStatsT,
  options: { taskId?: string; reportLink?: SenseLink } = {},
): CronStatsFigures {
  const {
    kpis,
    taskOptions,
    window: period,
    runsTrend,
    failuresByTask,
  } = report;
  const from = new Date(`${period.from}T00:00:00.000Z`);
  const to = new Date(`${period.to}T23:59:59.999Z`);
  const range = { from, to: new Date(to.getTime() + 1) };
  const historyData: Record<string, string> = options.taskId
    ? { taskId: options.taskId }
    : {
        taskScope: report.disabledIncluded
          ? TaskHistoryScope.ALL
          : TaskHistoryScope.ENABLED,
      };
  const historyLink: SenseLink = {
    tool: CRON_HISTORY_ALIAS,
    data: {
      ...historyData,
      startDate: from.toISOString(),
      endDate: to.toISOString(),
    },
  };
  const failedLink = {
    ...historyLink,
    data: { ...historyLink.data, status: FAILED_TASK_STATUSES.join(",") },
  };
  const about = {
    range,
    link: options.reportLink,
    note: report.disabledIncluded ? undefined : t("figures.enabledOnly"),
  };
  const wants = (key: string): boolean => wantsFigure(requested, key);
  const failed = runsTrend.series.find(({ key }) => key === "failed")?.values;
  const count = (
    kpi: Kpi,
    link?: SenseLink,
    trend?: readonly number[],
  ): Scalar =>
    comparedFigure(kpi, COUNT, {
      ...about,
      link: options.reportLink ?? link,
      better: typeof link?.data?.status === "string" ? "lower" : undefined,
      trend: trend ? [...trend] : undefined,
    });
  const duration = (kpi: Kpi): Scalar =>
    comparedFigure(
      { value: kpi.value || null, previous: kpi.previous || null },
      DURATION,
      { ...about, better: "lower" },
    );
  const outcomes: Record<string, string> = {
    completed: t("widget.chart.completed"),
    failed: t("widget.chart.failed"),
    other: t("widget.chart.other"),
    successRate: t("widget.chart.successRate"),
    p50: t("widget.chart.p50"),
    p95: t("widget.chart.p95"),
  };
  const names = new Map(taskOptions.map(({ id, name }) => [id, name]));
  const lines = (
    { series, buckets }: TimeSeries,
    unit: SenseUnit,
    labelOf: (key: string) => string,
    extras: Parameters<typeof linesFigure>[2] = about,
  ): Series =>
    linesFigure(
      { from, bucket: period.bucket, buckets },
      series.map(({ key, values }) => ({
        key,
        values,
        unit,
        label: labelOf(key),
      })),
      extras,
    );
  const labelOf = (key: string): string => outcomes[key] ?? key;
  const durationLine = (key: string): Series =>
    lines(
      {
        ...report.durationTrend,
        series: report.durationTrend.series.filter((line) => line.key === key),
      },
      DURATION,
      labelOf,
    );
  const { successRate, failedRuns } = kpis;
  return {
    attentionCount: wants("attentionCount")
      ? countFigure(report.attention.length, { range })
      : undefined,
    healthyCount: wants("healthyCount")
      ? countFigure(report.summary.healthy, {
          range,
          note: t("widget.tile.healthyHint", { total: report.summary.enabled }),
        })
      : undefined,
    taskStates: wants("taskStates")
      ? taskStateCounts(report.summary, t, range)
      : undefined,
    watchdogStatus: wants("watchdogStatus")
      ? {
          kind: "status",
          items: report.watchdog
            ? [
                {
                  key: report.watchdog.id,
                  label: report.watchdog.id,
                  // Every state exposed here can undermine other task verdicts.
                  state: "critical",
                  detail: t("widget.watchdogBanner", {
                    state: t(report.watchdog.state).toLowerCase(),
                  }),
                },
              ]
            : [],
        }
      : undefined,
    runs: wants("runs")
      ? count(
          kpis.runs,
          historyLink,
          Array.from(runsTrend.buckets.keys(), (index) =>
            runsTrend.series.reduce(
              (sum, line) => sum + (line.values[index] ?? 0),
              0,
            ),
          ),
        )
      : undefined,
    failedRuns: wants("failedRuns")
      ? count(failedRuns, failedLink, failed)
      : undefined,
    timedOut: wants("timedOut")
      ? count(kpis.timedOutRuns, {
          ...historyLink,
          data: { ...historyLink.data, status: CronTaskStatus.TIMEOUT },
        })
      : undefined,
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
          RATIO,
          {
            ...about,
            note: t("widget.tile.successRateHint"),
            better: "higher",
          },
        )
      : undefined,
    tasksFailed: wants("tasksFailed")
      ? countFigure(report.tasksWithFailures.value, {
          range,
          note: t("widget.tile.tasksWithFailuresHint", {
            total: report.tasksWithFailures.total,
          }),
          link: {
            tool: CRON_STATS_ALIAS,
            data: { health: TaskHealthFilter.WITH_FAILURES },
          },
        })
      : undefined,
    medianDuration: wants("medianDuration")
      ? duration(kpis.p50DurationMs)
      : undefined,
    slowRuns: wants("slowRuns") ? duration(kpis.p95DurationMs) : undefined,
    runsOverTime: wants("runsOverTime")
      ? lines(runsTrend, COUNT, labelOf, {
          ...about,
          pointLink: options.reportLink
            ? undefined
            : {
                tool: CRON_HISTORY_ALIAS,
                data: historyData,
                from: "from",
                to: "to",
              },
        })
      : undefined,
    failuresOverTime: wantsFigure(
      requested,
      "failuresOverTime",
      "failuresByTask",
    )
      ? lines(
          failuresByTask,
          COUNT,
          (key) => names.get(key) ?? t("widget.chart.otherTasks"),
        )
      : undefined,
    successOverTime: wants("successOverTime")
      ? lines(report.successTrend, RATIO, labelOf)
      : undefined,
    medianOverTime: wants("medianOverTime") ? durationLine("p50") : undefined,
    slowOverTime: wants("slowOverTime") ? durationLine("p95") : undefined,
  };
}

function taskStateCounts(
  summary: CronStatsGetResponseOutput["summary"],
  t: CronStatsT,
  range: { from: Date; to: Date },
): Extract<SenseResult, { kind: "records" }> {
  const states = [
    [TaskHealth.STUCK, summary.stuck],
    [TaskHealth.FAILING, summary.failing],
    [TaskHealth.OVERDUE, summary.overdue],
    [TaskHealth.FLAKY, summary.flaky],
    [TaskHealth.RECOVERING, summary.recovering],
    [TaskHealth.RUNNING, summary.running],
    [TaskHealth.LOW_DATA, summary.lowData],
    [TaskHealth.NEVER_RAN, summary.neverRan],
    [TaskHealth.DISABLED, summary.disabled],
  ] as const;
  const rows = states.flatMap(([state, count]) =>
    count === 0 ? [] : [{ key: state, cells: { state: t(state), count } }],
  );
  return {
    kind: "records",
    columns: [
      textColumn("state", t("widget.cli.state")),
      numberColumn("count", t("widget.cli.tasks")),
    ],
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
    ...context({ range, note: t("widget.stabilityPeriod") }),
  };
}
