import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { paymentBillLines, paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

interface VatAccounts {
  companyId: string;
  period: string;
  expense: string;
  payable: string;
  input: string;
  output: string;
  receivable: string;
  revenue: string;
}

export async function makeVatAccounts(
  companyId: string,
  startDate: Date,
  endDate: Date,
): Promise<VatAccounts> {
  const expense = crypto.randomUUID();
  const payable = crypto.randomUUID();
  const input = crypto.randomUUID();
  const output = crypto.randomUUID();
  const receivable = crypto.randomUUID();
  const revenue = crypto.randomUUID();
  const period = crypto.randomUUID();
  await db.insert(accountNodes).values([
    {
      id: expense,
      companyId,
      code: "500",
      name: "Supplies expense",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OPEX,
    },
    {
      id: payable,
      companyId,
      code: "321",
      name: "Supplier payable",
      type: AccountType.LIABILITY,
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
    },
    {
      id: input,
      companyId,
      code: "3431",
      name: "Recoverable VAT",
      type: AccountType.ASSET,
      subtype: AccountSubtype.VAT_RECEIVABLE,
    },
    {
      id: output,
      companyId,
      code: "3432",
      name: "Output VAT",
      type: AccountType.LIABILITY,
      subtype: AccountSubtype.VAT_PAYABLE,
    },
    {
      id: receivable,
      companyId,
      code: "311",
      name: "Trade receivables",
      type: AccountType.ASSET,
      subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
    },
    {
      id: revenue,
      companyId,
      code: "601",
      name: "Sales",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SALES,
    },
  ]);
  await db.insert(accountingPeriods).values({
    id: period,
    companyId,
    name: "VAT test period",
    startDate,
    endDate,
  });
  return {
    companyId,
    period,
    expense,
    payable,
    input,
    output,
    receivable,
    revenue,
  };
}

export async function seedVatBill(params: {
  companyId: string;
  date: Date;
  number: string;
  country?: string;
  rate?: number;
  recorded?: number;
  posted?: number;
  accounts?: VatAccounts;
}): Promise<{ id: string; lineId: string; entryId: string | null }> {
  const {
    companyId,
    date,
    number,
    country = "SK",
    rate = 0.23,
    recorded = 23,
    posted,
    accounts,
  } = params;
  const id = crypto.randomUUID();
  const lineId = crypto.randomUUID();
  const entryId = posted !== undefined && accounts ? crypto.randomUUID() : null;
  await db.insert(paymentBills).values({
    id,
    companyId,
    billDate: date,
    billNumber: number,
    supplierName: "Example Supply Co.",
    supplierVatNumber: `${country}0000000000`,
    currency: "EUR",
    subtotal: 100,
    taxAmount: recorded,
    total: 100 + recorded,
    journalEntryId: entryId,
    status: entryId ? BillStatus.APPROVED : BillStatus.RECEIVED,
    metadata: entryId ? { inputVatDeductible: true } : {},
  });
  await db.insert(paymentBillLines).values({
    id: lineId,
    billId: id,
    quantity: 1,
    unitPrice: 100,
    taxRate: rate,
    taxAmount: recorded,
    lineTotal: 100 + recorded,
    description: "Synthetic components",
  });
  if (entryId && accounts && posted !== undefined) {
    await db.insert(journalEntries).values({
      id: entryId,
      companyId,
      periodId: accounts.period,
      entryNumber: `J-${number}`,
      date,
      description: "Synthetic VAT discrepancy",
      sourceType: JournalSourceType.AP_BILL,
      sourceId: id,
      status: JournalEntryStatus.POSTED,
      postedAt: date,
    });
    await db.insert(journalEntryLines).values([
      {
        journalEntryId: entryId,
        accountId: accounts.expense,
        type: LineType.DEBIT,
        amount: 100 + recorded - posted,
        currency: "EUR",
      },
      {
        journalEntryId: entryId,
        accountId: accounts.input,
        type: LineType.DEBIT,
        amount: posted,
        currency: "EUR",
      },
      {
        journalEntryId: entryId,
        accountId: accounts.payable,
        type: LineType.CREDIT,
        amount: 100 + recorded,
        currency: "EUR",
      },
    ]);
  }
  return { id, lineId, entryId };
}

type BillLedgerLine = Pick<
  typeof journalEntryLines.$inferSelect,
  "type" | "amount"
> & {
  entryId: string;
  periodId: string;
  subtype: (typeof accountNodes.$inferSelect)["subtype"];
};

export async function readBillLedger(
  companyId: string,
  billId: string,
): Promise<BillLedgerLine[]> {
  return db
    .select({
      entryId: journalEntries.id,
      periodId: journalEntries.periodId,
      type: journalEntryLines.type,
      subtype: accountNodes.subtype,
      amount: journalEntryLines.amount,
    })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(
      accountNodes,
      and(
        eq(accountNodes.id, journalEntryLines.accountId),
        eq(accountNodes.companyId, companyId),
      ),
    )
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        eq(journalEntries.sourceId, billId),
        eq(journalEntries.sourceType, JournalSourceType.AP_BILL),
      ),
    )
    .orderBy(accountNodes.code);
}
