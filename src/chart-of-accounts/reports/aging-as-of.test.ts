/**
 * Aged receivables and payables as of a month end, on the real database:
 * documents and payments dated after the cut-off do not count, buckets age
 * from the cut-off, and each aging total equals its control account in the
 * trial balance on the same day. Without a cut-off the reports are unchanged.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import {
  vendorCreditAllocations,
  vendorCreditNotes,
} from "@/payment/vendor-credit/db";
import {
  VendorCreditAllocationKind,
  VendorCreditStatus,
} from "@/payment/vendor-credit/enum";

import { journalEntries } from "../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
} from "../enum";
import { createLedgerFixture, type LedgerFixture } from "./ledger-test-fixture";
import payablesAging from "./payables-aging/definition";
import receivablesAging from "./receivables-aging/definition";
import trialBalance from "./trial-balance/definition";

const TIMEOUT = 60_000;
const at = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
const MONTH_END = "2026-01-31";

describe("aging as of a date", () => {
  let owner: JwtPrivatePayloadType;
  let books: LedgerFixture;
  const acc: Record<string, string> = {};
  const doc: Record<string, string> = {};

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    books = await createLedgerFixture({
      ownerUserId: owner.id,
      name: "Aging as-of books",
    });
    const { account, entry, companyId } = books;
    acc.bank = await account(
      "1200",
      "Bank",
      AccountType.ASSET,
      AccountSubtype.BANK,
    );
    acc.ar = await account(
      "1400",
      "Receivables",
      AccountType.ASSET,
      AccountSubtype.ACCOUNTS_RECEIVABLE,
    );
    acc.ap = await account(
      "1600",
      "Payables",
      AccountType.LIABILITY,
      AccountSubtype.ACCOUNTS_PAYABLE,
    );
    acc.revenue = await account(
      "4000",
      "Sales",
      AccountType.REVENUE,
      AccountSubtype.REVENUE_SALES,
    );
    acc.expense = await account(
      "6000",
      "Supplies",
      AccountType.EXPENSE,
      AccountSubtype.OPEX,
    );

    // Receivables. A: issued 20 Jan, due 25 Jan, paid 5 Feb (after the month end).
    // B: issued 10 Jan, due 15 Feb, 50 paid 28 Jan. C: issued 3 Feb.
    const invoice = async (
      key: string,
      amount: number,
      status: (typeof InvoiceStatus)[keyof typeof InvoiceStatus],
      issued: string,
      due: string,
    ): Promise<void> => {
      const id = crypto.randomUUID();
      doc[key] = id;
      const journalEntryId = await entry({
        date: issued,
        sourceType: JournalSourceType.AR_INVOICE,
        sourceId: id,
        description: `Invoice ${key}`,
        lines: [
          { accountId: acc.ar, debit: amount },
          { accountId: acc.revenue, credit: amount },
        ],
      });
      await db.insert(paymentInvoices).values({
        id,
        companyId,
        providerInvoiceId: `aging-${id}`,
        invoiceNumber: `AGE-${key}`,
        amount: amount.toFixed(2),
        currency: "EUR",
        status,
        dueDate: at(due),
        journalEntryId,
        createdAt: at(issued),
      });
    };
    const receipt = async (
      key: string,
      amount: number,
      date: string,
    ): Promise<void> => {
      await entry({
        date,
        sourceType: JournalSourceType.AR_PAYMENT,
        sourceId: doc[key],
        description: `Receipt ${key}`,
        lines: [
          { accountId: acc.bank, debit: amount },
          { accountId: acc.ar, credit: amount },
        ],
      });
    };
    await invoice("A", 119, InvoiceStatus.PAID, "2026-01-20", "2026-01-25");
    await invoice("B", 200, InvoiceStatus.OPEN, "2026-01-10", "2026-02-15");
    await invoice("C", 80, InvoiceStatus.OPEN, "2026-02-03", "2026-03-05");
    await receipt("A", 119, "2026-02-05");
    await receipt("B", 50, "2026-01-28");
    // D: paid 20 Jan, the receipt reversed on 2 Feb (bounced).
    await invoice("D", 60, InvoiceStatus.OPEN, "2026-01-12", "2026-01-31");
    const bounced = await entry({
      date: "2026-01-20",
      sourceType: JournalSourceType.AR_PAYMENT,
      sourceId: doc.D,
      description: "Receipt D",
      lines: [
        { accountId: acc.bank, debit: 60 },
        { accountId: acc.ar, credit: 60 },
      ],
    });
    const reversal = await entry({
      date: "2026-02-02",
      sourceType: JournalSourceType.AR_PAYMENT,
      sourceId: doc.D,
      description: "Receipt D bounced",
      lines: [
        { accountId: acc.ar, debit: 60 },
        { accountId: acc.bank, credit: 60 },
      ],
    });
    await db
      .update(journalEntries)
      .set({ reversedById: reversal, status: JournalEntryStatus.REVERSED })
      .where(eq(journalEntries.id, bounced));
    await db
      .update(journalEntries)
      .set({ reversalOfId: bounced })
      .where(eq(journalEntries.id, reversal));

    // Payables. X: booked 15 Jan, due 14 Feb, a 100 supplier credit note
    // (booked 20 Jan) allocated to it on 10 Feb. Y: booked 5 Jan, paid 25 Jan.
    const bill = async (
      key: string,
      total: number,
      status: (typeof BillStatus)[keyof typeof BillStatus],
      booked: string,
      due: string,
    ): Promise<void> => {
      const id = crypto.randomUUID();
      doc[key] = id;
      const journalEntryId = await entry({
        date: booked,
        sourceType: JournalSourceType.AP_BILL,
        sourceId: id,
        description: `Bill ${key}`,
        lines: [
          { accountId: acc.expense, debit: total },
          { accountId: acc.ap, credit: total },
        ],
      });
      await db.insert(paymentBills).values({
        id,
        companyId,
        supplierName: "Paper Mill",
        billNumber: `SUP-${key}`,
        billDate: at(booked),
        dueDate: at(due),
        currency: "EUR",
        status,
        subtotal: total,
        total,
        journalEntryId,
        paidAt: status === BillStatus.PAID ? at("2026-01-25") : null,
      });
    };
    await bill("X", 300, BillStatus.APPROVED, "2026-01-15", "2026-02-14");
    await bill("Y", 50, BillStatus.PAID, "2026-01-05", "2026-01-20");
    await entry({
      date: "2026-01-25",
      sourceType: JournalSourceType.AP_PAYMENT,
      sourceId: doc.Y,
      description: "Pay bill Y",
      lines: [
        { accountId: acc.ap, debit: 50 },
        { accountId: acc.bank, credit: 50 },
      ],
    });
    const noteId = crypto.randomUUID();
    doc.N = noteId;
    const noteEntry = await entry({
      date: "2026-01-20",
      sourceType: JournalSourceType.AP_CREDIT_NOTE,
      sourceId: noteId,
      description: "Credit note N",
      lines: [
        { accountId: acc.ap, debit: 100 },
        { accountId: acc.expense, credit: 100 },
      ],
    });
    await db.insert(vendorCreditNotes).values({
      id: noteId,
      companyId,
      supplierName: "Paper Mill",
      creditNoteNumber: "CN-N",
      issueDate: at("2026-01-20"),
      currency: "EUR",
      status: VendorCreditStatus.POSTED,
      subtotal: 100,
      total: 100,
      journalEntryId: noteEntry,
      postedAt: at("2026-01-20"),
    });
    await db.insert(vendorCreditAllocations).values({
      companyId,
      creditNoteId: noteId,
      kind: VendorCreditAllocationKind.BILL,
      billId: doc.X,
      amount: 100,
      allocatedAt: at("2026-02-10"),
    });
  }, TIMEOUT);

  afterAll(async () => {
    await books?.dispose(async () => {
      const companyId = books.companyId;
      await db
        .delete(vendorCreditAllocations)
        .where(eq(vendorCreditAllocations.companyId, companyId));
      await db
        .delete(vendorCreditNotes)
        .where(eq(vendorCreditNotes.companyId, companyId));
      await db.delete(paymentBills).where(eq(paymentBills.companyId, companyId));
      await db
        .delete(paymentInvoices)
        .where(eq(paymentInvoices.companyId, companyId));
    });
  }, TIMEOUT);

  const controlBalances = async (): Promise<Map<string, number>> => {
    const tb = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: trialBalance.GET,
      user: owner,
      data: { companyId: books.companyId, asOfDate: at(MONTH_END) },
    });
    expect(tb.success).toBe(true);
    return new Map(
      ((tb.success && tb.data.accounts) || []).map((a) => [
        a.accountId,
        a.balance,
      ]),
    );
  };

  it(
    "keeps an invoice paid after the month end open and ties to receivables",
    async () => {
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: receivablesAging.GET,
        user: owner,
        data: { companyId: books.companyId, currency: "EUR", asOf: MONTH_END },
      });
      expect(result.success).toBe(true);
      if (!result.success) {
        return;
      }
      const aging = result.data;
      expect(aging.balancesAsOf).toBe(MONTH_END);
      // A: 119 open, 6 days overdue. B: 200 - 50 = 150, not due. C: not issued
      // yet. D: its receipt was only reversed on 2 Feb, so it was paid.
      expect(aging.bucketsDays1to30Items).toMatchObject([
        { invoiceId: doc.A, amount: 119 },
      ]);
      expect(aging.bucketsCurrentItems).toMatchObject([
        { invoiceId: doc.B, amount: 150 },
      ]);
      expect(aging.totalsTotal).toBe(269);
      const balances = await controlBalances();
      expect(balances.get(acc.ar)).toBe(269);
      expect(aging.totalsTotal).toBe(balances.get(acc.ar) ?? -1);

      const today = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: receivablesAging.GET,
        user: owner,
        data: { companyId: books.companyId, currency: "EUR" },
      });
      expect(today.success && today.data.balancesAsOf).toBeNull();
      // Today: A is paid; B 150, C 80 and the bounced D 60 remain.
      expect(today.success && today.data.totalsTotal).toBe(290);
    },
    TIMEOUT,
  );

  it(
    "ignores a supplier credit allocated after the month end and ties to payables",
    async () => {
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: payablesAging.GET,
        user: owner,
        data: { companyId: books.companyId, currency: "EUR", asOf: MONTH_END },
      });
      expect(result.success).toBe(true);
      if (!result.success) {
        return;
      }
      const aging = result.data;
      expect(aging.reportDate).toBe(MONTH_END);
      expect(aging.balancesAsOf).toBe(MONTH_END);
      const rows = aging.approved.suppliers.flatMap((s) => s.bills);
      // X: 300 still open (credit used on 10 Feb). Credit note: 100 unused.
      // Y: paid on 25 Jan, so not listed.
      expect(rows).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: doc.X, amountCents: 30_000 }),
          expect.objectContaining({ id: doc.N, amountCents: -10_000 }),
        ]),
      );
      expect(rows).toHaveLength(2);
      expect(aging.approved.totals.current).toBe(20_000);
      expect(aging.approved.totals.total).toBe(20_000);
      const balances = await controlBalances();
      expect(balances.get(acc.ap)).toBe(200);
      expect(aging.approved.totals.total / 100).toBe(
        balances.get(acc.ap) ?? -1,
      );

      const today = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: payablesAging.GET,
        user: owner,
        data: { companyId: books.companyId, currency: "EUR" },
      });
      expect(today.success && today.data.balancesAsOf).toBeNull();
      const todayRows =
        (today.success &&
          today.data.approved.suppliers.flatMap((s) => s.bills)) ||
        [];
      // Today the credit is used on X: X shows 200, no credit row.
      expect(todayRows).toMatchObject([{ id: doc.X, amountCents: 20_000 }]);
    },
    TIMEOUT,
  );
});
