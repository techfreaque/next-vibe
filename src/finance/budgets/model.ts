/**
 * Finance Budgets — Pure Deterministic Budget-vs-Actuals Variance & CSV Model
 *
 * Uses exact integer cent arithmetic (`actual - budget`) with clear revenue vs.
 * expense favorability semantics and over-budget / under-target alert flags.
 */

import { AccountType } from "@/chart-of-accounts/enum";
import { encodeJournalCsv } from "@/chart-of-accounts/reports/journal-export/csv";
import {
  formatCsvAmount,
  type ReportCsvResult,
  slugifyReportCompany,
} from "@/chart-of-accounts/reports/report-csv";

import type { BudgetAccountType } from "./enum";

const ZERO = BigInt(0);
const HUNDRED = BigInt(100);
const FIFTY = BigInt(50);

/** Converts 1/10,000 ledger units (BigInt) into exact integer cents (half away from zero). */
export function ledgerUnitsToCents(units: bigint): number {
  if (units >= ZERO) {
    return Number((units + FIFTY) / HUNDRED);
  }
  return -Number((-units + FIFTY) / HUNDRED);
}

/** Converts a major-unit currency amount (up to 2 decimals) to integer cents. */
export function amountToCents(amount: number): number {
  return Math.round(amount * 100);
}

export function centsToMajor(cents: number): number {
  return Math.round(cents) / 100;
}

/**
 * Computes exact variance percentage `(variance / |budget|) * 100` rounded to 2 decimals.
 * Returns `null` when budget is 0 to avoid division by zero.
 */
export function computeVariancePercent(
  varianceCents: number,
  budgetCents: number,
): number | null {
  if (budgetCents === 0) {
    return null;
  }
  return Math.round((varianceCents * 10_000) / Math.abs(budgetCents)) / 100;
}

export function resolveAccountKind(rawType: string): BudgetAccountType {
  return rawType === AccountType.REVENUE || rawType === "REVENUE"
    ? "REVENUE"
    : "EXPENSE";
}

export interface BudgetLineInput {
  accountId: string;
  code: string;
  name: string;
  accountType: string;
  month: number;
  budgetAmount: number;
}

export interface ActualMonthlyAccountInput {
  accountId: string;
  code: string;
  name: string;
  accountType: string;
  month: number;
  /** Signed P&L units (1/10,000): positive = normal revenue credit or expense debit. */
  pnlUnits: bigint;
}

export interface BudgetVarianceLine {
  accountId: string;
  code: string;
  name: string;
  accountType: BudgetAccountType;
  budgetAmount: number;
  actualAmount: number;
  variance: number;
  variancePercent: number | null;
  isFavorable: boolean;
  overBudgetAlert: boolean;
  underTargetAlert: boolean;
}

export interface BudgetVarianceMonthSummary {
  month: number;
  budgetRevenue: number;
  actualRevenue: number;
  budgetExpenses: number;
  actualExpenses: number;
  budgetNetProfit: number;
  actualNetProfit: number;
  netProfitVariance: number;
}

export interface BudgetVarianceComputation {
  totalBudgetRevenue: number;
  totalActualRevenue: number;
  revenueVariance: number;
  revenueVariancePercent: number | null;
  totalBudgetExpenses: number;
  totalActualExpenses: number;
  expenseVariance: number;
  expenseVariancePercent: number | null;
  budgetNetProfit: number;
  actualNetProfit: number;
  netProfitVariance: number;
  netProfitVariancePercent: number | null;
  overBudgetCount: number;
  underTargetCount: number;
  lines: BudgetVarianceLine[];
  monthlyTotals: BudgetVarianceMonthSummary[];
}

interface AccountAccumulator {
  accountId: string;
  code: string;
  name: string;
  accountType: BudgetAccountType;
  budgetCents: number;
  actualUnits: bigint;
}

interface MonthAccumulator {
  budgetRevenueCents: number;
  actualRevenueUnits: bigint;
  budgetExpenseCents: number;
  actualExpenseUnits: bigint;
}

/**
 * Pure deterministic Budget-vs-Actuals variance computation for `[fromMonth..toMonth]`.
 */
