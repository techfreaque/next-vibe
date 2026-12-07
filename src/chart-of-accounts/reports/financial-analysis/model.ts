import { AccountSubtype, AccountType } from "../../enum";
import { encodeJournalCsv } from "../journal-export/csv";
import {
  formatCsvAmount,
  type ReportCsvResult,
  slugifyReportCompany,
} from "../report-csv";

const UNITS_PER_MAJOR = 10_000;
const MS_PER_DAY = 86_400_000;
const ZERO = BigInt(0);
const DRIVER_EPSILON = 1e-9;

const DEPRECIATION_EXPENSE_NAME =
  /depreciat|amortis|amortiz|odpis|abschreib|amortyzac|ammortament|penyusutan|मूल्यह्रास|परिशोधन/iu;
const SK_DEPRECIATION_EXPENSE_CODE = /^551(?:[./-]?\d+)?$/u;

const CASH_SUBTYPES = new Set<string>([
  AccountSubtype.CASH,
  AccountSubtype.BANK,
]);

const OTHER_CURRENT_ASSET_SUBTYPES = new Set<string>([
  AccountSubtype.CURRENT_ASSET,
  AccountSubtype.VAT_RECEIVABLE,
  AccountSubtype.SUPPLIER_ADVANCE,
]);

export type DuPontPrimaryDriver = "margin" | "efficiency" | "leverage" | "none";

export type RiskScoreZone = "safe" | "grey" | "distress" | "unavailable";

export type RiskMissingInput =
  | "totalAssets"
  | "totalLiabilities"
  | "shortTermLiabilities"
  | "interestExpense";

export type VerticalPnlGroup =
  | "revenue"
  | "cogs"
  | "operatingExpenses"
  | "financialExpense"
  | "taxExpense";

export type VerticalBsGroup =
  | "currentAssets"
  | "nonCurrentAssets"
  | "shortTermLiabilities"
  | "longTermLiabilities"
  | "equity";

export interface LedgerAccountUnits {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  /** Net debit (debit - credit) in 1/10,000 ledger units. */
  debitUnits: bigint;
}

export interface PeriodSnapshotInput {
  balanceSheetRows: readonly LedgerAccountUnits[];
  pnlRows: readonly LedgerAccountUnits[];
  periodDays: number;
}

export interface ComparativeRatio {
  current: number | null;
  prior: number | null;
  delta: number | null;
}

export interface ComparativeAmount {
  current: number;
  prior: number;
  delta: number;
}

export interface PeriodLedgerTotals {
  revenue: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses: number;
  depreciationAmortization: number;
  ebit: number;
  ebitda: number;
  interestExpense: number;
  pbt: number;
  taxExpense: number;
  netProfit: number;
  cash: number;
  accountsReceivable: number;
  inventory: number;
  prepaid: number;
  currentAssets: number;
  nonCurrentAssets: number;
  totalAssets: number;
  accountsPayable: number;
  accruedLiabilities: number;
  shortTermDebt: number;
  shortTermLiabilities: number;
  longTermDebt: number;
  totalLiabilities: number;
  retainedEarnings: number;
  unclosedEarnings: number;
  totalEquity: number;
  periodDays: number;
}

export interface LiquidityAnalysis {
  cashRatio: ComparativeRatio;
  quickRatio: ComparativeRatio;
  currentRatio: ComparativeRatio;
  netWorkingCapital: ComparativeAmount;
  operatingWorkingCapital: ComparativeAmount;
  quickRatioAlert: boolean;
}

export interface ProfitabilityAnalysis {
  grossMargin: ComparativeRatio;
  operatingMargin: ComparativeRatio;
  ebit: ComparativeAmount;
  ebitda: ComparativeAmount;
  ebitdaMargin: ComparativeRatio;
  netMargin: ComparativeRatio;
  roa: ComparativeRatio;
  roe: ComparativeRatio;
  roce: ComparativeRatio;
}

export interface DebtAnalysis {
  debtRatio: ComparativeRatio;
  equityRatio: ComparativeRatio;
  debtToEquity: ComparativeRatio;
  netDebt: ComparativeAmount;
  debtToEbitda: ComparativeRatio;
  interestCoverage: ComparativeRatio;
}

export interface EfficiencyAnalysis {
  assetTurnover: ComparativeRatio;
  inventoryTurnover: ComparativeRatio;
  receivablesTurnover: ComparativeRatio;
  payablesTurnover: ComparativeRatio;
  dso: ComparativeRatio;
  dio: ComparativeRatio;
  dpo: ComparativeRatio;
  cashConversionCycle: ComparativeRatio;
}

export interface DuPontAnalysis {
  netProfitMargin: ComparativeRatio;
  assetTurnover: ComparativeRatio;
  equityMultiplier: ComparativeRatio;
  reconstructedRoe: ComparativeRatio;
  primaryDriver: DuPontPrimaryDriver;
  marginImpact: number | null;
  efficiencyImpact: number | null;
  leverageImpact: number | null;
}

export interface VerticalLine {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  group: VerticalPnlGroup | VerticalBsGroup;
  amount: number;
  percentOfBase: number | null;
  priorAmount: number;
  priorPercentOfBase: number | null;
  deltaAmount: number;
  deltaPercentPoints: number | null;
}

export interface VerticalUnclosedEarnings {
  amount: number;
  percentOfBase: number | null;
  priorAmount: number;
  priorPercentOfBase: number | null;
}

export interface VerticalAnalysis {
  incomeStatement: {
    baseRevenue: number;
    priorBaseRevenue: number;
    lines: VerticalLine[];
  };
  balanceSheet: {
    baseTotalAssets: number;
    priorBaseTotalAssets: number;
    assetLines: VerticalLine[];
    liabilityAndEquityLines: VerticalLine[];
    unclosedEarnings: VerticalUnclosedEarnings;
  };
}

export interface RiskScoreComponent {
  key: string;
  weight: number;
  value: number | null;
  contribution: number | null;
}

export interface RiskScoreModelResult {
  score: number | null;
  priorScore: number | null;
  delta: number | null;
  zone: RiskScoreZone;
  priorZone: RiskScoreZone;
  missingInputs: RiskMissingInput[];
  components: RiskScoreComponent[];
}

export interface RiskScoresAnalysis {
  isDraftModel: boolean;
  disclaimer: string;
  altmanZPrime: RiskScoreModelResult;
  in05: RiskScoreModelResult;
  taffler: RiskScoreModelResult;
}

