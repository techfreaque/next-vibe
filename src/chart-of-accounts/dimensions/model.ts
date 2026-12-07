/**
 * Accounting Dimensions — Pure Allocation Conservation & Cost Centre P&L Model
 *
 * Client-safe pure math using exact BigInt scaled units (1/10,000 ledger unit)
 * so split allocations and Cost Centre P&L tie out to the exact cent.
 */

import { AccountType, LineType } from "../enum";
import { encodeJournalCsv } from "../reports/journal-export/csv";
import {
  formatCsvAmount,
  type ReportCsvResult,
  slugifyReportCompany,
} from "../reports/report-csv";
import { journalAmountUnits } from "../shared/journal-validation";
import type { DimensionType } from "./enum";

const ZERO = BigInt(0);
const UNIT_SCALE = BigInt(10_000);
const HUNDRED_PCT_UNITS = BigInt(1_000_000); // 100.0000% at 1/10,000 precision
const CENT_UNITS = BigInt(100); // 0.01 in 1/10,000 ledger units
const HALF_MILLION = BigInt(500_000);

export interface AllocationInputRow {
  dimensionId: string;
  amount?: number;
  percentage?: number;
}

export interface ResolvedAllocationRow {
  dimensionId: string;
  amount: number;
  amountUnits: bigint;
  percentage: number;
  percentageUnits: bigint;
}

export type AllocationValidationErrorCode =
  | "empty"
  | "duplicateDimension"
  | "invalidLineAmount"
  | "invalidAmount"
  | "invalidPercentage"
  | "mixedInputMode"
  | "amountMismatch"
  | "percentageMismatch"
  | "amountPercentageInconsistent";

export type ResolveAllocationsResult =
  | { ok: true; rows: ResolvedAllocationRow[] }
  | { ok: false; code: AllocationValidationErrorCode };

function toPercentageUnits(value: number): bigint | null {
  const scaled = Math.round(value * 10_000);
  if (
    !Number.isSafeInteger(scaled) ||
    scaled <= 0 ||
    scaled > 1_000_000 ||
    scaled / 10_000 !== value
  ) {
    return null;
  }
  return BigInt(scaled);
}

function roundDiv(numerator: bigint, denominator: bigint): bigint {
  if (denominator <= ZERO) {
    return ZERO;
  }
  const half = denominator / BigInt(2);
  if (numerator >= ZERO) {
    return (numerator + half) / denominator;
  }
  return -((-numerator + half) / denominator);
}

function absBigInt(value: bigint): bigint {
  return value < ZERO ? -value : value;
}

/**
 * Validates and resolves split allocations for a single journal entry line.
 * Enforces exact conservation: sum(amount) === lineAmount and sum(percentage) === 100%.
 */
