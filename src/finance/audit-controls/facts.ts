/**
 * Audit controls: read-only fact loaders.
 *
 * Reads the ledger, supplier bills and bank lines of one company and turns
 * them into the plain facts the pure detectors judge. Nothing here writes.
 */

import "server-only";

import {
  and,
  asc,
  desc,
  eq,
  gt,
  gte,
  inArray,
  lt,
  lte,
  ne,
  type SQL,
  sql,
} from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountType,
  JournalSourceType,
  ledgerEntryStatuses,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  computeFinancialAnalysis,
  inclusivePeriodDays,
  type LedgerAccountUnits,
} from "@/chart-of-accounts/reports/financial-analysis/model";
import {
  ledgerNetDebitUnits,
  type LedgerReportCurrencyScope,
  resolveLedgerReportScope,
} from "@/chart-of-accounts/shared/report-currency";
import { accountingYearClosings } from "@/chart-of-accounts/year-end/db";
import {
  annualOpeningBoundary,
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "@/chart-of-accounts/year-end/report-ledger";
import { contactPartners } from "@/contacts/db";
import { contactPartnerVerifications } from "@/contacts/verification/db";
import {
  VerificationCheckKind,
  VerificationStatus,
} from "@/contacts/verification/enum";
import { parseVerificationDetails } from "@/contacts/verification/repository";
import { bankStatementLines } from "@/finance/bank/db";
import { excludePeriodClosing } from "@/finance/supplier-evidence/monthly";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import {
  type AccountHistoryPoint,
  addDays,
  type BankLineFact,
  type IncomeAccountDelta,
  type IncomeStatementGroup,
  type JournalEntryFact,
  type JournalLineFact,
  normalizeIban,
  type PublishedAccountFact,
  type RatioSnapshot,
  type SupplierBillFact,
} from "./detectors";

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dayStart(day: string): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

interface MoneyLineColumns {
  amount: number;
  currency: string;
  functionalAmount: number | null;
  functionalCurrency: string | null;
}

/** The line amount stated in the company currency, or null if it cannot be. */
function amountInCompanyCurrency(
  line: MoneyLineColumns,
  currency: string,
): number | null {
  if (line.currency.toUpperCase() === currency) {
    return line.amount;
  }
  if (
    line.functionalAmount !== null &&
    line.functionalCurrency?.toUpperCase() === currency
  ) {
    return line.functionalAmount;
  }
  return null;
}

/** Stored enum value (an i18n key) to the plain code the detectors read. */
function accountTypeCode(type: string): string {
  switch (type) {
    case AccountType.ASSET:
      return "ASSET";
    case AccountType.LIABILITY:
      return "LIABILITY";
    case AccountType.EQUITY:
      return "EQUITY";
    case AccountType.REVENUE:
      return "REVENUE";
    case AccountType.EXPENSE:
      return "EXPENSE";
    default:
      return type;
  }
}

function sourceTypeCode(sourceType: string): string {
  return sourceType === JournalSourceType.MANUAL ? "MANUAL" : sourceType;
}

function billStatusCode(status: string): string {
  switch (status) {
    case BillStatus.DRAFT:
      return "DRAFT";
    case BillStatus.RECEIVED:
      return "RECEIVED";
    case BillStatus.APPROVED:
      return "APPROVED";
    case BillStatus.PAID:
      return "PAID";
    case BillStatus.DISPUTED:
      return "DISPUTED";
    case BillStatus.VOIDED:
      return "VOIDED";
    default:
      return status;
  }
}

function lineSide(type: string): "DEBIT" | "CREDIT" {
  return type === LineType.DEBIT ? "DEBIT" : "CREDIT";
}

// ---------------------------------------------------------------------------
// Journal facts
// ---------------------------------------------------------------------------

export interface JournalFacts {
  entries: JournalEntryFact[];
  history: Map<string, AccountHistoryPoint[]>;
}

export async function loadJournalFacts(
  companyId: string,
  currency: string,
  periodFrom: string,
  periodTo: string,
): Promise<JournalFacts> {
  const until = dayStart(addDays(periodTo, 1));
  const lines = await db
    .select({
      entryId: journalEntries.id,
      entryNumber: journalEntries.entryNumber,
      date: journalEntries.date,
      sourceType: journalEntries.sourceType,
      reversalOfId: journalEntries.reversalOfId,
      accountId: accountNodes.id,
      accountCode: accountNodes.code,
      accountName: accountNodes.name,
      accountType: accountNodes.type,
      lineType: journalEntryLines.type,
      amount: journalEntryLines.amount,
      currency: journalEntryLines.currency,
      functionalAmount: journalEntryLines.functionalAmount,
      functionalCurrency: journalEntryLines.functionalCurrency,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(journalEntryLines.accountId, accountNodes.id))
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        eq(accountNodes.companyId, companyId),
        inArray(journalEntries.status, ledgerEntryStatuses),
        eq(journalEntries.sourceType, JournalSourceType.MANUAL),
        gte(journalEntries.date, dayStart(periodFrom)),
        lt(journalEntries.date, until),
      ),
    )
    .orderBy(
      asc(journalEntries.date),
      asc(journalEntries.entryNumber),
      asc(journalEntryLines.sortOrder),
      asc(journalEntryLines.id),
    );

  const entriesById = new Map<string, JournalEntryFact>();
  const entryLines = new Map<string, JournalLineFact[]>();
  for (const row of lines) {
    let list = entryLines.get(row.entryId);
    if (!list) {
      list = [];
      entryLines.set(row.entryId, list);
      entriesById.set(row.entryId, {
        id: row.entryId,
        entryNumber: row.entryNumber,
        date: isoDay(row.date),
        sourceType: sourceTypeCode(row.sourceType),
        isReversal: row.reversalOfId !== null,
        lines: list,
      });
    }
    list.push({
      accountId: row.accountId,
      accountCode: row.accountCode,
      accountName: row.accountName,
      accountType: accountTypeCode(row.accountType),
      side: lineSide(row.lineType),
      amount: amountInCompanyCurrency(row, currency),
    });
  }

  const history = new Map<string, AccountHistoryPoint[]>();
  const accountIds = [...new Set(lines.map((row) => row.accountId))];
  if (accountIds.length > 0) {
    const historyRows = await db
      .select({
        accountId: journalEntryLines.accountId,
        entryId: journalEntries.id,
        date: journalEntries.date,
        lineType: journalEntryLines.type,
        amount: journalEntryLines.amount,
        currency: journalEntryLines.currency,
        functionalAmount: journalEntryLines.functionalAmount,
        functionalCurrency: journalEntryLines.functionalCurrency,
      })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntryLines.journalEntryId, journalEntries.id),
      )
      .where(
        and(
          eq(journalEntries.companyId, companyId),
          inArray(journalEntryLines.accountId, accountIds),
          inArray(journalEntries.status, ledgerEntryStatuses),
          ne(journalEntries.sourceType, JournalSourceType.PERIOD_CLOSE),
          lt(journalEntries.date, until),
        ),
      )
      .orderBy(asc(journalEntries.date), asc(journalEntryLines.id));

    for (const row of historyRows) {
      const amount = amountInCompanyCurrency(row, currency);
      if (amount === null) {
        continue;
      }
      const point: AccountHistoryPoint = {
        entryId: row.entryId,
        date: isoDay(row.date),
        side: lineSide(row.lineType),
        amount,
      };
      const list = history.get(row.accountId);
      if (list) {
        list.push(point);
      } else {
        history.set(row.accountId, [point]);
      }
    }
  }

  return { entries: [...entriesById.values()], history };
}