export interface FinancialAnalysisComputation {
  baseTotals: {
    current: PeriodLedgerTotals;
    prior: PeriodLedgerTotals;
  };
  liquidity: LiquidityAnalysis;
  profitability: ProfitabilityAnalysis;
  debt: DebtAnalysis;
  efficiency: EfficiencyAnalysis;
  dupont: DuPontAnalysis;
  vertical: VerticalAnalysis;
  riskScores: RiskScoresAnalysis;
}

function unitsToNumber(units: bigint): number {
  return Number(units) / UNITS_PER_MAJOR;
}

function safeDiv(numerator: number, denominator: number): number | null {
  if (
    denominator === 0 ||
    !Number.isFinite(numerator) ||
    !Number.isFinite(denominator)
  ) {
    return null;
  }
  return numerator / denominator;
}

function comparativeRatio(
  current: number | null,
  prior: number | null,
): ComparativeRatio {
  return {
    current,
    prior,
    delta: current !== null && prior !== null ? current - prior : null,
  };
}

function comparativeAmount(current: number, prior: number): ComparativeAmount {
  return {
    current,
    prior,
    delta: current - prior,
  };
}

export function inclusivePeriodDays(from: Date, to: Date): number {
  const diffDays = Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);
  return Math.max(1, diffDays + 1);
}

/** Shift a UTC calendar day back by one year, clamping Feb 29 to Feb 28. */
export function priorYearEquivalentDate(date: Date): Date {
  const year = date.getUTCFullYear() - 1;
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const maxDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(day, maxDay)));
}

export function isDepreciationExpenseAccount(account: {
  code: string;
  name: string;
  type: string;
  subtype: string;
}): boolean {
  if (account.type !== AccountType.EXPENSE) {
    return false;
  }
  if (
    account.subtype === AccountSubtype.COGS ||
    account.subtype === AccountSubtype.FINANCIAL_EXPENSE ||
    account.subtype === AccountSubtype.TAX_EXPENSE
  ) {
    return false;
  }
  return (
    DEPRECIATION_EXPENSE_NAME.test(account.name) ||
    SK_DEPRECIATION_EXPENSE_CODE.test(account.code)
  );
}

interface SinglePeriodAggregates {
  totals: PeriodLedgerTotals;
  bsAccounts: Map<
    string,
    {
      accountId: string;
      code: string;
      name: string;
      type: string;
      subtype: string;
      group: VerticalBsGroup;
      amount: number;
    }
  >;
  pnlAccounts: Map<
    string,
    {
      accountId: string;
      code: string;
      name: string;
      type: string;
      subtype: string;
      group: VerticalPnlGroup;
      amount: number;
    }
  >;
  interestBearingDebt: number;
  netWorkingCapital: number;
  operatingWorkingCapital: number;
}

