import "server-only";

import {
  and,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { type SubqueryWithSelection, unionAll } from "drizzle-orm/pg-core";
import type { db } from "next-vibe/database";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { bankStatementLines, bankStatementLineSplits } from "@/finance/bank/db";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import {
  vendorCreditAllocations,
  vendorCreditNotes,
} from "@/payment/vendor-credit/db";
import {
  VendorCreditAllocationKind,
  VendorCreditStatus,
} from "@/payment/vendor-credit/enum";

/**
 * Without a cut-off only unreversed postings count. As of a cut-off, a posting
 * reversed on or after that day still counted on the day before it.
 */
function liveJournalEntry(asOfExclusive: Date | undefined): SQL | undefined {
  const unreversed = and(
    eq(journalEntries.status, JournalEntryStatus.POSTED),
    isNull(journalEntries.reversedById),
  );
  if (!asOfExclusive) {
    return unreversed;
  }
  return or(
    unreversed,
    and(
      eq(journalEntries.status, JournalEntryStatus.REVERSED),
      sql`exists (select 1 from ${journalEntries} as "as_of_reversal" where "as_of_reversal"."id" = ${journalEntries.reversedById} and "as_of_reversal"."date" >= ${asOfExclusive.toISOString()}::timestamp)`,
    ),
  );
}

/** Same rule for a timestamp that marks a row as undone (allocation reversal). */
function liveUntil(
  undoneAt: typeof vendorCreditAllocations.reversedAt,
  asOfExclusive: Date | undefined,
): SQL | undefined {
  return asOfExclusive
    ? or(isNull(undoneAt), gte(undoneAt, asOfExclusive))
    : isNull(undoneAt);
}

/** Amount received per invoice (see getInvoicePaymentsSubquery). */
export type InvoicePaymentsSubquery = SubqueryWithSelection<
  {
    invoiceId: SQL.Aliased<string>;
    companyId: SQL.Aliased<string>;
    currency: SQL.Aliased<string>;
    received: SQL.Aliased<string>;
  },
  "invoice_payments"
>;

/** Amount paid per bill (see getBillPaymentsSubquery). */
export type BillPaymentsSubquery = SubqueryWithSelection<
  {
    billId: SQL.Aliased<string>;
    currency: SQL.Aliased<string>;
    paid: SQL.Aliased<string>;
  },
  "bill_payments"
>;

interface InvoiceOpenBalanceParts {
  payments: InvoicePaymentsSubquery;
  credits: SubqueryWithSelection<
    {
      invoiceId: SQL.Aliased<string>;
      companyId: typeof paymentInvoices.companyId;
      currency: typeof paymentInvoices.currency;
      credited: SQL.Aliased<string>;
    },
    "invoice_credits"
  >;
  paymentJoin: SQL | undefined;
  creditJoin: SQL | undefined;
  amountPaid: SQL<string>;
  openAmount: SQL<string>;
}

export function getInvoiceOpenBalanceParts(
  client: Pick<typeof db, "select">,
  companyId?: string,
  currency?: string,
  asOfExclusive?: Date,
): InvoiceOpenBalanceParts {
  const payments = getInvoicePaymentsSubquery(
    client,
    companyId,
    currency,
    asOfExclusive,
  );

  const originalId = sql<string>`${paymentInvoices.metadata}->>'originalInvoiceId'`;
  const credits = client
    .select({
      invoiceId: originalId.as("original_invoice_id"),
      companyId: paymentInvoices.companyId,
      currency: paymentInvoices.currency,
      credited: sql<string>`sum(-${paymentInvoices.amount})`.as("credited"),
    })
    .from(paymentInvoices)
    .where(
      and(
        companyId ? eq(paymentInvoices.companyId, companyId) : undefined,
        currency ? sql`${paymentInvoices.currency} = ${currency}` : undefined,
        asOfExclusive
          ? lt(paymentInvoices.createdAt, asOfExclusive)
          : undefined,
        eq(paymentInvoices.status, InvoiceStatus.OPEN),
        sql`${paymentInvoices.amount} < 0`,
      ),
    )
    .groupBy(originalId, paymentInvoices.companyId, paymentInvoices.currency)
    .as("invoice_credits");

  const paymentJoin = and(
    sql`${payments.invoiceId} = ${paymentInvoices.id}`,
    sql`${payments.companyId} = ${paymentInvoices.companyId}`,
    sql`${payments.currency} = ${paymentInvoices.currency}`,
  );
  const creditJoin = and(
    sql`${credits.invoiceId} = ${paymentInvoices.id}::text`,
    eq(credits.companyId, paymentInvoices.companyId),
    eq(credits.currency, paymentInvoices.currency),
  );
  const amountPaid = sql<string>`coalesce(${payments.received}, 0)`;
  const openAmount = sql<string>`greatest(0, round(${paymentInvoices.amount} - ${amountPaid} - coalesce(${credits.credited}, 0), 2))`;

  return { payments, credits, paymentJoin, creditJoin, amountPaid, openAmount };
}

/**
 * What the customer paid beyond the invoice after its credit notes, in cents.
 * Reads the receivable itself: a refund a card processor already paid out
 * never touched it, so it does not count as money the customer is still owed.
 */
export async function readCustomerCreditCents(
  client: Pick<typeof db, "select">,
  invoice: { id: string; companyId: string; currency: string },
): Promise<number> {
  const { payments, paymentJoin, amountPaid } = getInvoiceOpenBalanceParts(
    client,
    invoice.companyId,
    invoice.currency,
  );
  const [paid] = await client
    .select({ amount: amountPaid })
    .from(paymentInvoices)
    .leftJoin(payments, paymentJoin)
    .where(eq(paymentInvoices.id, invoice.id));
  const [billed] = await client
    .select({
      amount: sql<string>`coalesce(sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end), 0)`,
    })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .innerJoin(paymentInvoices, eq(paymentInvoices.id, journalEntries.sourceId))
    .where(
      and(
        eq(journalEntries.companyId, invoice.companyId),
        eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
        isNull(journalEntries.reversalOfId),
        liveJournalEntry(undefined),
        eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_RECEIVABLE),
        eq(journalEntryLines.currency, invoice.currency),
        or(
          eq(paymentInvoices.id, invoice.id),
          sql`${paymentInvoices.metadata}->>'originalInvoiceId' = ${invoice.id}`,
        ),
      ),
    );
  return Math.max(
    0,
    Math.round((Number(paid?.amount ?? 0) - Number(billed?.amount ?? 0)) * 100),
  );
}