// ---------------------------------------------------------------------------
// Supplier bill and bank line facts
// ---------------------------------------------------------------------------

const billMetadataSchema = z.object({
  supplierIban: z.string().optional(),
  iban: z.string().optional(),
});

function readBillIban(
  metadata: z.output<typeof billMetadataSchema> | null,
): string | null {
  return metadata?.supplierIban ?? metadata?.iban ?? null;
}

/** Every bill issued up to the period end, with its supplier bank account. */
export async function loadBillFacts(
  companyId: string,
  periodTo: string,
): Promise<SupplierBillFact[]> {
  const rows = await db
    .select({
      id: paymentBills.id,
      supplierName: paymentBills.supplierName,
      supplierVatNumber: paymentBills.supplierVatNumber,
      billNumber: paymentBills.billNumber,
      billDate: paymentBills.billDate,
      createdAt: paymentBills.createdAt,
      status: paymentBills.status,
      currency: paymentBills.currency,
      total: paymentBills.total,
      metadata: paymentBills.metadata,
      vendorId: paymentBills.vendorId,
      postedDate: journalEntries.date,
    })
    .from(paymentBills)
    .leftJoin(
      journalEntries,
      and(
        eq(journalEntries.id, paymentBills.journalEntryId),
        eq(journalEntries.companyId, paymentBills.companyId),
      ),
    )
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        lt(paymentBills.billDate, dayStart(addDays(periodTo, 1))),
      ),
    )
    .orderBy(asc(paymentBills.billDate), asc(paymentBills.id));

  return rows.map((row) => {
    const metadata = billMetadataSchema.safeParse(row.metadata ?? {});
    return {
      id: row.id,
      supplierName: row.supplierName,
      supplierTaxId: row.supplierVatNumber,
      billNumber: row.billNumber,
      issueDate: isoDay(row.billDate),
      recordedAt: row.createdAt.toISOString(),
      postedDate: row.postedDate ? isoDay(row.postedDate) : null,
      status: billStatusCode(row.status),
      currency: row.currency,
      total: row.total,
      iban: readBillIban(metadata.success ? metadata.data : null),
      vendorId: row.vendorId,
    };
  });
}