function aggregateSinglePeriod(
  input: PeriodSnapshotInput,
): SinglePeriodAggregates {
  let cashUnits = ZERO;
  let arUnits = ZERO;
  let inventoryUnits = ZERO;
  let prepaidUnits = ZERO;
  let otherCurrentAssetUnits = ZERO;
  let nonCurrentAssetUnits = ZERO;

  let apUnits = ZERO;
  let accruedUnits = ZERO;
  let shortTermDebtUnits = ZERO;
  let otherShortTermLiabilityUnits = ZERO;
  let longTermDebtUnits = ZERO;

  let equityAccountsUnits = ZERO;
  let retainedEarningsAccountsUnits = ZERO;
  let unclosedEarningsUnits = ZERO;

  const bsAccounts = new Map<
    string,
    {
      accountId: string;
      code: string;
      name: string;
      type: string;
      subtype: string;
      group: VerticalBsGroup;
      amount: number;
    }
  >();

  for (const row of input.balanceSheetRows) {
    if (row.type === AccountType.ASSET) {
      const units = row.debitUnits;
      let group: VerticalBsGroup = "nonCurrentAssets";
      if (CASH_SUBTYPES.has(row.subtype)) {
        cashUnits += units;
        group = "currentAssets";
      } else if (row.subtype === AccountSubtype.ACCOUNTS_RECEIVABLE) {
        arUnits += units;
        group = "currentAssets";
      } else if (row.subtype === AccountSubtype.INVENTORY) {
        inventoryUnits += units;
        group = "currentAssets";
      } else if (row.subtype === AccountSubtype.PREPAID) {
        prepaidUnits += units;
        group = "currentAssets";
      } else if (OTHER_CURRENT_ASSET_SUBTYPES.has(row.subtype)) {
        otherCurrentAssetUnits += units;
        group = "currentAssets";
      } else {
        nonCurrentAssetUnits += units;
      }

      if (units !== ZERO) {
        bsAccounts.set(row.accountId, {
          accountId: row.accountId,
          code: row.code,
          name: row.name,
          type: row.type,
          subtype: row.subtype,
          group,
          amount: unitsToNumber(units),
        });
      }
      continue;
    }

    if (row.type === AccountType.LIABILITY) {
      const units = -row.debitUnits;
      let group: VerticalBsGroup = "shortTermLiabilities";
      if (row.subtype === AccountSubtype.LONG_TERM_DEBT) {
        longTermDebtUnits += units;
        group = "longTermLiabilities";
      } else if (row.subtype === AccountSubtype.SHORT_TERM_DEBT) {
        shortTermDebtUnits += units;
      } else if (row.subtype === AccountSubtype.ACCOUNTS_PAYABLE) {
        apUnits += units;
      } else if (row.subtype === AccountSubtype.ACCRUED_LIABILITY) {
        accruedUnits += units;
      } else {
        otherShortTermLiabilityUnits += units;
      }

      if (units !== ZERO) {
        bsAccounts.set(row.accountId, {
          accountId: row.accountId,
          code: row.code,
          name: row.name,
          type: row.type,
          subtype: row.subtype,
          group,
          amount: unitsToNumber(units),
        });
      }
      continue;
    }

    if (row.type === AccountType.EQUITY) {
      const units = -row.debitUnits;
      equityAccountsUnits += units;
      if (row.subtype === AccountSubtype.RETAINED_EARNINGS) {
        retainedEarningsAccountsUnits += units;
      }
      if (units !== ZERO) {
        bsAccounts.set(row.accountId, {
          accountId: row.accountId,
          code: row.code,
          name: row.name,
          type: row.type,
          subtype: row.subtype,
          group: "equity",
          amount: unitsToNumber(units),
        });
      }
      continue;
    }

    if (row.type === AccountType.REVENUE || row.type === AccountType.EXPENSE) {
      unclosedEarningsUnits -= row.debitUnits;
    }
  }

  let revenueUnits = ZERO;
  let cogsUnits = ZERO;
  let operatingExpensesUnits = ZERO;
  let depreciationUnits = ZERO;
  let interestExpenseUnits = ZERO;
  let taxExpenseUnits = ZERO;

  const pnlAccounts = new Map<
    string,
    {
      accountId: string;
      code: string;
      name: string;
      type: string;
      subtype: string;
      group: VerticalPnlGroup;
      amount: number;
    }
  >();

  for (const row of input.pnlRows) {
    if (row.type === AccountType.REVENUE) {
      const units = -row.debitUnits;
      revenueUnits += units;
      if (units !== ZERO) {
        pnlAccounts.set(row.accountId, {
          accountId: row.accountId,
          code: row.code,
          name: row.name,
          type: row.type,
          subtype: row.subtype,
          group: "revenue",
          amount: unitsToNumber(units),
        });
      }
      continue;
    }

    if (row.type === AccountType.EXPENSE) {
      const units = row.debitUnits;
      let group: VerticalPnlGroup = "operatingExpenses";
      if (row.subtype === AccountSubtype.COGS) {
        cogsUnits += units;
        group = "cogs";
      } else if (row.subtype === AccountSubtype.FINANCIAL_EXPENSE) {
        interestExpenseUnits += units;
        group = "financialExpense";
      } else if (row.subtype === AccountSubtype.TAX_EXPENSE) {
        taxExpenseUnits += units;
        group = "taxExpense";
      } else {
        operatingExpensesUnits += units;
        if (isDepreciationExpenseAccount(row)) {
          depreciationUnits += units;
        }
      }

      if (units !== ZERO) {
        pnlAccounts.set(row.accountId, {
          accountId: row.accountId,
          code: row.code,
          name: row.name,
          type: row.type,
          subtype: row.subtype,
          group,
          amount: unitsToNumber(units),
        });
      }
    }
  }

  const currentAssetsUnits =
    cashUnits +
    arUnits +
    inventoryUnits +
    prepaidUnits +
    otherCurrentAssetUnits;
  const totalAssetsUnits = currentAssetsUnits + nonCurrentAssetUnits;

  const shortTermLiabilitiesUnits =
    apUnits + accruedUnits + shortTermDebtUnits + otherShortTermLiabilityUnits;
  const totalLiabilitiesUnits = shortTermLiabilitiesUnits + longTermDebtUnits;
  const interestBearingDebtUnits = shortTermDebtUnits + longTermDebtUnits;

  const totalEquityUnits = equityAccountsUnits + unclosedEarningsUnits;
  const retainedEarningsUnits =
    retainedEarningsAccountsUnits + unclosedEarningsUnits;

  const grossProfitUnits = revenueUnits - cogsUnits;
  const ebitUnits = grossProfitUnits - operatingExpensesUnits;
  const ebitdaUnits = ebitUnits + depreciationUnits;
  const pbtUnits = ebitUnits - interestExpenseUnits;
  const netProfitUnits = pbtUnits - taxExpenseUnits;

  const netWorkingCapitalUnits = currentAssetsUnits - shortTermLiabilitiesUnits;
  const operatingWorkingCapitalUnits =
    arUnits + inventoryUnits + prepaidUnits - apUnits - accruedUnits;

  const totals: PeriodLedgerTotals = {
    revenue: unitsToNumber(revenueUnits),
    cogs: unitsToNumber(cogsUnits),
    grossProfit: unitsToNumber(grossProfitUnits),
    operatingExpenses: unitsToNumber(operatingExpensesUnits),
    depreciationAmortization: unitsToNumber(depreciationUnits),
    ebit: unitsToNumber(ebitUnits),
    ebitda: unitsToNumber(ebitdaUnits),
    interestExpense: unitsToNumber(interestExpenseUnits),
    pbt: unitsToNumber(pbtUnits),
    taxExpense: unitsToNumber(taxExpenseUnits),
    netProfit: unitsToNumber(netProfitUnits),
    cash: unitsToNumber(cashUnits),
    accountsReceivable: unitsToNumber(arUnits),
    inventory: unitsToNumber(inventoryUnits),
    prepaid: unitsToNumber(prepaidUnits),
    currentAssets: unitsToNumber(currentAssetsUnits),
    nonCurrentAssets: unitsToNumber(nonCurrentAssetUnits),
    totalAssets: unitsToNumber(totalAssetsUnits),
    accountsPayable: unitsToNumber(apUnits),
    accruedLiabilities: unitsToNumber(accruedUnits),
    shortTermDebt: unitsToNumber(shortTermDebtUnits),
    shortTermLiabilities: unitsToNumber(shortTermLiabilitiesUnits),
    longTermDebt: unitsToNumber(longTermDebtUnits),
    totalLiabilities: unitsToNumber(totalLiabilitiesUnits),
    retainedEarnings: unitsToNumber(retainedEarningsUnits),
    unclosedEarnings: unitsToNumber(unclosedEarningsUnits),
    totalEquity: unitsToNumber(totalEquityUnits),
    periodDays: input.periodDays,
  };

  return {
    totals,
    bsAccounts,
    pnlAccounts,
    interestBearingDebt: unitsToNumber(interestBearingDebtUnits),
    netWorkingCapital: unitsToNumber(netWorkingCapitalUnits),
    operatingWorkingCapital: unitsToNumber(operatingWorkingCapitalUnits),
  };
}

interface SinglePeriodRatios {
  cashRatio: number | null;
  quickRatio: number | null;
  currentRatio: number | null;
  grossMargin: number | null;
  operatingMargin: number | null;
  ebitdaMargin: number | null;
  netMargin: number | null;
  roa: number | null;
  roe: number | null;
  roce: number | null;
  debtRatio: number | null;
  equityRatio: number | null;
  debtToEquity: number | null;
  netDebt: number;
  debtToEbitda: number | null;
  interestCoverage: number | null;
  assetTurnover: number | null;
  inventoryTurnover: number | null;
  receivablesTurnover: number | null;
  payablesTurnover: number | null;
  dso: number | null;
  dio: number | null;
  dpo: number | null;
  cashConversionCycle: number | null;
  equityMultiplier: number | null;
  reconstructedRoe: number | null;
}