export function resolveLineAllocations(
  lineAmount: number,
  inputs: readonly AllocationInputRow[],
): ResolveAllocationsResult {
  if (inputs.length === 0) {
    return { ok: false, code: "empty" };
  }

  const lineUnits = journalAmountUnits(lineAmount);
  if (lineUnits === null) {
    return { ok: false, code: "invalidLineAmount" };
  }

  const seen = new Set<string>();
  for (const row of inputs) {
    if (seen.has(row.dimensionId)) {
      return { ok: false, code: "duplicateDimension" };
    }
    seen.add(row.dimensionId);
  }

  const hasAnyAmount = inputs.some((row) => row.amount !== undefined);
  const hasAllAmounts = inputs.every((row) => row.amount !== undefined);
  const hasAnyPct = inputs.some((row) => row.percentage !== undefined);
  const hasAllPcts = inputs.every((row) => row.percentage !== undefined);

  if (
    (hasAnyAmount && !hasAllAmounts) ||
    (hasAnyPct && !hasAllPcts) ||
    (!hasAllAmounts && !hasAllPcts)
  ) {
    return { ok: false, code: "mixedInputMode" };
  }

  // Case 1: Both amounts and percentages supplied -> verify exact conservation on both & consistency
  if (hasAllAmounts && hasAllPcts) {
    const resolved: ResolvedAllocationRow[] = [];
    let sumAmountUnits = ZERO;
    let sumPctUnits = ZERO;

    for (const row of inputs) {
      const amountUnits =
        row.amount !== undefined ? journalAmountUnits(row.amount) : null;
      if (amountUnits === null) {
        return { ok: false, code: "invalidAmount" };
      }
      const pctUnits =
        row.percentage !== undefined ? toPercentageUnits(row.percentage) : null;
      if (pctUnits === null) {
        return { ok: false, code: "invalidPercentage" };
      }

      const expectedUnits = roundDiv(lineUnits * pctUnits, HUNDRED_PCT_UNITS);
      if (absBigInt(amountUnits - expectedUnits) > CENT_UNITS) {
        return { ok: false, code: "amountPercentageInconsistent" };
      }

      sumAmountUnits += amountUnits;
      sumPctUnits += pctUnits;
      resolved.push({
        dimensionId: row.dimensionId,
        amount: Number(amountUnits) / 10_000,
        amountUnits,
        percentage: Number(pctUnits) / 10_000,
        percentageUnits: pctUnits,
      });
    }

    if (sumAmountUnits !== lineUnits) {
      return { ok: false, code: "amountMismatch" };
    }
    if (sumPctUnits !== HUNDRED_PCT_UNITS) {
      return { ok: false, code: "percentageMismatch" };
    }
    return { ok: true, rows: resolved };
  }

  // Case 2: Only amounts supplied -> verify exact amount conservation, derive exact percentages summing to 100%
  if (hasAllAmounts) {
    const amountUnitsList: bigint[] = [];
    let sumAmountUnits = ZERO;

    for (const row of inputs) {
      const amountUnits =
        row.amount !== undefined ? journalAmountUnits(row.amount) : null;
      if (amountUnits === null) {
        return { ok: false, code: "invalidAmount" };
      }
      amountUnitsList.push(amountUnits);
      sumAmountUnits += amountUnits;
    }

    if (sumAmountUnits !== lineUnits) {
      return { ok: false, code: "amountMismatch" };
    }

    const resolved: ResolvedAllocationRow[] = [];
    let pctAccum = ZERO;
    for (let i = 0; i < inputs.length; i += 1) {
      const row = inputs[i];
      const amountUnits = amountUnitsList[i];
      if (!row || amountUnits === undefined) {
        continue;
      }
      const isLast = i === inputs.length - 1;
      const pctUnits = isLast
        ? HUNDRED_PCT_UNITS - pctAccum
        : roundDiv(amountUnits * HUNDRED_PCT_UNITS, lineUnits);
      if (pctUnits <= ZERO || pctUnits > HUNDRED_PCT_UNITS) {
        return { ok: false, code: "invalidPercentage" };
      }
      pctAccum += pctUnits;
      resolved.push({
        dimensionId: row.dimensionId,
        amount: Number(amountUnits) / 10_000,
        amountUnits,
        percentage: Number(pctUnits) / 10_000,
        percentageUnits: pctUnits,
      });
    }
    return { ok: true, rows: resolved };
  }

  // Case 3: Only percentages supplied -> verify exact 100% conservation, derive exact cent-aligned amounts summing to lineUnits
  const pctUnitsList: bigint[] = [];
  let sumPctUnits = ZERO;
  for (const row of inputs) {
    const pctUnits =
      row.percentage !== undefined ? toPercentageUnits(row.percentage) : null;
    if (pctUnits === null) {
      return { ok: false, code: "invalidPercentage" };
    }
    pctUnitsList.push(pctUnits);
    sumPctUnits += pctUnits;
  }

  if (sumPctUnits !== HUNDRED_PCT_UNITS) {
    return { ok: false, code: "percentageMismatch" };
  }

  const lineCents = roundDiv(lineUnits, CENT_UNITS);
  const resolved: ResolvedAllocationRow[] = [];
  let amountAccum = ZERO;
  for (let i = 0; i < inputs.length; i += 1) {
    const row = inputs[i];
    const pctUnits = pctUnitsList[i];
    if (!row || pctUnits === undefined) {
      continue;
    }
    const isLast = i === inputs.length - 1;
    let amountUnits: bigint;
    if (isLast) {
      amountUnits = lineUnits - amountAccum;
    } else if (lineCents * CENT_UNITS === lineUnits) {
      const itemCents =
        (lineCents * pctUnits + HALF_MILLION) / HUNDRED_PCT_UNITS;
      amountUnits = itemCents * CENT_UNITS;
    } else {
      amountUnits = roundDiv(lineUnits * pctUnits, HUNDRED_PCT_UNITS);
    }
    if (amountUnits <= ZERO) {
      return { ok: false, code: "invalidAmount" };
    }
    amountAccum += amountUnits;
    resolved.push({
      dimensionId: row.dimensionId,
      amount: Number(amountUnits) / 10_000,
      amountUnits,
      percentage: Number(pctUnits) / 10_000,
      percentageUnits: pctUnits,
    });
  }

  return { ok: true, rows: resolved };
}

