import { z } from "zod";

import { buildBookPlan } from "@/assets/book-plan";
import { AssetStatus } from "@/assets/enum";
import { ledgerDecimalUnits } from "@/finance/monthly-profit/amount";

const UNITS_PER_MAJOR = 10_000;
const ZERO = BigInt(0);

export const STATUTORY_DRAFT_DISCLAIMER =
  "Draft financial statement notes and profit-disposition schedule generated for accountant review and competent-body approval. Not a certified statutory filing.";

export const profitDispositionResolutionSchema = z.object({
  resolutionDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/u)
    .optional(),
  competentBody: z.string().trim().max(200).optional(),
  netResult: z.number().finite(),
  toLegalReserve: z.number().finite(),
  toRetainedEarnings: z.number().finite(),
  toDividends: z.number().finite(),
  toLossCoverage: z.number().finite(),
  notes: z.string().trim().max(2000).optional(),
});

export type ProfitDispositionResolution = z.infer<
  typeof profitDispositionResolutionSchema
>;

export const entityMetadataSummarySchema = z.object({
  companyId: z.string().uuid(),
  companyName: z.string(),
  companyType: z.string(),
  country: z.string().nullable(),
  countryProfile: z.string(),
  statementFramework: z.string(),
  currency: z.string(),
  fiscalYear: z.number().int(),
  fiscalYearStartMonth: z.number().int(),
  periodFrom: z.string(),
  periodThrough: z.string(),
  taxRegime: z.string().nullable(),
  taxId: z.string().nullable(),
  registrationNumber: z.string().nullable(),
  vatNumber: z.string().nullable(),
  addressSummary: z.string().nullable(),
});

export type EntityMetadataSummary = z.infer<typeof entityMetadataSummarySchema>;

export const periodGovernanceSummarySchema = z.object({
  totalPeriods: z.number().int(),
  openPeriods: z.number().int(),
  closedPeriods: z.number().int(),
  lockedPeriods: z.number().int(),
  draftEntryCount: z.number().int(),
  hasUnclosedPeriods: z.boolean(),
  hasOpenDrafts: z.boolean(),
});

export type PeriodGovernanceSummary = z.infer<
  typeof periodGovernanceSummarySchema
>;

export const keyBalanceSummarySchema = z.object({
  cashAndBank: z.number(),
  accountsReceivable: z.number(),
  inventory: z.number(),
  fixedAssetsNet: z.number(),
  accountsPayable: z.number(),
  totalDebt: z.number(),
  totalAssets: z.number(),
  totalLiabilities: z.number(),
  totalEquity: z.number(),
  totalRevenue: z.number(),
  totalExpenses: z.number(),
  netIncome: z.number(),
  isBalanced: z.boolean(),
});

export type KeyBalanceSummary = z.infer<typeof keyBalanceSummarySchema>;

export const fixedAssetScheduleSummarySchema = z.object({
  assetCount: z.number().int(),
  activeCount: z.number().int(),
  retiredCount: z.number().int(),
  registerGrossCost: z.number(),
  registerAccumulatedDepreciation: z.number(),
  registerNetBookValue: z.number(),
  glFixedAssetsGross: z.number(),
  glAccumulatedDepreciation: z.number(),
  glFixedAssetsNet: z.number(),
});

export type FixedAssetScheduleSummary = z.infer<
  typeof fixedAssetScheduleSummarySchema
>;

export const equityRollForwardSummarySchema = z.object({
  openingEquity: z.number(),
  netIncome: z.number(),
  capitalMovements: z.number(),
  dividendsDistributions: z.number(),
  reserveMovements: z.number(),
  priorPeriodAndReserveAdjustments: z.number(),
  closingEquity: z.number(),
  difference: z.number(),
  reconciles: z.boolean(),
});

export type EquityRollForwardSummary = z.infer<
  typeof equityRollForwardSummarySchema
>;

function toLedgerUnits(value: number): bigint {
  return BigInt(Math.round(value * UNITS_PER_MAJOR));
}

function unitsToNumber(units: bigint): number {
  return Number(units) / UNITS_PER_MAJOR;
}