function computeSinglePeriodRatios(
  agg: SinglePeriodAggregates,
): SinglePeriodRatios {
  const t = agg.totals;
  const cogsPlusOpex = t.cogs + t.operatingExpenses;

  const cashRatio = safeDiv(t.cash, t.shortTermLiabilities);
  const quickRatio = safeDiv(
    t.currentAssets - t.inventory,
    t.shortTermLiabilities,
  );
  const currentRatio = safeDiv(t.currentAssets, t.shortTermLiabilities);

  const grossMargin = safeDiv(t.grossProfit, t.revenue);
  const operatingMargin = safeDiv(t.ebit, t.revenue);
  const ebitdaMargin = safeDiv(t.ebitda, t.revenue);
  const netMargin = safeDiv(t.netProfit, t.revenue);
  const roa = safeDiv(t.ebit, t.totalAssets);
  const roe = safeDiv(t.netProfit, t.totalEquity);
  const roce = safeDiv(t.ebit, t.totalAssets - t.shortTermLiabilities);

  const debtRatio = safeDiv(t.totalLiabilities, t.totalAssets);
  const equityRatio = safeDiv(t.totalEquity, t.totalAssets);
  const debtToEquity = safeDiv(t.totalLiabilities, t.totalEquity);
  const netDebt = agg.interestBearingDebt - t.cash;
  const debtToEbitda = safeDiv(agg.interestBearingDebt, t.ebitda);
  const interestCoverage = safeDiv(t.ebit, t.interestExpense);

  const assetTurnover = safeDiv(t.revenue, t.totalAssets);
  const inventoryTurnover = safeDiv(t.cogs, t.inventory);
  const receivablesTurnover = safeDiv(t.revenue, t.accountsReceivable);
  const payablesTurnover = safeDiv(cogsPlusOpex, t.accountsPayable);

  const dsoRaw = safeDiv(t.accountsReceivable, t.revenue);
  const dioRaw = safeDiv(t.inventory, t.cogs);
  const dpoRaw = safeDiv(t.accountsPayable, cogsPlusOpex);

  const dso = dsoRaw === null ? null : dsoRaw * t.periodDays;
  const dio = dioRaw === null ? null : dioRaw * t.periodDays;
  const dpo = dpoRaw === null ? null : dpoRaw * t.periodDays;
  const cashConversionCycle =
    dso !== null && dio !== null && dpo !== null ? dso + dio - dpo : null;

  const equityMultiplier = safeDiv(t.totalAssets, t.totalEquity);
  const reconstructedRoe =
    netMargin !== null && assetTurnover !== null && equityMultiplier !== null
      ? netMargin * assetTurnover * equityMultiplier
      : null;

  return {
    cashRatio,
    quickRatio,
    currentRatio,
    grossMargin,
    operatingMargin,
    ebitdaMargin,
    netMargin,
    roa,
    roe,
    roce,
    debtRatio,
    equityRatio,
    debtToEquity,
    netDebt,
    debtToEbitda,
    interestCoverage,
    assetTurnover,
    inventoryTurnover,
    receivablesTurnover,
    payablesTurnover,
    dso,
    dio,
    dpo,
    cashConversionCycle,
    equityMultiplier,
    reconstructedRoe,
  };
}

/**
 * Exact 3-factor Shapley decomposition of ΔROE = m1*t1*l1 - m0*t0*l0.
 * Deterministic, sign-safe, and guarantees marginImpact + efficiencyImpact + leverageImpact === ΔROE.
 */
function computeDuPontAttribution(
  curr: SinglePeriodRatios,
  prev: SinglePeriodRatios,
): {
  primaryDriver: DuPontPrimaryDriver;
  marginImpact: number | null;
  efficiencyImpact: number | null;
  leverageImpact: number | null;
} {
  const m1 = curr.netMargin;
  const t1 = curr.assetTurnover;
  const l1 = curr.equityMultiplier;
  const m0 = prev.netMargin;
  const t0 = prev.assetTurnover;
  const l0 = prev.equityMultiplier;

  if (
    m1 === null ||
    t1 === null ||
    l1 === null ||
    m0 === null ||
    t0 === null ||
    l0 === null
  ) {
    return {
      primaryDriver: "none",
      marginImpact: null,
      efficiencyImpact: null,
      leverageImpact: null,
    };
  }

  const marginImpact =
    ((m1 - m0) * (t0 * l0 + t1 * l1 + (t0 * l1 + t1 * l0) / 2)) / 3;
  const efficiencyImpact =
    ((t1 - t0) * (m0 * l0 + m1 * l1 + (m0 * l1 + m1 * l0) / 2)) / 3;
  const leverageImpact =
    ((l1 - l0) * (m0 * t0 + m1 * t1 + (m0 * t1 + m1 * t0) / 2)) / 3;

  const absMargin = Math.abs(marginImpact);
  const absEfficiency = Math.abs(efficiencyImpact);
  const absLeverage = Math.abs(leverageImpact);
  const maxImpact = Math.max(absMargin, absEfficiency, absLeverage);

  let primaryDriver: DuPontPrimaryDriver = "none";
  if (maxImpact >= DRIVER_EPSILON) {
    if (absMargin >= absEfficiency && absMargin >= absLeverage) {
      primaryDriver = "margin";
    } else if (absEfficiency >= absLeverage) {
      primaryDriver = "efficiency";
    } else {
      primaryDriver = "leverage";
    }
  }

  return {
    primaryDriver,
    marginImpact,
    efficiencyImpact,
    leverageImpact,
  };
}

interface SingleRiskEval {
  score: number | null;
  zone: RiskScoreZone;
  missingInputs: RiskMissingInput[];
  components: RiskScoreComponent[];
}

function evalAltmanZPrime(agg: SinglePeriodAggregates): SingleRiskEval {
  const t = agg.totals;
  const missingInputs: RiskMissingInput[] = [];
  if (t.totalAssets === 0) {
    missingInputs.push("totalAssets");
  }
  if (t.totalLiabilities === 0) {
    missingInputs.push("totalLiabilities");
  }

  const x1 = safeDiv(agg.netWorkingCapital, t.totalAssets);
  const x2 = safeDiv(t.retainedEarnings, t.totalAssets);
  const x3 = safeDiv(t.ebit, t.totalAssets);
  const x4 = safeDiv(t.totalEquity, t.totalLiabilities);
  const x5 = safeDiv(t.revenue, t.totalAssets);

  const components: RiskScoreComponent[] = [
    {
      key: "X1",
      weight: 0.717,
      value: x1,
      contribution: x1 === null ? null : 0.717 * x1,
    },
    {
      key: "X2",
      weight: 0.847,
      value: x2,
      contribution: x2 === null ? null : 0.847 * x2,
    },
    {
      key: "X3",
      weight: 3.107,
      value: x3,
      contribution: x3 === null ? null : 3.107 * x3,
    },
    {
      key: "X4",
      weight: 0.42,
      value: x4,
      contribution: x4 === null ? null : 0.42 * x4,
    },
    {
      key: "X5",
      weight: 0.998,
      value: x5,
      contribution: x5 === null ? null : 0.998 * x5,
    },
  ];

  if (
    missingInputs.length > 0 ||
    x1 === null ||
    x2 === null ||
    x3 === null ||
    x4 === null ||
    x5 === null
  ) {
    return { score: null, zone: "unavailable", missingInputs, components };
  }

  const score = 0.717 * x1 + 0.847 * x2 + 3.107 * x3 + 0.42 * x4 + 0.998 * x5;
  const zone: RiskScoreZone =
    score > 2.9 ? "safe" : score >= 1.23 ? "grey" : "distress";
  return { score, zone, missingInputs, components };
}