/**
 * Deterministic safe rule matcher (no regex execution / ReDoS risk).
 */
export function matchesDimensionRule(
  rule: { accountId: string | null; keywordPattern: string | null },
  line: {
    accountId: string;
    entryDescription: string;
    entryMemo: string | null;
    lineDescription: string | null;
  },
): boolean {
  if (rule.accountId !== null && rule.accountId !== line.accountId) {
    return false;
  }
  const keyword = rule.keywordPattern?.trim().toLowerCase() ?? "";
  if (keyword.length > 0) {
    const haystack =
      `${line.entryDescription} ${line.entryMemo ?? ""} ${line.lineDescription ?? ""}`.toLowerCase();
    if (!haystack.includes(keyword)) {
      return false;
    }
  }
  return rule.accountId !== null || keyword.length > 0;
}

export interface DimensionReportLineInput {
  lineId: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  accountType: string;
  lineType: string;
  amount: number;
  functionalAmount: number | null;
}

export interface DimensionReportAllocationInput {
  journalEntryLineId: string;
  dimensionId: string;
  dimensionType: DimensionType;
  dimensionCode: string;
  dimensionName: string;
  isActive: boolean;
  amount: number;
  percentage: number;
}

export interface DimensionReportAccountLine {
  accountId: string;
  code: string;
  name: string;
  type: "REVENUE" | "EXPENSE";
  amount: number;
}

export interface DimensionReportBucket {
  dimensionId: string;
  dimensionType: DimensionType;
  code: string;
  name: string;
  isActive: boolean;
  revenue: number;
  expenses: number;
  netResult: number;
  shareOfRevenuePercent: number | null;
  shareOfExpensesPercent: number | null;
  accounts: DimensionReportAccountLine[];
}

export interface UnallocatedReportBucket {
  revenue: number;
  expenses: number;
  netResult: number;
  shareOfRevenuePercent: number | null;
  shareOfExpensesPercent: number | null;
  accounts: DimensionReportAccountLine[];
}

export interface DimensionReportComputation {
  dimensions: DimensionReportBucket[];
  unallocated: UnallocatedReportBucket;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  reconciles: boolean;
}

interface AccountBucketAcc {
  accountId: string;
  code: string;
  name: string;
  type: "REVENUE" | "EXPENSE";
  units: bigint;
}

interface DimensionAcc {
  dimensionId: string;
  dimensionType: DimensionType;
  code: string;
  name: string;
  isActive: boolean;
  revenueUnits: bigint;
  expenseUnits: bigint;
  accounts: Map<string, AccountBucketAcc>;
}

function unitsToNumber(units: bigint): number {
  return Number(units) / 10_000;
}

function sharePercent(partUnits: bigint, totalUnits: bigint): number | null {
  if (totalUnits === ZERO) {
    return null;
  }
  const scaled = roundDiv(partUnits * BigInt(10_000), absBigInt(totalUnits));
  return Number(scaled) / 100;
}

function addAccountUnits(
  map: Map<string, AccountBucketAcc>,
  accountId: string,
  code: string,
  name: string,
  type: "REVENUE" | "EXPENSE",
  units: bigint,
): void {
  const existing = map.get(accountId);
  if (existing) {
    existing.units += units;
  } else {
    map.set(accountId, { accountId, code, name, type, units });
  }
}

function finalizeAccounts(
  map: Map<string, AccountBucketAcc>,
): DimensionReportAccountLine[] {
  return [...map.values()]
    .filter((item) => item.units !== ZERO)
    .toSorted((a, b) => a.code.localeCompare(b.code))
    .map((item) => ({
      accountId: item.accountId,
      code: item.code,
      name: item.name,
      type: item.type,
      amount: unitsToNumber(item.units),
    }));
}

/**
 * Computes Cost Centre / Dimension P&L with an explicit Unallocated bucket
 * reconciled to exact company P&L ledger units (1/10,000).
 */