export interface ProfitDispositionCheck {
  valid: boolean;
  allocatedTotal: number;
  difference: number;
}

/**
 * Exact 1/10,000 BigInt validation that profit/loss disposition allocations
 * equal netResult without floating-point drift.
 */
export function validateProfitDisposition(
  resolution: ProfitDispositionResolution,
): ProfitDispositionCheck {
  const netUnits = toLedgerUnits(resolution.netResult);
  const allocatedUnits =
    toLedgerUnits(resolution.toLegalReserve) +
    toLedgerUnits(resolution.toRetainedEarnings) +
    toLedgerUnits(resolution.toDividends) +
    toLedgerUnits(resolution.toLossCoverage);
  const diffUnits = netUnits - allocatedUnits;
  return {
    valid: diffUnits === ZERO,
    allocatedTotal: unitsToNumber(allocatedUnits),
    difference: unitsToNumber(diffUnits),
  };
}

export interface FixedAssetRegisterRow {
  status: string;
  acquisitionCost: string;
  currency: string;
  acquiredOn: string;
  depreciationStartOn: string | null;
  usefulLifeMonths: number | null;
  residualValue: string | null;
  fiscalStartMonth: number | null;
  retiredOn: string | null;
}

export function summarizeFixedAssets(params: {
  assets: readonly FixedAssetRegisterRow[];
  fiscalYearEnd: string;
  reportCurrency: string;
  glGrossUnits: bigint;
  glAccumulatedDepreciationUnits: bigint;
}): FixedAssetScheduleSummary {
  let assetCount = 0;
  let activeCount = 0;
  let retiredCount = 0;
  let grossUnits = ZERO;
  let accumDeprUnits = ZERO;

  for (const asset of params.assets) {
    if (asset.acquiredOn > params.fiscalYearEnd) {
      continue;
    }
    if (asset.currency.toUpperCase() !== params.reportCurrency.toUpperCase()) {
      continue;
    }
    assetCount += 1;
    const retiredByEnd =
      asset.status === AssetStatus.RETIRED &&
      asset.retiredOn !== null &&
      asset.retiredOn <= params.fiscalYearEnd;
    if (retiredByEnd) {
      retiredCount += 1;
      continue;
    }
    activeCount += 1;
    const costUnits = ledgerDecimalUnits(asset.acquisitionCost);
    grossUnits += costUnits;

    if (
      asset.depreciationStartOn &&
      asset.usefulLifeMonths !== null &&
      asset.residualValue !== null &&
      asset.fiscalStartMonth !== null
    ) {
      const plan = buildBookPlan({
        acquisitionCost: asset.acquisitionCost,
        residualValue: asset.residualValue,
        depreciationStartOn: asset.depreciationStartOn,
        usefulLifeMonths: asset.usefulLifeMonths,
        fiscalStartMonth: asset.fiscalStartMonth,
        retiredOn: asset.retiredOn,
      });
      let assetAccumUnits = ZERO;
      for (const period of plan.periods) {
        if (period.periodEnd <= params.fiscalYearEnd) {
          assetAccumUnits = ledgerDecimalUnits(period.accumulatedDepreciation);
        }
      }
      accumDeprUnits += assetAccumUnits;
    }
  }

  const netBookUnits = grossUnits - accumDeprUnits;
  const glNetUnits =
    params.glGrossUnits - params.glAccumulatedDepreciationUnits;

  return {
    assetCount,
    activeCount,
    retiredCount,
    registerGrossCost: unitsToNumber(grossUnits),
    registerAccumulatedDepreciation: unitsToNumber(accumDeprUnits),
    registerNetBookValue: unitsToNumber(netBookUnits),
    glFixedAssetsGross: unitsToNumber(params.glGrossUnits),
    glAccumulatedDepreciation: unitsToNumber(
      params.glAccumulatedDepreciationUnits,
    ),
    glFixedAssetsNet: unitsToNumber(glNetUnits),
  };
}

function formatAmountText(amount: number, currency: string): string {
  const fixed = amount.toFixed(2);
  return `${fixed} ${currency}`;
}