function evalIn05(agg: SinglePeriodAggregates): SingleRiskEval {
  const t = agg.totals;
  const missingInputs: RiskMissingInput[] = [];
  if (t.totalLiabilities === 0) {
    missingInputs.push("totalLiabilities");
  }
  if (t.interestExpense === 0) {
    missingInputs.push("interestExpense");
  }
  if (t.totalAssets === 0) {
    missingInputs.push("totalAssets");
  }
  if (t.shortTermLiabilities === 0) {
    missingInputs.push("shortTermLiabilities");
  }

  const c1 = safeDiv(t.totalAssets, t.totalLiabilities);
  const c2 = safeDiv(t.ebit, t.interestExpense);
  const c3 = safeDiv(t.ebit, t.totalAssets);
  const c4 = safeDiv(t.revenue, t.totalAssets);
  const c5 = safeDiv(t.currentAssets, t.shortTermLiabilities);

  const components: RiskScoreComponent[] = [
    {
      key: "A/L",
      weight: 0.13,
      value: c1,
      contribution: c1 === null ? null : 0.13 * c1,
    },
    {
      key: "EBIT/Int",
      weight: 0.04,
      value: c2,
      contribution: c2 === null ? null : 0.04 * c2,
    },
    {
      key: "EBIT/A",
      weight: 3.97,
      value: c3,
      contribution: c3 === null ? null : 3.97 * c3,
    },
    {
      key: "Rev/A",
      weight: 0.21,
      value: c4,
      contribution: c4 === null ? null : 0.21 * c4,
    },
    {
      key: "CA/STL",
      weight: 0.09,
      value: c5,
      contribution: c5 === null ? null : 0.09 * c5,
    },
  ];

  if (
    missingInputs.length > 0 ||
    c1 === null ||
    c2 === null ||
    c3 === null ||
    c4 === null ||
    c5 === null
  ) {
    return { score: null, zone: "unavailable", missingInputs, components };
  }

  const score = 0.13 * c1 + 0.04 * c2 + 3.97 * c3 + 0.21 * c4 + 0.09 * c5;
  const zone: RiskScoreZone =
    score > 1.6 ? "safe" : score >= 0.9 ? "grey" : "distress";
  return { score, zone, missingInputs, components };
}

function evalTaffler(agg: SinglePeriodAggregates): SingleRiskEval {
  const t = agg.totals;
  const missingInputs: RiskMissingInput[] = [];
  if (t.shortTermLiabilities === 0) {
    missingInputs.push("shortTermLiabilities");
  }
  if (t.totalLiabilities === 0) {
    missingInputs.push("totalLiabilities");
  }
  if (t.totalAssets === 0) {
    missingInputs.push("totalAssets");
  }

  const t1 = safeDiv(t.pbt, t.shortTermLiabilities);
  const t2 = safeDiv(t.currentAssets, t.totalLiabilities);
  const t3 = safeDiv(t.shortTermLiabilities, t.totalAssets);
  const t4 = safeDiv(t.revenue, t.totalAssets);

  const components: RiskScoreComponent[] = [
    {
      key: "PBT/STL",
      weight: 0.53,
      value: t1,
      contribution: t1 === null ? null : 0.53 * t1,
    },
    {
      key: "CA/L",
      weight: 0.13,
      value: t2,
      contribution: t2 === null ? null : 0.13 * t2,
    },
    {
      key: "STL/A",
      weight: 0.18,
      value: t3,
      contribution: t3 === null ? null : 0.18 * t3,
    },
    {
      key: "Rev/A",
      weight: 0.16,
      value: t4,
      contribution: t4 === null ? null : 0.16 * t4,
    },
  ];

  if (
    missingInputs.length > 0 ||
    t1 === null ||
    t2 === null ||
    t3 === null ||
    t4 === null
  ) {
    return { score: null, zone: "unavailable", missingInputs, components };
  }

  const score = 0.53 * t1 + 0.13 * t2 + 0.18 * t3 + 0.16 * t4;
  const zone: RiskScoreZone =
    score > 0.3 ? "safe" : score >= 0.2 ? "grey" : "distress";
  return { score, zone, missingInputs, components };
}

function mergeRiskScore(
  current: SingleRiskEval,
  prior: SingleRiskEval,
): RiskScoreModelResult {
  return {
    score: current.score,
    priorScore: prior.score,
    delta:
      current.score !== null && prior.score !== null
        ? current.score - prior.score
        : null,
    zone: current.zone,
    priorZone: prior.zone,
    missingInputs: current.missingInputs,
    components: current.components,
  };
}

function buildVerticalLines<G extends VerticalPnlGroup | VerticalBsGroup>(
  currentMap: ReadonlyMap<
    string,
    {
      accountId: string;
      code: string;
      name: string;
      type: string;
      subtype: string;
      group: G;
      amount: number;
    }
  >,
  priorMap: ReadonlyMap<
    string,
    {
      accountId: string;
      code: string;
      name: string;
      type: string;
      subtype: string;
      group: G;
      amount: number;
    }
  >,
  currentBase: number,
  priorBase: number,
): VerticalLine[] {
  const ids = new Set<string>([...currentMap.keys(), ...priorMap.keys()]);
  const lines: VerticalLine[] = [];

  for (const id of ids) {
    const curr = currentMap.get(id);
    const prev = priorMap.get(id);
    const meta = curr ?? prev;
    if (!meta) {
      continue;
    }
    const amount = curr?.amount ?? 0;
    const priorAmount = prev?.amount ?? 0;
    const percentOfBase =
      currentBase === 0 ? null : (amount / currentBase) * 100;
    const priorPercentOfBase =
      priorBase === 0 ? null : (priorAmount / priorBase) * 100;

    lines.push({
      accountId: meta.accountId,
      code: meta.code,
      name: meta.name,
      type: meta.type,
      subtype: meta.subtype,
      group: meta.group,
      amount,
      percentOfBase,
      priorAmount,
      priorPercentOfBase,
      deltaAmount: amount - priorAmount,
      deltaPercentPoints:
        percentOfBase !== null && priorPercentOfBase !== null
          ? percentOfBase - priorPercentOfBase
          : null,
    });
  }

  return lines.toSorted((a, b) => a.code.localeCompare(b.code));
}

