import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import { CompanyMemberRole } from "@/companies/enum";
import { bankFeedMappings } from "@/finance/bank-connections/db";
import { bankPrivacySettings } from "@/finance/bank-connections/privacy/db";
import { paymentBills, paymentInvoices } from "@/payment/db";
import {
  FOLLOWED_RUN_TEST_DDL,
  insertPayingRun,
  readPayingRun,
} from "@/payment/bill/payment-batch/tests/paying-run";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import {
  bankStatementLines,
  bankStatementLineSplits,
  bankStatements,
} from "../db";
import { BANK_STATEMENT_HEADER } from "../statement/csv";
import type { BankSplitRequest } from "../split/definition";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "./split-ledger-ddl";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

const companyId = crypto.randomUUID();
const bankAccountId = crypto.randomUUID();
const statementAccountId = crypto.randomUUID();
const arAccountId = crypto.randomUUID();
const apAccountId = crypto.randomUUID();
const feeAccountId = crypto.randomUUID();
const gainAccountId = crypto.randomUUID();
const lossAccountId = crypto.randomUUID();
const periodId = crypto.randomUUID();
const userId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const inactiveAccountantId = crypto.randomUUID();
const invoice1Id = crypto.randomUUID();
const invoice2Id = crypto.randomUUID();
const bill1Id = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (
      id uuid PRIMARY KEY,
      is_active boolean DEFAULT true,
      currency text DEFAULT 'EUR',
      country text,
      name text NOT NULL
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      user_id uuid NOT NULL,
      role text NOT NULL,
      is_active boolean DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      template_node_id uuid,
      code text NOT NULL,
      name text NOT NULL,
      type text NOT NULL,
      subtype text NOT NULL,
      is_active boolean DEFAULT true NOT NULL,
      is_postable boolean DEFAULT true NOT NULL,
      is_system boolean DEFAULT false NOT NULL,
      parent_id uuid,
      description text,
      sort_order int DEFAULT 0 NOT NULL,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid,
      entry_number text NOT NULL,
      date timestamp NOT NULL,
      description text NOT NULL,
      memo text,
      status text NOT NULL,
      source_type text NOT NULL DEFAULT 'enums.journalSourceType.MANUAL',
      source_id uuid,
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      created_by_user_id uuid,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL,
      account_id uuid NOT NULL,
      type text NOT NULL,
      amount numeric(14,4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14,4),
      functional_currency text,
      exchange_rate numeric(16,8),
      description text,
      sort_order int DEFAULT 0 NOT NULL,
      tax_rate_id uuid,
      created_at timestamp DEFAULT now()
    );
    ${looseTable(paymentInvoices)}
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      supplier_name text NOT NULL,
      supplier_vat_number text,
      bill_number text NOT NULL,
      bill_date timestamp NOT NULL,
      due_date timestamp,
      currency text NOT NULL,
      subtotal numeric(12,4) NOT NULL,
      tax_amount numeric(12,4) NOT NULL,
      total numeric(12,4) NOT NULL,
      status text NOT NULL,
      paid_at timestamp,
      notes text,
      journal_entry_id uuid,
      metadata jsonb,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE contact_partners (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      kind text DEFAULT 'enums.partnerKind.company' NOT NULL,
      parent_id uuid,
      address_type text DEFAULT 'enums.partnerAddressType.contact' NOT NULL,
      name text NOT NULL,
      code text,
      job_title text,
      email text,
      phone text,
      website text,
      vat_number text,
      tax_id text,
      registration_number text,
      address_line1 text,
      address_line2 text,
      city text,
      region text,
      postal_code text,
      country text,
      language text,
      is_customer boolean DEFAULT false NOT NULL,
      is_vendor boolean DEFAULT false NOT NULL,
      default_currency text,
      customer_payment_terms_days integer,
      vendor_payment_terms_days integer,
      customer_payment_terms_id uuid,
      vendor_payment_terms_id uuid,
      pricelist_id uuid,
      iban text,
      bic text,
      default_tax_rate_id uuid,
      reverse_charge_services boolean DEFAULT false NOT NULL,
      bank_counterparty_names jsonb DEFAULT '[]'::jsonb NOT NULL,
      tags jsonb DEFAULT '[]'::jsonb NOT NULL,
      notes text,
      is_active boolean DEFAULT true NOT NULL,
      user_id uuid,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE bank_statement_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      account_id uuid NOT NULL,
      transaction_id text NOT NULL,
      booked_date date NOT NULL,
      amount numeric(14,4) NOT NULL,
      currency text NOT NULL,
      value_date date,
      native_amount numeric(14,4),
      native_currency text,
      fee_amount numeric(14,4),
      fee_currency text,
      source_format text,
      source_feed text,
      source_reference text,
      stable_fingerprint text,
      description text,
      counterparty text,
      imported_by_user_id uuid,
      imported_at timestamp DEFAULT now() NOT NULL,
      matched_journal_line_id uuid,
      adjustment_journal_entry_id uuid,
      adjustment_reversal_entry_id uuid,
      supplier_bill_id uuid,
      match_kind text,
      matched_by_user_id uuid,
      matched_at timestamp,
      UNIQUE (company_id, account_id, transaction_id)
    );
    CREATE TABLE bank_statement_line_splits (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      bank_statement_line_id uuid NOT NULL,
      company_id uuid NOT NULL,
      target_type text NOT NULL,
      journal_line_id uuid,
      invoice_id uuid,
      bill_id uuid,
      account_id uuid,
      amount numeric(14,4) NOT NULL,
      description text,
      created_journal_entry_id uuid,
      created_by_user_id uuid,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE bank_account_reconciliation_settings (
      account_id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      booked_currency text NOT NULL,
      foreign_currency text,
      max_fx_difference numeric(14,4),
      max_fx_bps int,
      max_date_distance_days int NOT NULL DEFAULT 7,
      gain_account_id uuid,
      loss_account_id uuid,
      fee_account_id uuid,
      configured_by_user_id uuid NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    ${looseTable(bankFeedMappings)}
    ${looseTable(bankPrivacySettings)}
    ${FOLLOWED_RUN_TEST_DDL}

    INSERT INTO users VALUES ('${userId}'), ('${viewerId}'), ('${inactiveAccountantId}');
    INSERT INTO companies (id, is_active, currency, name)
      VALUES ('${companyId}', true, 'EUR', 'Partial Split GmbH');
    INSERT INTO company_members (company_id, user_id, role, is_active)
      VALUES ('${companyId}', '${userId}', '${CompanyMemberRole.ACCOUNTANT}', true),
        ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}', true),
        ('${companyId}', '${inactiveAccountantId}', '${CompanyMemberRole.ACCOUNTANT}', false);
    INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status)
      VALUES ('${periodId}', '${companyId}', '2026-11', '2026-11-01T00:00:00Z', '2026-11-30T23:59:59Z', '${PeriodStatus.OPEN}');
    INSERT INTO account_nodes (id, company_id, code, name, type, subtype, is_active, is_postable) VALUES
      ('${bankAccountId}', '${companyId}', '1200', 'Business Bank', '${AccountType.ASSET}', '${AccountSubtype.BANK}', true, true),
      ('${statementAccountId}', '${companyId}', '1210', 'Statement Bank', '${AccountType.ASSET}', '${AccountSubtype.BANK}', true, true),
      ('${arAccountId}', '${companyId}', '1400', 'Accounts Receivable', '${AccountType.ASSET}', '${AccountSubtype.ACCOUNTS_RECEIVABLE}', true, true),
      ('${apAccountId}', '${companyId}', '1600', 'Accounts Payable', '${AccountType.LIABILITY}', '${AccountSubtype.ACCOUNTS_PAYABLE}', true, true),
      ('${feeAccountId}', '${companyId}', '4970', 'Bank Fees', '${AccountType.EXPENSE}', '${AccountSubtype.FINANCIAL_EXPENSE}', true, true),
      ('${gainAccountId}', '${companyId}', '2660', 'FX Gain', '${AccountType.REVENUE}', '${AccountSubtype.FINANCIAL_INCOME}', true, true),
      ('${lossAccountId}', '${companyId}', '2150', 'FX Loss', '${AccountType.EXPENSE}', '${AccountSubtype.FINANCIAL_EXPENSE}', true, true);

    INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, amount, currency, status, due_date, metadata) VALUES
      ('${invoice1Id}', '${userId}', '${companyId}', 'INV-2026-0001', 'INV-2026-0001', 250.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-11-20T00:00:00Z', '{"customerName":"Acme Client"}'::jsonb),
      ('${invoice2Id}', '${userId}', '${companyId}', 'INV-2026-0002', 'INV-2026-0002', 100.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-11-22T00:00:00Z', '{"customerName":"Split Client"}'::jsonb);

    INSERT INTO payment_bills (id, company_id, supplier_name, bill_number, bill_date, due_date, currency, subtotal, tax_amount, total, status, metadata) VALUES
      ('${bill1Id}', '${companyId}', 'Cloud Host GmbH', 'BILL-2026-009', '2026-11-18T00:00:00Z', '2026-11-25T00:00:00Z', 'EUR', 80.0000, 0.0000, 80.0000, '${BillStatus.APPROVED}', '{"supplierIban":"DE89370400440532013000"}'::jsonb);
  `);
  await applyTestMigrations(pg, "20261207105600_bank_statements");
  // Bill open balances also subtract supplier credit note allocations.
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});

afterAll(() => pg.close());

async function lineId(transactionId: string): Promise<string> {
  const [line] = await testDb
    .select({ id: bankStatementLines.id })
    .from(bankStatementLines)
    .where(eq(bankStatementLines.transactionId, transactionId));
  return line?.id ?? "";
}

async function splitOne(
  transactionId: string,
  targetType: "invoice" | "bill",
  targetId: string,
  amount: string,
) {
  const { BankSplitRepository } = await import("../matching/split-repository");
  const id = await lineId(transactionId);
  expect(id).not.toBe("");
  return BankSplitRepository.applySplit(
    userId,
    {
      companyId,
      lineId: id,
      allocations: [
        { targetType, targetId, amount, description: transactionId },
      ],
      confirm: true,
    },
    logger,
    defaultLocale,
  );
}

async function invoiceOpen(invoiceId: string): Promise<number> {
  const { getInvoiceOpenBalanceParts } = await import("../../document-balance");
  const parts = getInvoiceOpenBalanceParts(testDb, companyId, "EUR");
  const [row] = await testDb
    .select({ open: parts.openAmount })
    .from(paymentInvoices)
    .leftJoin(parts.payments, parts.paymentJoin)
    .leftJoin(parts.credits, parts.creditJoin)
    .where(eq(paymentInvoices.id, invoiceId));
  return Number(row?.open);
}

async function billPaid(billId: string): Promise<number> {
  const { getBillPaymentsSubquery } = await import("../../document-balance");
  const paid = getBillPaymentsSubquery(testDb, companyId, "EUR");
  const [row] = await testDb
    .select({ paid: paid.paid })
    .from(paid)
    .where(sql`${paid.billId} = ${billId}`);
  return Number(row?.paid ?? 0);
}

describe("partial bank-split allocations reduce document open balances", () => {
  it("counts partial invoice and bill splits, caps later splits at the remainder and settles exactly", async () => {
    const { BankReconciliationRepository } = await import("../repository");
    const imported = await BankReconciliationRepository.importStatement(
      userId,
      {
        companyId,
        accountId: bankAccountId,
        csv: [
          BANK_STATEMENT_HEADER,
          "tx-part-a,2026-11-20,+100.0000,EUR",
          "tx-over-c,2026-11-21,+160.0000,EUR",
          "tx-rest-b,2026-11-22,+150.0000,EUR",
          "tx-rest-sub-cent,2026-11-22,+150.0001,EUR",
          "tx-bill-d,2026-11-23,-30.0000,EUR",
          "tx-bill-over-f,2026-11-24,-60.0000,EUR",
          "tx-bill-rest-e,2026-11-25,-50.0000,EUR",
        ].join("\n"),
      },
      logger,
      defaultLocale,
    );
    expect(imported.success).toBe(true);

    // Invoice 250.00: first partial receipt of 100 leaves 150 open, still OPEN.
    expect(await invoiceOpen(invoice1Id)).toBe(250);
    expect(
      (await splitOne("tx-part-a", "invoice", invoice1Id, "100.0000")).success,
    ).toBe(true);
    expect(await invoiceOpen(invoice1Id)).toBe(150);
    const [afterPartial] = await testDb
      .select()
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoice1Id));
    expect(afterPartial?.status).toBe(InvoiceStatus.OPEN);

    // 160 exceeds the 150 remainder: refused, nothing written.
    const over = await splitOne("tx-over-c", "invoice", invoice1Id, "160.0000");
    expect(over.success).toBe(false);
    if (!over.success) {
      expect(over.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }
    expect(await invoiceOpen(invoice1Id)).toBe(150);

    const subCentReview = await BankReconciliationRepository.findCandidates(
      userId,
      { companyId },
      { lineId: await lineId("tx-rest-sub-cent") },
      logger,
      defaultLocale,
    );
    expect(subCentReview.success).toBe(true);
    if (subCentReview.success) {
      const remainder = subCentReview.data.documentCandidates?.find(
        ({ id }) => id === invoice1Id,
      );
      expect(remainder?.openAmount).toBe("150.0000");
      expect(remainder?.reasons).not.toContain("amount");
    }

    // The exact remainder settles the invoice.
    expect(
      (await splitOne("tx-rest-b", "invoice", invoice1Id, "150.0000")).success,
    ).toBe(true);
    expect(await invoiceOpen(invoice1Id)).toBe(0);
    const [settled] = await testDb
      .select()
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoice1Id));
    expect(settled?.status).toBe(InvoiceStatus.PAID);

    // Bill 80.00: partial 30 counts as paid, remainder cap is 50, not 80.
    // The bill waits in a run nobody sent yet; the bank was faster.
    const runId = await insertPayingRun(
      pg,
      { companyId, billId: bill1Id, amount: 80 },
      "APPROVED",
    );
    expect(
      (await splitOne("tx-bill-d", "bill", bill1Id, "-30.0000")).success,
    ).toBe(true);
    expect(await billPaid(bill1Id)).toBe(30);
    expect(await readPayingRun(pg, runId)).toEqual({
      status: "PENDING_APPROVAL",
      sum: 50,
      line: 50,
    });
    const [billPartial] = await testDb
      .select()
      .from(paymentBills)
      .where(eq(paymentBills.id, bill1Id));
    expect(billPartial?.status).toBe(BillStatus.APPROVED);
    const billOver = await splitOne(
      "tx-bill-over-f",
      "bill",
      bill1Id,
      "-60.0000",
    );
    expect(billOver.success).toBe(false);
    expect(await billPaid(bill1Id)).toBe(30);
    expect(
      (await splitOne("tx-bill-rest-e", "bill", bill1Id, "-50.0000")).success,
    ).toBe(true);
    expect(await billPaid(bill1Id)).toBe(80);
    expect(await readPayingRun(pg, runId)).toMatchObject({
      status: "CANCELLED",
    });
    const [billSettled] = await testDb
      .select()
      .from(paymentBills)
      .where(eq(paymentBills.id, bill1Id));
    expect(billSettled?.status).toBe(BillStatus.PAID);
    const paidLine = await BankReconciliationRepository.findCandidates(
      userId,
      { companyId },
      { lineId: await lineId("tx-bill-rest-e") },
      logger,
      defaultLocale,
    );
    expect(paidLine.success).toBe(true);
    if (paidLine.success) {
      expect(paidLine.data.splits?.[0]?.documentNumber).toBe(
        billSettled?.billNumber,
      );
    }
    const datedList = await BankReconciliationRepository.listOpen(
      userId,
      {
        companyId,
        accountId: bankAccountId,
        bookedFrom: "2026-11-24",
        bookedThrough: "2026-11-25",
        page: 1,
        status: "open",
      },
      logger,
      defaultLocale,
    );
    expect(datedList).toMatchObject({
      success: true,
      data: { total: 1, statementCounts: { total: 2, matched: 1 } },
    });

    // Ledger: AR and AP net to zero for the settled documents, bank = +250 - 80.
    const legs = await testDb
      .select({
        account: journalEntryLines.accountId,
        type: journalEntryLines.type,
        amount: journalEntryLines.amount,
      })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntries.id, journalEntryLines.journalEntryId),
      )
      .where(eq(journalEntries.status, JournalEntryStatus.POSTED));
    const net = (accountId: string): number =>
      legs
        .filter(({ account }) => account === accountId)
        .reduce(
          (sum, leg) =>
            sum + (leg.type === LineType.DEBIT ? 1 : -1) * Number(leg.amount),
          0,
        );
    expect(net(arAccountId)).toBe(-250);
    expect(net(apAccountId)).toBe(80);
    expect(net(bankAccountId)).toBe(170);
  });
});

describe("bank split guards and release", () => {
  const invoiceA = crypto.randomUUID();
  const invoiceB = crypto.randomUUID();
  const invoiceC = crypto.randomUUID();
  const billB = crypto.randomUUID();
  const closedPeriodId = crypto.randomUUID();
  const manualEntryId = crypto.randomUUID();
  const manualBankLegId = crypto.randomUUID();

  async function postedNet(accountId: string): Promise<number> {
    const legs = await testDb
      .select({
        type: journalEntryLines.type,
        amount: journalEntryLines.amount,
      })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntries.id, journalEntryLines.journalEntryId),
      )
      .where(eq(journalEntryLines.accountId, accountId));
    return legs.reduce(
      (sum, leg) =>
        sum + (leg.type === LineType.DEBIT ? 1 : -1) * Number(leg.amount),
      0,
    );
  }

  async function status(invoiceId: string): Promise<string | undefined> {
    const [row] = await testDb
      .select({ status: paymentInvoices.status })
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoiceId));
    return row?.status;
  }

  beforeAll(async () => {
    await pg.exec(`
      INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status)
        VALUES ('${closedPeriodId}', '${companyId}', '2026-10', '2026-10-01T00:00:00Z', '2026-10-31T23:59:59Z', '${PeriodStatus.CLOSED}');
      INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, amount, currency, status) VALUES
        ('${invoiceA}', '${userId}', '${companyId}', 'INV-A', 'INV-A', 100.00, 'EUR', '${InvoiceStatus.OPEN}'),
        ('${invoiceB}', '${userId}', '${companyId}', 'INV-B', 'INV-B', 40.00, 'EUR', '${InvoiceStatus.OPEN}'),
        ('${invoiceC}', '${userId}', '${companyId}', 'INV-C', 'INV-C', 50.00, 'EUR', '${InvoiceStatus.OPEN}');
      INSERT INTO payment_bills (id, company_id, supplier_name, bill_number, bill_date, currency, subtotal, tax_amount, total, status) VALUES
        ('${billB}', '${companyId}', 'Offset Supplier', 'BILL-OFF', '2026-10-01T00:00:00Z', 'EUR', 50.0000, 0.0000, 50.0000, '${BillStatus.APPROVED}');
      INSERT INTO journal_entries (id, company_id, period_id, entry_number, date, description, status)
        VALUES ('${manualEntryId}', '${companyId}', '${periodId}', 'JE-MAN-1', '2026-11-02T00:00:00Z', 'Owner deposit', '${JournalEntryStatus.POSTED}');
      INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, type, amount, currency) VALUES
        ('${manualBankLegId}', '${manualEntryId}', '${bankAccountId}', '${LineType.DEBIT}', 100.0000, 'EUR'),
        (gen_random_uuid(), '${manualEntryId}', '${feeAccountId}', '${LineType.CREDIT}', 100.0000, 'EUR');
    `);
    const { BankReconciliationRepository } = await import("../repository");
    const imported = await BankReconciliationRepository.importStatement(
      userId,
      {
        companyId,
        accountId: bankAccountId,
        csv: [
          BANK_STATEMENT_HEADER,
          "tx-dup,2026-11-26,+120.0000,EUR",
          "tx-subcent,2026-11-26,+100.0099,EUR",
          "tx-netzero-closed,2026-10-15,+100.0000,EUR",
          "tx-pure-split,2026-11-27,+100.0000,EUR",
        ].join("\n"),
      },
      logger,
      defaultLocale,
    );
    expect(imported.success).toBe(true);
  });

  it("refuses the same invoice twice and sub-cent invoice allocations", async () => {
    const { BankSplitRepository } = await import("../matching/split-repository");
    const dup = await BankSplitRepository.applySplit(
      userId,
      {
        companyId,
        lineId: await lineId("tx-dup"),
        allocations: [
          { targetType: "invoice", targetId: invoiceA, amount: "60.0000" },
          { targetType: "invoice", targetId: invoiceA, amount: "60.0000" },
        ],
        confirm: true,
      },
      logger,
      defaultLocale,
    );
    expect(dup.success).toBe(false);
    const subCent = await splitOne(
      "tx-subcent",
      "invoice",
      invoiceA,
      "100.0099",
    );
    expect(subCent.success).toBe(false);
    expect(await invoiceOpen(invoiceA)).toBe(100);
  });

  it("posts offsetting document legs with no bank movement and respects a closed period", async () => {
    const { BankSplitRepository } = await import("../matching/split-repository");
    const closed = await BankSplitRepository.applySplit(
      userId,
      {
        companyId,
        lineId: await lineId("tx-netzero-closed"),
        allocations: [
          {
            targetType: "journal_line",
            targetId: manualBankLegId,
            amount: "100.0000",
          },
          { targetType: "invoice", targetId: invoiceC, amount: "50.0000" },
          { targetType: "bill", targetId: billB, amount: "-50.0000" },
        ],
        confirm: true,
      },
      logger,
      defaultLocale,
    );
    expect(closed.success).toBe(false);
    expect(await status(invoiceC)).toBe(InvoiceStatus.OPEN);
    const [bill] = await testDb
      .select()
      .from(paymentBills)
      .where(eq(paymentBills.id, billB));
    expect(bill?.status).toBe(BillStatus.APPROVED);
    expect(await billPaid(billB)).toBe(0);
  });

  it("release reverses the split entry and reopens what the split paid", async () => {
    const { BankSplitRepository } = await import("../matching/split-repository");
    const { BankFollowupRepository } = await import("../followup/repository");
    const arBefore = await postedNet(arAccountId);
    const bankBefore = await postedNet(bankAccountId);
    const id = await lineId("tx-pure-split");
    const split = await BankSplitRepository.applySplit(
      userId,
      {
        companyId,
        lineId: id,
        allocations: [
          { targetType: "invoice", targetId: invoiceA, amount: "60.0000" },
          { targetType: "invoice", targetId: invoiceB, amount: "40.0000" },
        ],
        confirm: true,
      },
      logger,
      defaultLocale,
    );
    expect(split.success).toBe(true);
    expect(await status(invoiceB)).toBe(InvoiceStatus.PAID);
    expect(await invoiceOpen(invoiceA)).toBe(40);
    expect(await postedNet(arAccountId)).toBe(arBefore - 100);

    const [line] = await testDb
      .select()
      .from(bankStatementLines)
      .where(eq(bankStatementLines.id, id));
    const released = await BankFollowupRepository.run(
      {
        companyId,
        lineId: id,
        action: "release",
        expectedJournalLineId: line?.matchedJournalLineId ?? undefined,
        expectedMatchedAt: line?.matchedAt?.toISOString(),
        reverseDate: "2026-11-28",
        reason: "Wrong customer",
        confirm: true,
      },
      userId,
      logger,
      defaultLocale,
    );
    expect(released.success).toBe(true);
    // Ledger and subledger agree again: AR and bank back where they were.
    expect(await postedNet(arAccountId)).toBe(arBefore);
    expect(await postedNet(bankAccountId)).toBe(bankBefore);
    expect(await status(invoiceB)).toBe(InvoiceStatus.OPEN);
    expect(await invoiceOpen(invoiceB)).toBe(40);
    expect(await invoiceOpen(invoiceA)).toBe(100);
    const [entry] = await testDb
      .select({ reversedById: journalEntries.reversedById })
      .from(journalEntries)
      .where(
        eq(
          journalEntries.id,
          split.success ? (split.data.createdJournalEntryId ?? "") : "",
        ),
      );
    expect(entry?.reversedById).not.toBeNull();
  });
});

describe("foreign-currency bank splits (M2)", () => {
  it("relieves a USD invoice at its booked rate and books the realized FX gain", async () => {
    const usdInvoiceId = crypto.randomUUID();
    const entryId = crypto.randomUUID();
    const usdBankId = crypto.randomUUID();
    await pg.exec(`
      CREATE TABLE IF NOT EXISTS exchange_rates (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), base_currency text, quote_currency text,
        rate numeric(16,8), rate_date date, source text, company_id uuid,
        created_by_user_id uuid, created_at timestamp DEFAULT now()
      );
      INSERT INTO exchange_rates (base_currency, quote_currency, rate, rate_date, source, company_id)
        VALUES ('USD', 'EUR', 0.95, '2026-11-20', 'MANUAL', '${companyId}');
      INSERT INTO journal_entries (id, company_id, period_id, entry_number, date, description, status, source_type, source_id)
        VALUES ('${entryId}', '${companyId}', '${periodId}', 'JE-USD-1', '2026-11-10', 'USD invoice', '${JournalEntryStatus.POSTED}', 'enums.journalSourceType.AR_INVOICE', '${usdInvoiceId}');
      INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount, functional_currency, exchange_rate, sort_order) VALUES
        ('${entryId}', '${arAccountId}', '${LineType.DEBIT}', 100, 'USD', 90, 'EUR', 0.9, 0),
        ('${entryId}', '${gainAccountId}', '${LineType.CREDIT}', 100, 'USD', 90, 'EUR', 0.9, 1);
      INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, amount, currency, status, journal_entry_id, metadata)
        VALUES ('${usdInvoiceId}', '${userId}', '${companyId}', 'INV-USD-1', 'INV-USD-1', 100.00, 'USD', '${InvoiceStatus.OPEN}', '${entryId}', '{}'::jsonb);
      INSERT INTO account_nodes (id, company_id, code, name, type, subtype, is_active, is_postable)
        VALUES ('${usdBankId}', '${companyId}', '1220', 'USD Bank', '${AccountType.ASSET}', '${AccountSubtype.BANK}', true, true);
      INSERT INTO bank_account_reconciliation_settings (account_id, company_id, booked_currency, configured_by_user_id)
        VALUES ('${usdBankId}', '${companyId}', 'USD', '${userId}');
    `);
    const { BankReconciliationRepository } = await import("../repository");
    const imported = await BankReconciliationRepository.importStatement(
      userId,
      {
        companyId,
        accountId: usdBankId,
        csv: [BANK_STATEMENT_HEADER, "tx-usd-1,2026-11-20,+100.0000,USD"].join(
          "\n",
        ),
      },
      logger,
      defaultLocale,
    );
    expect(imported.success).toBe(true);
    const split = await splitOne(
      "tx-usd-1",
      "invoice",
      usdInvoiceId,
      "100.0000",
    );
    expect(split.success).toBe(true);
    if (!split.success) {
      return;
    }
    const lines = await testDb
      .select({
        account: journalEntryLines.accountId,
        type: journalEntryLines.type,
        functional: journalEntryLines.functionalAmount,
      })
      .from(journalEntryLines)
      .where(
        eq(
          journalEntryLines.journalEntryId,
          split.data.createdJournalEntryId ?? "",
        ),
      );
    const functional = (accountId: string): number =>
      lines
        .filter(({ account }) => account === accountId)
        .reduce(
          (sum, line) =>
            sum +
            (line.type === LineType.DEBIT ? 1 : -1) * Number(line.functional),
          0,
        );
    // Bank 100 USD at 0.95 = 95 EUR in; AR relieved at the booked 90; 5 EUR gain.
    expect(functional(usdBankId)).toBe(95);
    expect(functional(arAccountId)).toBe(-90);
    expect(functional(gainAccountId)).toBe(-5);
    const [invoice] = await testDb
      .select({ status: paymentInvoices.status })
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, usdInvoiceId));
    expect(invoice?.status).toBe(InvoiceStatus.PAID);
  });
});