/**
 * Amount received per invoice and still held: AR_PAYMENT credits to
 * receivables less what went back to the customer (AR_REFUND debits), plus
 * every posted bank-split allocation to the invoice. A split posts one
 * BANK_RECONCILIATION entry for the whole bank line, so its per-invoice
 * amount lives in bank_statement_line_splits, not in the entry's source.
 */
export function getInvoicePaymentsSubquery(
  client: Pick<typeof db, "select">,
  companyId?: string,
  currency?: string,
  asOfExclusive?: Date,
): InvoicePaymentsSubquery {
  const ledgerRows = client
    .select({
      invoiceId: sql<string>`${journalEntries.sourceId}`.as("pay_invoice_id"),
      companyId: sql<string>`${journalEntries.companyId}`.as("pay_company_id"),
      currency: sql<string>`${journalEntryLines.currency}`.as("pay_currency"),
      amount:
        sql<string>`case when ${journalEntryLines.type} = ${LineType.CREDIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end`.as(
          "pay_amount",
        ),
    })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        companyId ? eq(journalEntries.companyId, companyId) : undefined,
        currency ? eq(journalEntryLines.currency, currency) : undefined,
        asOfExclusive ? lt(journalEntries.date, asOfExclusive) : undefined,
        eq(accountNodes.companyId, journalEntries.companyId),
        or(
          and(
            eq(journalEntries.sourceType, JournalSourceType.AR_PAYMENT),
            eq(journalEntryLines.type, LineType.CREDIT),
          ),
          and(
            eq(journalEntries.sourceType, JournalSourceType.AR_REFUND),
            eq(journalEntryLines.type, LineType.DEBIT),
          ),
        ),
        isNull(journalEntries.reversalOfId),
        liveJournalEntry(asOfExclusive),
        eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_RECEIVABLE),
      ),
    );
  const splitRows = client
    .select({
      invoiceId: sql<string>`${bankStatementLineSplits.invoiceId}`.as(
        "pay_invoice_id",
      ),
      companyId: sql<string>`${bankStatementLineSplits.companyId}`.as(
        "pay_company_id",
      ),
      currency: sql<string>`${bankStatementLines.currency}`.as("pay_currency"),
      amount: sql<string>`${bankStatementLineSplits.amount}`.as("pay_amount"),
    })
    .from(bankStatementLineSplits)
    .innerJoin(
      bankStatementLines,
      eq(bankStatementLines.id, bankStatementLineSplits.bankStatementLineId),
    )
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, bankStatementLineSplits.createdJournalEntryId),
    )
    .where(
      and(
        companyId
          ? eq(bankStatementLineSplits.companyId, companyId)
          : undefined,
        currency ? eq(bankStatementLines.currency, currency) : undefined,
        asOfExclusive ? lt(journalEntries.date, asOfExclusive) : undefined,
        eq(bankStatementLineSplits.targetType, "invoice"),
        isNotNull(bankStatementLineSplits.invoiceId),
        eq(journalEntries.companyId, bankStatementLineSplits.companyId),
        isNull(journalEntries.reversalOfId),
        liveJournalEntry(asOfExclusive),
      ),
    );
  const rows = unionAll(ledgerRows, splitRows).as("invoice_payment_rows");
  return client
    .select({
      invoiceId: rows.invoiceId,
      companyId: rows.companyId,
      currency: rows.currency,
      received: sql<string>`sum(${rows.amount})`.as("received"),
    })
    .from(rows)
    .groupBy(rows.invoiceId, rows.companyId, rows.currency)
    .as("invoice_payments");
}

