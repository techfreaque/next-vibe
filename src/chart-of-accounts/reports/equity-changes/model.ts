import { AccountSubtype, AccountType } from "../../enum";
import { encodeJournalCsv } from "../journal-export/csv";
import {
  formatCsvAmount,
  type ReportCsvResult,
  slugifyReportCompany,
} from "../report-csv";

const UNITS_PER_MAJOR = 10_000;
const ZERO = BigInt(0);

export type EquityColumn =
  | "shareCapital"
  | "reserves"
  | "retainedEarnings"
  | "currentPeriodResult";

export type EquityMatrixRowKey =
  | "openingBalance"
  | "netIncome"
  | "capitalContributions"
  | "dividendsDistributions"
  | "priorPeriodAndReserves"
  | "closingBalance";

export interface EquityAccountInput {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  /** Net debit (debit - credit) before `from` (including annual opening on `from`), in 1/10,000 units. */
  openingUnits: bigint;
  /** Net debit (debit - credit) through `to`, in 1/10,000 units. */
  closingUnits: bigint;
  /** Net debit (debit - credit) during `[from, to]` excluding period close & annual opening, in 1/10,000 units. */
  periodDebitUnits: bigint;
  /** Net debit during `[from, to]` from entries touching at least one non-equity account. */
  externalPeriodDebitUnits?: bigint;
  /** Net debit during `[from, to]` from entries whose lines are all EQUITY accounts. */
  internalPeriodDebitUnits?: bigint;
}

export interface EquityMatrixRow {
  rowKey: EquityMatrixRowKey;
  shareCapital: number;
  reserves: number;
  retainedEarnings: number;
  currentPeriodResult: number;
  total: number;
}

export interface EquityAccountLine {
  accountId: string;
  code: string;
  name: string;
  subtype: string;
  column: EquityColumn;
  openingBalance: number;
  additions: number;
  reductions: number;
  transfers: number;
  periodChange: number;
  closingBalance: number;
}

export interface EquityChangesComputation {
  openingEquity: number;
  closingEquity: number;
  computedClosingEquity: number;
  netChangeInEquity: number;
  netIncome: number;
  totalRevenue: number;
  totalExpenses: number;
  capitalMovements: number;
  capitalContributions: number;
  capitalReductions: number;
  dividendsDistributions: number;
  retainedEarningsMovements: number;
  reserveMovements: number;
  priorPeriodAndReserveAdjustments: number;
  difference: number;
  reconciles: boolean;
  matrix: EquityMatrixRow[];
  accounts: EquityAccountLine[];
}

function unitsToNumber(units: bigint): number {
  return Number(units) / UNITS_PER_MAJOR;
}

export function classifyEquityColumn(subtype: string): EquityColumn {
  if (subtype === AccountSubtype.SHARE_CAPITAL) {
    return "shareCapital";
  }
  if (subtype === AccountSubtype.RETAINED_EARNINGS) {
    return "retainedEarnings";
  }
  return "reserves";
}

function makeMatrixRow(
  rowKey: EquityMatrixRowKey,
  shareCapital: bigint,
  reserves: bigint,
  retainedEarnings: bigint,
  currentPeriodResult: bigint,
): EquityMatrixRow {
  const total =
    shareCapital + reserves + retainedEarnings + currentPeriodResult;
  return {
    rowKey,
    shareCapital: unitsToNumber(shareCapital),
    reserves: unitsToNumber(reserves),
    retainedEarnings: unitsToNumber(retainedEarnings),
    currentPeriodResult: unitsToNumber(currentPeriodResult),
    total: unitsToNumber(total),
  };
}

/**
 * Compute the Statement of Changes in Equity using exact 1/10,000 BigInt ledger units.
 *
 * Reconciliation identity:
 *   openingEquity + capitalMovements + retainedEarningsMovements + reserveMovements + netIncome === closingEquity
 *
 * Matches Balance Sheet `totalEquity` (EQUITY accounts + unclosed REVENUE/EXPENSE) to the exact ledger unit.
 */
