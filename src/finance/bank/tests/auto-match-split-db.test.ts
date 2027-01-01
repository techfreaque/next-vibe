import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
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
import { contactPartners } from "@/contacts/db";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import {
  bankStatementLines,
  bankStatementLineSplits,
  bankStatements,
} from "../db";
import { BANK_STATEMENT_HEADER } from "../statement/csv";
import type { BankSplitRequest } from "../split/definition";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "./split-ledger-ddl";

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
    CREATE TABLE finance_bank_privacy_settings (mapping_id uuid, mode text);
    CREATE TABLE payment_invoices (
      id uuid PRIMARY KEY,
      user_id uuid NOT NULL,
      deleted_user_ref text,
      company_id uuid,
      provider_invoice_id text NOT NULL,
      invoice_number text,
      invoice_sequence_number int,
      amount numeric(10,2) NOT NULL,
      currency text NOT NULL,
      status text NOT NULL,
      invoice_url text,
      invoice_pdf text,
      due_date timestamp,
      paid_at timestamp,
      callback_token text,
      notes text,
      journal_entry_id uuid,
      metadata jsonb,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      partner_id uuid,
      payment_terms_id uuid
    );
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
    CREATE TABLE finance_bank_feed_mappings (
      id uuid DEFAULT gen_random_uuid(),
      consent_account_id uuid,
      actor_id uuid,
      company_id uuid,
      account_id uuid
    );

    INSERT INTO users VALUES ('${userId}'), ('${viewerId}'), ('${inactiveAccountantId}');
    INSERT INTO companies (id, is_active, currency, name)
      VALUES ('${companyId}', true, 'EUR', 'AutoMatch GmbH');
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
  // Bill open balances subtract bank-split allocations and supplier credit notes.
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});

afterAll(() => pg.close());

