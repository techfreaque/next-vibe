import "server-only";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  context,
  moneyFigure,
  moneyUnit,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import {
  BreakEvenStatus,
  CostBehaviorChoice,
  CostClassChoice,
} from "../cost-behavior/enum";
import { scopedTranslation } from "../cost-behavior/i18n";
import { BREAK_EVEN_DASHBOARD_ALIAS } from "../cost-behavior/report/layout";
import { BreakEvenReportRepository } from "../cost-behavior/report/repository";
import { nextAccountingDay } from "../shared/journal-validation";
import {
  type FigureReader,
  type Figures,
  interval,
  linkDays,
  rangeOr,
  reportDates,
  type Scope,
} from "./shared";

export const breakEvenReader: FigureReader = {
  figures: [
    "breakEven",
    "safetyMargin",
    "breakEvenStatus",
    "breakEvenSummary",
    "breakEvenAccounts",
  ],
  read: readBreakEven,
};

async function readBreakEven(
  scope: Scope,
  requested?: readonly string[],
): Promise<ResponseType<Figures>> {
  const { companyId, currency, now, user, logger, locale, breakEven } = scope;
  const { t } = scopedTranslation.scopedT(locale);
  const range = rangeOr(scope, "this-year");
  const days = breakEven?.reportRange
    ? { from: range.from, to: new Date(range.to.getTime() - 1) }
    : reportDates(range, now);
  const result = await BreakEvenReportRepository.calculate(
    {
      companyId,
      ...days,
      currency: breakEven?.currency,
      dimensionId: breakEven?.dimensionId,
      unitsSold: breakEven?.unitsSold,
    },
    user.id,
    logger,
    locale,
  );
  if (!result.success) {
    return result;
  }

  const data = result.data;
  const reportRange = {
    from: new Date(data.fromResponse),
    to: nextAccountingDay(new Date(data.toResponse)),
  };
  const reportContext = context({ range: reportRange });
  const link = {
    tool: BREAK_EVEN_DASHBOARD_ALIAS,
    label: t("report.title"),
    data: {
      companyId,
      ...linkDays(days),
      ...(breakEven?.currency ? { currency: breakEven.currency } : {}),
      ...(breakEven?.dimensionId ? { dimensionId: breakEven.dimensionId } : {}),
      ...(breakEven?.unitsSold ? { unitsSold: breakEven.unitsSold } : {}),
    },
  };
  const amounts = [
    { key: "revenue", amount: data.revenue },
    { key: "variableCosts", amount: data.variableCosts },
    {
      key: "contributionMargin",
      amount: data.contributionMargin,
      percentage: data.contributionMarginPercent,
    },
    { key: "fixedCosts", amount: data.fixedCosts },
    { key: "operatingResult", amount: data.operatingResult },
    { key: "breakEvenRevenue", amount: data.breakEvenRevenue },
    {
      key: "marginOfSafety",
      amount: data.marginOfSafety,
      percentage: data.marginOfSafetyPercent,
    },
    { key: "directCosts", amount: data.directCosts },
    { key: "indirectCosts", amount: data.indirectCosts },
    { key: "excludedNet", amount: data.excludedNet },
  ] as const;
  const percent = new Intl.NumberFormat(toIntlLocale(locale), {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const rows = amounts.map((row) => ({
    key: row.key,
    cells: {
      name: t(`fields.${row.key}`),
      amount: row.amount,
      share:
        "percentage" in row && row.percentage !== null
          ? percent.format(row.percentage / 100)
          : null,
      units: null,
    },
  }));
  const unitRows: Extract<SenseResult, { kind: "records" }>["rows"] =
    data.perUnit
      ? [
          {
            key: "unitsSold",
            cells: {
              name: t("fields.unitsSold"),
              units: String(data.perUnit.unitsSold),
            },
          },
          {
            key: "revenuePerUnit",
            cells: {
              name: t("fields.revenuePerUnit"),
              amount: data.perUnit.revenuePerUnit,
            },
          },
          {
            key: "variableCostPerUnit",
            cells: {
              name: t("fields.variableCostPerUnit"),
              amount: data.perUnit.variableCostPerUnit,
            },
          },
          {
            key: "contributionPerUnit",
            cells: {
              name: t("fields.contributionPerUnit"),
              amount: data.perUnit.contributionPerUnit,
            },
          },
          {
            key: "breakEvenUnits",
            cells: {
              name: t("fields.breakEvenUnits"),
              units:
                data.perUnit.breakEvenUnits === null
                  ? null
                  : String(data.perUnit.breakEvenUnits),
            },
          },
        ]
      : [];
  const unit = moneyUnit(data.reportCurrency);
  const percentColumn = textColumn("share", "%");
  const figures: Figures = {
    breakEven:
      data.breakEvenRevenue === null
        ? undefined
        : moneyFigure(
            [{ currency: data.reportCurrency, amount: data.breakEvenRevenue }],
            data.reportCurrency ?? currency,
            { range, link, better: "lower" },
          ),
    safetyMargin:
      data.marginOfSafetyPercent === null
        ? undefined
        : {
            kind: "scalar",
            unit: { kind: "ratio" },
            current: {
              value: data.marginOfSafetyPercent / 100,
              state: "ready",
            },
            baseline: null,
            better: "higher",
            range: interval(range),
            link,
          },
    breakEvenStatus: {
      kind: "status",
      items: [
        {
          key: "status",
          label: t(data.status),
          state: data.status === BreakEvenStatus.REACHED ? "ok" : "warning",
        },
        ...(data.unclassifiedAccounts > 0
          ? [
              {
                key: "automatic",
                state: "warning" as const,
                label: t("report.suggestedNote", {
                  count: data.unclassifiedAccounts,
                }),
              },
            ]
          : []),
      ],
      note: `${data.reportCompanyName} (${formatDocDate(data.fromResponse, locale)} / ${formatDocDate(data.toResponse, locale)})`,
      ...reportContext,
    },
    breakEvenSummary: {
      kind: "records",
      columns: [
        textColumn("name", t("report.title")),
        numberColumn("amount", t("fields.amount"), unit),
        percentColumn,
        ...(data.perUnit ? [textColumn("units", t("fields.unitsSold"))] : []),
      ],
      rows: [...rows, ...unitRows],
      filteredTotal: rows.length + unitRows.length,
      nextCursor: null,
      ...reportContext,
    },
    breakEvenAccounts: {
      kind: "records",
      columns: [
        textColumn("account", t("fields.name")),
        textColumn("role", t("fields.role")),
        textColumn("costClass", t("fields.costClass")),
        numberColumn("amount", t("fields.amount"), unit),
      ],
      rows: data.accounts.slice(0, 1000).map((account) => ({
        key: account.accountId,
        link: {
          tool: "coa-cost-classify",
          data: {
            companyId,
            accountId: account.accountId,
            costBehavior: CostBehaviorChoice.AUTOMATIC,
            costClass: CostClassChoice.AUTOMATIC,
          },
        },
        cells: {
          account: `${account.code} ${account.name}`,
          role: account.roleSuggested
            ? `${t(account.role)} (${t("report.automatic")})`
            : t(account.role),
          costClass:
            account.costClass && account.costClassSuggested
              ? `${t(account.costClass)} (${t("report.automatic")})`
              : account.costClass && t(account.costClass),
          amount: account.amount,
        },
      })),
      filteredTotal: data.accounts.length,
      nextCursor: null,
      note: data.accounts.length === 0 ? t("report.noMovements") : undefined,
      ...reportContext,
    },
  };
  return success(
    Object.fromEntries(
      Object.entries(figures).filter(([key]) => wantsFigure(requested, key)),
    ),
  );
}
