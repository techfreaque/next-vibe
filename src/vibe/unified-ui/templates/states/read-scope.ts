import { z } from "zod";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";

import type { WidgetData } from "../../../core/utils/json";
import { senseMetricContextSchema } from "../../../dataflow/views/contracts/schema";

const day = z.iso.date();
const dateValue = z.union([z.date(), day, z.iso.datetime({ offset: true })]);
const accountingScope = z.object({
  reportCompanyName: z.string().min(1).nullish(),
  reportCurrency: z
    .string()
    .regex(/^[A-Z]{3}$/u)
    .nullish(),
  fromResponse: dateValue.nullish(),
  toResponse: dateValue.nullish(),
  asOfDateResponse: dateValue.nullish(),
  reportDate: dateValue.optional(),
  previousFromResponse: dateValue.nullish(),
  previousToResponse: dateValue.nullish(),
});
const windowScope = z.object({
  window: z.object({
    from: day,
    to: day,
    previousFrom: day.nullable().optional(),
    previousTo: day.nullable().optional(),
  }),
});
const senseScope = z.object({
  sense: z.object({ context: senseMetricContextSchema }),
});

export type ScopePeriod = { from?: string; to: string };

export type ToolReadScope = {
  company?: string;
  currency?: string;
  period?: ScopePeriod;
  comparison?: ScopePeriod;
  timezone?: string;
  sourceTime?: number;
};

const accountingStatements = new Set([
  "chart-of-accounts/reports/profit-loss",
  "chart-of-accounts/reports/balance-sheet",
  "chart-of-accounts/reports/trial-balance",
]);

const inlineScopePaths = new Set([
  ...accountingStatements,
  "leads/analytics/acquisition",
  "payment/analytics/revenue",
  "subscription/dashboard",
]);

export function hasInlineReadScope(path: readonly string[]): boolean {
  return inlineScopePaths.has(path.join("/"));
}

/** Interpret the returned window, never the currently edited form values. */
export function readToolScope(
  path: readonly string[],
  data: WidgetData,
): ToolReadScope {
  const name = path.join("/");
  const accounting = name.startsWith("chart-of-accounts/reports/")
    ? accountingScope.safeParse(data)
    : undefined;
  if (accounting?.success) {
    const {
      reportCompanyName,
      reportCurrency,
      fromResponse,
      toResponse,
      asOfDateResponse,
      reportDate,
      previousFromResponse,
      previousToResponse,
    } = accounting.data;
    const from = formatAccountingDateInput(fromResponse ?? undefined);
    const to = formatAccountingDateInput(
      toResponse ??
        asOfDateResponse ??
        (name === "chart-of-accounts/reports/payables-aging"
          ? reportDate
          : undefined),
    );
    const previousFrom = formatAccountingDateInput(
      previousFromResponse ?? undefined,
    );
    const previousTo = formatAccountingDateInput(
      previousToResponse ?? undefined,
    );
    if (reportCompanyName || reportCurrency || to) {
      return {
        company: reportCompanyName ?? undefined,
        currency: reportCurrency ?? undefined,
        period: to ? { from, to } : undefined,
        comparison:
          previousFrom && previousTo
            ? { from: previousFrom, to: previousTo }
            : undefined,
      };
    }
  }

  const sense = senseScope.safeParse(data);
  const analyticsPeriod = windowScope.safeParse(data);
  const context = sense.success ? sense.data.sense.context : undefined;
  const coverage = Object.values(context?.coverage ?? {});
  const watermark = coverage[0]?.watermark;
  const sourceTime =
    watermark && coverage.every((source) => source.watermark === watermark)
      ? Date.parse(watermark)
      : undefined;
  const revenue = name === "payment/analytics/revenue";
  const base: ToolReadScope = {
    currency: revenue ? "USD" : undefined,
    timezone: context?.timezone ?? (revenue ? "UTC" : undefined),
    sourceTime,
  };
  if (analyticsPeriod.success) {
    // The analytics window serializes the last included day. Sense intervals
    // use an exclusive upper bound, so prefer the presentation window.
    const { from, to, previousFrom, previousTo } = analyticsPeriod.data.window;
    return {
      ...base,
      period: { from, to },
      comparison:
        previousFrom && previousTo
          ? { from: previousFrom, to: previousTo }
          : undefined,
    };
  }
  if (context) {
    return {
      ...base,
      period: context.range,
      comparison:
        context.comparison.kind === "period"
          ? context.comparison.range
          : undefined,
    };
  }
  return base;
}