export function computeEquityChanges(
  accounts: readonly EquityAccountInput[],
): EquityChangesComputation {
  const sorted = [...accounts].toSorted((a, b) => a.code.localeCompare(b.code));

  let openShareCapital = ZERO;
  let openReserves = ZERO;
  let openRetained = ZERO;
  let openUnclosed = ZERO;

  let closeShareCapital = ZERO;
  let closeReserves = ZERO;
  let closeRetained = ZERO;
  let closeUnclosed = ZERO;

  let totalRevenueUnits = ZERO;
  let totalExpensesUnits = ZERO;

  let capitalMovementsUnits = ZERO;
  let capitalContributionsUnits = ZERO;
  let capitalReductionsUnits = ZERO;
  let retainedEarningsMovementsUnits = ZERO;
  let reserveMovementsUnits = ZERO;
  let dividendsDistributionsUnits = ZERO;

  let matrixCapitalContribShare = ZERO;
  let matrixDividendsRetained = ZERO;
  let matrixPriorShare = ZERO;
  let matrixPriorReserves = ZERO;
  let matrixPriorRetained = ZERO;

  const accountLines: EquityAccountLine[] = [];

  for (const account of sorted) {
    if (
      account.type === AccountType.REVENUE ||
      account.type === AccountType.EXPENSE
    ) {
      openUnclosed += -account.openingUnits;
      closeUnclosed += -account.closingUnits;
      if (account.type === AccountType.REVENUE) {
        totalRevenueUnits += -account.periodDebitUnits;
      } else {
        totalExpensesUnits += account.periodDebitUnits;
      }
      continue;
    }

    if (account.type !== AccountType.EQUITY) {
      continue;
    }

    const column = classifyEquityColumn(account.subtype);
    const opening = -account.openingUnits;
    const closing = -account.closingUnits;
    const periodMovement = -account.periodDebitUnits;
    const externalMovement = -(
      account.externalPeriodDebitUnits ?? account.periodDebitUnits
    );
    const internalMovement = -(account.internalPeriodDebitUnits ?? ZERO);
    const yearEndTransfer = closing - opening - periodMovement;

    switch (column) {
      case "shareCapital":
        openShareCapital += opening;
        closeShareCapital += closing;
        capitalMovementsUnits += periodMovement;
        if (externalMovement > ZERO) {
          capitalContributionsUnits += externalMovement;
        } else if (externalMovement < ZERO) {
          capitalReductionsUnits += externalMovement;
        }
        matrixCapitalContribShare += externalMovement;
        matrixPriorShare += internalMovement + yearEndTransfer;
        break;
      case "retainedEarnings":
        openRetained += opening;
        closeRetained += closing;
        retainedEarningsMovementsUnits += periodMovement;
        if (externalMovement < ZERO) {
          dividendsDistributionsUnits += externalMovement;
          matrixDividendsRetained += externalMovement;
          matrixPriorRetained += internalMovement + yearEndTransfer;
        } else {
          matrixPriorRetained +=
            externalMovement + internalMovement + yearEndTransfer;
        }
        break;
      case "reserves":
        openReserves += opening;
        closeReserves += closing;
        reserveMovementsUnits += periodMovement;
        matrixPriorReserves += periodMovement + yearEndTransfer;
        break;
    }

    if (
      opening !== ZERO ||
      closing !== ZERO ||
      periodMovement !== ZERO ||
      yearEndTransfer !== ZERO
    ) {
      accountLines.push({
        accountId: account.accountId,
        code: account.code,
        name: account.name,
        subtype: account.subtype,
        column,
        openingBalance: unitsToNumber(opening),
        additions: unitsToNumber(
          externalMovement > ZERO ? externalMovement : ZERO,
        ),
        reductions: unitsToNumber(
          externalMovement < ZERO ? externalMovement : ZERO,
        ),
        transfers: unitsToNumber(internalMovement + yearEndTransfer),
        periodChange: unitsToNumber(closing - opening),
        closingBalance: unitsToNumber(closing),
      });
    }
  }

  const netIncomeUnits = totalRevenueUnits - totalExpensesUnits;
  const unclosedTransferUnits = closeUnclosed - openUnclosed - netIncomeUnits;

  const openingEquityUnits =
    openShareCapital + openReserves + openRetained + openUnclosed;
  const closingEquityUnits =
    closeShareCapital + closeReserves + closeRetained + closeUnclosed;
  const computedClosingEquityUnits =
    openingEquityUnits +
    capitalMovementsUnits +
    retainedEarningsMovementsUnits +
    reserveMovementsUnits +
    netIncomeUnits;
  const differenceUnits = closingEquityUnits - computedClosingEquityUnits;

  const priorPeriodTotalUnits =
    matrixPriorShare +
    matrixPriorReserves +
    matrixPriorRetained +
    unclosedTransferUnits;

  const matrix: EquityMatrixRow[] = [
    makeMatrixRow(
      "openingBalance",
      openShareCapital,
      openReserves,
      openRetained,
      openUnclosed,
    ),
    makeMatrixRow("netIncome", ZERO, ZERO, ZERO, netIncomeUnits),
    makeMatrixRow(
      "capitalContributions",
      matrixCapitalContribShare,
      ZERO,
      ZERO,
      ZERO,
    ),
    makeMatrixRow(
      "dividendsDistributions",
      ZERO,
      ZERO,
      matrixDividendsRetained,
      ZERO,
    ),
    makeMatrixRow(
      "priorPeriodAndReserves",
      matrixPriorShare,
      matrixPriorReserves,
      matrixPriorRetained,
      unclosedTransferUnits,
    ),
    makeMatrixRow(
      "closingBalance",
      closeShareCapital,
      closeReserves,
      closeRetained,
      closeUnclosed,
    ),
  ];

  return {
    openingEquity: unitsToNumber(openingEquityUnits),
    closingEquity: unitsToNumber(closingEquityUnits),
    computedClosingEquity: unitsToNumber(computedClosingEquityUnits),
    netChangeInEquity: unitsToNumber(closingEquityUnits - openingEquityUnits),
    netIncome: unitsToNumber(netIncomeUnits),
    totalRevenue: unitsToNumber(totalRevenueUnits),
    totalExpenses: unitsToNumber(totalExpensesUnits),
    capitalMovements: unitsToNumber(capitalMovementsUnits),
    capitalContributions: unitsToNumber(capitalContributionsUnits),
    capitalReductions: unitsToNumber(capitalReductionsUnits),
    dividendsDistributions: unitsToNumber(dividendsDistributionsUnits),
    retainedEarningsMovements: unitsToNumber(retainedEarningsMovementsUnits),
    reserveMovements: unitsToNumber(reserveMovementsUnits),
    priorPeriodAndReserveAdjustments: unitsToNumber(priorPeriodTotalUnits),
    difference: unitsToNumber(differenceUnits),
    reconciles: differenceUnits === ZERO,
    matrix,
    accounts: accountLines,
  };
}