describe("bank auto-match, split and reconciliation status", () => {
  it("auto-matches invoices and bills and splits a bank line across invoice + bank fee", async () => {
    const { BankReconciliationRepository } = await import("../repository");
    const { BankSplitRepository } = await import("../matching/split-repository");

    const imported = await BankReconciliationRepository.importStatement(
      userId,
      {
        companyId,
        accountId: bankAccountId,
        csv: [
          BANK_STATEMENT_HEADER,
          "tx-inv-1,2026-11-20,+250.0000,EUR",
          "tx-bill-1,2026-11-21,-80.0000,EUR",
          "tx-split-1,2026-11-22,+95.0000,EUR",
        ].join("\n"),
      },
      logger,
      defaultLocale,
    );
    expect(imported.success).toBe(true);
    if (!imported.success) {
      return;
    }
    expect(imported.data.imported).toBe(3);

    const queue = await BankReconciliationRepository.listOpen(
      userId,
      { companyId, page: 1 },
      logger,
      defaultLocale,
      { selectDefaultAccount: true },
    );
    expect(queue).toMatchObject({
      success: true,
      data: {
        selectedAccountId: bankAccountId,
        reconciliationStatus: { unmatchedLines: 3 },
      },
    });
    const explicitQueue = await BankReconciliationRepository.listOpen(
      userId,
      { companyId, accountId: statementAccountId, page: 1 },
      logger,
      defaultLocale,
      { selectDefaultAccount: true },
    );
    expect(explicitQueue).toMatchObject({
      success: true,
      data: { selectedAccountId: statementAccountId, lines: [] },
    });

    // Enrich imported descriptions for reference & IBAN matching
    await testDb
      .update(bankStatementLines)
      .set({
        description: "SEPA credit INV-2026-0001",
        counterparty: "Acme Client",
      })
      .where(eq(bankStatementLines.transactionId, "tx-inv-1"));
    await testDb
      .update(bankStatementLines)
      .set({
        description: "Wire DE89370400440532013000 hosting",
        counterparty: "Cloud Host GmbH",
      })
      .where(eq(bankStatementLines.transactionId, "tx-bill-1"));

    // 1. Dry-run auto-match
    const dryRun = await BankReconciliationRepository.autoMatchAccount(
      userId,
      { companyId, accountId: bankAccountId, dryRun: true },
      logger,
      defaultLocale,
    );
    expect(dryRun.success).toBe(true);
    if (!dryRun.success) {
      return;
    }
    expect(dryRun.data.preview).toBe(true);
    expect(dryRun.data.matchedCount).toBe(2);
    expect(dryRun.data.invoiceMatches).toBe(1);
    expect(dryRun.data.billMatches).toBe(1);

    // 2. Apply auto-match
    const applied = await BankReconciliationRepository.autoMatchAccount(
      userId,
      { companyId, accountId: bankAccountId, dryRun: false },
      logger,
      defaultLocale,
    );
    expect(applied.success).toBe(true);
    if (!applied.success) {
      return;
    }
    expect(applied.data.preview).toBe(false);
    expect(applied.data.matchedCount).toBe(2);

    const [inv1] = await testDb
      .select()
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoice1Id));
    expect(inv1?.status).toBe(InvoiceStatus.PAID);

    const [bill1] = await testDb
      .select()
      .from(paymentBills)
      .where(eq(paymentBills.id, bill1Id));
    expect(bill1?.status).toBe(BillStatus.PAID);

    // 3. Split remaining line (+95 EUR = +100 EUR invoice2 - 5 EUR bank fee)
    const [splitLine] = await testDb
      .select()
      .from(bankStatementLines)
      .where(eq(bankStatementLines.transactionId, "tx-split-1"));
    expect(splitLine).toBeDefined();
    if (!splitLine) {
      return;
    }

    const splitResult = await BankSplitRepository.applySplit(
      userId,
      {
        companyId,
        lineId: splitLine.id,
        allocations: [
          {
            targetType: "invoice",
            targetId: invoice2Id,
            amount: "100.0000",
            description: "INV-2026-0002 settled",
          },
          {
            targetType: "account",
            targetId: feeAccountId,
            amount: "-5.0000",
            description: "Incoming wire fee",
          },
        ],
        confirm: true,
      },
      logger,
      defaultLocale,
    );
    expect(splitResult.success).toBe(true);
    if (!splitResult.success) {
      return;
    }
    expect(splitResult.data.splitCount).toBe(2);
    expect(splitResult.data.createdJournalEntryId).toBeTruthy();

    const [inv2] = await testDb
      .select()
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoice2Id));
    expect(inv2?.status).toBe(InvoiceStatus.PAID);

    const splits = await testDb
      .select()
      .from(bankStatementLineSplits)
      .where(eq(bankStatementLineSplits.bankStatementLineId, splitLine.id));
    expect(splits).toHaveLength(2);

    // 4. Verify reconciliation status per account
    const listed = await BankReconciliationRepository.listOpen(
      userId,
      { companyId, accountId: bankAccountId, status: "all", page: 1 },
      logger,
      defaultLocale,
    );
    expect(listed.success).toBe(true);
    if (!listed.success) {
      return;
    }
    expect(listed.data.reconciliationStatus).toBeDefined();
    expect(listed.data.reconciliationStatus?.totalLines).toBe(3);
    expect(listed.data.reconciliationStatus?.matchedLines).toBe(3);
    expect(listed.data.reconciliationStatus?.unmatchedLines).toBe(0);
    expect(listed.data.reconciliationStatus?.statementNetAmount).toBe(
      "265.0000",
    );
    expect(listed.data.statementComparison).toBeUndefined();
    expect(
      listed.data.lines.every(({ statementId }) => statementId === null),
    ).toBe(true);
  });

  it("reconciles at the boundaries and rejects contradictory or unauthorized files atomically", async () => {
    const { BankReconciliationRepository } = await import("../repository");
    const movements = [
      {
        date: "2026-11-24T23:59:59.999Z",
        amount: 125.34,
        type: LineType.DEBIT,
        status: JournalEntryStatus.REVERSED,
        currency: "EUR",
      },
      {
        date: "2026-11-26T23:59:59.999Z",
        amount: 0.0101,
        type: LineType.DEBIT,
        status: JournalEntryStatus.POSTED,
        currency: "EUR",
      },
      {
        date: "2026-11-27T00:00:00.000Z",
        amount: 125.34,
        type: LineType.CREDIT,
        status: JournalEntryStatus.POSTED,
        currency: "EUR",
      },
      {
        date: "2026-11-25T00:00:00.000Z",
        amount: 100,
        type: LineType.DEBIT,
        status: JournalEntryStatus.POSTED,
        currency: "USD",
      },
      {
        date: "2026-11-25T00:00:00.000Z",
        amount: 100,
        type: LineType.DEBIT,
        status: JournalEntryStatus.DRAFT,
        currency: "EUR",
      },
    ];
    const entryIds = movements.map(() => crypto.randomUUID());
    await testDb.insert(journalEntries).values(
      movements.map((item, index) => ({
        companyId,
        periodId,
        id: entryIds[index],
        date: new Date(item.date),
        entryNumber: `FIXTURE-${index}`,
        description: "Statement boundary fixture",
        status: item.status,
        reversedById: index === 0 ? entryIds[2] : null,
        reversalOfId: index === 2 ? entryIds[0] : null,
      })),
    );
    await testDb.insert(journalEntryLines).values(
      movements.flatMap((item, index) => [
        {
          journalEntryId: entryIds[index],
          accountId: statementAccountId,
          type: item.type,
          amount: item.amount,
          currency: item.currency,
        },
        {
          journalEntryId: entryIds[index],
          accountId: feeAccountId,
          type: item.type === LineType.DEBIT ? LineType.CREDIT : LineType.DEBIT,
          amount: item.amount,
          currency: item.currency,
        },
      ]),
    );
    const csv = [
      ":20:FIXTURE",
      ":60F:C261124EUR125,34",
      ":61:261125D15,34NTRFNONREF//FIXTURE-SPEND",
      ":61:261126C0,0101NTRFNONREF//FIXTURE-CREDIT",
      ":62F:C261126EUR110,0101",
    ].join("\n");
    const load = (value: string, dryRun = false, actor = userId) =>
      BankReconciliationRepository.importStatement(
        actor,
        {
          companyId,
          accountId: statementAccountId,
          format: "mt940",
          csv: value,
          dryRun,
        },
        logger,
        defaultLocale,
      );
    const list = (statementId?: string, actor = userId) =>
      BankReconciliationRepository.listOpen(
        actor,
        {
          companyId,
          accountId: statementAccountId,
          status: "all",
          page: 1,
          statementId,
        },
        logger,
        defaultLocale,
      );
    const currentStatements = () =>
      testDb
        .select()
        .from(bankStatements)
        .where(eq(bankStatements.accountId, statementAccountId));

    expect(await load(csv.replace("110,0101", "110,0100"))).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(await load(csv, false, crypto.randomUUID())).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    for (const actor of [viewerId, inactiveAccountantId]) {
      expect(await load(csv, false, actor)).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    expect(await load(csv, true)).toMatchObject({
      success: true,
      data: {
        preview: true,
        imported: 2,
        statementBalances: [{ id: undefined, isNew: true }],
      },
    });
    expect(await currentStatements()).toEqual([]);
    expect(await load(csv)).toMatchObject({
      success: true,
      data: { imported: 2 },
    });
    expect(await load(csv)).toMatchObject({
      success: true,
      data: { imported: 0, skipped: 2 },
    });
    expect(
      await load(csv.replace("FIXTURE-SPEND", "OTHER-SPEND")),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });
    expect(
      await load(":60F:C261126EUR110,0102\n:62F:C261127EUR110,0102"),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });
    const [openingPeriod] = await currentStatements();
    expect(openingPeriod).toBeDefined();
    expect(await list(openingPeriod.id, viewerId)).toMatchObject({
      success: true,
      data: { canManage: false, statementComparison: { id: openingPeriod.id } },
    });
    expect(await list(openingPeriod.id, inactiveAccountantId)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(await list(openingPeriod.id)).toMatchObject({
      success: true,
      data: {
        total: 2,
        statementCounts: { total: 2, matched: 0 },
        statementComparison: {
          ledgerOpening: "125.3400",
          openingDifference: "0.0000",
          ledgerClosing: "125.3501",
          closingDifference: "-15.3400",
          movement: "-15.3299",
        },
      },
    });
    const [bankSpend] = await testDb
      .select()
      .from(bankStatementLines)
      .where(eq(bankStatementLines.transactionId, "FIXTURE-SPEND"));
    const allocation: BankSplitRequest = {
      companyId,
      lineId: bankSpend.id,
      confirm: true,
      allocations: [
        { targetType: "account", targetId: feeAccountId, amount: "-15.34" },
      ],
    };
    for (const actor of [viewerId, inactiveAccountantId, crypto.randomUUID()]) {
      expect(
        await BankReconciliationRepository.applySplit(
          actor,
          allocation,
          logger,
          defaultLocale,
        ),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    expect(
      await testDb
        .select()
        .from(bankStatementLineSplits)
        .where(eq(bankStatementLineSplits.bankStatementLineId, bankSpend.id)),
    ).toEqual([]);
    const applied = await BankReconciliationRepository.applySplit(
      userId,
      allocation,
      logger,
      defaultLocale,
    );
    expect(applied).toMatchObject({ success: true, data: { splitCount: 1 } });
    expect(
      await BankReconciliationRepository.applySplit(
        userId,
        allocation,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });
    const [storedAllocation] = await testDb
      .select()
      .from(bankStatementLineSplits)
      .where(eq(bankStatementLineSplits.bankStatementLineId, bankSpend.id));
    expect(storedAllocation).toMatchObject({
      companyId,
      accountId: feeAccountId,
      amount: "-15.3400",
    });
    expect(storedAllocation.createdJournalEntryId).not.toBeNull();
    if (!storedAllocation.createdJournalEntryId) {
      expect.unreachable("Expected a posted allocation");
    }
    expect(
      await testDb
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, storedAllocation.createdJournalEntryId)),
    ).toMatchObject([
      {
        status: JournalEntryStatus.POSTED,
        date: new Date("2026-11-25T00:00:00.000Z"),
      },
    ]);
    expect(
      await testDb
        .select()
        .from(journalEntryLines)
        .where(
          eq(
            journalEntryLines.journalEntryId,
            storedAllocation.createdJournalEntryId,
          ),
        ),
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          accountId: statementAccountId,
          type: LineType.CREDIT,
          amount: 15.34,
          currency: "EUR",
        }),
        expect.objectContaining({
          accountId: feeAccountId,
          type: LineType.DEBIT,
          amount: 15.34,
          currency: "EUR",
        }),
      ]),
    );
    expect(await list(openingPeriod.id)).toMatchObject({
      success: true,
      data: {
        statementCounts: { total: 2, matched: 1 },
        statementComparison: { closingDifference: "0.0000" },
      },
    });
    expect(
      await load(":60F:C261126EUR110,0101\n:62F:C261127EUR110,0101"),
    ).toMatchObject({
      success: true,
      data: { imported: 0, statementBalances: [{ isNew: true }] },
    });
    expect(await list()).toMatchObject({
      success: true,
      data: { total: 2, statementComparison: undefined },
    });
    const latestPeriod = (await currentStatements()).find(
      ({ startDate }) => startDate === "2026-11-27",
    );
    expect(latestPeriod).toBeDefined();
    expect(await list(latestPeriod?.id)).toMatchObject({
      success: true,
      data: {
        total: 0,
        statementComparison: {
          startDate: "2026-11-27",
          ledgerOpening: "110.0101",
          ledgerClosing: "-15.3299",
          openingDifference: "0.0000",
          closingDifference: "125.3400",
        },
      },
    });
  });
});

