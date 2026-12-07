import { AccountSubtype, AccountType } from "../../enum";
import { encodeJournalCsv } from "../journal-export/csv";
import {
  formatCsvAmount,
  type ReportCsvResult,
  slugifyReportCompany,
} from "../report-csv";

const UNITS_PER_MAJOR = 10_000;
const ZERO = BigInt(0);

const ACCUMULATED_DEPRECIATION_NAME =
  /accumulated\s+(?:depr|amort)|accum\.?\s+(?:depr|amort)|oprávk|kumulierte\s+abschreib|wertberichtigung|umorzeni|amortissements?\s+cumul|fondo\s+ammort|depreciaci[oó]n\s+acumulad|deprecia[cç][aã]o\s+acumulad|akumulasi\s+penyusutan/iu;
const SK_ACCUMULATED_DEPRECIATION_CODE = /^0[78]\d(?:[./-]?\d+)?$/u;

export type CashFlowBucket =
  | "cash"
  | "netIncome"
  | "operatingNonCash"
  | "operatingWorkingCapital"
  | "investing"
  | "financing"
  | "unclassified";

export interface CashFlowAccountInput {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  /** Net debit (debit - credit) before `from`, in 1/10,000 ledger units. */
  openingUnits: bigint;
  /** Net debit (debit - credit) through `to`, in 1/10,000 ledger units. */
  closingUnits: bigint;
  /** Net debit (debit - credit) during `[from, to]` excluding annual close/opening, in 1/10,000 ledger units. */
  periodDebitUnits: bigint;
}

export interface CashFlowLine {
  accountId: string;
  code: string;
  name: string;
  subtype: string;
  amount: number;
  openingBalance: number;
  closingBalance: number;
}

export interface IndirectCashFlowComputation {
  openingCash: number;
  closingCash: number;
  netChangeInCash: number;
  netIncome: number;
  totalRevenue: number;
  totalExpenses: number;
  operatingNonCash: CashFlowLine[];
  totalNonCashAdjustments: number;
  operatingWorkingCapital: CashFlowLine[];
  totalWorkingCapitalChanges: number;
  operatingCashFlow: number;
  investing: CashFlowLine[];
  investingCashFlow: number;
  financing: CashFlowLine[];
  financingCashFlow: number;
  unclassified: CashFlowLine[];
  unclassifiedCashFlow: number;
  cashSummary: CashFlowLine[];
  computedClosingCash: number;
  difference: number;
  reconciles: boolean;
}

const CASH_SUBTYPES = new Set<string>([
  AccountSubtype.CASH,
  AccountSubtype.BANK,
]);

const OPERATING_ASSET_SUBTYPES = new Set<string>([
  AccountSubtype.CURRENT_ASSET,
  AccountSubtype.ACCOUNTS_RECEIVABLE,
  AccountSubtype.INVENTORY,
  AccountSubtype.PREPAID,
  AccountSubtype.VAT_RECEIVABLE,
  AccountSubtype.SUPPLIER_ADVANCE,
]);

const OPERATING_LIABILITY_SUBTYPES = new Set<string>([
  AccountSubtype.ACCOUNTS_PAYABLE,
  AccountSubtype.VAT_PAYABLE,
  AccountSubtype.ACCRUED_LIABILITY,
  AccountSubtype.CUSTOMER_ADVANCE,
  AccountSubtype.EMPLOYEE_PAYABLE,
]);

const FINANCING_LIABILITY_SUBTYPES = new Set<string>([
  AccountSubtype.SHORT_TERM_DEBT,
  AccountSubtype.LONG_TERM_DEBT,
]);

const FINANCING_EQUITY_SUBTYPES = new Set<string>([
  AccountSubtype.SHARE_CAPITAL,
  AccountSubtype.RETAINED_EARNINGS,
]);

function unitsToNumber(units: bigint): number {
  return Number(units) / UNITS_PER_MAJOR;
}

function normalSignUnits(type: string, debitUnits: bigint): bigint {
  return type === AccountType.ASSET ? debitUnits : -debitUnits;
}

export function isAccumulatedDepreciationAccount(account: {
  code: string;
  name: string;
  type: string;
  subtype: string;
  openingUnits: bigint;
  closingUnits: bigint;
}): boolean {
  if (
    account.type !== AccountType.ASSET ||
    account.subtype !== AccountSubtype.FIXED_ASSET
  ) {
    return false;
  }
  const hasContraBalance =
    account.openingUnits <= ZERO &&
    account.closingUnits <= ZERO &&
    (account.openingUnits < ZERO || account.closingUnits < ZERO);
  if (hasContraBalance) {
    return true;
  }
  return (
    account.closingUnits <= ZERO &&
    (ACCUMULATED_DEPRECIATION_NAME.test(account.name) ||
      SK_ACCUMULATED_DEPRECIATION_CODE.test(account.code))
  );
}

