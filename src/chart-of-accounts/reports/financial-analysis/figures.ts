import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  context,
  moneyUnit,
  numberColumn,
  statusColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import { accountingRecordsPage } from "../../figures/records-page";
import type { FinancialAnalysisResponseOutput } from "./definition";
import {
  formatDeltaValue,
  formatMetricValue,
  formatNumberLocale,
  type MetricDisplayKind,
} from "./format";
import { scopedTranslation } from "./i18n";
import type {
  DuPontPrimaryDriver,
  RiskMissingInput,
  RiskScoreZone,
  VerticalBsGroup,
  VerticalLine,
  VerticalPnlGroup,
} from "./model";

interface MetricRowSpec {
  id: string;
  label: string;
  formula: string;
  kind: MetricDisplayKind;
  current: number | null;
  prior: number | null;
  delta: number | null;
  alert?: boolean;
}

function verticalAmounts(
  amount: number,
  prior: number,
  share: number | null,
  priorShare: number | null,
): Record<string, number | null> {
  return {
    amount,
    prior,
    share: share === null ? null : share / 100,
    priorShare: priorShare === null ? null : priorShare / 100,
  };
}

function percentage(amount: number, base: number): number | null {
  return base === 0 ? null : (amount / base) * 100;
}

export function financialAnalysisTables(
  data: FinancialAnalysisResponseOutput,
  locale: CountryLanguage,
  range: { from: Date; to: Date },
  page: number,
): {
  financialLiquidity: Extract<SenseResult, { kind: "records" }>;
  financialProfitability: Extract<SenseResult, { kind: "records" }>;
  financialDebt: Extract<SenseResult, { kind: "records" }>;
  financialEfficiency: Extract<SenseResult, { kind: "records" }>;
  financialDupont: Extract<SenseResult, { kind: "records" }>;
  financialVerticalPnl: Extract<SenseResult, { kind: "records" }>;
  financialVerticalBalance: Extract<SenseResult, { kind: "records" }>;
  financialRisk: Extract<SenseResult, { kind: "records" }>;
} {
  const { t } = scopedTranslation.scopedT(locale);
  const formatAmount = (value: number): string =>
    formatMoney(value, data.reportCurrency, locale);
  const naLabel = t("widget.notAvailable");
  const formatRatio = (value: string): string =>
    t("widget.ratioUnit", { value });
  const formatDays = (days: string): string => t("widget.daysUnit", { days });
  const metricColLabels = {
    metric: t("widget.colMetric"),
    formula: t("widget.colFormula"),
    current: t("widget.colCurrent"),
    prior: t("widget.colPrior"),
    delta: t("widget.colDelta"),
  };

  const liquidityRows: MetricRowSpec[] = data.liquidity
    ? [
        {
          id: "cashRatio",
          label: t("response.cashRatio"),
          formula: t("widget.formulaCashRatio"),
          kind: "ratio",
          ...data.liquidity.cashRatio,
        },
        {
          id: "quickRatio",
          label: t("response.quickRatio"),
          formula: t("widget.formulaQuickRatio"),
          kind: "ratio",
          ...data.liquidity.quickRatio,
          alert: data.liquidity.quickRatioAlert,
        },
        {
          id: "currentRatio",
          label: t("response.currentRatio"),
          formula: t("widget.formulaCurrentRatio"),
          kind: "ratio",
          ...data.liquidity.currentRatio,
        },
        {
          id: "netWorkingCapital",
          label: t("response.netWorkingCapital"),
          formula: t("widget.formulaNetWorkingCapital"),
          kind: "currency",
          ...data.liquidity.netWorkingCapital,
        },
        {
          id: "operatingWorkingCapital",
          label: t("response.operatingWorkingCapital"),
          formula: t("widget.formulaOperatingWorkingCapital"),
          kind: "currency",
          ...data.liquidity.operatingWorkingCapital,
        },
      ]
    : [];

  const profitabilityRows: MetricRowSpec[] = data.profitability
    ? [
        {
          id: "grossMargin",
          label: t("response.grossMargin"),
          formula: t("widget.formulaGrossMargin"),
          kind: "percent",
          ...data.profitability.grossMargin,
        },
        {
          id: "operatingMargin",
          label: t("response.operatingMargin"),
          formula: t("widget.formulaOperatingMargin"),
          kind: "percent",
          ...data.profitability.operatingMargin,
        },
        {
          id: "ebit",
          label: t("response.ebit"),
          formula: t("widget.formulaEbit"),
          kind: "currency",
          ...data.profitability.ebit,
        },
        {
          id: "ebitda",
          label: t("response.ebitda"),
          formula: t("widget.formulaEbitda"),
          kind: "currency",
          ...data.profitability.ebitda,
        },
        {
          id: "ebitdaMargin",
          label: t("response.ebitdaMargin"),
          formula: t("widget.formulaEbitdaMargin"),
          kind: "percent",
          ...data.profitability.ebitdaMargin,
        },
        {
          id: "netMargin",
          label: t("response.netMargin"),
          formula: t("widget.formulaNetMargin"),
          kind: "percent",
          ...data.profitability.netMargin,
        },
        {
          id: "roa",
          label: t("response.roa"),
          formula: t("widget.formulaRoa"),
          kind: "percent",
          ...data.profitability.roa,
        },
        {
          id: "roe",
          label: t("response.roe"),
          formula: t("widget.formulaRoe"),
          kind: "percent",
          ...data.profitability.roe,
        },
        {
          id: "roce",
          label: t("response.roce"),
          formula: t("widget.formulaRoce"),
          kind: "percent",
          ...data.profitability.roce,
        },
      ]
    : [];

  const debtRows: MetricRowSpec[] = data.debt
    ? [
        {
          id: "debtRatio",
          label: t("response.debtRatio"),
          formula: t("widget.formulaDebtRatio"),
          kind: "percent",
          ...data.debt.debtRatio,
        },
        {
          id: "equityRatio",
          label: t("response.equityRatio"),
          formula: t("widget.formulaEquityRatio"),
          kind: "percent",
          ...data.debt.equityRatio,
        },
        {
          id: "debtToEquity",
          label: t("response.debtToEquity"),
          formula: t("widget.formulaDebtToEquity"),
          kind: "ratio",
          ...data.debt.debtToEquity,
        },
        {
          id: "netDebt",
          label: t("response.netDebt"),
          formula: t("widget.formulaNetDebt"),
          kind: "currency",
          ...data.debt.netDebt,
        },
        {
          id: "debtToEbitda",
          label: t("response.debtToEbitda"),
          formula: t("widget.formulaDebtToEbitda"),
          kind: "ratio",
          ...data.debt.debtToEbitda,
        },
        {
          id: "interestCoverage",
          label: t("response.interestCoverage"),
          formula: t("widget.formulaInterestCoverage"),
          kind: "ratio",
          ...data.debt.interestCoverage,
        },
      ]
    : [];

  const efficiencyRows: MetricRowSpec[] = data.efficiency
    ? [
        {
          id: "assetTurnover",
          label: t("response.assetTurnover"),
          formula: t("widget.formulaAssetTurnover"),
          kind: "ratio",
          ...data.efficiency.assetTurnover,
        },
        {
          id: "inventoryTurnover",
          label: t("response.inventoryTurnover"),
          formula: t("widget.formulaInventoryTurnover"),
          kind: "ratio",
          ...data.efficiency.inventoryTurnover,
        },
        {
          id: "receivablesTurnover",
          label: t("response.receivablesTurnover"),
          formula: t("widget.formulaReceivablesTurnover"),
          kind: "ratio",
          ...data.efficiency.receivablesTurnover,
        },
        {
          id: "payablesTurnover",
          label: t("response.payablesTurnover"),
          formula: t("widget.formulaPayablesTurnover"),
          kind: "ratio",
          ...data.efficiency.payablesTurnover,
        },
        {
          id: "dso",
          label: t("response.dso"),
          formula: t("widget.formulaDso"),
          kind: "days",
          ...data.efficiency.dso,
        },
        {
          id: "dio",
          label: t("response.dio"),
          formula: t("widget.formulaDio"),
          kind: "days",
          ...data.efficiency.dio,
        },
        {
          id: "dpo",
          label: t("response.dpo"),
          formula: t("widget.formulaDpo"),
          kind: "days",
          ...data.efficiency.dpo,
        },
        {
          id: "cashConversionCycle",
          label: t("response.cashConversionCycle"),
          formula: t("widget.formulaCcc"),
          kind: "days",
          ...data.efficiency.cashConversionCycle,
        },
      ]
    : [];

  const table = (
    rows: MetricRowSpec[],
  ): Extract<SenseResult, { kind: "records" }> => ({
    kind: "records",
    columns: Object.entries(metricColLabels).map(([id, label]) => ({
      ...textColumn(id, label),
      compactLabel: true,
    })),
    rows: rows.map((row) => ({
      key: row.id,
      cells: {
        metric: row.label,
        formula: row.formula,
        current: formatMetricValue(
          row.current,
          row.kind,
          locale,
          formatAmount,
          naLabel,
          formatRatio,
          formatDays,
        ),
        prior: formatMetricValue(
          row.prior,
          row.kind,
          locale,
          formatAmount,
          naLabel,
          formatRatio,
          formatDays,
        ),
        delta: formatDeltaValue(
          row.delta,
          row.kind,
          locale,
          formatAmount,
          naLabel,
          formatDays,
        ),
      },
    })),
    filteredTotal: rows.length,
    nextCursor: null,
    ...context({ range }),
  });
  const driverLabel = (driver: DuPontPrimaryDriver): string => {
    switch (driver) {
      case "margin":
        return t("widget.driverMargin");
      case "efficiency":
        return t("widget.driverEfficiency");
      case "leverage":
        return t("widget.driverLeverage");
      case "none":
        return t("widget.driverNone");
      default: {
        const exhaustive: never = driver;
        return exhaustive;
      }
    }
  };

  const verticalGroupLabel = (
    group: VerticalPnlGroup | VerticalBsGroup,
  ): string => {
    switch (group) {
      case "revenue":
        return t("widget.groupRevenue");
      case "cogs":
        return t("widget.groupCogs");
      case "operatingExpenses":
        return t("widget.groupOperatingExpenses");
      case "financialExpense":
        return t("widget.groupFinancialExpense");
      case "taxExpense":
        return t("widget.groupTaxExpense");
      case "currentAssets":
        return t("widget.groupCurrentAssets");
      case "nonCurrentAssets":
        return t("widget.groupNonCurrentAssets");
      case "shortTermLiabilities":
        return t("widget.groupShortTermLiabilities");
      case "longTermLiabilities":
        return t("widget.groupLongTermLiabilities");
      case "equity":
        return t("widget.groupEquity");
      default: {
        const exhaustive: never = group;
        return exhaustive;
      }
    }
  };

  const formatMissingInputs = (
    inputs: readonly RiskMissingInput[],
  ): string | null => {
    if (inputs.length === 0) {
      return null;
    }
    const labelMap: Record<RiskMissingInput, string> = {
      totalAssets: t("widget.inputTotalAssets"),
      totalLiabilities: t("widget.inputTotalLiabilities"),
      shortTermLiabilities: t("widget.inputShortTermLiabilities"),
      interestExpense: t("widget.inputInterestExpense"),
    };
    const labels = inputs.map((item) => labelMap[item]);
    return t("widget.riskMissingInputs", { inputs: labels.join(", ") });
  };

  const riskZoneLabel = (
    zone: RiskScoreZone,
    safeKind: "safe" | "healthy" | "lowRisk",
  ): string => {
    switch (zone) {
      case "safe":
        if (safeKind === "healthy") {
          return t("widget.riskZoneHealthy");
        }
        if (safeKind === "lowRisk") {
          return t("widget.riskZoneLowRisk");
        }
        return t("widget.riskZoneSafe");
      case "grey":
        return t("widget.riskZoneGrey");
      case "distress":
        return t("widget.riskZoneDistress");
      case "unavailable":
        return t("widget.riskZoneUnavailable");
      default: {
        const exhaustive: never = zone;
        return exhaustive;
      }
    }
  };

  const { dupont, vertical, riskScores } = data;
  const dupontRows: MetricRowSpec[] = [
    {
      id: "netProfitMargin",
      label: t("response.netProfitMargin"),
      kind: "percent",
      formula: formatDeltaValue(
        dupont.marginImpact,
        "percent",
        locale,
        formatAmount,
        naLabel,
        formatDays,
      ),
      ...dupont.netProfitMargin,
    },
    {
      id: "assetTurnover",
      label: t("response.assetTurnover"),
      kind: "ratio",
      formula: formatDeltaValue(
        dupont.efficiencyImpact,
        "percent",
        locale,
        formatAmount,
        naLabel,
        formatDays,
      ),
      ...dupont.assetTurnover,
    },
    {
      id: "equityMultiplier",
      label: t("response.equityMultiplier"),
      kind: "ratio",
      formula: formatDeltaValue(
        dupont.leverageImpact,
        "percent",
        locale,
        formatAmount,
        naLabel,
        formatDays,
      ),
      ...dupont.equityMultiplier,
    },
    {
      id: "reconstructedRoe",
      label: t("response.reconstructedRoe"),
      kind: "percent",
      formula: naLabel,
      ...dupont.reconstructedRoe,
    },
  ];
  const dupontTable = table(dupontRows);

  type Records = Extract<SenseResult, { kind: "records" }>;
  type Row = Records["rows"][number];
  const unit = moneyUnit(data.reportCurrency);
  const ratio = { kind: "ratio" } as const;
  const verticalColumns = [
    textColumn("account", t("widget.colAccount")),
    textColumn("group", t("widget.colGroup")),
    numberColumn("amount", t("widget.colAmount"), unit),
    numberColumn("share", t("widget.colShare"), ratio),
    numberColumn("prior", t("widget.colPriorAmount"), unit),
    numberColumn("priorShare", t("widget.colPriorShare"), ratio),
  ];
  const verticalRow = (line: VerticalLine): Row => ({
    key: line.accountId,
    cells: {
      account: `${line.code} ${line.name}`,
      group: verticalGroupLabel(line.group),
      ...verticalAmounts(
        line.amount,
        line.priorAmount,
        line.percentOfBase,
        line.priorPercentOfBase,
      ),
    },
    link: {
      tool: "coa-ledger",
      urlPathParams: { accountId: line.accountId },
      data: {
        dateFrom: new Date(data.fromResponse).toISOString().slice(0, 10),
        dateTo: new Date(data.toResponse).toISOString().slice(0, 10),
      },
    },
  });
  const verticalTable = (rows: Row[], footer: Row["cells"]): Records => {
    const { start, end, currentPage } = accountingRecordsPage(
      rows.length,
      page,
    );
    return {
      kind: "records",
      columns: verticalColumns,
      rows: rows.slice(start, end),
      filteredTotal: rows.length,
      nextCursor: end < rows.length ? String(currentPage + 1) : null,
      footer,
      ...context({
        range,
        note: rows.length ? t("widget.drillHint") : t("widget.verticalEmpty"),
      }),
    };
  };
  const pnl = vertical.incomeStatement;
  const balance = vertical.balanceSheet;
  const { current, prior } = data.baseTotals;
  const liabilitiesEquity = current.totalLiabilities + current.totalEquity;
  const priorLiabilitiesEquity = prior.totalLiabilities + prior.totalEquity;
  const balances: Row[] = [
    ...balance.assetLines.map(verticalRow),
    {
      key: "total-assets",
      cells: {
        account: t("widget.verticalTotalAssets"),
        ...verticalAmounts(
          balance.baseTotalAssets,
          balance.priorBaseTotalAssets,
          percentage(balance.baseTotalAssets, balance.baseTotalAssets),
          percentage(
            balance.priorBaseTotalAssets,
            balance.priorBaseTotalAssets,
          ),
        ),
      },
    },
    ...balance.liabilityAndEquityLines.map(verticalRow),
  ];
  const unclosed = balance.unclosedEarnings;
  if (
    Math.abs(unclosed.amount) >= 0.005 ||
    Math.abs(unclosed.priorAmount) >= 0.005
  ) {
    balances.push({
      key: "unclosed-earnings",
      cells: {
        account: t("response.unclosedEarnings"),
        ...verticalAmounts(
          unclosed.amount,
          unclosed.priorAmount,
          unclosed.percentOfBase,
          unclosed.priorPercentOfBase,
        ),
      },
    });
  }

  const risks = [
    {
      key: "altmanZPrime",
      kind: "safe",
      formula: t("widget.riskFormulaAltman"),
      thresholds: t("widget.riskThresholdsAltman"),
    },
    {
      key: "in05",
      kind: "healthy",
      formula: t("widget.riskFormulaIn05"),
      thresholds: t("widget.riskThresholdsIn05"),
    },
    {
      key: "taffler",
      kind: "lowRisk",
      formula: t("widget.riskFormulaTaffler"),
      thresholds: t("widget.riskThresholdsTaffler"),
    },
  ] as const;
  const riskColumns = [
    textColumn("model", t("widget.colMetric")),
    textColumn("formula", t("widget.colFormula")),
    statusColumn("zone", t("widget.sectionRiskScores")),
    textColumn("score", t("widget.colCurrent")),
    textColumn("prior", t("widget.colPrior")),
    textColumn("delta", t("widget.colDelta")),
  ];
  const scoreText = (score: number | null): string =>
    score === null ? naLabel : formatNumberLocale(score, locale, 2);
  return {
    financialDupont: {
      ...dupontTable,
      columns: dupontTable.columns.map((column) =>
        column.id === "formula"
          ? { ...column, label: t("widget.dupontImpactLabel") }
          : column,
      ),
      note: `${t("widget.dupontIdentityHint")} · ${t("widget.dupontPrimaryDriverLabel")}: ${driverLabel(dupont.primaryDriver)}`,
    },
    financialVerticalPnl: verticalTable(pnl.lines.map(verticalRow), {
      account: t("widget.verticalTotalRevenue"),
      ...verticalAmounts(
        pnl.baseRevenue,
        pnl.priorBaseRevenue,
        percentage(pnl.baseRevenue, pnl.baseRevenue),
        percentage(pnl.priorBaseRevenue, pnl.priorBaseRevenue),
      ),
    }),
    financialVerticalBalance: verticalTable(balances, {
      account: t("widget.verticalTotalLiabEq"),
      ...verticalAmounts(
        liabilitiesEquity,
        priorLiabilitiesEquity,
        percentage(liabilitiesEquity, balance.baseTotalAssets),
        percentage(priorLiabilitiesEquity, balance.priorBaseTotalAssets),
      ),
    }),
    financialRisk: {
      kind: "records",
      columns: riskColumns,
      rows: risks.map(({ key, kind, formula, thresholds }) => {
        const result = riskScores[key];
        const missing = formatMissingInputs(result.missingInputs);
        return {
          key,
          tone:
            result.zone === "distress"
              ? "critical"
              : result.zone === "safe"
                ? "good"
                : "quiet",
          cells: {
            model: t(`response.${key}`),
            zone: riskZoneLabel(result.zone, kind),
            formula: [formula, thresholds, missing].filter(Boolean).join(" · "),
            score: scoreText(result.score),
            prior: scoreText(result.priorScore),
            delta:
              result.delta === null
                ? naLabel
                : `${result.delta > 0 ? "+" : ""}${scoreText(result.delta)}`,
          },
          detail: result.components.length
            ? {
                label: t(`response.${key}`),
                columns: [
                  textColumn("formula", t("widget.colFormula")),
                  textColumn("value", t("widget.colCurrent")),
                ],
                rows: result.components.map((component) => ({
                  key: component.key,
                  cells: {
                    formula: `${component.weight} × ${component.key}`,
                    value:
                      component.value === null ||
                      component.contribution === null
                        ? naLabel
                        : `${scoreText(component.value)} → ${scoreText(component.contribution)}`,
                  },
                })),
              }
            : undefined,
        };
      }),
      filteredTotal: risks.length,
      nextCursor: null,
      ...context({
        range,
        note: `${t("widget.riskDraftBadge")} · ${riskScores.disclaimer}`,
      }),
    },
    financialLiquidity: table(liquidityRows),
    financialProfitability: table(profitabilityRows),
    financialDebt: table(debtRows),
    financialEfficiency: table(efficiencyRows),
  };
}