/**
 * Amount settled per bill: AP_PAYMENT debits to payables, every posted
 * bank-split allocation to the bill (stored negative on the split row) and
 * every live supplier credit note allocation (kind BILL) of a posted note.
 * Join on `billId` + `currency`; `paid` is a positive decimal string.
 */
export function getBillPaymentsSubquery(
  client: Pick<typeof db, "select">,
  companyId: string | readonly string[],
  currency?: string,
  asOfExclusive?: Date,
): BillPaymentsSubquery {
  const companies = typeof companyId === "string" ? [companyId] : companyId;
  const ledgerRows = client
    .select({
      billId: sql<string>`${journalEntries.sourceId}`.as("pay_bill_id"),
      currency: sql<string>`${journalEntryLines.currency}`.as("pay_currency"),
      amount: sql<string>`${journalEntryLines.amount}`.as("pay_amount"),
    })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        inArray(journalEntries.companyId, companies),
        currency ? eq(journalEntryLines.currency, currency) : undefined,
        asOfExclusive ? lt(journalEntries.date, asOfExclusive) : undefined,
        eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
        isNull(journalEntries.reversalOfId),
        liveJournalEntry(asOfExclusive),
        inArray(accountNodes.companyId, companies),
        eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_PAYABLE),
        eq(journalEntryLines.type, LineType.DEBIT),
      ),
    );
  const splitRows = client
    .select({
      billId: sql<string>`${bankStatementLineSplits.billId}`.as("pay_bill_id"),
      currency: sql<string>`${bankStatementLines.currency}`.as("pay_currency"),
      amount: sql<string>`-${bankStatementLineSplits.amount}`.as("pay_amount"),
    })
    .from(bankStatementLineSplits)
    .innerJoin(
      bankStatementLines,
      eq(bankStatementLines.id, bankStatementLineSplits.bankStatementLineId),
    )
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, bankStatementLineSplits.createdJournalEntryId),
    )
    .where(
      and(
        inArray(bankStatementLineSplits.companyId, companies),
        currency ? eq(bankStatementLines.currency, currency) : undefined,
        asOfExclusive ? lt(journalEntries.date, asOfExclusive) : undefined,
        eq(bankStatementLineSplits.targetType, "bill"),
        isNotNull(bankStatementLineSplits.billId),
        inArray(journalEntries.companyId, companies),
        isNull(journalEntries.reversalOfId),
        liveJournalEntry(asOfExclusive),
      ),
    );
  const creditRows = client
    .select({
      billId: sql<string>`${vendorCreditAllocations.billId}`.as("pay_bill_id"),
      currency: sql<string>`${vendorCreditNotes.currency}`.as("pay_currency"),
      amount: sql<string>`${vendorCreditAllocations.amount}`.as("pay_amount"),
    })
    .from(vendorCreditAllocations)
    .innerJoin(
      vendorCreditNotes,
      eq(vendorCreditNotes.id, vendorCreditAllocations.creditNoteId),
    )
    .where(
      and(
        inArray(vendorCreditAllocations.companyId, companies),
        inArray(vendorCreditNotes.companyId, companies),
        currency ? sql`${vendorCreditNotes.currency} = ${currency}` : undefined,
        asOfExclusive
          ? lt(vendorCreditAllocations.allocatedAt, asOfExclusive)
          : undefined,
        eq(vendorCreditAllocations.kind, VendorCreditAllocationKind.BILL),
        isNotNull(vendorCreditAllocations.billId),
        liveUntil(vendorCreditAllocations.reversedAt, asOfExclusive),
        asOfExclusive
          ? or(
              eq(vendorCreditNotes.status, VendorCreditStatus.POSTED),
              and(
                eq(vendorCreditNotes.status, VendorCreditStatus.VOIDED),
                gte(vendorCreditNotes.voidedAt, asOfExclusive),
              ),
            )
          : eq(vendorCreditNotes.status, VendorCreditStatus.POSTED),
      ),
    );
  const rows = unionAll(ledgerRows, splitRows, creditRows).as(
    "bill_payment_rows",
  );
  return client
    .select({
      billId: rows.billId,
      currency: rows.currency,
      paid: sql<string>`sum(${rows.amount})`.as("paid"),
    })
    .from(rows)
    .groupBy(rows.billId, rows.currency)
    .as("bill_payments");
}