/**
 * Classify a general ledger account into its indirect-method cash flow bucket
 * purely from AccountType & AccountSubtype (with contra-asset detection for
 * accumulated depreciation under FIXED_ASSET).
 */
export function classifyCashFlowAccount(
  account: Pick<
    CashFlowAccountInput,
    "code" | "name" | "type" | "subtype" | "openingUnits" | "closingUnits"
  >,
): CashFlowBucket {
  if (
    account.type === AccountType.REVENUE ||
    account.type === AccountType.EXPENSE
  ) {
    return "netIncome";
  }

  if (account.type === AccountType.ASSET) {
    if (CASH_SUBTYPES.has(account.subtype)) {
      return "cash";
    }
    if (account.subtype === AccountSubtype.FIXED_ASSET) {
      return isAccumulatedDepreciationAccount(account)
        ? "operatingNonCash"
        : "investing";
    }
    if (OPERATING_ASSET_SUBTYPES.has(account.subtype)) {
      return "operatingWorkingCapital";
    }
    return "unclassified";
  }

  if (account.type === AccountType.LIABILITY) {
    if (OPERATING_LIABILITY_SUBTYPES.has(account.subtype)) {
      return "operatingWorkingCapital";
    }
    if (FINANCING_LIABILITY_SUBTYPES.has(account.subtype)) {
      return "financing";
    }
    return "unclassified";
  }

  if (account.type === AccountType.EQUITY) {
    if (FINANCING_EQUITY_SUBTYPES.has(account.subtype)) {
      return "financing";
    }
    return "unclassified";
  }

  return "unclassified";
}

/**
 * Compute the indirect-method Cash Flow Statement using exact 1/10,000 BigInt ledger units.
 *
 * Double-entry identity:
 *   For every balanced posted journal entry, sum(debit - credit) === 0 across all accounts.
 *   Therefore:
 *     delta(Cash) = sum_{cash} periodDebitUnits
 *                 = -sum_{non-cash} periodDebitUnits
 *                 = NetIncome
 *                   + NonCashAdjustments (e.g. Accumulated Depreciation)
 *                   + WorkingCapitalChanges
 *                   + InvestingCashFlow
 *                   + FinancingCashFlow
 *                   + UnclassifiedCashFlow
 */