export function computeBudgetVariance(params: {
  fromMonth: number;
  toMonth: number;
  budgetLines: readonly BudgetLineInput[];
  actualRows: readonly ActualMonthlyAccountInput[];
}): BudgetVarianceComputation {
  const accounts = new Map<string, AccountAccumulator>();
  const months = new Map<number, MonthAccumulator>();

  for (let m = params.fromMonth; m <= params.toMonth; m += 1) {
    months.set(m, {
      budgetRevenueCents: 0,
      actualRevenueUnits: ZERO,
      budgetExpenseCents: 0,
      actualExpenseUnits: ZERO,
    });
  }

  const ensureAccount = (item: {
    accountId: string;
    code: string;
    name: string;
    accountType: string;
  }): AccountAccumulator => {
    let acc = accounts.get(item.accountId);
    if (!acc) {
      acc = {
        accountId: item.accountId,
        code: item.code,
        name: item.name,
        accountType: resolveAccountKind(item.accountType),
        budgetCents: 0,
        actualUnits: ZERO,
      };
      accounts.set(item.accountId, acc);
    }
    return acc;
  };

  for (const row of params.budgetLines) {
    if (row.month < params.fromMonth || row.month > params.toMonth) {
      continue;
    }
    const acc = ensureAccount(row);
    const cents = amountToCents(row.budgetAmount);
    acc.budgetCents += cents;

    const monthBucket = months.get(row.month);
    if (monthBucket) {
      if (acc.accountType === "REVENUE") {
        monthBucket.budgetRevenueCents += cents;
      } else {
        monthBucket.budgetExpenseCents += cents;
      }
    }
  }

  for (const row of params.actualRows) {
    if (row.month < params.fromMonth || row.month > params.toMonth) {
      continue;
    }
    const acc = ensureAccount(row);
    acc.actualUnits += row.pnlUnits;

    const monthBucket = months.get(row.month);
    if (monthBucket) {
      if (acc.accountType === "REVENUE") {
        monthBucket.actualRevenueUnits += row.pnlUnits;
      } else {
        monthBucket.actualExpenseUnits += row.pnlUnits;
      }
    }
  }

  let totalBudgetRevenueCents = 0;
  let totalActualRevenueCents = 0;
  let totalBudgetExpensesCents = 0;
  let totalActualExpensesCents = 0;
  let overBudgetCount = 0;
  let underTargetCount = 0;

  const lines: BudgetVarianceLine[] = [...accounts.values()]
    .toSorted((a, b) => {
      if (a.accountType !== b.accountType) {
        return a.accountType === "REVENUE" ? -1 : 1;
      }
      return a.code.localeCompare(b.code);
    })
    .map((acc) => {
      const actualCents = ledgerUnitsToCents(acc.actualUnits);
      const varianceCents = actualCents - acc.budgetCents;
      const variancePercent = computeVariancePercent(
        varianceCents,
        acc.budgetCents,
      );
      const isRevenue = acc.accountType === "REVENUE";

      const isFavorable = isRevenue ? varianceCents >= 0 : varianceCents <= 0;
      const overBudgetAlert = !isRevenue && actualCents > acc.budgetCents;
      const underTargetAlert =
        isRevenue && acc.budgetCents > 0 && actualCents < acc.budgetCents;

      if (isRevenue) {
        totalBudgetRevenueCents += acc.budgetCents;
        totalActualRevenueCents += actualCents;
      } else {
        totalBudgetExpensesCents += acc.budgetCents;
        totalActualExpensesCents += actualCents;
      }

      if (overBudgetAlert) {
        overBudgetCount += 1;
      }
      if (underTargetAlert) {
        underTargetCount += 1;
      }

      return {
        accountId: acc.accountId,
        code: acc.code,
        name: acc.name,
        accountType: acc.accountType,
        budgetAmount: centsToMajor(acc.budgetCents),
        actualAmount: centsToMajor(actualCents),
        variance: centsToMajor(varianceCents),
        variancePercent,
        isFavorable,
        overBudgetAlert,
        underTargetAlert,
      };
    });

  const revenueVarianceCents =
    totalActualRevenueCents - totalBudgetRevenueCents;
  const expenseVarianceCents =
    totalActualExpensesCents - totalBudgetExpensesCents;
  const budgetNetProfitCents =
    totalBudgetRevenueCents - totalBudgetExpensesCents;
  const actualNetProfitCents =
    totalActualRevenueCents - totalActualExpensesCents;
  const netProfitVarianceCents = actualNetProfitCents - budgetNetProfitCents;

  const monthlyTotals: BudgetVarianceMonthSummary[] = [];
  for (let m = params.fromMonth; m <= params.toMonth; m += 1) {
    const bucket = months.get(m);
    const budgetRevCents = bucket?.budgetRevenueCents ?? 0;
    const actualRevCents = bucket
      ? ledgerUnitsToCents(bucket.actualRevenueUnits)
      : 0;
    const budgetExpCents = bucket?.budgetExpenseCents ?? 0;
    const actualExpCents = bucket
      ? ledgerUnitsToCents(bucket.actualExpenseUnits)
      : 0;
    const budgetNetCents = budgetRevCents - budgetExpCents;
    const actualNetCents = actualRevCents - actualExpCents;

    monthlyTotals.push({
      month: m,
      budgetRevenue: centsToMajor(budgetRevCents),
      actualRevenue: centsToMajor(actualRevCents),
      budgetExpenses: centsToMajor(budgetExpCents),
      actualExpenses: centsToMajor(actualExpCents),
      budgetNetProfit: centsToMajor(budgetNetCents),
      actualNetProfit: centsToMajor(actualNetCents),
      netProfitVariance: centsToMajor(actualNetCents - budgetNetCents),
    });
  }

  return {
    totalBudgetRevenue: centsToMajor(totalBudgetRevenueCents),
    totalActualRevenue: centsToMajor(totalActualRevenueCents),
    revenueVariance: centsToMajor(revenueVarianceCents),
    revenueVariancePercent: computeVariancePercent(
      revenueVarianceCents,
      totalBudgetRevenueCents,
    ),
    totalBudgetExpenses: centsToMajor(totalBudgetExpensesCents),
    totalActualExpenses: centsToMajor(totalActualExpensesCents),
    expenseVariance: centsToMajor(expenseVarianceCents),
    expenseVariancePercent: computeVariancePercent(
      expenseVarianceCents,
      totalBudgetExpensesCents,
    ),
    budgetNetProfit: centsToMajor(budgetNetProfitCents),
    actualNetProfit: centsToMajor(actualNetProfitCents),
    netProfitVariance: centsToMajor(netProfitVarianceCents),
    netProfitVariancePercent: computeVariancePercent(
      netProfitVarianceCents,
      budgetNetProfitCents,
    ),
    overBudgetCount,
    underTargetCount,
    lines,
    monthlyTotals,
  };
}

