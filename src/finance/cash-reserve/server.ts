/**
 * Inputs of the cash reserve: bank and cash balances and average monthly
 * running costs from the ledger, planned bill payments from the payment
 * plan, and open customer invoices due in the horizon.
 */

import "server-only";

import { and, eq, gt, inArray, lt, sql } from "drizzle-orm";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  ledgerEntryStatuses,
  LineType,
} from "@/chart-of-accounts/enum";
import { isDepreciationExpenseAccount } from "@/chart-of-accounts/reports/financial-analysis/model";
import { nextAccountingDay } from "@/chart-of-accounts/shared/journal-validation";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import {
  annualOpeningBoundary,
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "@/chart-of-accounts/year-end/report-ledger";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { monthRange, monthStart } from "@/finance/ledger-trends/model";
import { loadLedgerMonthSeries } from "@/finance/ledger-trends/series";
import { PlanStatus } from "@/payment/bill/payment-plan/enum";
import { loadPaymentPlan } from "@/payment/bill/payment-plan/shared/load-plan";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import type { DatedCents } from "./model";

export interface CashAccountBalance {
  accountId: string;
  code: string;
  name: string;
  cents: number;
}

/** Bank and cash balances at the end of `today`, in the company currency. */
export async function loadCashBalances(
  tx: LedgerTransaction,
  companyId: string,
  today: string,
): Promise<CashAccountBalance[]> {
  const asOf = new Date(`${today}T00:00:00.000Z`);
  const signed = sql`case when ${journalEntryLines.type} = ${LineType.DEBIT} then 1 else -1 end * coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`;
  const rows = await tx
    .select({
      accountId: accountNodes.id,
      code: accountNodes.code,
      name: accountNodes.name,
      cents: sql<number>`round(coalesce(sum(${signed}), 0) * 100)`.mapWith(
        Number,
      ),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        eq(accountNodes.companyId, companyId),
        inArray(journalEntries.status, ledgerEntryStatuses),
        inArray(accountNodes.subtype, [
          AccountSubtype.BANK,
          AccountSubtype.CASH,
        ]),
        excludeAnnualClosingJournals(),
        excludeAnnualOpeningBridgeLines(),
        annualOpeningBoundary(companyId, asOf),
        lt(journalEntries.date, nextAccountingDay(asOf)),
      ),
    )
    .groupBy(accountNodes.id, accountNodes.code, accountNodes.name)
    .orderBy(accountNodes.code);
  return rows;
}

export interface MonthCost {
  month: string;
  cents: number;
}

/**
 * Running costs per complete month: every expense booking except cost of
 * goods sold (paid through the purchases already in the payment plan) and
 * depreciation (no cash leaves).
 */
export async function loadMonthlyRunningCosts(
  tx: LedgerTransaction,
  company: { id: string; currency: string | null },
  lastMonth: string,
  months: number,
): Promise<MonthCost[]> {
  const range = monthRange(lastMonth, months);
  const first = range[0] ?? lastMonth;
  const series = await loadLedgerMonthSeries(
    tx,
    company,
    monthStart(first),
    monthStart(lastMonth, 1),
    undefined,
    undefined,
  );
  if (typeof series === "string") {
    return range.map((month) => ({ month, cents: 0 }));
  }
  const expenseIds = [
    ...new Set(
      series.byAccount.filter((row) => !row.isRevenue).map((r) => r.accountId),
    ),
  ];
  const accounts =
    expenseIds.length > 0
      ? await tx
          .select({
            id: accountNodes.id,
            code: accountNodes.code,
            name: accountNodes.name,
            type: accountNodes.type,
            subtype: accountNodes.subtype,
          })
          .from(accountNodes)
          .where(inArray(accountNodes.id, expenseIds))
      : [];
  const running = new Set(
    accounts
      .filter(
        (account) =>
          account.subtype !== AccountSubtype.COGS &&
          !isDepreciationExpenseAccount(account),
      )
      .map((account) => account.id),
  );
  const byMonth = new Map(range.map((month) => [month, 0]));
  for (const row of series.byAccount) {
    if (
      !row.isRevenue &&
      running.has(row.accountId) &&
      byMonth.has(row.month)
    ) {
      byMonth.set(
        row.month,
        (byMonth.get(row.month) ?? 0) + Math.round(row.amount * 100),
      );
    }
  }
  return range.map((month) => ({ month, cents: byMonth.get(month) ?? 0 }));
}

export interface PlannedOutflows {
  outflows: DatedCents[];
  heldCents: number;
  otherCurrencies: string[];
}

/** Bills from the payment plan due by the horizon end (held ones apart). */
export async function loadPlannedOutflows(
  tx: LedgerTransaction,
  companyId: string,
  currency: string,
  today: string,
  horizonEnd: string,
): Promise<PlannedOutflows> {
  const plan = await loadPaymentPlan(tx, companyId, today);
  const outflows: DatedCents[] = [];
  let heldCents = 0;
  const otherCurrencies = new Set<string>();
  for (const row of plan) {
    if (row.currency.toUpperCase() !== currency) {
      otherCurrencies.add(row.currency.toUpperCase());
      continue;
    }
    if (row.status === PlanStatus.HELD) {
      heldCents += row.plannedCents;
      continue;
    }
    if (row.plannedDate <= horizonEnd) {
      outflows.push({ date: row.plannedDate, cents: row.plannedCents });
    }
  }
  return { outflows, heldCents, otherCurrencies: [...otherCurrencies] };
}

/** Open customer invoices due by the horizon end (overdue ones included). */
export async function loadReceivablesDue(
  tx: LedgerTransaction,
  companyId: string,
  currency: string,
  horizonEnd: string,
): Promise<DatedCents[]> {
  const { payments, credits, paymentJoin, creditJoin, openAmount } =
    getInvoiceOpenBalanceParts(tx, companyId, currency);
  const end = nextAccountingDay(new Date(`${horizonEnd}T00:00:00.000Z`));
  const rows = await tx
    .select({
      invoiceDate: paymentInvoices.invoiceDate,
      dueDate: paymentInvoices.dueDate,
      cents: sql<number>`round(${openAmount} * 100)`.mapWith(Number),
    })
    .from(paymentInvoices)
    .leftJoin(payments, paymentJoin)
    .leftJoin(credits, creditJoin)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        eq(paymentInvoices.status, InvoiceStatus.OPEN),
        gt(paymentInvoices.amount, "0"),
        sql`${paymentInvoices.currency} = ${currency}`,
        sql`coalesce(${paymentInvoices.dueDate}, ${paymentInvoices.invoiceDate}::timestamp) < ${end}`,
      ),
    );
  return rows
    .filter((row) => row.cents > 0)
    .map((row) => ({
      date: row.dueDate?.toISOString().slice(0, 10) ?? row.invoiceDate,
      cents: row.cents,
    }));
}