describe("bank feed books recurring counterparties like before", () => {
  it("books a new line to the account every earlier booking used and leaves mixed history in review", async () => {
    const { BankReconciliationRepository } = await import("../repository");
    const { BankSplitRepository } = await import("../matching/split-repository");
    const feed = "learned-feed";
    const history =
      await BankReconciliationRepository.importNormalizedStatement(
        userId,
        {
          companyId,
          accountId: statementAccountId,
          feedIdentifier: feed,
          dryRun: false,
          rows: [
            {
              transactionId: "learn-1",
              bookedDate: "2026-11-02",
              amount: "-10.0000",
              currency: "EUR",
              counterparty: "NanoGPT",
            },
            {
              transactionId: "learn-2",
              bookedDate: "2026-11-03",
              amount: "-12.5000",
              currency: "EUR",
              counterparty: " nanogpt ",
            },
            {
              transactionId: "mixed-1",
              bookedDate: "2026-11-04",
              amount: "-5.0000",
              currency: "EUR",
              counterparty: "Corner Shop",
            },
            {
              transactionId: "mixed-2",
              bookedDate: "2026-11-05",
              amount: "-6.0000",
              currency: "EUR",
              counterparty: "Corner Shop",
            },
          ],
        },
        logger,
        defaultLocale,
      );
    expect(history.success).toBe(true);
    const lines = await testDb
      .select()
      .from(bankStatementLines)
      .where(eq(bankStatementLines.accountId, statementAccountId));
    const lineId = (transactionId: string): string =>
      lines.find((line) => line.transactionId === transactionId)?.id ?? "";
    const book = async (
      transactionId: string,
      accountId: string,
      amount: string,
    ): Promise<void> => {
      const split = await BankSplitRepository.applySplit(
        userId,
        {
          companyId,
          lineId: lineId(transactionId),
          confirm: true,
          allocations: [{ targetType: "account", targetId: accountId, amount }],
        },
        logger,
        defaultLocale,
      );
      expect(split.success).toBe(true);
    };
    await book("learn-1", feeAccountId, "-10.0000");
    await book("learn-2", feeAccountId, "-12.5000");
    await book("mixed-1", feeAccountId, "-5.0000");
    await book("mixed-2", lossAccountId, "-6.0000");

    const next = await BankReconciliationRepository.importNormalizedStatement(
      userId,
      {
        companyId,
        accountId: statementAccountId,
        feedIdentifier: feed,
        dryRun: false,
        autoMatch: true,
        rows: [
          {
            transactionId: "learn-3",
            bookedDate: "2026-11-06",
            amount: "-7.2500",
            currency: "EUR",
            counterparty: "NANOGPT",
          },
          {
            transactionId: "learn-refund",
            bookedDate: "2026-11-06",
            amount: "3.0000",
            currency: "EUR",
            counterparty: "NanoGPT",
          },
          {
            transactionId: "mixed-3",
            bookedDate: "2026-11-06",
            amount: "-4.0000",
            currency: "EUR",
            counterparty: "Corner Shop",
          },
        ],
      },
      logger,
      defaultLocale,
    );
    expect(next).toMatchObject({
      success: true,
      data: { imported: 3, autoMatched: 1 },
    });

    const after = await testDb
      .select()
      .from(bankStatementLines)
      .where(eq(bankStatementLines.accountId, statementAccountId));
    const learned = after.find((line) => line.transactionId === "learn-3");
    expect(learned?.matchKind).toBe("split");
    expect(learned?.matchedJournalLineId).not.toBeNull();
    expect(
      after.find((line) => line.transactionId === "learn-refund")?.matchedAt,
    ).toBeNull();
    expect(
      after.find((line) => line.transactionId === "mixed-3")?.matchedAt,
    ).toBeNull();

    const [split] = await testDb
      .select()
      .from(bankStatementLineSplits)
      .where(
        eq(bankStatementLineSplits.bankStatementLineId, learned?.id ?? ""),
      );
    expect(split).toMatchObject({
      targetType: "account",
      accountId: feeAccountId,
    });
    const legs = await testDb
      .select()
      .from(journalEntryLines)
      .where(
        eq(
          journalEntryLines.journalEntryId,
          split?.createdJournalEntryId ?? "",
        ),
      );
    expect(
      legs
        .map((leg) => [leg.accountId, leg.type, Number(leg.amount)])
        .toSorted(),
    ).toEqual(
      [
        [statementAccountId, LineType.CREDIT, 7.25],
        [feeAccountId, LineType.DEBIT, 7.25],
      ].toSorted(),
    );
  });

  it("follows a supplier to another account under the name that bank gives it", async () => {
    const { BankReconciliationRepository } = await import("../repository");
    const { BankSplitRepository } = await import("../matching/split-repository");
    await testDb.insert(contactPartners).values([
      {
        companyId,
        name: "Model Studio",
        isVendor: true,
        bankCounterpartyNames: ["model studio"],
      },
      {
        companyId,
        name: "Studio Light",
        isVendor: true,
        bankCounterpartyNames: ["studio light"],
      },
    ]);
    const importRow = async (
      accountId: string,
      transactionId: string,
      counterparty: string,
      autoMatch: boolean,
      description?: string,
    ): Promise<{ id: string; booked: (string | null)[] }> => {
      const imported =
        await BankReconciliationRepository.importNormalizedStatement(
          userId,
          {
            companyId,
            accountId,
            feedIdentifier: `supplier-${accountId}`,
            dryRun: false,
            autoMatch,
            rows: [
              {
                transactionId,
                bookedDate: "2026-11-16",
                amount: `-${transactionId.length}.1700`,
                currency: "EUR",
                counterparty,
                description,
              },
            ],
          },
          logger,
          defaultLocale,
        );
      expect(imported.success).toBe(true);
      const rows = await testDb
        .select({
          id: bankStatementLines.id,
          accountId: bankStatementLineSplits.accountId,
        })
        .from(bankStatementLines)
        .leftJoin(
          bankStatementLineSplits,
          eq(
            bankStatementLineSplits.bankStatementLineId,
            bankStatementLines.id,
          ),
        )
        .where(eq(bankStatementLines.transactionId, transactionId));
      return {
        id: rows[0]?.id ?? "",
        booked: rows.flatMap((row) => (row.accountId ? [row.accountId] : [])),
      };
    };
    for (const transactionId of ["studio-1", "studio-10"]) {
      const { id } = await importRow(
        bankAccountId,
        transactionId,
        "MODEL STUDIO",
        false,
      );
      const split = await BankSplitRepository.applySplit(
        userId,
        {
          companyId,
          lineId: id,
          confirm: true,
          allocations: [
            {
              targetType: "account",
              targetId: feeAccountId,
              amount: `-${transactionId.length}.1700`,
            },
          ],
        },
        logger,
        defaultLocale,
      );
      expect(split.success).toBe(true);
    }
    const moved = await importRow(
      statementAccountId,
      "studio-moved",
      "Model Studio, Inc.",
      true,
    );
    expect(moved.booked).toEqual([feeAccountId]);
    // Two suppliers in one text, or none: a person decides.
    const both = await importRow(
      statementAccountId,
      "studio-both-names",
      "Model Studio, Inc.",
      true,
      "Studio Light",
    );
    expect(both.booked).toEqual([]);
    const stranger = await importRow(
      statementAccountId,
      "studio-stranger-1",
      "Modell Studios",
      true,
    );
    expect(stranger.booked).toEqual([]);
  });

  it("books the second line of a transfer between own accounts where the first one went", async () => {
    const { BankReconciliationRepository } = await import("../repository");
    const { BankSplitRepository } = await import("../matching/split-repository");
    // The two banks spell the holder differently, so each side has its own history.
    const sides = [
      {
        accountId: bankAccountId,
        counterparty: "Jorg Muller",
        target: gainAccountId,
        sign: "-",
      },
      {
        accountId: statementAccountId,
        counterparty: "JÖRG MÜLLER",
        target: lossAccountId,
        sign: "",
      },
    ];
    const importRow = async (
      side: (typeof sides)[number],
      transactionId: string,
      bookedDate: string,
      amount: string,
      autoMatch: boolean,
    ): Promise<string> => {
      const imported =
        await BankReconciliationRepository.importNormalizedStatement(
          userId,
          {
            companyId,
            accountId: side.accountId,
            feedIdentifier: `transfer-${side.accountId}`,
            dryRun: false,
            autoMatch,
            rows: [
              {
                transactionId,
                bookedDate,
                amount: `${side.sign}${amount}`,
                currency: "EUR",
                counterparty: side.counterparty,
              },
            ],
          },
          logger,
          defaultLocale,
        );
      expect(imported.success).toBe(true);
      const [line] = await testDb
        .select({ id: bankStatementLines.id })
        .from(bankStatementLines)
        .where(eq(bankStatementLines.transactionId, transactionId));
      return line?.id ?? "";
    };
    for (const [index, side] of sides.entries()) {
      for (const day of ["10", "11"]) {
        // Different amounts per side: earlier single payments, no pair.
        const amount = `${index + 1}${day}.0000`;
        const lineId = await importRow(
          side,
          `own-history-${index}-${day}`,
          `2026-11-${day}`,
          amount,
          false,
        );
        const split = await BankSplitRepository.applySplit(
          userId,
          {
            companyId,
            lineId,
            confirm: true,
            allocations: [
              {
                targetType: "account",
                targetId: side.target,
                amount: `${side.sign}${amount}`,
              },
            ],
          },
          logger,
          defaultLocale,
        );
        expect(split.success).toBe(true);
      }
    }
    const [from, to] = sides;
    if (!from || !to) {
      return;
    }
    const bookedOn = async (lineId: string): Promise<(string | null)[]> =>
      (
        await testDb
          .select({ accountId: bankStatementLineSplits.accountId })
          .from(bankStatementLineSplits)
          .where(eq(bankStatementLineSplits.bankStatementLineId, lineId))
      ).map(({ accountId }) => accountId);
    // Without a line on the other account it stays an ordinary counterparty.
    const single = await importRow(to, "own-single", "2026-11-14", "7.0000", true);
    expect(await bookedOn(single)).toEqual([lossAccountId]);
    const sent = await importRow(from, "own-out", "2026-11-13", "44.7800", true);
    const received = await importRow(
      to,
      "own-in",
      "2026-11-14",
      "44.7800",
      true,
    );
    expect(await bookedOn(sent)).toEqual([gainAccountId]);
    expect(await bookedOn(received)).toEqual([gainAccountId]);
  });
});