/**
 * Latest published-bank-account register check per supplier contact, only
 * where the register answered with the account list (contact verification).
 */
export async function loadPublishedAccountFacts(
  companyId: string,
): Promise<Map<string, PublishedAccountFact>> {
  const rows = await db
    .selectDistinctOn([contactPartnerVerifications.partnerId], {
      partnerId: contactPartnerVerifications.partnerId,
      status: contactPartnerVerifications.status,
      details: contactPartnerVerifications.details,
      checkedAt: contactPartnerVerifications.checkedAt,
      partnerIban: contactPartners.iban,
    })
    .from(contactPartnerVerifications)
    .innerJoin(
      contactPartners,
      eq(contactPartners.id, contactPartnerVerifications.partnerId),
    )
    .where(
      and(
        eq(contactPartnerVerifications.companyId, companyId),
        eq(
          contactPartnerVerifications.checkKind,
          VerificationCheckKind.BANK_ACCOUNT,
        ),
        inArray(contactPartnerVerifications.status, [
          VerificationStatus.VERIFIED,
          VerificationStatus.WARNING,
          VerificationStatus.MISSING_IDENTIFIER,
        ]),
      ),
    )
    .orderBy(
      asc(contactPartnerVerifications.partnerId),
      desc(contactPartnerVerifications.checkedAt),
    );

  const facts = new Map<string, PublishedAccountFact>();
  for (const row of rows) {
    const ibans = (parseVerificationDetails(row.details).publishedIbans ?? [])
      .map((iban) => normalizeIban(iban))
      .filter((iban): iban is string => iban !== null);
    facts.set(row.partnerId, {
      ibans,
      checkedOn: isoDay(row.checkedAt),
      partnerIban: row.partnerIban,
    });
  }
  return facts;
}