export function computeIndirectCashFlow(
  accounts: readonly CashFlowAccountInput[],
): IndirectCashFlowComputation {
  const sorted = [...accounts].toSorted((a, b) => a.code.localeCompare(b.code));

  let openingCashUnits = ZERO;
  let closingCashUnits = ZERO;
  let totalRevenueUnits = ZERO;
  let totalExpensesUnits = ZERO;
  let totalNonCashUnits = ZERO;
  let totalWorkingCapitalUnits = ZERO;
  let investingUnits = ZERO;
  let financingUnits = ZERO;
  let unclassifiedUnits = ZERO;

  const operatingNonCash: CashFlowLine[] = [];
  const operatingWorkingCapital: CashFlowLine[] = [];
  const investing: CashFlowLine[] = [];
  const financing: CashFlowLine[] = [];
  const unclassified: CashFlowLine[] = [];
  const cashSummary: CashFlowLine[] = [];

  for (const account of sorted) {
    const bucket = classifyCashFlowAccount(account);

    if (bucket === "netIncome") {
      if (account.type === AccountType.REVENUE) {
        totalRevenueUnits += -account.periodDebitUnits;
      } else {
        totalExpensesUnits += account.periodDebitUnits;
      }
      continue;
    }

    if (bucket === "cash") {
      openingCashUnits += account.openingUnits;
      closingCashUnits += account.closingUnits;
      if (
        account.openingUnits !== ZERO ||
        account.closingUnits !== ZERO ||
        account.periodDebitUnits !== ZERO
      ) {
        const netDeltaUnits = account.closingUnits - account.openingUnits;
        cashSummary.push({
          accountId: account.accountId,
          code: account.code,
          name: account.name,
          subtype: account.subtype,
          amount: unitsToNumber(netDeltaUnits),
          openingBalance: unitsToNumber(account.openingUnits),
          closingBalance: unitsToNumber(account.closingUnits),
        });
      }
      continue;
    }

    if (account.periodDebitUnits === ZERO) {
      continue;
    }

    // For every non-cash balance sheet account, cash effect is credits minus debits (-periodDebitUnits):
    // - Asset increase (+debit) => cash outflow (-amount)
    // - Contra-asset increase (-debit / credit) => non-cash add-back (+amount)
    // - Liability / Equity increase (-debit / credit) => cash inflow (+amount)
    const cashEffectUnits = -account.periodDebitUnits;
    const line: CashFlowLine = {
      accountId: account.accountId,
      code: account.code,
      name: account.name,
      subtype: account.subtype,
      amount: unitsToNumber(cashEffectUnits),
      openingBalance: unitsToNumber(
        normalSignUnits(account.type, account.openingUnits),
      ),
      closingBalance: unitsToNumber(
        normalSignUnits(account.type, account.closingUnits),
      ),
    };

    switch (bucket) {
      case "operatingNonCash":
        totalNonCashUnits += cashEffectUnits;
        operatingNonCash.push(line);
        break;
      case "operatingWorkingCapital":
        totalWorkingCapitalUnits += cashEffectUnits;
        operatingWorkingCapital.push(line);
        break;
      case "investing":
        investingUnits += cashEffectUnits;
        investing.push(line);
        break;
      case "financing":
        financingUnits += cashEffectUnits;
        financing.push(line);
        break;
      case "unclassified":
        unclassifiedUnits += cashEffectUnits;
        unclassified.push(line);
        break;
    }
  }

  const netIncomeUnits = totalRevenueUnits - totalExpensesUnits;
  const operatingCashFlowUnits =
    netIncomeUnits + totalNonCashUnits + totalWorkingCapitalUnits;
  const netChangeInCashUnits = closingCashUnits - openingCashUnits;
  const computedClosingCashUnits =
    openingCashUnits +
    operatingCashFlowUnits +
    investingUnits +
    financingUnits +
    unclassifiedUnits;
  const differenceUnits = closingCashUnits - computedClosingCashUnits;

  return {
    openingCash: unitsToNumber(openingCashUnits),
    closingCash: unitsToNumber(closingCashUnits),
    netChangeInCash: unitsToNumber(netChangeInCashUnits),
    netIncome: unitsToNumber(netIncomeUnits),
    totalRevenue: unitsToNumber(totalRevenueUnits),
    totalExpenses: unitsToNumber(totalExpensesUnits),
    operatingNonCash,
    totalNonCashAdjustments: unitsToNumber(totalNonCashUnits),
    operatingWorkingCapital,
    totalWorkingCapitalChanges: unitsToNumber(totalWorkingCapitalUnits),
    operatingCashFlow: unitsToNumber(operatingCashFlowUnits),
    investing,
    investingCashFlow: unitsToNumber(investingUnits),
    financing,
    financingCashFlow: unitsToNumber(financingUnits),
    unclassified,
    unclassifiedCashFlow: unitsToNumber(unclassifiedUnits),
    cashSummary,
    computedClosingCash: unitsToNumber(computedClosingCashUnits),
    difference: unitsToNumber(differenceUnits),
    reconciles: differenceUnits === ZERO,
  };
}

function currencySlug(currency: string): string {
  const cleaned = currency
    .trim()
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "");
  return cleaned || "cur";
}