export function computeDimensionReport(params: {
  lines: readonly DimensionReportLineInput[];
  allocations: readonly DimensionReportAllocationInput[];
  useFunctionalAmount: boolean;
}): DimensionReportComputation {
  const allocationsByLine = new Map<string, DimensionReportAllocationInput[]>();
  for (const alloc of params.allocations) {
    const list = allocationsByLine.get(alloc.journalEntryLineId);
    if (list) {
      list.push(alloc);
    } else {
      allocationsByLine.set(alloc.journalEntryLineId, [alloc]);
    }
  }

  const dimensionMap = new Map<string, DimensionAcc>();
  const unallocatedAccounts = new Map<string, AccountBucketAcc>();
  let unallocatedRevenueUnits = ZERO;
  let unallocatedExpenseUnits = ZERO;
  let totalRevenueUnits = ZERO;
  let totalExpenseUnits = ZERO;

  for (const line of params.lines) {
    const isRevenue = line.accountType === AccountType.REVENUE;
    const accountKind: "REVENUE" | "EXPENSE" = isRevenue
      ? "REVENUE"
      : "EXPENSE";
    const effectiveRaw = params.useFunctionalAmount
      ? (line.functionalAmount ?? line.amount)
      : line.amount;
    const rawUnits = BigInt(Math.round(effectiveRaw * 10_000));
    const debitSigned = line.lineType === LineType.DEBIT ? rawUnits : -rawUnits;
    const pnlUnits = isRevenue ? -debitSigned : debitSigned;

    if (isRevenue) {
      totalRevenueUnits += pnlUnits;
    } else {
      totalExpenseUnits += pnlUnits;
    }

    const lineAllocs = allocationsByLine.get(line.lineId) ?? [];
    if (lineAllocs.length === 0) {
      if (isRevenue) {
        unallocatedRevenueUnits += pnlUnits;
      } else {
        unallocatedExpenseUnits += pnlUnits;
      }
      addAccountUnits(
        unallocatedAccounts,
        line.accountId,
        line.accountCode,
        line.accountName,
        accountKind,
        pnlUnits,
      );
      continue;
    }

    const totalPctUnits = lineAllocs.reduce(
      (acc, item) => acc + BigInt(Math.round(item.percentage * 10_000)),
      ZERO,
    );
    const fullAllocation = totalPctUnits === HUNDRED_PCT_UNITS;
    const sign = pnlUnits < ZERO ? BigInt(-1) : BigInt(1);
    const absLineUnits = absBigInt(pnlUnits);

    let allocatedAbsUnits = ZERO;
    for (let i = 0; i < lineAllocs.length; i += 1) {
      const alloc = lineAllocs[i];
      if (!alloc) {
        continue;
      }
      const isLast = i === lineAllocs.length - 1;
      let portionAbs: bigint;
      if (!params.useFunctionalAmount) {
        portionAbs = BigInt(Math.round(alloc.amount * 10_000));
      } else if (fullAllocation && isLast) {
        portionAbs = absLineUnits - allocatedAbsUnits;
      } else {
        const pctUnits = BigInt(Math.round(alloc.percentage * 10_000));
        portionAbs = roundDiv(absLineUnits * pctUnits, HUNDRED_PCT_UNITS);
      }
      allocatedAbsUnits += portionAbs;
      const portionSigned = sign * portionAbs;

      let bucket = dimensionMap.get(alloc.dimensionId);
      if (!bucket) {
        bucket = {
          dimensionId: alloc.dimensionId,
          dimensionType: alloc.dimensionType,
          code: alloc.dimensionCode,
          name: alloc.dimensionName,
          isActive: alloc.isActive,
          revenueUnits: ZERO,
          expenseUnits: ZERO,
          accounts: new Map<string, AccountBucketAcc>(),
        };
        dimensionMap.set(alloc.dimensionId, bucket);
      }

      if (isRevenue) {
        bucket.revenueUnits += portionSigned;
      } else {
        bucket.expenseUnits += portionSigned;
      }
      addAccountUnits(
        bucket.accounts,
        line.accountId,
        line.accountCode,
        line.accountName,
        accountKind,
        portionSigned,
      );
    }

    const remainderSigned = pnlUnits - sign * allocatedAbsUnits;
    if (remainderSigned !== ZERO) {
      if (isRevenue) {
        unallocatedRevenueUnits += remainderSigned;
      } else {
        unallocatedExpenseUnits += remainderSigned;
      }
      addAccountUnits(
        unallocatedAccounts,
        line.accountId,
        line.accountCode,
        line.accountName,
        accountKind,
        remainderSigned,
      );
    }
  }

  let checkRevenueUnits = unallocatedRevenueUnits;
  let checkExpenseUnits = unallocatedExpenseUnits;

  const dimensions: DimensionReportBucket[] = [...dimensionMap.values()]
    .toSorted(
      (a, b) =>
        a.dimensionType.localeCompare(b.dimensionType) ||
        a.code.localeCompare(b.code),
    )
    .map((bucket) => {
      checkRevenueUnits += bucket.revenueUnits;
      checkExpenseUnits += bucket.expenseUnits;
      return {
        dimensionId: bucket.dimensionId,
        dimensionType: bucket.dimensionType,
        code: bucket.code,
        name: bucket.name,
        isActive: bucket.isActive,
        revenue: unitsToNumber(bucket.revenueUnits),
        expenses: unitsToNumber(bucket.expenseUnits),
        netResult: unitsToNumber(bucket.revenueUnits - bucket.expenseUnits),
        shareOfRevenuePercent: sharePercent(
          bucket.revenueUnits,
          totalRevenueUnits,
        ),
        shareOfExpensesPercent: sharePercent(
          bucket.expenseUnits,
          totalExpenseUnits,
        ),
        accounts: finalizeAccounts(bucket.accounts),
      };
    });

  const unallocated: UnallocatedReportBucket = {
    revenue: unitsToNumber(unallocatedRevenueUnits),
    expenses: unitsToNumber(unallocatedExpenseUnits),
    netResult: unitsToNumber(unallocatedRevenueUnits - unallocatedExpenseUnits),
    shareOfRevenuePercent: sharePercent(
      unallocatedRevenueUnits,
      totalRevenueUnits,
    ),
    shareOfExpensesPercent: sharePercent(
      unallocatedExpenseUnits,
      totalExpenseUnits,
    ),
    accounts: finalizeAccounts(unallocatedAccounts),
  };

  const reconciles =
    checkRevenueUnits === totalRevenueUnits &&
    checkExpenseUnits === totalExpenseUnits;

  return {
    dimensions,
    unallocated,
    totalRevenue: unitsToNumber(totalRevenueUnits),
    totalExpenses: unitsToNumber(totalExpenseUnits),
    netProfit: unitsToNumber(totalRevenueUnits - totalExpenseUnits),
    reconciles,
  };
}