/**
 * Compute all financial ratios, working capital metrics, DuPont 3-factor ROE decomposition,
 * vertical common-size schedules, and draft risk scores deterministically from posted GL units.
 */
export function computeFinancialAnalysis(params: {
  current: PeriodSnapshotInput;
  prior: PeriodSnapshotInput;
  disclaimer: string;
}): FinancialAnalysisComputation {
  const currAgg = aggregateSinglePeriod(params.current);
  const prevAgg = aggregateSinglePeriod(params.prior);

  const currRatios = computeSinglePeriodRatios(currAgg);
  const prevRatios = computeSinglePeriodRatios(prevAgg);

  const liquidity: LiquidityAnalysis = {
    cashRatio: comparativeRatio(currRatios.cashRatio, prevRatios.cashRatio),
    quickRatio: comparativeRatio(currRatios.quickRatio, prevRatios.quickRatio),
    currentRatio: comparativeRatio(
      currRatios.currentRatio,
      prevRatios.currentRatio,
    ),
    netWorkingCapital: comparativeAmount(
      currAgg.netWorkingCapital,
      prevAgg.netWorkingCapital,
    ),
    operatingWorkingCapital: comparativeAmount(
      currAgg.operatingWorkingCapital,
      prevAgg.operatingWorkingCapital,
    ),
    quickRatioAlert:
      currRatios.quickRatio !== null && currRatios.quickRatio < 1,
  };

  const profitability: ProfitabilityAnalysis = {
    grossMargin: comparativeRatio(
      currRatios.grossMargin,
      prevRatios.grossMargin,
    ),
    operatingMargin: comparativeRatio(
      currRatios.operatingMargin,
      prevRatios.operatingMargin,
    ),
    ebit: comparativeAmount(currAgg.totals.ebit, prevAgg.totals.ebit),
    ebitda: comparativeAmount(currAgg.totals.ebitda, prevAgg.totals.ebitda),
    ebitdaMargin: comparativeRatio(
      currRatios.ebitdaMargin,
      prevRatios.ebitdaMargin,
    ),
    netMargin: comparativeRatio(currRatios.netMargin, prevRatios.netMargin),
    roa: comparativeRatio(currRatios.roa, prevRatios.roa),
    roe: comparativeRatio(currRatios.roe, prevRatios.roe),
    roce: comparativeRatio(currRatios.roce, prevRatios.roce),
  };

  const debt: DebtAnalysis = {
    debtRatio: comparativeRatio(currRatios.debtRatio, prevRatios.debtRatio),
    equityRatio: comparativeRatio(
      currRatios.equityRatio,
      prevRatios.equityRatio,
    ),
    debtToEquity: comparativeRatio(
      currRatios.debtToEquity,
      prevRatios.debtToEquity,
    ),
    netDebt: comparativeAmount(currRatios.netDebt, prevRatios.netDebt),
    debtToEbitda: comparativeRatio(
      currRatios.debtToEbitda,
      prevRatios.debtToEbitda,
    ),
    interestCoverage: comparativeRatio(
      currRatios.interestCoverage,
      prevRatios.interestCoverage,
    ),
  };

  const efficiency: EfficiencyAnalysis = {
    assetTurnover: comparativeRatio(
      currRatios.assetTurnover,
      prevRatios.assetTurnover,
    ),
    inventoryTurnover: comparativeRatio(
      currRatios.inventoryTurnover,
      prevRatios.inventoryTurnover,
    ),
    receivablesTurnover: comparativeRatio(
      currRatios.receivablesTurnover,
      prevRatios.receivablesTurnover,
    ),
    payablesTurnover: comparativeRatio(
      currRatios.payablesTurnover,
      prevRatios.payablesTurnover,
    ),
    dso: comparativeRatio(currRatios.dso, prevRatios.dso),
    dio: comparativeRatio(currRatios.dio, prevRatios.dio),
    dpo: comparativeRatio(currRatios.dpo, prevRatios.dpo),
    cashConversionCycle: comparativeRatio(
      currRatios.cashConversionCycle,
      prevRatios.cashConversionCycle,
    ),
  };

  const dupontAttribution = computeDuPontAttribution(currRatios, prevRatios);
  const dupont: DuPontAnalysis = {
    netProfitMargin: comparativeRatio(
      currRatios.netMargin,
      prevRatios.netMargin,
    ),
    assetTurnover: comparativeRatio(
      currRatios.assetTurnover,
      prevRatios.assetTurnover,
    ),
    equityMultiplier: comparativeRatio(
      currRatios.equityMultiplier,
      prevRatios.equityMultiplier,
    ),
    reconstructedRoe: comparativeRatio(
      currRatios.reconstructedRoe,
      prevRatios.reconstructedRoe,
    ),
    ...dupontAttribution,
  };

  const pnlLines = buildVerticalLines(
    currAgg.pnlAccounts,
    prevAgg.pnlAccounts,
    currAgg.totals.revenue,
    prevAgg.totals.revenue,
  );
  const allBsLines = buildVerticalLines(
    currAgg.bsAccounts,
    prevAgg.bsAccounts,
    currAgg.totals.totalAssets,
    prevAgg.totals.totalAssets,
  );
  const assetLines = allBsLines.filter(
    (line) => line.type === AccountType.ASSET,
  );
  const liabilityAndEquityLines = allBsLines.filter(
    (line) => line.type !== AccountType.ASSET,
  );

  const vertical: VerticalAnalysis = {
    incomeStatement: {
      baseRevenue: currAgg.totals.revenue,
      priorBaseRevenue: prevAgg.totals.revenue,
      lines: pnlLines,
    },
    balanceSheet: {
      baseTotalAssets: currAgg.totals.totalAssets,
      priorBaseTotalAssets: prevAgg.totals.totalAssets,
      assetLines,
      liabilityAndEquityLines,
      unclosedEarnings: {
        amount: currAgg.totals.unclosedEarnings,
        percentOfBase:
          currAgg.totals.totalAssets === 0
            ? null
            : (currAgg.totals.unclosedEarnings / currAgg.totals.totalAssets) *
              100,
        priorAmount: prevAgg.totals.unclosedEarnings,
        priorPercentOfBase:
          prevAgg.totals.totalAssets === 0
            ? null
            : (prevAgg.totals.unclosedEarnings / prevAgg.totals.totalAssets) *
              100,
      },
    },
  };

  const riskScores: RiskScoresAnalysis = {
    isDraftModel: true,
    disclaimer: params.disclaimer,
    altmanZPrime: mergeRiskScore(
      evalAltmanZPrime(currAgg),
      evalAltmanZPrime(prevAgg),
    ),
    in05: mergeRiskScore(evalIn05(currAgg), evalIn05(prevAgg)),
    taffler: mergeRiskScore(evalTaffler(currAgg), evalTaffler(prevAgg)),
  };

  return {
    baseTotals: {
      current: currAgg.totals,
      prior: prevAgg.totals,
    },
    liquidity,
    profitability,
    debt,
    efficiency,
    dupont,
    vertical,
    riskScores,
  };
}