function padTwo(n: number): string {
  return String(n).padStart(2, "0");
}

function formatCsvPercent(pct: number | null): string {
  return pct === null ? "" : pct.toFixed(2);
}

export function buildBudgetDateWindow(
  fiscalYear: number,
  fromMonth: number,
  toMonth: number,
): { fromDate: string; toDate: string } {
  const lastDay = new Date(Date.UTC(fiscalYear, toMonth, 0)).getUTCDate();
  return {
    fromDate: `${fiscalYear}-${padTwo(fromMonth)}-01`,
    toDate: `${fiscalYear}-${padTwo(toMonth)}-${padTwo(lastDay)}`,
  };
}

export function buildBudgetVarianceCsv(params: {
  companyName?: string | null;
  budgetName: string;
  fiscalYear: number;
  fromMonth: number;
  toMonth: number;
  currency: string;
  dimensionLabel?: string | null;
  headers: {
    company: string;
    budget: string;
    fiscalYear: string;
    months: string;
    currency: string;
    dimension: string;
    type: string;
    code: string;
    account: string;
    budgetAmount: string;
    actualAmount: string;
    variance: string;
    variancePercent: string;
    status: string;
  };
  labels: {
    revenue: string;
    expense: string;
    overBudget: string;
    underTarget: string;
    favorable: string;
    unfavorable: string;
    totalRevenue: string;
    totalExpenses: string;
    netProfit: string;
  };
  report: BudgetVarianceComputation;
}): ReportCsvResult | null {
  const company = params.companyName ?? "";
  const monthsRange = `M${String(params.fromMonth).padStart(2, "0")}-M${String(params.toMonth).padStart(2, "0")}`;
  const dimension = params.dimensionLabel ?? "";

  const lineStatus = (line: BudgetVarianceLine): string => {
    if (line.overBudgetAlert) {
      return params.labels.overBudget;
    }
    if (line.underTargetAlert) {
      return params.labels.underTarget;
    }
    return line.isFavorable
      ? params.labels.favorable
      : params.labels.unfavorable;
  };

  const rows = [
    ...params.report.lines.map((line) => [
      { value: company },
      { value: params.budgetName },
      { value: String(params.fiscalYear), numeric: true },
      { value: monthsRange },
      { value: params.currency },
      { value: dimension },
      {
        value:
          line.accountType === "REVENUE"
            ? params.labels.revenue
            : params.labels.expense,
      },
      { value: line.code },
      { value: line.name },
      { value: formatCsvAmount(line.budgetAmount), numeric: true },
      { value: formatCsvAmount(line.actualAmount), numeric: true },
      { value: formatCsvAmount(line.variance), numeric: true },
      { value: formatCsvPercent(line.variancePercent), numeric: true },
      { value: lineStatus(line) },
    ]),
    [
      { value: company },
      { value: params.budgetName },
      { value: String(params.fiscalYear), numeric: true },
      { value: monthsRange },
      { value: params.currency },
      { value: dimension },
      { value: params.labels.revenue },
      { value: "" },
      { value: params.labels.totalRevenue },
      {
        value: formatCsvAmount(params.report.totalBudgetRevenue),
        numeric: true,
      },
      {
        value: formatCsvAmount(params.report.totalActualRevenue),
        numeric: true,
      },
      { value: formatCsvAmount(params.report.revenueVariance), numeric: true },
      {
        value: formatCsvPercent(params.report.revenueVariancePercent),
        numeric: true,
      },
      { value: "" },
    ],
    [
      { value: company },
      { value: params.budgetName },
      { value: String(params.fiscalYear), numeric: true },
      { value: monthsRange },
      { value: params.currency },
      { value: dimension },
      { value: params.labels.expense },
      { value: "" },
      { value: params.labels.totalExpenses },
      {
        value: formatCsvAmount(params.report.totalBudgetExpenses),
        numeric: true,
      },
      {
        value: formatCsvAmount(params.report.totalActualExpenses),
        numeric: true,
      },
      { value: formatCsvAmount(params.report.expenseVariance), numeric: true },
      {
        value: formatCsvPercent(params.report.expenseVariancePercent),
        numeric: true,
      },
      { value: "" },
    ],
    [
      { value: company },
      { value: params.budgetName },
      { value: String(params.fiscalYear), numeric: true },
      { value: monthsRange },
      { value: params.currency },
      { value: dimension },
      { value: "" },
      { value: "" },
      { value: params.labels.netProfit },
      { value: formatCsvAmount(params.report.budgetNetProfit), numeric: true },
      { value: formatCsvAmount(params.report.actualNetProfit), numeric: true },
      {
        value: formatCsvAmount(params.report.netProfitVariance),
        numeric: true,
      },
      {
        value: formatCsvPercent(params.report.netProfitVariancePercent),
        numeric: true,
      },
      { value: "" },
    ],
  ];

  const content = encodeJournalCsv(
    [
      params.headers.company,
      params.headers.budget,
      params.headers.fiscalYear,
      params.headers.months,
      params.headers.currency,
      params.headers.dimension,
      params.headers.type,
      params.headers.code,
      params.headers.account,
      params.headers.budgetAmount,
      params.headers.actualAmount,
      params.headers.variance,
      params.headers.variancePercent,
      params.headers.status,
    ],
    rows,
  );
  if (!content) {
    return null;
  }

  const currencySlug =
    params.currency
      .trim()
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/gu, "") || "cur";
  return {
    filename: `budget-variance-${slugifyReportCompany(params.companyName)}-${params.fiscalYear}-${monthsRange.toLowerCase()}-${currencySlug}.csv`,
    content,
  };
}