/** Outflows the bank booked after the period end inside the look-ahead. */
export async function loadBankLineFacts(
  companyId: string,
  periodTo: string,
  lookaheadDays: number,
): Promise<BankLineFact[]> {
  const rows = await db
    .select({
      id: bankStatementLines.id,
      bookedDate: bankStatementLines.bookedDate,
      valueDate: bankStatementLines.valueDate,
      amount: bankStatementLines.amount,
      currency: bankStatementLines.currency,
      counterparty: bankStatementLines.counterparty,
      supplierBillId: bankStatementLines.supplierBillId,
      matchedJournalLineId: bankStatementLines.matchedJournalLineId,
    })
    .from(bankStatementLines)
    .where(
      and(
        eq(bankStatementLines.companyId, companyId),
        gt(bankStatementLines.bookedDate, periodTo),
        lte(bankStatementLines.bookedDate, addDays(periodTo, lookaheadDays)),
        lt(bankStatementLines.amount, "0"),
      ),
    )
    .orderBy(asc(bankStatementLines.bookedDate), asc(bankStatementLines.id));

  return rows.map((row) => ({
    id: row.id,
    bookedDate: row.bookedDate,
    valueDate: row.valueDate,
    amount: Number(row.amount),
    currency: row.currency,
    counterparty: row.counterparty,
    matched: row.supplierBillId !== null || row.matchedJournalLineId !== null,
  }));
}

// ---------------------------------------------------------------------------
// Ratio facts (reuses the financial-analysis model)
// ---------------------------------------------------------------------------

interface AggregatedAccountRow {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  debitUnits: string;
  foreignSummary: string | null;
}

function isAnnualOpeningJournal(): SQL {
  return sql`exists (
    select 1
    from ${accountingYearClosings}
    where ${accountingYearClosings.id} = ${journalEntries.sourceId}
      and ${accountingYearClosings.companyId} = ${journalEntries.companyId}
      and ${accountingYearClosings.postings} @> jsonb_build_array(
        jsonb_build_object('entryId', ${journalEntries.id}, 'stage', 'opening'::text)
      )
  )`;
}