function currencySlug(currency: string): string {
  const cleaned = currency
    .trim()
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "");
  return cleaned || "cur";
}

function formatNullableCsv(value: number | null, scale = 1): string {
  if (value === null || !Number.isFinite(value)) {
    return "";
  }
  return formatCsvAmount(value * scale);
}

export function buildFinancialAnalysisCsv(params: {
  companyName?: string | null;
  fromDate: string;
  toDate: string;
  compareFromDate: string;
  compareToDate: string;
  currency: string;
  headers: {
    company: string;
    from: string;
    to: string;
    compareFrom: string;
    compareTo: string;
    currency: string;
    section: string;
    metric: string;
    unit: string;
    current: string;
    prior: string;
    delta: string;
  };
  units: {
    ratio: string;
    percent: string;
    currency: string;
    days: string;
    score: string;
  };
  sections: {
    liquidity: string;
    profitability: string;
    debt: string;
    efficiency: string;
    dupont: string;
    verticalPnl: string;
    verticalBs: string;
    riskScores: string;
  };
  metrics: {
    cashRatio: string;
    quickRatio: string;
    currentRatio: string;
    netWorkingCapital: string;
    operatingWorkingCapital: string;
    grossMargin: string;
    operatingMargin: string;
    ebit: string;
    ebitda: string;
    ebitdaMargin: string;
    netMargin: string;
    roa: string;
    roe: string;
    roce: string;
    debtRatio: string;
    equityRatio: string;
    debtToEquity: string;
    netDebt: string;
    debtToEbitda: string;
    interestCoverage: string;
    assetTurnover: string;
    inventoryTurnover: string;
    receivablesTurnover: string;
    payablesTurnover: string;
    dso: string;
    dio: string;
    dpo: string;
    cashConversionCycle: string;
    netProfitMargin: string;
    equityMultiplier: string;
    reconstructedRoe: string;
    altmanZPrime: string;
    in05: string;
    taffler: string;
  };
  report: FinancialAnalysisComputation;
}): ReportCsvResult | null {
  const company = params.companyName ?? "";
  const makeRow = (
    section: string,
    metric: string,
    unit: string,
    current: number | null,
    prior: number | null,
    delta: number | null,
    scale = 1,
  ): Array<{ value: string; numeric?: boolean }> => [
    { value: company },
    { value: params.fromDate },
    { value: params.toDate },
    { value: params.compareFromDate },
    { value: params.compareToDate },
    { value: params.currency },
    { value: section },
    { value: metric },
    { value: unit },
    { value: formatNullableCsv(current, scale), numeric: true },
    { value: formatNullableCsv(prior, scale), numeric: true },
    { value: formatNullableCsv(delta, scale), numeric: true },
  ];

  const { report, sections, metrics, units } = params;
  const rows: Array<Array<{ value: string; numeric?: boolean }>> = [
    makeRow(
      sections.liquidity,
      metrics.cashRatio,
      units.ratio,
      report.liquidity.cashRatio.current,
      report.liquidity.cashRatio.prior,
      report.liquidity.cashRatio.delta,
    ),
    makeRow(
      sections.liquidity,
      metrics.quickRatio,
      units.ratio,
      report.liquidity.quickRatio.current,
      report.liquidity.quickRatio.prior,
      report.liquidity.quickRatio.delta,
    ),
    makeRow(
      sections.liquidity,
      metrics.currentRatio,
      units.ratio,
      report.liquidity.currentRatio.current,
      report.liquidity.currentRatio.prior,
      report.liquidity.currentRatio.delta,
    ),
    makeRow(
      sections.liquidity,
      metrics.netWorkingCapital,
      units.currency,
      report.liquidity.netWorkingCapital.current,
      report.liquidity.netWorkingCapital.prior,
      report.liquidity.netWorkingCapital.delta,
    ),
    makeRow(
      sections.liquidity,
      metrics.operatingWorkingCapital,
      units.currency,
      report.liquidity.operatingWorkingCapital.current,
      report.liquidity.operatingWorkingCapital.prior,
      report.liquidity.operatingWorkingCapital.delta,
    ),
    makeRow(
      sections.profitability,
      metrics.grossMargin,
      units.percent,
      report.profitability.grossMargin.current,
      report.profitability.grossMargin.prior,
      report.profitability.grossMargin.delta,
      100,
    ),
    makeRow(
      sections.profitability,
      metrics.operatingMargin,
      units.percent,
      report.profitability.operatingMargin.current,
      report.profitability.operatingMargin.prior,
      report.profitability.operatingMargin.delta,
      100,
    ),
    makeRow(
      sections.profitability,
      metrics.ebit,
      units.currency,
      report.profitability.ebit.current,
      report.profitability.ebit.prior,
      report.profitability.ebit.delta,
    ),
    makeRow(
      sections.profitability,
      metrics.ebitda,
      units.currency,
      report.profitability.ebitda.current,
      report.profitability.ebitda.prior,
      report.profitability.ebitda.delta,
    ),
    makeRow(
      sections.profitability,
      metrics.ebitdaMargin,
      units.percent,
      report.profitability.ebitdaMargin.current,
      report.profitability.ebitdaMargin.prior,
      report.profitability.ebitdaMargin.delta,
      100,
    ),
    makeRow(
      sections.profitability,
      metrics.netMargin,
      units.percent,
      report.profitability.netMargin.current,
      report.profitability.netMargin.prior,
      report.profitability.netMargin.delta,
      100,
    ),
    makeRow(
      sections.profitability,
      metrics.roa,
      units.percent,
      report.profitability.roa.current,
      report.profitability.roa.prior,
      report.profitability.roa.delta,
      100,
    ),
    makeRow(
      sections.profitability,
      metrics.roe,
      units.percent,
      report.profitability.roe.current,
      report.profitability.roe.prior,
      report.profitability.roe.delta,
      100,
    ),
    makeRow(
      sections.profitability,
      metrics.roce,
      units.percent,
      report.profitability.roce.current,
      report.profitability.roce.prior,
      report.profitability.roce.delta,
      100,
    ),
    makeRow(
      sections.debt,
      metrics.debtRatio,
      units.percent,
      report.debt.debtRatio.current,
      report.debt.debtRatio.prior,
      report.debt.debtRatio.delta,
      100,
    ),
    makeRow(
      sections.debt,
      metrics.equityRatio,
      units.percent,
      report.debt.equityRatio.current,
      report.debt.equityRatio.prior,
      report.debt.equityRatio.delta,
      100,
    ),
    makeRow(
      sections.debt,
      metrics.debtToEquity,
      units.ratio,
      report.debt.debtToEquity.current,
      report.debt.debtToEquity.prior,
      report.debt.debtToEquity.delta,
    ),
    makeRow(
      sections.debt,
      metrics.netDebt,
      units.currency,
      report.debt.netDebt.current,
      report.debt.netDebt.prior,
      report.debt.netDebt.delta,
    ),
    makeRow(
      sections.debt,
      metrics.debtToEbitda,
      units.ratio,
      report.debt.debtToEbitda.current,
      report.debt.debtToEbitda.prior,
      report.debt.debtToEbitda.delta,
    ),
    makeRow(
      sections.debt,
      metrics.interestCoverage,
      units.ratio,
      report.debt.interestCoverage.current,
      report.debt.interestCoverage.prior,
      report.debt.interestCoverage.delta,
    ),
    makeRow(
      sections.efficiency,
      metrics.assetTurnover,
      units.ratio,
      report.efficiency.assetTurnover.current,
      report.efficiency.assetTurnover.prior,
      report.efficiency.assetTurnover.delta,
    ),
    makeRow(
      sections.efficiency,
      metrics.inventoryTurnover,
      units.ratio,
      report.efficiency.inventoryTurnover.current,
      report.efficiency.inventoryTurnover.prior,
      report.efficiency.inventoryTurnover.delta,
    ),
    makeRow(
      sections.efficiency,
      metrics.receivablesTurnover,
      units.ratio,
      report.efficiency.receivablesTurnover.current,
      report.efficiency.receivablesTurnover.prior,
      report.efficiency.receivablesTurnover.delta,
    ),
    makeRow(
      sections.efficiency,
      metrics.payablesTurnover,
      units.ratio,
      report.efficiency.payablesTurnover.current,
      report.efficiency.payablesTurnover.prior,
      report.efficiency.payablesTurnover.delta,
    ),
    makeRow(
      sections.efficiency,
      metrics.dso,
      units.days,
      report.efficiency.dso.current,
      report.efficiency.dso.prior,
      report.efficiency.dso.delta,
    ),
    makeRow(
      sections.efficiency,
      metrics.dio,
      units.days,
      report.efficiency.dio.current,
      report.efficiency.dio.prior,
      report.efficiency.dio.delta,
    ),
    makeRow(
      sections.efficiency,
      metrics.dpo,
      units.days,
      report.efficiency.dpo.current,
      report.efficiency.dpo.prior,
      report.efficiency.dpo.delta,
    ),
    makeRow(
      sections.efficiency,
      metrics.cashConversionCycle,
      units.days,
      report.efficiency.cashConversionCycle.current,
      report.efficiency.cashConversionCycle.prior,
      report.efficiency.cashConversionCycle.delta,
    ),
    makeRow(
      sections.dupont,
      metrics.netProfitMargin,
      units.percent,
      report.dupont.netProfitMargin.current,
      report.dupont.netProfitMargin.prior,
      report.dupont.netProfitMargin.delta,
      100,
    ),
    makeRow(
      sections.dupont,
      metrics.assetTurnover,
      units.ratio,
      report.dupont.assetTurnover.current,
      report.dupont.assetTurnover.prior,
      report.dupont.assetTurnover.delta,
    ),
    makeRow(
      sections.dupont,
      metrics.equityMultiplier,
      units.ratio,
      report.dupont.equityMultiplier.current,
      report.dupont.equityMultiplier.prior,
      report.dupont.equityMultiplier.delta,
    ),
    makeRow(
      sections.dupont,
      metrics.reconstructedRoe,
      units.percent,
      report.dupont.reconstructedRoe.current,
      report.dupont.reconstructedRoe.prior,
      report.dupont.reconstructedRoe.delta,
      100,
    ),
    ...report.vertical.incomeStatement.lines.map((line) =>
      makeRow(
        sections.verticalPnl,
        `${line.code} ${line.name}`,
        units.percent,
        line.percentOfBase,
        line.priorPercentOfBase,
        line.deltaPercentPoints,
      ),
    ),
    ...report.vertical.balanceSheet.assetLines.map((line) =>
      makeRow(
        sections.verticalBs,
        `${line.code} ${line.name}`,
        units.percent,
        line.percentOfBase,
        line.priorPercentOfBase,
        line.deltaPercentPoints,
      ),
    ),
    ...report.vertical.balanceSheet.liabilityAndEquityLines.map((line) =>
      makeRow(
        sections.verticalBs,
        `${line.code} ${line.name}`,
        units.percent,
        line.percentOfBase,
        line.priorPercentOfBase,
        line.deltaPercentPoints,
      ),
    ),
    makeRow(
      sections.riskScores,
      metrics.altmanZPrime,
      units.score,
      report.riskScores.altmanZPrime.score,
      report.riskScores.altmanZPrime.priorScore,
      report.riskScores.altmanZPrime.delta,
    ),
    makeRow(
      sections.riskScores,
      metrics.in05,
      units.score,
      report.riskScores.in05.score,
      report.riskScores.in05.priorScore,
      report.riskScores.in05.delta,
    ),
    makeRow(
      sections.riskScores,
      metrics.taffler,
      units.score,
      report.riskScores.taffler.score,
      report.riskScores.taffler.priorScore,
      report.riskScores.taffler.delta,
    ),
  ];

  const content = encodeJournalCsv(
    [
      params.headers.company,
      params.headers.from,
      params.headers.to,
      params.headers.compareFrom,
      params.headers.compareTo,
      params.headers.currency,
      params.headers.section,
      params.headers.metric,
      params.headers.unit,
      params.headers.current,
      params.headers.prior,
      params.headers.delta,
    ],
    rows,
  );
  if (!content) {
    return null;
  }
  return {
    filename: `financial-analysis-${slugifyReportCompany(params.companyName)}-${currencySlug(params.currency)}-${params.fromDate}-to-${params.toDate}.csv`,
    content,
  };
}