export function buildCashFlowCsv(params: {
  companyName?: string | null;
  fromDate: string;
  toDate: string;
  currency: string;
  headers: {
    company: string;
    from: string;
    to: string;
    currency: string;
    section: string;
    code: string;
    account: string;
    openingBalance: string;
    closingBalance: string;
    amount: string;
  };
  labels: {
    operating: string;
    netIncome: string;
    operatingNonCash: string;
    totalNonCash: string;
    operatingWorkingCapital: string;
    totalWorkingCapital: string;
    operatingTotal: string;
    investing: string;
    investingTotal: string;
    financing: string;
    financingTotal: string;
    unclassified: string;
    unclassifiedTotal: string;
    cashSummary: string;
    summarySection: string;
    openingCash: string;
    netChangeInCash: string;
    computedClosingCash: string;
    closingCash: string;
    difference: string;
  };
  report: IndirectCashFlowComputation;
}): ReportCsvResult | null {
  const company = params.companyName ?? "";
  const makeRow = (
    section: string,
    code: string,
    account: string,
    openingBalance: number | null,
    closingBalance: number | null,
    amount: number,
  ): Array<{ value: string; numeric?: boolean }> => [
    { value: company },
    { value: params.fromDate },
    { value: params.toDate },
    { value: params.currency },
    { value: section },
    { value: code },
    { value: account },
    {
      value: openingBalance === null ? "" : formatCsvAmount(openingBalance),
      numeric: true,
    },
    {
      value: closingBalance === null ? "" : formatCsvAmount(closingBalance),
      numeric: true,
    },
    { value: formatCsvAmount(amount), numeric: true },
  ];

  const { report, labels } = params;
  const rows: Array<Array<{ value: string; numeric?: boolean }>> = [
    makeRow(
      labels.operating,
      "",
      labels.netIncome,
      null,
      null,
      report.netIncome,
    ),
    ...report.operatingNonCash.map((line) =>
      makeRow(
        labels.operatingNonCash,
        line.code,
        line.name,
        line.openingBalance,
        line.closingBalance,
        line.amount,
      ),
    ),
    ...(report.operatingNonCash.length > 0
      ? [
          makeRow(
            labels.operatingNonCash,
            "",
            labels.totalNonCash,
            null,
            null,
            report.totalNonCashAdjustments,
          ),
        ]
      : []),
    ...report.operatingWorkingCapital.map((line) =>
      makeRow(
        labels.operatingWorkingCapital,
        line.code,
        line.name,
        line.openingBalance,
        line.closingBalance,
        line.amount,
      ),
    ),
    ...(report.operatingWorkingCapital.length > 0
      ? [
          makeRow(
            labels.operatingWorkingCapital,
            "",
            labels.totalWorkingCapital,
            null,
            null,
            report.totalWorkingCapitalChanges,
          ),
        ]
      : []),
    makeRow(
      labels.operating,
      "",
      labels.operatingTotal,
      null,
      null,
      report.operatingCashFlow,
    ),
    ...report.investing.map((line) =>
      makeRow(
        labels.investing,
        line.code,
        line.name,
        line.openingBalance,
        line.closingBalance,
        line.amount,
      ),
    ),
    makeRow(
      labels.investing,
      "",
      labels.investingTotal,
      null,
      null,
      report.investingCashFlow,
    ),
    ...report.financing.map((line) =>
      makeRow(
        labels.financing,
        line.code,
        line.name,
        line.openingBalance,
        line.closingBalance,
        line.amount,
      ),
    ),
    makeRow(
      labels.financing,
      "",
      labels.financingTotal,
      null,
      null,
      report.financingCashFlow,
    ),
    ...(report.unclassified.length > 0
      ? [
          ...report.unclassified.map((line) =>
            makeRow(
              labels.unclassified,
              line.code,
              line.name,
              line.openingBalance,
              line.closingBalance,
              line.amount,
            ),
          ),
          makeRow(
            labels.unclassified,
            "",
            labels.unclassifiedTotal,
            null,
            null,
            report.unclassifiedCashFlow,
          ),
        ]
      : []),
    ...report.cashSummary.map((line) =>
      makeRow(
        labels.cashSummary,
        line.code,
        line.name,
        line.openingBalance,
        line.closingBalance,
        line.amount,
      ),
    ),
    makeRow(
      labels.summarySection,
      "",
      labels.openingCash,
      null,
      null,
      report.openingCash,
    ),
    makeRow(
      labels.summarySection,
      "",
      labels.netChangeInCash,
      null,
      null,
      report.netChangeInCash,
    ),
    makeRow(
      labels.summarySection,
      "",
      labels.computedClosingCash,
      null,
      null,
      report.computedClosingCash,
    ),
    makeRow(
      labels.summarySection,
      "",
      labels.closingCash,
      null,
      null,
      report.closingCash,
    ),
    makeRow(
      labels.summarySection,
      "",
      labels.difference,
      null,
      null,
      report.difference,
    ),
  ];

  const content = encodeJournalCsv(
    [
      params.headers.company,
      params.headers.from,
      params.headers.to,
      params.headers.currency,
      params.headers.section,
      params.headers.code,
      params.headers.account,
      params.headers.openingBalance,
      params.headers.closingBalance,
      params.headers.amount,
    ],
    rows,
  );
  if (!content) {
    return null;
  }
  return {
    filename: `cash-flow-${slugifyReportCompany(params.companyName)}-${currencySlug(params.currency)}-${params.fromDate}-to-${params.toDate}.csv`,
    content,
  };
}