async function aggregateAccounts(
  conditions: SQL[],
  scope: LedgerReportCurrencyScope,
): Promise<AggregatedAccountRow[]> {
  return db
    .select({
      accountId: accountNodes.id,
      code: accountNodes.code,
      name: accountNodes.name,
      type: accountNodes.type,
      subtype: accountNodes.subtype,
      debitUnits: ledgerNetDebitUnits(scope),
      foreignSummary: scope.useFunctionalAmount
        ? sql<
            string | null
          >`string_agg(distinct case when ${journalEntryLines.currency} <> ${scope.reportCurrency} then ${journalEntryLines.currency} else null end, ', ')`
        : sql<string | null>`null`,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(journalEntryLines.accountId, accountNodes.id))
    .where(and(...conditions))
    .groupBy(
      accountNodes.id,
      accountNodes.code,
      accountNodes.name,
      accountNodes.type,
      accountNodes.subtype,
    )
    .orderBy(accountNodes.code);
}

function toAccountUnits(
  rows: readonly AggregatedAccountRow[],
): LedgerAccountUnits[] {
  return rows.map((row) => ({
    accountId: row.accountId,
    code: row.code,
    name: row.name,
    type: row.type,
    subtype: row.subtype,
    debitUnits: BigInt(row.debitUnits),
  }));
}

function isIncomeStatementGroup(value: string): value is IncomeStatementGroup {
  return (
    value === "revenue" ||
    value === "cogs" ||
    value === "operatingExpenses" ||
    value === "financialExpense" ||
    value === "taxExpense"
  );
}

export type RatioFacts =
  | {
      status: "ok";
      /** Currency every money amount of the ratio findings is stated in. */
      currency: string;
      current: RatioSnapshot;
      prior: RatioSnapshot | null;
      accountDeltas: IncomeAccountDelta[];
    }
  | { status: "skipped" };

/**
 * Compares the scan period with the immediately preceding period of the same
 * length. Skipped when the ledger holds foreign-currency lines that cannot be
 * stated in one currency: ratios are never mixed across currencies.
 */
export async function loadRatioFacts(
  company: { id: string; currency: string | null },
  periodFrom: string,
  periodTo: string,
): Promise<RatioFacts> {
  const fromDate = dayStart(periodFrom);
  const toDate = dayStart(periodTo);
  const periodDays = inclusivePeriodDays(fromDate, toDate);
  const priorToDay = addDays(periodFrom, -1);
  const priorFromDay = addDays(priorToDay, -(periodDays - 1));
  const priorFromDate = dayStart(priorFromDay);
  const priorToDate = dayStart(priorToDay);
  const nextToDate = dayStart(addDays(periodTo, 1));
  const nextPriorToDate = dayStart(periodFrom);

  const baseConditions: SQL[] = [
    eq(journalEntries.companyId, company.id),
    eq(accountNodes.companyId, company.id),
    inArray(journalEntries.status, ledgerEntryStatuses),
    excludeAnnualClosingJournals(),
    excludeAnnualOpeningBridgeLines(),
  ];

  const scope = await resolveLedgerReportScope(
    company.currency,
    [...baseConditions, lt(journalEntries.date, nextToDate)],
    undefined,
    db,
  );
  if (!scope) {
    return { status: "skipped" };
  }

  const scopedConditions: SQL[] = [
    ...baseConditions,
    ...(scope.filterCurrency
      ? [eq(journalEntryLines.currency, scope.filterCurrency)]
      : []),
  ];
  const pnlTypes = [AccountType.REVENUE, AccountType.EXPENSE];

  const balanceSheet = (
    asOf: Date,
    next: Date,
  ): Promise<AggregatedAccountRow[]> =>
    aggregateAccounts(
      [
        ...scopedConditions,
        annualOpeningBoundary(company.id, asOf),
        lt(journalEntries.date, next),
      ],
      scope,
    );
  const profitLoss = (
    from: Date,
    next: Date,
  ): Promise<AggregatedAccountRow[]> =>
    aggregateAccounts(
      [
        ...scopedConditions,
        excludePeriodClosing(),
        sql`not ${isAnnualOpeningJournal()}`,
        inArray(accountNodes.type, pnlTypes),
        gte(journalEntries.date, from),
        lt(journalEntries.date, next),
      ],
      scope,
    );

  const currentBsRows = await balanceSheet(toDate, nextToDate);
  const currentPnlRows = await profitLoss(fromDate, nextToDate);
  const priorBsRows = await balanceSheet(priorToDate, nextPriorToDate);
  const priorPnlRows = await profitLoss(priorFromDate, nextPriorToDate);

  const computed = computeFinancialAnalysis({
    current: {
      balanceSheetRows: toAccountUnits(currentBsRows),
      pnlRows: toAccountUnits(currentPnlRows),
      periodDays,
    },
    prior: {
      balanceSheetRows: toAccountUnits(priorBsRows),
      pnlRows: toAccountUnits(priorPnlRows),
      periodDays: inclusivePeriodDays(priorFromDate, priorToDate),
    },
    disclaimer: "",
  });

  const snapshot = (side: "current" | "prior"): RatioSnapshot => ({
    grossMargin: computed.profitability.grossMargin[side],
    operatingMargin: computed.profitability.operatingMargin[side],
    netMargin: computed.profitability.netMargin[side],
    quickRatio: computed.liquidity.quickRatio[side],
    currentRatio: computed.liquidity.currentRatio[side],
    cashRatio: computed.liquidity.cashRatio[side],
    debtRatio: computed.debt.debtRatio[side],
    equityRatio: computed.debt.equityRatio[side],
    assetTurnover: computed.efficiency.assetTurnover[side],
    totalEquity: computed.baseTotals[side].totalEquity,
  });

  const accountDeltas: IncomeAccountDelta[] = [];
  for (const line of computed.vertical.incomeStatement.lines) {
    if (isIncomeStatementGroup(line.group)) {
      accountDeltas.push({
        accountId: line.accountId,
        code: line.code,
        name: line.name,
        group: line.group,
        currentAmount: line.amount,
        priorAmount: line.priorAmount,
      });
    }
  }

  return {
    status: "ok",
    currency: scope.reportCurrency,
    current: snapshot("current"),
    prior:
      priorBsRows.length === 0 && priorPnlRows.length === 0
        ? null
        : snapshot("prior"),
    accountDeltas,
  };
}