function currencySlug(currency: string): string {
  const cleaned = currency
    .trim()
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "");
  return cleaned || "cur";
}

export function buildEquityChangesCsv(params: {
  companyName?: string | null;
  fromDate: string;
  toDate: string;
  currency: string;
  headers: {
    company: string;
    from: string;
    to: string;
    currency: string;
    row: string;
    shareCapital: string;
    reserves: string;
    retainedEarnings: string;
    currentPeriodResult: string;
    total: string;
  };
  rowLabels: Record<EquityMatrixRowKey, string>;
  report: Pick<EquityChangesComputation, "matrix">;
}): ReportCsvResult | null {
  const company = params.companyName ?? "";
  const rows = params.report.matrix.map((row) => [
    { value: company },
    { value: params.fromDate },
    { value: params.toDate },
    { value: params.currency },
    { value: params.rowLabels[row.rowKey] },
    { value: formatCsvAmount(row.shareCapital), numeric: true },
    { value: formatCsvAmount(row.reserves), numeric: true },
    { value: formatCsvAmount(row.retainedEarnings), numeric: true },
    { value: formatCsvAmount(row.currentPeriodResult), numeric: true },
    { value: formatCsvAmount(row.total), numeric: true },
  ]);

  const content = encodeJournalCsv(
    [
      params.headers.company,
      params.headers.from,
      params.headers.to,
      params.headers.currency,
      params.headers.row,
      params.headers.shareCapital,
      params.headers.reserves,
      params.headers.retainedEarnings,
      params.headers.currentPeriodResult,
      params.headers.total,
    ],
    rows,
  );
  if (!content) {
    return null;
  }
  return {
    filename: `equity-changes-${slugifyReportCompany(params.companyName)}-${currencySlug(params.currency)}-${params.fromDate}-to-${params.toDate}.csv`,
    content,
  };
}