/** Remaining credit per supplier credit note (see getVendorCreditRemainingSubquery). */
export type VendorCreditRemainingSubquery = SubqueryWithSelection<
  {
    creditNoteId: SQL.Aliased<string>;
    allocated: SQL.Aliased<string>;
  },
  "vendor_credit_remaining"
>;

/**
 * Used credit per supplier credit note: live allocations to bills and cash
 * refunds. Left-join on `creditNoteId`; remaining = note total minus
 * `coalesce(allocated, 0)` (see vendorCreditRemaining).
 */
export function getVendorCreditRemainingSubquery(
  client: Pick<typeof db, "select">,
  companyId: string,
  asOfExclusive?: Date,
): VendorCreditRemainingSubquery {
  return client
    .select({
      creditNoteId: sql<string>`${vendorCreditAllocations.creditNoteId}`.as(
        "credit_note_id",
      ),
      allocated: sql<string>`sum(${vendorCreditAllocations.amount})`.as(
        "allocated",
      ),
    })
    .from(vendorCreditAllocations)
    .where(
      and(
        eq(vendorCreditAllocations.companyId, companyId),
        liveUntil(vendorCreditAllocations.reversedAt, asOfExclusive),
        asOfExclusive
          ? lt(vendorCreditAllocations.allocatedAt, asOfExclusive)
          : undefined,
      ),
    )
    .groupBy(vendorCreditAllocations.creditNoteId)
    .as("vendor_credit_remaining");
}

/** Remaining credit of a note joined with getVendorCreditRemainingSubquery. */
export function vendorCreditRemaining(
  remaining: VendorCreditRemainingSubquery,
): SQL<string> {
  return remainingVendorCreditFromUsed(sql`${remaining.allocated}`);
}

/** Live credit is calculated the same way on a bill and on the credit itself. */
export function remainingVendorCreditFromUsed(used: SQL): SQL<string> {
  return sql<string>`greatest(0, round(${vendorCreditNotes.total} - coalesce(${used}, 0), 2))`;
}

/** What is still to pay on a supplier bill: join `payments`, then read `openAmount`. */
export function getBillOpenBalanceParts(
  client: Pick<typeof db, "select">,
  companyId: string,
): {
  payments: BillPaymentsSubquery;
  paymentJoin: SQL | undefined;
  openAmount: SQL<string>;
} {
  const payments = getBillPaymentsSubquery(client, companyId);
  return {
    payments,
    paymentJoin: and(
      sql`${payments.billId}::text = ${paymentBills.id}::text`,
      eq(payments.currency, paymentBills.currency),
    ),
    openAmount: sql<string>`case when ${paymentBills.paidAt} is null then greatest(0, ${paymentBills.total} - coalesce(${payments.paid}, 0)) else 0 end`,
  };
}
