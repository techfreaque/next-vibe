import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import {
  paymentAccountingEvidence,
  paymentAccountingPostings,
} from "@/payment/accounting/db";
import { accountingDocumentId } from "@/payment/accounting/sale-document";

import { documentEmailDeliveries, paymentInvoiceReceipts, paymentInvoices } from "../../../db";
import { InvoiceStatus, ManualPaymentMethod, PaymentProvider } from "../../../enum";
import { emails } from "@/messenger/messages/db";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { paymentInvoiceReminderHolds } from "@/payment/invoice/reminders/db";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));
const id = (n: number): string =>
  `00000000-0000-4000-8000-${n.toString().padStart(12, "0")}`;
const company = id(1);
const other = id(2);
const invoice = id(11);
const otherInvoice = id(12);
const foreignInvoice = id(13);
const accountant = id(21);
const viewer = id(22);
const bank = id(31);
const receivable = id(32);
const sales = id(33);
const issued = id(41);
const oldPeriod = id(51);
const newPeriod = id(52);
const now = new Date();
const earlier = new Date(now);
earlier.setUTCDate(now.getUTCDate() - 2);
const today = now.toISOString().slice(0, 10);
const oldDay = earlier.toISOString().slice(0, 10);
const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPrivatePayloadType = {
  id: accountant,
  leadId: id(23),
  isPublic: false,
  roles: [UserRole.ADMIN],
};

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE bank_statement_lines (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid,
    currency text,
    matched_journal_line_id uuid
  );
  CREATE TABLE companies (id uuid PRIMARY KEY, currency text, name text, is_active boolean, country text);
    CREATE TABLE bank_statement_line_splits (
      id uuid PRIMARY KEY, company_id uuid, bank_statement_line_id uuid, target_type text,
      invoice_id uuid, bill_id uuid, amount numeric(12,2), created_journal_entry_id uuid, journal_line_id uuid
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    ${looseTable(paymentInvoices)}
    ${looseTable(paymentAccountingEvidence)}
    ${looseTable(paymentAccountingPostings)}
    ${looseTable(documentEmailDeliveries)}
    ${looseTable(emails)}
    CREATE TABLE payment_bills (id uuid PRIMARY KEY, company_id uuid, vendor_id uuid, purchase_order_id uuid);
    CREATE TABLE pos_terminals (id uuid PRIMARY KEY, company_id uuid);
    CREATE TABLE pos_sessions (id uuid PRIMARY KEY, terminal_id uuid);
    CREATE TABLE pos_orders (id uuid PRIMARY KEY, session_id uuid);
    CREATE TABLE payment_invoice_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid, description text,
      product_id uuid, quantity numeric(12,4), unit_price numeric(12,4), tax_rate numeric(12,4),
      tax_amount numeric(12,4), line_total numeric(12,4), sort_order int, created_at timestamp,
      updated_at timestamp,
      revenue_account_id uuid,
      dimension_id uuid
    );
    CREATE TABLE payment_invoice_receipts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid, scope_id uuid,
      is_company_scope boolean, receipt_key text, request_digest text, journal_entry_id uuid,
      response jsonb, created_at timestamp DEFAULT now(),
      UNIQUE (scope_id, is_company_scope, receipt_key)
    );
    ${looseTable(paymentInvoiceReminderHolds)}
    CREATE TABLE payment_invoice_reminder_drafts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid, company_id uuid,
      prepared_at timestamp DEFAULT now(), due_date date, currency text, amount numeric(10,2), note text
    );
    CREATE TABLE payment_invoice_reminder_deliveries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid, stage text,
      status text, recipient_email text, sent_at timestamp
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid, subtype text, code text, name text,
      is_active boolean DEFAULT true, is_postable boolean DEFAULT true
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, period_id uuid,
      entry_number text, date timestamp, description text, memo text, status text,
      reversal_of_id uuid, reversed_by_id uuid, posted_at timestamp, posted_by_user_id uuid,
      source_type text, source_id uuid, created_at timestamp, updated_at timestamp
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid REFERENCES journal_entries(id),
      account_id uuid REFERENCES account_nodes(id), type text, amount numeric(14,4),
      currency text, functional_amount numeric(14,4), functional_currency text, exchange_rate numeric(18,8),
      description text, sort_order int, created_at timestamp
    );
    INSERT INTO companies VALUES ('${company}', 'EUR', 'Company', true), ('${other}', 'EUR', 'Other', true);
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${company}', '${accountant}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${company}', '${viewer}', '${CompanyMemberRole.VIEWER}', true);
    INSERT INTO account_nodes (id, company_id, subtype, code) VALUES
      ('${bank}', '${company}', '${AccountSubtype.BANK}', '221'),
      ('${receivable}', '${company}', '${AccountSubtype.ACCOUNTS_RECEIVABLE}', '411'),
      ('${sales}', '${company}', '${AccountSubtype.REVENUE_SALES}', '701');
    INSERT INTO accounting_periods (id, company_id, start_date, end_date, status) VALUES
      ('${oldPeriod}', '${company}', '${oldDay}', '${oldDay}', '${PeriodStatus.OPEN}'),
      ('${newPeriod}', '${company}', '${today}', '${today}', '${PeriodStatus.OPEN}');
    INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, amount, currency, status, journal_entry_id) VALUES
      ('${invoice}', '${accountant}', '${company}', 'INV-1', 100, 'EUR', '${InvoiceStatus.OPEN}', '${issued}'),
      ('${otherInvoice}', '${accountant}', '${company}', 'INV-2', 100, 'EUR', '${InvoiceStatus.OPEN}', NULL),
      ('${foreignInvoice}', '${viewer}', '${other}', 'INV-3', 100, 'EUR', '${InvoiceStatus.OPEN}', NULL);
    INSERT INTO journal_entries (id, company_id, period_id, entry_number, date, description, status, source_type, source_id)
    VALUES ('${issued}', '${company}', '${oldPeriod}', 'JE-TEST-0001', '${oldDay}', 'Issued invoice', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AR_INVOICE}', '${invoice}');
    INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, sort_order) VALUES
      ('${issued}', '${receivable}', '${LineType.DEBIT}', 100, 'EUR', 0),
      ('${issued}', '${sales}', '${LineType.CREDIT}', 100, 'EUR', 1);
  `);
});
afterAll(() => pg.close());

test("a verified processor sale appears in payment history without a manual reversal", async () => {
  const { InvoiceGetRepository } = await import("../get/repository");
  const { InvoiceReversePaymentRepository } = await import("./repository");
  const providerInvoiceId = id(101);
  const evidenceId = id(102);
  const journalEntryId = id(103);
  const provider = PaymentProvider.WHOP;
  const externalId = "pay_verified_test";
  const sale = {
    provider,
    merchantId: "test",
    sourceKind: "sale" as const,
    externalId,
    currency: "EUR",
    grossMinor: 1250,
    sourceDate: new Date(oldDay),
  };
  await db.insert(paymentAccountingEvidence).values({ id: evidenceId, ...sale });
  await db.insert(journalEntries).values({
    id: journalEntryId,
    companyId: company,
    periodId: oldPeriod,
    entryNumber: "JE-PROCESSOR-0001",
    date: sale.sourceDate,
    description: "Processor clearing",
    status: JournalEntryStatus.POSTED,
    sourceType: JournalSourceType.AR_PAYMENT,
    sourceId: evidenceId,
  });
  await db.insert(journalEntryLines).values([
    {
      journalEntryId,
      accountId: bank,
      amount: 12.5,
      currency: "EUR",
      type: LineType.DEBIT,
    },
    {
      journalEntryId,
      accountId: sales,
      amount: 12.5,
      currency: "EUR",
      type: LineType.CREDIT,
    },
  ]);
  await db.insert(paymentAccountingPostings).values({
    ...sale,
    companyId: company,
    mappingId: id(104),
    netMinor: sale.grossMinor,
    taxMinor: 0,
    evidenceDigest: "test",
    journalEntryId,
  });
  await db.insert(paymentInvoices).values({
    id: providerInvoiceId,
    companyId: company,
    providerInvoiceId: accountingDocumentId(evidenceId),
    amount: "12.50",
    currency: "EUR",
    status: InvoiceStatus.PAID,
    paidAt: sale.sourceDate,
    journalEntryId,
    metadata: { accountingEvidenceId: evidenceId },
  });

  const read = () =>
    InvoiceGetRepository.getInvoice(
      accountant,
      { invoiceId: providerInvoiceId },
      logger,
      defaultLocale,
    );
  const result = await read();
  expect(result).toMatchObject({
    success: true,
    data: {
      amountPaid: 12.5,
      receipts: [{
        entryId: journalEntryId,
        provider,
        date: sale.sourceDate,
        reference: externalId,
        amount: 12.5,
        reversed: false,
      }],
    },
  });
  expect(
    await InvoiceReversePaymentRepository.reversePayment(
      providerInvoiceId,
      { paymentEntryId: journalEntryId, reason: "Attempt a manual reversal." },
      accountant,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false });

  await db
    .update(paymentInvoices)
    .set({ providerInvoiceId: accountingDocumentId(id(105)) })
    .where(eq(paymentInvoices.id, providerInvoiceId));
  expect(await read()).toMatchObject({ success: true, data: { receipts: [] } });
});

test("a receipt reverses exactly once, reopens the invoice, and its old key cannot rebook it", async () => {
  const { InvoiceRecordPaymentRepository } =
    await import("../record-payment/repository");
  const { InvoiceGetRepository } = await import("../get/repository");
  const { InvoiceReversePaymentRepository } = await import("./repository");
  const { CoaJournalReverseRepository } =
    await import("@/chart-of-accounts/journal/[entryId]/reverse/repository");

  const oldPayment = {
    amount: 30,
    method: ManualPaymentMethod.BANK_TRANSFER,
    paidAt: new Date(oldDay),
    receiptKey: "bank-ref-001",
  };
  const record = await InvoiceRecordPaymentRepository.recordPayment(
    accountant,
    { invoiceId: invoice },
    oldPayment,
    logger,
    defaultLocale,
  );
  expect(record.success).toBe(true);
  const remainder = await InvoiceRecordPaymentRepository.recordPayment(
    accountant,
    { invoiceId: invoice },
    {
      amount: 70,
      method: ManualPaymentMethod.BANK_TRANSFER,
      receiptKey: "bank-ref-002",
    },
    logger,
    defaultLocale,
  );
  expect(remainder.success).toBe(true);
  const [receipt] = await db
    .select()
    .from(paymentInvoiceReceipts)
    .where(eq(paymentInvoiceReceipts.receiptKey, oldPayment.receiptKey));
  expect(receipt?.journalEntryId).toBeString();
  if (!receipt?.journalEntryId) {
    return;
  }

  const data = {
    paymentEntryId: receipt.journalEntryId,
    reason: "Bank returned the payment.",
  };
  const reverse = (invoiceId: string, userId: string, reversalDate?: Date) =>
    InvoiceReversePaymentRepository.reversePayment(
      invoiceId,
      { ...data, reversalDate },
      userId,
      logger,
      defaultLocale,
    );
  const generic = await CoaJournalReverseRepository.reverseEntry(
    { entryId: receipt.journalEntryId },
    user,
    logger,
    defaultLocale,
  );
  expect(generic).toMatchObject({
    success: false,
    errorType: { errorCode: 409 },
  });
  expect((await reverse(otherInvoice, accountant)).success).toBe(false);
  expect((await reverse(foreignInvoice, accountant)).success).toBe(false);
  expect((await reverse(invoice, viewer)).success).toBe(false);
  expect(
    (await reverse(invoice, accountant, new Date("2000-01-01"))).success,
  ).toBe(false);
  await pg.query("update accounting_periods set status = $1 where id = $2", [
    PeriodStatus.CLOSED,
    oldPeriod,
  ]);
  expect((await reverse(invoice, accountant, new Date(oldDay))).success).toBe(
    false,
  );

  const [first, second] = await Promise.all([
    reverse(invoice, accountant),
    reverse(invoice, accountant),
  ]);
  expect(first).toEqual(second);
  expect(first.success).toBe(true);
  if (!first.success) {
    return;
  }

  const [reversed] = await db
    .select()
    .from(journalEntries)
    .where(eq(journalEntries.id, receipt.journalEntryId));
  const mirrors = await db
    .select()
    .from(journalEntries)
    .where(eq(journalEntries.reversalOfId, receipt.journalEntryId));
  expect(reversed).toMatchObject({
    status: JournalEntryStatus.REVERSED,
    reversedById: first.data.reversalId,
  });
  expect(mirrors).toMatchObject([
    { id: first.data.reversalId, periodId: newPeriod, memo: data.reason },
  ]);
  const mirrorLines = await db
    .select()
    .from(journalEntryLines)
    .where(eq(journalEntryLines.journalEntryId, first.data.reversalId))
    .orderBy(journalEntryLines.sortOrder);
  expect(mirrorLines).toMatchObject([
    { accountId: bank, type: LineType.CREDIT, amount: 30, currency: "EUR" },
    {
      accountId: receivable,
      type: LineType.DEBIT,
      amount: 30,
      currency: "EUR",
    },
  ]);

  const replay = await InvoiceRecordPaymentRepository.recordPayment(
    accountant,
    { invoiceId: invoice },
    oldPayment,
    logger,
    defaultLocale,
  );
  expect(replay).toEqual(record);
  const originalPostings = await db
    .select()
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.sourceId, invoice),
        eq(journalEntries.sourceType, JournalSourceType.AR_PAYMENT),
      ),
    );
  expect(originalPostings).toHaveLength(2);
  const [updated] = await db
    .select()
    .from(paymentInvoices)
    .where(eq(paymentInvoices.id, invoice));
  expect(updated).toMatchObject({ status: InvoiceStatus.OPEN, paidAt: null });
  const history = await InvoiceGetRepository.getInvoice(
    accountant,
    { invoiceId: invoice },
    logger,
    defaultLocale,
  );
  expect(history).toMatchObject({
    success: true,
    data: {
      amountDue: 30,
      amountPaid: 70,
      receipts: [
        { reference: "bank-ref-002", reversed: false, amount: 70 },
        {
          reference: "bank-ref-001",
          reversed: true,
          amount: 30,
          reversalReason: data.reason,
          reversalEntryNumber: first.data.reversalEntryNumber,
        },
      ],
    },
  });
});

test("linked bill and POS postings require their document workflow while unrelated external references remain reversible", async () => {
  const { CoaJournalReverseRepository } =
    await import("@/chart-of-accounts/journal/[entryId]/reverse/repository");
  await pg.exec(`
    INSERT INTO payment_bills VALUES ('${id(61)}', '${company}');
    INSERT INTO pos_terminals VALUES ('${id(62)}', '${company}');
    INSERT INTO pos_sessions VALUES ('${id(63)}', '${id(62)}');
    INSERT INTO pos_orders VALUES ('${id(64)}', '${id(63)}');
    INSERT INTO journal_entries (id, company_id, period_id, entry_number, date, description, status, source_type, source_id) VALUES
      ('${id(71)}', '${company}', '${newPeriod}', 'JE-AP-1', '${today}', 'Linked bill', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AP_PAYMENT}', '${id(61)}'),
      ('${id(72)}', '${company}', '${newPeriod}', 'JE-POS-1', '${today}', 'Linked POS order', '${JournalEntryStatus.POSTED}', '${JournalSourceType.POS_ORDER}', '${id(64)}'),
      ('${id(73)}', '${company}', '${newPeriod}', 'JE-EXT-1', '${today}', 'Old import', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AR_PAYMENT}', '${foreignInvoice}');
    INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, sort_order) VALUES
      ('${id(73)}', '${bank}', '${LineType.DEBIT}', 5.125, 'EUR', 0),
      ('${id(73)}', '${receivable}', '${LineType.CREDIT}', 5.125, 'EUR', 1);
  `);
  const reverse = (entryId: string) =>
    CoaJournalReverseRepository.reverseEntry(
      { entryId },
      user,
      logger,
      defaultLocale,
    );
  expect(await reverse(id(71))).toMatchObject({
    success: false,
    errorType: { errorCode: 409 },
  });
  expect(await reverse(id(72))).toMatchObject({
    success: false,
    errorType: { errorCode: 409 },
  });
  const unrelated = await reverse(id(73));
  expect(unrelated.success).toBe(true);
  if (unrelated.success) {
    const mirror = await db
      .select()
      .from(journalEntryLines)
      .where(
        eq(journalEntryLines.journalEntryId, unrelated.data.reversalEntryId),
      )
      .orderBy(journalEntryLines.sortOrder);
    expect(mirror).toMatchObject([
      { amount: 5.125, accountId: bank, type: LineType.CREDIT },
      { amount: 5.125, accountId: receivable, type: LineType.DEBIT },
    ]);
  }
});

test("receipts with a write-off or an over-payment reverse, unless the advance was already used", async () => {
  const { InvoiceReversePaymentRepository } = await import("./repository");
  const writeOff = id(101);
  const advance = id(102);
  const settled = id(111);
  const overpaid = id(112);
  const usesAdvance = id(113);
  const partner = id(120);
  const [writeOffEntry, overEntry, applyEntry] = [id(131), id(132), id(133)];
  await pg.exec(`
    INSERT INTO account_nodes (id, company_id, subtype, code) VALUES
      ('${writeOff}', '${company}', '${AccountSubtype.FINANCIAL_EXPENSE}', '548'),
      ('${advance}', '${company}', '${AccountSubtype.CUSTOMER_ADVANCE}', '324');
    INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, amount, currency, status, partner_id) VALUES
      ('${settled}', '${accountant}', '${company}', 'INV-WO', 100, 'EUR', '${InvoiceStatus.PAID}', NULL),
      ('${overpaid}', '${accountant}', '${company}', 'INV-OVER', 100, 'EUR', '${InvoiceStatus.PAID}', '${partner}'),
      ('${usesAdvance}', '${accountant}', '${company}', 'INV-USE', 50, 'EUR', '${InvoiceStatus.OPEN}', '${partner}');
    INSERT INTO journal_entries (id, company_id, period_id, entry_number, date, description, status, source_type, source_id) VALUES
      ('${writeOffEntry}', '${company}', '${newPeriod}', 'JE-WO', '${today}', 'Receipt with write-off', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AR_PAYMENT}', '${settled}'),
      ('${overEntry}', '${company}', '${newPeriod}', 'JE-OVER', '${today}', 'Over-payment', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AR_PAYMENT}', '${overpaid}'),
      ('${applyEntry}', '${company}', '${newPeriod}', 'JE-APPLY', '${today}', 'Advance applied', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AR_PAYMENT}', '${usesAdvance}');
    INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, sort_order) VALUES
      ('${writeOffEntry}', '${bank}', '${LineType.DEBIT}', 98, 'EUR', 0),
      ('${writeOffEntry}', '${writeOff}', '${LineType.DEBIT}', 2, 'EUR', 1),
      ('${writeOffEntry}', '${receivable}', '${LineType.CREDIT}', 100, 'EUR', 2),
      ('${overEntry}', '${bank}', '${LineType.DEBIT}', 120, 'EUR', 0),
      ('${overEntry}', '${receivable}', '${LineType.CREDIT}', 100, 'EUR', 1),
      ('${overEntry}', '${advance}', '${LineType.CREDIT}', 20, 'EUR', 2),
      ('${applyEntry}', '${advance}', '${LineType.DEBIT}', 20, 'EUR', 0),
      ('${applyEntry}', '${receivable}', '${LineType.CREDIT}', 20, 'EUR', 1);
  `);
  const reverse = (invoiceId: string, paymentEntryId: string) =>
    InvoiceReversePaymentRepository.reversePayment(
      invoiceId,
      { paymentEntryId, reason: "Booked on the wrong invoice." },
      accountant,
      logger,
      defaultLocale,
    );

  const reversedWriteOff = await reverse(settled, writeOffEntry);
  expect(reversedWriteOff.success).toBe(true);
  const reversalLines = await db
    .select({ account: journalEntryLines.accountId, type: journalEntryLines.type, amount: journalEntryLines.amount })
    .from(journalEntryLines)
    .innerJoin(journalEntries, eq(journalEntries.id, journalEntryLines.journalEntryId))
    .where(eq(journalEntries.reversalOfId, writeOffEntry));
  expect(reversalLines).toHaveLength(3);
  expect(reversalLines).toContainEqual({ account: receivable, type: LineType.DEBIT, amount: 100 });
  const [reopened] = await db.select({ status: paymentInvoices.status }).from(paymentInvoices).where(eq(paymentInvoices.id, settled));
  expect(reopened?.status).toBe(InvoiceStatus.OPEN);

  // The 20 advance already paid INV-USE: the over-payment receipt stays.
  const blocked = await reverse(overpaid, overEntry);
  expect(blocked.success).toBe(false);
  if (!blocked.success) {
    expect(blocked.message).toContain("over-payment");
  }
  const [still] = await db.select({ reversedById: journalEntries.reversedById }).from(journalEntries).where(eq(journalEntries.id, overEntry));
  expect(still?.reversedById).toBeNull();
});