export interface StatementNotesMarkdownInput {
  disclaimer: string;
  entity: EntityMetadataSummary;
  governance: PeriodGovernanceSummary;
  keyBalances: KeyBalanceSummary;
  fixedAssets: FixedAssetScheduleSummary;
  equitySummary: EquityRollForwardSummary;
  noteStatus: string;
  revision: number | null;
  accountingPoliciesSummary: string;
  goingConcernNote: string;
  subsequentEventsNote: string | null;
  contingentLiabilitiesNote: string | null;
  profitDispositionResolution: ProfitDispositionResolution | null;
}

/**
 * Generates a structured Markdown draft package for accountant review and
 * competent-body approval, always flagged with the statutory disclaimer.
 */
export function buildStatementNotesMarkdown(
  input: StatementNotesMarkdownInput,
): string {
  const cur = input.entity.currency;
  const fmt = (value: number): string => formatAmountText(value, cur);
  const lines: string[] = [
    `# Financial Statement Notes & Profit Disposition Draft — FY ${input.entity.fiscalYear}`,
    "",
    `> **Notice:** ${input.disclaimer}`,
    "",
    `- **Entity:** ${input.entity.companyName}`,
    `- **Reporting Period:** ${input.entity.periodFrom} to ${input.entity.periodThrough}`,
    `- **Reporting Currency:** ${cur}`,
    `- **Country Profile / Framework:** ${input.entity.countryProfile} (${input.entity.statementFramework})`,
    `- **Draft Status:** ${input.noteStatus}${input.revision !== null ? ` (Revision #${input.revision})` : " (Unsaved draft)"}`,
    "",
    "## 1. Entity Identification & Governance",
    "",
    `| Field | Value |`,
    `| --- | --- |`,
    `| Legal Name | ${input.entity.companyName} |`,
    `| Registration Number | ${input.entity.registrationNumber ?? "Not recorded"} |`,
    `| Tax ID | ${input.entity.taxId ?? "Not recorded"} |`,
    `| VAT Number | ${input.entity.vatNumber ?? "Not recorded"} |`,
    `| Registered Address | ${input.entity.addressSummary ?? "Not recorded"} |`,
    `| Active Tax Regime | ${input.entity.taxRegime ?? "Not recorded"} |`,
    `| Accounting Periods | ${input.governance.closedPeriods} closed, ${input.governance.lockedPeriods} locked, ${input.governance.openPeriods} open (total ${input.governance.totalPeriods}) |`,
    `| Unposted Draft Entries | ${input.governance.draftEntryCount} |`,
    "",
    "## 2. Significant Accounting Policies & Going Concern",
    "",
    "### Accounting Policies",
    input.accountingPoliciesSummary.trim() ||
      "_Pending accountant input: document measurement bases, depreciation methods, revenue recognition, and FX translation policies._",
    "",
    "### Going Concern Assessment",
    input.goingConcernNote.trim() ||
      "_Pending accountant input: confirm going concern basis and disclose any material uncertainties._",
    "",
    "## 3. Statement of Financial Position — Key Balances",
    "",
    `| Balance Sheet / P&L Line | Amount |`,
    `| --- | ---: |`,
    `| Cash & Bank | ${fmt(input.keyBalances.cashAndBank)} |`,
    `| Accounts Receivable | ${fmt(input.keyBalances.accountsReceivable)} |`,
    `| Inventory | ${fmt(input.keyBalances.inventory)} |`,
    `| Fixed Assets (Net) | ${fmt(input.keyBalances.fixedAssetsNet)} |`,
    `| **Total Assets** | **${fmt(input.keyBalances.totalAssets)}** |`,
    `| Accounts Payable | ${fmt(input.keyBalances.accountsPayable)} |`,
    `| Short & Long-Term Debt | ${fmt(input.keyBalances.totalDebt)} |`,
    `| **Total Liabilities** | **${fmt(input.keyBalances.totalLiabilities)}** |`,
    `| **Total Equity** | **${fmt(input.keyBalances.totalEquity)}** |`,
    `| Total Revenue | ${fmt(input.keyBalances.totalRevenue)} |`,
    `| Total Expenses | ${fmt(input.keyBalances.totalExpenses)} |`,
    `| **Net Profit / (Loss)** | **${fmt(input.keyBalances.netIncome)}** |`,
    "",
    "## 4. Fixed Assets & Accumulated Depreciation Schedule",
    "",
    `| Metric | Asset Register | General Ledger |`,
    `| --- | ---: | ---: |`,
    `| Active Assets / Retired | ${input.fixedAssets.activeCount} active / ${input.fixedAssets.retiredCount} retired | — |`,
    `| Gross Acquisition Cost | ${fmt(input.fixedAssets.registerGrossCost)} | ${fmt(input.fixedAssets.glFixedAssetsGross)} |`,
    `| Accumulated Depreciation | ${fmt(input.fixedAssets.registerAccumulatedDepreciation)} | ${fmt(input.fixedAssets.glAccumulatedDepreciation)} |`,
    `| Net Book Value | ${fmt(input.fixedAssets.registerNetBookValue)} | ${fmt(input.fixedAssets.glFixedAssetsNet)} |`,
    "",
    "## 5. Equity Roll-Forward Summary",
    "",
    `| Component | Amount |`,
    `| --- | ---: |`,
    `| Opening Equity | ${fmt(input.equitySummary.openingEquity)} |`,
    `| Current Period Profit / (Loss) | ${fmt(input.equitySummary.netIncome)} |`,
    `| Capital Movements (Net) | ${fmt(input.equitySummary.capitalMovements)} |`,
    `| Dividends & Distributions | ${fmt(input.equitySummary.dividendsDistributions)} |`,
    `| Reserves & Prior Period Adjustments | ${fmt(input.equitySummary.priorPeriodAndReserveAdjustments)} |`,
    `| **Closing Equity** | **${fmt(input.equitySummary.closingEquity)}** |`,
    `| Reconciliation Status | ${input.equitySummary.reconciles ? "Reconciled" : `Discrepancy (${fmt(input.equitySummary.difference)})`} |`,
    "",
    "## 6. Profit / Loss Disposition Proposal (Account 431)",
    "",
  ];

  if (input.profitDispositionResolution) {
    const res = input.profitDispositionResolution;
    const check = validateProfitDisposition(res);
    lines.push(
      `- **Competent Body:** ${res.competentBody ?? "Pending designation"}`,
      `- **Resolution Date:** ${res.resolutionDate ?? "Pending approval"}`,
      "",
      `| Allocation Item | Amount |`,
      `| --- | ---: |`,
      `| Net Result to Allocate | ${fmt(res.netResult)} |`,
      `| Transfer to Legal Reserve Fund | ${fmt(res.toLegalReserve)} |`,
      `| Transfer to Retained Earnings | ${fmt(res.toRetainedEarnings)} |`,
      `| Dividends / Profit Shares | ${fmt(res.toDividends)} |`,
      `| Coverage of Prior Losses | ${fmt(res.toLossCoverage)} |`,
      `| **Total Allocated** | **${fmt(check.allocatedTotal)}** |`,
      `| Allocation Check | ${check.valid ? "Balanced" : `Unbalanced (${fmt(check.difference)})`} |`,
    );
    if (res.notes) {
      lines.push("", `**Resolution Notes:** ${res.notes}`);
    }
  } else {
    lines.push(
      "_No profit/loss disposition proposal recorded yet. Proposed allocation must be approved by the competent corporate body before posting account 431 transfers._",
    );
  }

  lines.push(
    "",
    "## 7. Subsequent Events & Contingent Liabilities",
    "",
    "### Subsequent Events",
    input.subsequentEventsNote?.trim() || "None disclosed.",
    "",
    "### Contingent Liabilities & Off-Balance-Sheet Commitments",
    input.contingentLiabilitiesNote?.trim() || "None disclosed.",
  );

  if (input.governance.hasOpenDrafts || input.governance.hasUnclosedPeriods) {
    lines.push(
      "",
      "### Open Ledger Governance Items",
      `- Open accounting periods in fiscal year: ${input.governance.openPeriods}`,
      `- Unposted draft journal entries in fiscal year: ${input.governance.draftEntryCount}`,
    );
  }

  lines.push("", "---", "", `*${input.disclaimer}*`, "");
  return lines.join("\n");
}
