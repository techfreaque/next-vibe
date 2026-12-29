/** Ratios that say how sound the company is, now and by month. */

import "server-only";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import { formatBucketLabel } from "next-vibe/unified-ui/analytics/format";

import { scopedTranslation as analysisTranslation } from "../reports/financial-analysis/i18n";
import { FinancialAnalysisRepository } from "../reports/financial-analysis/repository";
import { RATIO_HISTORY_ALIAS } from "../reports/ratio-history/definition";
import { RatioPeriodKind } from "../reports/ratio-history/enum";
import { scopedTranslation as historyTranslation } from "../reports/ratio-history/i18n";
import { RatioHistoryRepository } from "../reports/ratio-history/repository";
import {
  type FigureReader,
  type Figures,
  groupsFigure,
  interval,
  linkDays,
  rangeOr,
  reportDays,
  type Scope,
} from "./shared";

/** Shares of a whole that can be compared month by month. */
const MARGINS = ["grossMargin", "netMargin", "equityRatio"] as const;
const MONTHS = 12;

export const ratioReaders: readonly FigureReader[] = [
  {
    figures: [
      ...MARGINS,
      "quickRatio",
      "currentRatio",
      "debtToEquity",
      "daysToCollect",
      "returnOnEquity",
    ],
    read: readRatios,
  },
  { figures: ["marginsByMonth"], read: readMarginsByMonth },
];

function measured(
  value: number | null,
): Extract<SenseResult, { kind: "scalar" }>["current"] {
  return value === null
    ? { value: null, state: "missing" }
    : { value, state: "ready" };
}

type AnalysisRatio =
  | (typeof MARGINS)[number]
  | "quickRatio"
  | "currentRatio"
  | "debtToEquity"
  | "daysToCollect"
  | "returnOnEquity";

/** Ratios of the financial analysis against the same dates a year earlier. */
async function readRatios(scope: Scope): Promise<ResponseType<Figures>> {
  const { companyId, now, user, logger, locale } = scope;
  const range = rangeOr(scope, "this-year");
  const days = reportDays(range, now);
  const report = await FinancialAnalysisRepository.getFinancialAnalysis(
    { companyId, ...days },
    logger,
    user,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { liquidity, profitability, debt, efficiency } = report.data;
  const ratio = (
    { current, prior }: { current: number | null; prior: number | null },
    unit?: { kind: "ratio" },
    better: "higher" | "lower" = "higher",
  ): Figures[AnalysisRatio] => ({
    kind: "scalar",
    unit,
    current: measured(current),
    baseline: prior === null ? null : measured(prior),
    better,
    range: interval(range),
    link: {
      tool: "coa-financial-analysis",
      label: analysisTranslation.scopedT(locale).t("title"),
      data: { companyId, ...linkDays(days) },
    },
  });
  const share = { kind: "ratio" } as const;
  return success({
    quickRatio: ratio(liquidity.quickRatio),
    currentRatio: ratio(liquidity.currentRatio),
    grossMargin: ratio(profitability.grossMargin, share),
    netMargin: ratio(profitability.netMargin, share),
    returnOnEquity: ratio(profitability.roe, share),
    equityRatio: ratio(debt.equityRatio, share),
    debtToEquity: ratio(debt.debtToEquity, undefined, "lower"),
    daysToCollect: ratio(efficiency.dso, undefined, "lower"),
  } satisfies Record<AnalysisRatio, Figures[AnalysisRatio]>);
}

/** Rows, because a month without sales has no margin and a line would say 0. */
async function readMarginsByMonth({
  companyId,
  user,
  logger,
  locale,
  t,
}: Scope): Promise<ResponseType<Figures>> {
  const report = await RatioHistoryRepository.history(
    { companyId, periodKind: RatioPeriodKind.MONTH, periods: MONTHS },
    user.id,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { columns, ratios } = report.data;
  const rows = columns.flatMap((month, index) => {
    const cells = Object.fromEntries(
      MARGINS.map((key) => [
        key,
        ratios.find((ratio) => ratio.key === key)?.values[index] ?? null,
      ]),
    );
    return month.empty
      ? []
      : [
          {
            key: month.label,
            cells: {
              name: formatBucketLabel(month.start, "month", locale, "long"),
              ...cells,
            },
          },
        ];
  });
  return success({
    marginsByMonth: groupsFigure(
      t("get.figures.marginsByMonth.month"),
      MARGINS.map((key) => ({
        id: key,
        type: "number",
        nullable: true,
        label: t(`get.figures.${key}.label`),
        unit: { kind: "ratio" },
      })),
      rows.toReversed(),
      {
        tool: RATIO_HISTORY_ALIAS,
        label: historyTranslation.scopedT(locale).t("history.title"),
        data: { companyId, periodKind: RatioPeriodKind.MONTH, periods: MONTHS },
      },
    ),
  });
}