export function buildDimensionReportCsv(params: {
  companyName?: string | null;
  fromDate: string;
  toDate: string;
  currency: string;
  headers: {
    company: string;
    from: string;
    to: string;
    currency: string;
    dimensionType: string;
    code: string;
    name: string;
    revenue: string;
    expenses: string;
    netResult: string;
  };
  unallocatedLabel: string;
  totalLabel: string;
  report: DimensionReportComputation;
}): ReportCsvResult | null {
  const company = params.companyName ?? "";
  const rows = [
    ...params.report.dimensions.map((dim) => [
      { value: company },
      { value: params.fromDate },
      { value: params.toDate },
      { value: params.currency },
      { value: dim.dimensionType },
      { value: dim.code },
      { value: dim.name },
      { value: formatCsvAmount(dim.revenue), numeric: true },
      { value: formatCsvAmount(dim.expenses), numeric: true },
      { value: formatCsvAmount(dim.netResult), numeric: true },
    ]),
    [
      { value: company },
      { value: params.fromDate },
      { value: params.toDate },
      { value: params.currency },
      { value: "" },
      { value: "" },
      { value: params.unallocatedLabel },
      {
        value: formatCsvAmount(params.report.unallocated.revenue),
        numeric: true,
      },
      {
        value: formatCsvAmount(params.report.unallocated.expenses),
        numeric: true,
      },
      {
        value: formatCsvAmount(params.report.unallocated.netResult),
        numeric: true,
      },
    ],
    [
      { value: company },
      { value: params.fromDate },
      { value: params.toDate },
      { value: params.currency },
      { value: "" },
      { value: "" },
      { value: params.totalLabel },
      { value: formatCsvAmount(params.report.totalRevenue), numeric: true },
      { value: formatCsvAmount(params.report.totalExpenses), numeric: true },
      { value: formatCsvAmount(params.report.netProfit), numeric: true },
    ],
  ];

  const content = encodeJournalCsv(
    [
      params.headers.company,
      params.headers.from,
      params.headers.to,
      params.headers.currency,
      params.headers.dimensionType,
      params.headers.code,
      params.headers.name,
      params.headers.revenue,
      params.headers.expenses,
      params.headers.netResult,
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
    filename: `dimension-pnl-${slugifyReportCompany(params.companyName)}-${currencySlug}-${params.fromDate}-to-${params.toDate}.csv`,
    content,
  };
}

export { UNIT_SCALE };