describe("bank auto-match on partly settled bills", () => {
  it("matches the open remainder of a bill a split already part-paid, not its total", async () => {
    const { BankReconciliationRepository } = await import("../repository");
    const { BankSplitRepository } = await import("../matching/split-repository");
    const billId = crypto.randomUUID();
    await pg.exec(`
      INSERT INTO payment_bills (id, company_id, supplier_name, bill_number, bill_date, due_date, currency, subtotal, tax_amount, total, status, metadata) VALUES
        ('${billId}', '${companyId}', 'Partial Parts GmbH', 'BILL-2026-PART', '2026-11-10T00:00:00Z', '2026-11-28T00:00:00Z', 'EUR', 100.0000, 0.0000, 100.0000, '${BillStatus.APPROVED}', '{"supplierIban":"AT611904300234573201"}'::jsonb);
    `);
    const imported = await BankReconciliationRepository.importStatement(
      userId,
      {
        companyId,
        accountId: bankAccountId,
        csv: [
          BANK_STATEMENT_HEADER,
          "tx-part-first,2026-11-26,-40.0000,EUR",
          "tx-part-total,2026-11-27,-100.0000,EUR",
          "tx-part-rest,2026-11-28,-60.0000,EUR",
        ].join("\n"),
      },
      logger,
      defaultLocale,
    );
    expect(imported.success).toBe(true);
    const lineOf = async (transactionId: string): Promise<string> => {
      const [row] = await testDb
        .select({ id: bankStatementLines.id })
        .from(bankStatementLines)
        .where(eq(bankStatementLines.transactionId, transactionId));
      return row?.id ?? "";
    };
    const first = await BankSplitRepository.applySplit(
      userId,
      {
        companyId,
        lineId: await lineOf("tx-part-first"),
        allocations: [
          { targetType: "bill", targetId: billId, amount: "-40.0000" },
        ],
        confirm: true,
      },
      logger,
      defaultLocale,
    );
    expect(first.success).toBe(true);
    for (const transactionId of ["tx-part-total", "tx-part-rest"]) {
      await testDb
        .update(bankStatementLines)
        .set({
          description: "Payment BILL-2026-PART",
          counterparty: "Partial Parts GmbH",
        })
        .where(eq(bankStatementLines.transactionId, transactionId));
    }

    const applied = await BankReconciliationRepository.autoMatchAccount(
      userId,
      { companyId, accountId: bankAccountId, dryRun: false },
      logger,
      defaultLocale,
    );
    expect(applied.success).toBe(true);
    const [total] = await testDb
      .select()
      .from(bankStatementLines)
      .where(eq(bankStatementLines.transactionId, "tx-part-total"));
    const [rest] = await testDb
      .select()
      .from(bankStatementLines)
      .where(eq(bankStatementLines.transactionId, "tx-part-rest"));
    expect(total?.matchedAt).toBeNull();
    expect(rest?.supplierBillId).toBe(billId);
    const [bill] = await testDb
      .select()
      .from(paymentBills)
      .where(eq(paymentBills.id, billId));
    expect(bill?.status).toBe(BillStatus.PAID);
  });
});
