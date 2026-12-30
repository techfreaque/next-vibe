import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import {
  type CategorySummary,
  categorySummarySchema,
} from "next-vibe/unified-ui/_shared/category-summary";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { z } from "zod";

import {
  ErrorLogLevelFilter,
  ErrorLogStatusFilter,
} from "../error-monitor/logs/enum";
import { scopedTranslation } from "./i18n";

export const openErrors = {
  alias: "error-logs",
  args: {
    level: ErrorLogLevelFilter.ERROR,
    status: ErrorLogStatusFilter.ACTIVE,
    range: AnalyticsRange.ALL_TIME,
  },
};

const labels = z.enum([
  "errors",
  "tasks",
  "connections",
  "errorAlert",
  "taskAlert",
  "connectionAlert",
]);
export const operationSummarySchema = categorySummarySchema(labels);
export type OperationsSummary = CategorySummary<z.infer<typeof labels>>;

interface Counts {
  errors: number | null;
  tasks: number | null;
  connections: number | null;
}

export function summarizeOperations(
  day: string,
  counts: Counts,
): OperationsSummary {
  const { errors, tasks, connections } = counts;
  return {
    from: day,
    to: day,
    kpis: [
      {
        label: "errors",
        value: errors,
        format: "number",
        drill: openErrors,
      },
      {
        label: "tasks",
        value: tasks,
        format: "number",
        drill: { alias: "task-health" },
      },
      {
        label: "connections",
        value: connections,
        format: "number",
        drill: { alias: "remote-connections" },
      },
    ],
    attentionAvailable:
      errors !== null && tasks !== null && connections !== null,
    attention: [
      ...(errors
        ? [
            {
              label: "errorAlert",
              count: errors,
              severity: "danger",
              drill: openErrors,
            } as const,
          ]
        : []),
      ...(tasks
        ? [
            {
              label: "taskAlert",
              count: tasks,
              severity: "warning",
              drill: { alias: "task-health" },
            } as const,
          ]
        : []),
      ...(connections
        ? [
            {
              label: "connectionAlert",
              count: connections,
              severity: "warning",
              drill: { alias: "remote-connections" },
            } as const,
          ]
        : []),
    ],
    recent: [],
  };
}

export function operationsAttentionFigure(
  summary: OperationsSummary,
  locale: CountryLanguage,
): Extract<SenseResult, { kind: "status" }> {
  const { t } = scopedTranslation.scopedT(locale);
  const action = {
    errorAlert: "reviewErrors",
    taskAlert: "reviewTasks",
    connectionAlert: "reviewConnections",
  } as const;
  const number = new Intl.NumberFormat(stableIntlLocale(locale));
  return {
    kind: "status",
    note: t("snapshot", { date: formatDocDate(summary.to, locale) }),
    items: [
      ...summary.attention.flatMap(({ label, count, severity, drill }) => {
        if (
          label !== "errorAlert" &&
          label !== "taskAlert" &&
          label !== "connectionAlert"
        ) {
          return [];
        }
        const detail = t(action[label]);
        return [
          {
            key: label,
            label: t(label, { count: number.format(count) }),
            state:
              severity === "danger"
                ? ("critical" as const)
                : ("warning" as const),
            detail,
            link: {
              tool: drill.alias,
              data: drill.args,
              urlPathParams: drill.urlPathParams,
              label: detail,
            },
          },
        ];
      }),
      ...(!summary.attentionAvailable
        ? [
            {
              key: "unavailable",
              label: t("unavailable"),
              state: "unknown" as const,
            },
          ]
        : summary.attention.length === 0
          ? [{ key: "clear", label: t("clear"), state: "ok" as const }]
          : []),
    ],
  };
}
