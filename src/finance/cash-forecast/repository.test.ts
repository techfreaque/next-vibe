import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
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
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import {
  paymentAccountingOffers,
  paymentAccountingPostings,
} from "@/payment/accounting/db";
import {
  paymentBills,
  paymentInvoices,
  paymentTransactions,
  paymentWebhooks,
  recurringInvoiceSchedules,
} from "@/payment/db";
import {
  BillStatus,
  CheckoutMode,
  InvoiceStatus,
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
} from "@/payment/enum";
import {
  VendorCreditAllocationKind,
  VendorCreditStatus,
} from "@/payment/vendor-credit/enum";
import { subscriptions } from "@/subscription/db";
import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "@/subscription/enum";
import { companyTaxRegimes } from "@/tax/regime/db";
import { CompanyTaxRegime } from "@/tax/regime/enum";

import {
  buildCashForecastCsv,
  computeCustomerPaymentDelays,
  filterForecastItems,
  roundLedgerUnitsToCents,
} from "./model";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const logger = createEndpointLogger(false, defaultLocale);

const memberUser: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.CUSTOMER],
  isPublic: false,
};

const outsiderUser: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.CUSTOMER],
  isPublic: false,
};

let CashForecastRepository: (typeof import("./repository"))["CashForecastRepository"];

beforeAll(async () => {
  ({ CashForecastRepository } = await import("./repository"));
  await pg.exec(`
    CREATE TABLE users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL DEFAULT '',
      private_name text NOT NULL DEFAULT '',
      public_name text NOT NULL DEFAULT ''
    );
    CREATE TABLE companies (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      type text NOT NULL,
      owner_user_id uuid NOT NULL,
      country text,
      currency text DEFAULT 'EUR',
      fiscal_year_start integer DEFAULT 1,
      is_active boolean NOT NULL DEFAULT true,
      vat_number text,
      tax_id text,
      registration_number text,
      address_line1 text,
      address_line2 text,
      city text,
      postal_code text,
      region text,
      email text,
      phone text,
      website text,
      logo_url text,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      user_id uuid NOT NULL,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp DEFAULT now() NOT NULL,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE company_tax_regimes (
      company_id uuid NOT NULL,
      effective_from date NOT NULL,
      regime text NOT NULL,
      recorded_by uuid,
      recorded_at timestamp DEFAULT now() NOT NULL,
      PRIMARY KEY (company_id, effective_from)
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      template_node_id uuid,
      code text NOT NULL,
      name text NOT NULL,
      type text NOT NULL,
      subtype text NOT NULL,
      parent_id uuid,
      is_postable boolean NOT NULL DEFAULT true,
      is_active boolean NOT NULL DEFAULT true,
      is_system boolean NOT NULL DEFAULT false,
      description text,
      sort_order integer DEFAULT 0,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      UNIQUE (company_id, code)
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE accounting_year_closings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      year_start date NOT NULL,
      year_end date NOT NULL,
      closing_period_id uuid NOT NULL,
      opening_period_id uuid NOT NULL,
      preview_token text NOT NULL,
      posted_by uuid NOT NULL,
      posted_at timestamptz NOT NULL DEFAULT now(),
      evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
      snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
      postings jsonb NOT NULL DEFAULT '[]'::jsonb
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid NOT NULL,
      entry_number text NOT NULL,
      date timestamp NOT NULL,
      description text NOT NULL,
      memo text,
      status text NOT NULL DEFAULT '${JournalEntryStatus.DRAFT}',
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      source_type text NOT NULL DEFAULT '${JournalSourceType.MANUAL}',
      source_id uuid,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL,
      account_id uuid NOT NULL,
      type text NOT NULL,
      amount numeric(14, 4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14, 4),
      functional_currency text,
      exchange_rate numeric(16, 8),
      description text,
      sort_order integer DEFAULT 0,
      created_at timestamp DEFAULT now() NOT NULL
    );
    ${looseTable(paymentInvoices)}
    ${looseTable(paymentTransactions)}
    ${looseTable(paymentWebhooks)}
    ${looseTable(paymentAccountingOffers)}
    ${looseTable(paymentAccountingPostings)}
    ${looseTable(subscriptions)}
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      supplier_name text NOT NULL,
      supplier_vat_number text,
      bill_number text,
      bill_date timestamp NOT NULL,
      due_date timestamp,
      currency text NOT NULL DEFAULT 'EUR',
      status text NOT NULL DEFAULT '${BillStatus.DRAFT}',
      subtotal numeric(12, 4) NOT NULL DEFAULT 0,
      tax_amount numeric(12, 4) NOT NULL DEFAULT 0,
      total numeric(12, 4) NOT NULL DEFAULT 0,
      notes text,
      journal_entry_id uuid,
      paid_at timestamp,
      metadata jsonb,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE recurring_invoice_schedules (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      title text NOT NULL,
      customer_id uuid,
      customer_name text NOT NULL,
      customer_email text,
      frequency text NOT NULL,
      next_run_date date NOT NULL,
      end_date date,
      due_days integer NOT NULL DEFAULT 14,
      currency text NOT NULL DEFAULT 'EUR',
      notes text,
      line_templates jsonb NOT NULL,
      is_enabled boolean NOT NULL DEFAULT false,
      auto_issue boolean NOT NULL DEFAULT true,
      auto_send_email boolean NOT NULL DEFAULT false,
      last_run_at timestamp,
      last_invoice_id uuid,
      created_by_user_id uuid,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      partner_id uuid, anchor_day int, vat_treatment text
    );
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});

afterAll(async () => {
  await pg.close();
});

async function seedLedgerCompany(params: {
  name: string;
  country: string;
  currency?: string;
}): Promise<{
  companyId: string;
  periodId: string;
  bankId: string;
  cashId: string;
  arId: string;
  apId: string;
  vatPayableId: string;
  vatReceivableId: string;
  capitalId: string;
  expenseId: string;
}> {
  const companyId = crypto.randomUUID();
  const periodId = crypto.randomUUID();
  const bankId = crypto.randomUUID();
  const cashId = crypto.randomUUID();
  const arId = crypto.randomUUID();
  const apId = crypto.randomUUID();
  const vatPayableId = crypto.randomUUID();
  const vatReceivableId = crypto.randomUUID();
  const capitalId = crypto.randomUUID();
  const expenseId = crypto.randomUUID();

  await db.insert(companies).values({
    id: companyId,
    name: params.name,
    type: CompanyType.B2B,
    ownerUserId: memberUser.id,
    country: params.country,
    currency: params.currency ?? "EUR",
  });
  await db.insert(companyMembers).values({
    companyId,
    userId: memberUser.id,
    role: CompanyMemberRole.ACCOUNTANT,
    isActive: true,
  });
  await db.insert(companyTaxRegimes).values({
    companyId,
    effectiveFrom: "2025-01-01",
    regime: CompanyTaxRegime.STANDARD,
    recordedBy: memberUser.id,
  });
  await db.insert(accountingPeriods).values({
    id: periodId,
    companyId,
    name: "FY 2026",
    startDate: new Date("2026-01-01T00:00:00.000Z"),
    endDate: new Date("2026-12-31T00:00:00.000Z"),
    status: PeriodStatus.OPEN,
  });
  await db.insert(accountNodes).values([
    {
      id: bankId,
      companyId,
      code: "221",
      name: "Main Bank",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      id: cashId,
      companyId,
      code: "211",
      name: "Petty Cash",
      type: AccountType.ASSET,
      subtype: AccountSubtype.CASH,
    },
    {
      id: arId,
      companyId,
      code: "311",
      name: "Accounts Receivable",
      type: AccountType.ASSET,
      subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
    },
    {
      id: apId,
      companyId,
      code: "321",
      name: "Accounts Payable",
      type: AccountType.LIABILITY,
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
    },
    {
      id: vatPayableId,
      companyId,
      code: "3431",
      name: "Output VAT",
      type: AccountType.LIABILITY,
      subtype: AccountSubtype.VAT_PAYABLE,
    },
    {
      id: vatReceivableId,
      companyId,
      code: "3432",
      name: "Input VAT",
      type: AccountType.ASSET,
      subtype: AccountSubtype.VAT_RECEIVABLE,
    },
    {
      id: capitalId,
      companyId,
      code: "411",
      name: "Share Capital",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.SHARE_CAPITAL,
    },
    {
      id: expenseId,
      companyId,
      code: "518",
      name: "Operating Expenses",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OPEX,
    },
  ]);

  return {
    companyId,
    periodId,
    bankId,
    cashId,
    arId,
    apId,
    vatPayableId,
    vatReceivableId,
    capitalId,
    expenseId,
  };
}

async function postJournal(params: {
  companyId: string;
  periodId: string;
  entryNumber: string;
  date: string;
  status?: (typeof JournalEntryStatus)[keyof typeof JournalEntryStatus];
  sourceType?: (typeof JournalSourceType)[keyof typeof JournalSourceType];
  sourceId?: string;
  currency?: string;
  lines: ReadonlyArray<{
    accountId: string;
    type: (typeof LineType)[keyof typeof LineType];
    amount: number;
  }>;
}): Promise<string> {
  const entryId = crypto.randomUUID();
  await db.insert(journalEntries).values({
    id: entryId,
    companyId: params.companyId,
    periodId: params.periodId,
    entryNumber: params.entryNumber,
    date: new Date(`${params.date}T00:00:00.000Z`),
    description: params.entryNumber,
    status: params.status ?? JournalEntryStatus.POSTED,
    sourceType: params.sourceType ?? JournalSourceType.MANUAL,
    sourceId: params.sourceId ?? null,
  });
  await db.insert(journalEntryLines).values(
    params.lines.map((line, sortOrder) => ({
      journalEntryId: entryId,
      accountId: line.accountId,
      type: line.type,
      amount: line.amount,
      currency: params.currency ?? "EUR",
      description: params.entryNumber,
      sortOrder,
    })),
  );
  return entryId;
}

test("pure helpers: cent rounding and customer payment delay clamping [0, 90]", () => {
  expect(roundLedgerUnitsToCents(BigInt(1234550))).toBe(12346);
  expect(roundLedgerUnitsToCents(BigInt(-1234550))).toBe(-12346);

  const delays = computeCustomerPaymentDelays([
    {
      customerId: "cust-early",
      customerName: "Early Bird",
      dueDate: "2026-03-20",
      paidAt: "2026-03-10", // -10d -> clamped to 0
    },
    {
      customerId: "cust-late",
      customerName: "Slow Corp",
      dueDate: "2026-01-01",
      paidAt: "2026-05-15", // 134d -> clamped to 90
    },
    {
      customerId: "cust-avg",
      customerName: "Regular Ltd",
      dueDate: "2026-02-01",
      paidAt: "2026-02-11", // +10d
    },
    {
      customerId: "cust-avg",
      customerName: "Regular Ltd",
      dueDate: "2026-03-01",
      paidAt: "2026-03-21", // +20d -> avg +15d
    },
  ]);

  expect(delays.byKey.get("id:cust-early")).toBe(0);
  expect(delays.byKey.get("id:cust-late")).toBe(90);
  expect(delays.byKey.get("id:cust-avg")).toBe(15);
});

test("exact 30/60/90-day cent arithmetic with GL cash, draft exclusion, AR delay shift, AP partial payment, recurring schedule, and net VAT", async () => {
  const ctx = await seedLedgerCompany({
    name: "Forecast Precision s.r.o.",
    country: "SK",
    currency: "EUR",
  });

  // 1. Starting GL cash: Bank +5,000.50, Petty Cash +499.50 = 5,500.00 EUR
  await postJournal({
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: "JE-OPEN-BANK",
    date: "2026-01-05",
    lines: [
      { accountId: ctx.bankId, type: LineType.DEBIT, amount: 5000.5 },
      { accountId: ctx.capitalId, type: LineType.CREDIT, amount: 5000.5 },
    ],
  });
  await postJournal({
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: "JE-OPEN-CASH",
    date: "2026-01-06",
    lines: [
      { accountId: ctx.cashId, type: LineType.DEBIT, amount: 499.5 },
      { accountId: ctx.capitalId, type: LineType.CREDIT, amount: 499.5 },
    ],
  });

  // DRAFT entry (+99,999.00) MUST BE EXCLUDED!
  await postJournal({
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: "JE-DRAFT-IGNORED",
    date: "2026-04-01",
    status: JournalEntryStatus.DRAFT,
    lines: [
      { accountId: ctx.bankId, type: LineType.DEBIT, amount: 99_999 },
      { accountId: ctx.capitalId, type: LineType.CREDIT, amount: 99_999 },
    ],
  });

  // 2. Net VAT payable: VAT_PAYABLE credit 1,234.56 - VAT_RECEIVABLE debit 234.56 = 1,000.00 EUR
  // For SK asOf 2026-04-15, next VAT due date is 2026-04-27 (Mon, shifted from Sat 25th -> days_0_30!)
  await postJournal({
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: "JE-VAT-OUT",
    date: "2026-03-31",
    lines: [
      { accountId: ctx.arId, type: LineType.DEBIT, amount: 1234.56 },
      { accountId: ctx.vatPayableId, type: LineType.CREDIT, amount: 1234.56 },
    ],
  });
  await postJournal({
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: "JE-VAT-IN",
    date: "2026-03-31",
    lines: [
      { accountId: ctx.vatReceivableId, type: LineType.DEBIT, amount: 234.56 },
      { accountId: ctx.apId, type: LineType.CREDIT, amount: 234.56 },
    ],
  });

  // 3. Historical paid invoice for Slow Customer: paid 20 days late
  await db.insert(paymentInvoices).values({
    companyId: ctx.companyId,
    providerInvoiceId: "hist-1",
    invoiceNumber: "INV-HIST-1",
    amount: "500.00",
    currency: "EUR",
    status: InvoiceStatus.PAID,
    dueDate: new Date("2026-02-01T00:00:00.000Z"),
    paidAt: new Date("2026-02-21T00:00:00.000Z"),
    metadata: { customerId: "slow-cust", customerName: "Slow Customer Ltd" },
  });

  // 4. Open AR Invoices:
  // (a) INV-OPEN-1: 1,200.25 EUR, due 2026-05-05 (20d from 2026-04-15), Slow Customer -> +20d delay => expected 2026-05-25 (40d -> days_31_60!)
  //     Also partial AR_PAYMENT of 200.25 => authoritative open balance = 1,000.00 EUR!
  const inv1Id = crypto.randomUUID();
  await db.insert(paymentInvoices).values({
    id: inv1Id,
    companyId: ctx.companyId,
    providerInvoiceId: "open-1",
    invoiceNumber: "INV-OPEN-1",
    amount: "1200.25",
    currency: "EUR",
    status: InvoiceStatus.OPEN,
    dueDate: new Date("2026-05-05T00:00:00.000Z"),
    metadata: { customerId: "slow-cust", customerName: "Slow Customer Ltd" },
  });
  await postJournal({
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: "JE-AR-PARTIAL",
    date: "2026-04-10",
    sourceType: JournalSourceType.AR_PAYMENT,
    sourceId: inv1Id,
    lines: [
      { accountId: ctx.bankId, type: LineType.DEBIT, amount: 200.25 },
      { accountId: ctx.arId, type: LineType.CREDIT, amount: 200.25 },
    ],
  });
  // Note: this AR_PAYMENT debited bank +200.25 on 2026-04-10, so starting cash = 5,500.00 + 200.25 = 5,700.25 EUR!

  // (b) INV-OPEN-2: 350.75 EUR, due 2026-04-20 (5d -> days_0_30, no delay history)
  await db.insert(paymentInvoices).values({
    companyId: ctx.companyId,
    providerInvoiceId: "open-2",
    invoiceNumber: "INV-OPEN-2",
    amount: "350.75",
    currency: "EUR",
    status: InvoiceStatus.OPEN,
    dueDate: new Date("2026-04-20T00:00:00.000Z"),
    metadata: { customerName: "Prompt Buyer" },
  });

  // 5. Open AP Bill: total 800.50, partial AP_PAYMENT 300.50 -> open = 500.00 EUR, due 2026-05-10 (25d -> days_0_30)
  const bill1Id = crypto.randomUUID();
  await db.insert(paymentBills).values({
    id: bill1Id,
    companyId: ctx.companyId,
    supplierName: "Cloud Vendor",
    billNumber: "BILL-001",
    billDate: new Date("2026-04-01T00:00:00.000Z"),
    dueDate: new Date("2026-05-10T00:00:00.000Z"),
    currency: "EUR",
    status: BillStatus.APPROVED,
    subtotal: 800.5,
    taxAmount: 0,
    total: 800.5,
  });
  await postJournal({
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: "JE-AP-PARTIAL",
    date: "2026-04-12",
    sourceType: JournalSourceType.AP_PAYMENT,
    sourceId: bill1Id,
    lines: [
      { accountId: ctx.apId, type: LineType.DEBIT, amount: 300.5 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 300.5 },
    ],
  });
  // Starting cash is now 5,700.25 - 300.50 = 5,399.75 EUR!

  // 6. Active Recurring Schedule: MONTHLY 100.00 + 23% VAT = 123.00 EUR, dueDays 10, nextRunDate 2026-05-01, endDate 2026-06-15
  // Generates 2 runs within 90d:
  // - Run 2026-05-01 -> due 2026-05-11 (26d -> days_0_30)
  // - Run 2026-06-01 -> due 2026-06-11 (57d -> days_31_60)
  // Plus a disabled schedule that MUST be ignored!
  await db.insert(recurringInvoiceSchedules).values([
    {
      companyId: ctx.companyId,
      title: "Retainer Fee",
      customerName: "Retainer Client",
      frequency: "MONTHLY",
      nextRunDate: "2026-05-01",
      endDate: "2026-06-15",
      dueDays: 10,
      currency: "EUR",
      lineTemplates: [
        {
          description: "Monthly retainer",
          quantity: 1,
          unitPrice: 100,
          taxRate: 0.23,
        },
      ],
      isEnabled: true,
    },
    {
      companyId: ctx.companyId,
      title: "Paused Contract",
      customerName: "Paused Client",
      frequency: "MONTHLY",
      nextRunDate: "2026-04-20",
      dueDays: 0,
      currency: "EUR",
      lineTemplates: [
        { description: "Ignored", quantity: 1, unitPrice: 9999, taxRate: 0 },
      ],
      isEnabled: false,
    },
  ]);

  // Run WITH delay adjustment (default true)
  const adjusted = await CashForecastRepository.getForecast(
    { companyId: ctx.companyId, asOfDate: "2026-04-15" },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(adjusted.success).toBe(true);
  if (!adjusted.success) {
    return;
  }

  expect(adjusted.data.startingCash).toBe(5399.75);
  expect(adjusted.data.estimatedNetVatPayable).toBe(1000);
  expect(adjusted.data.nextVatDueDate).toBe("2026-04-27");
  expect(adjusted.data.usePaymentDelayAdjustmentResponse).toBe(true);
  expect(adjusted.data.customerDelaysAppliedCount).toBe(1);

  // Verify INV-OPEN-1 shifted from 2026-05-05 to 2026-05-25 (+20d delay -> days_31_60)
  const shiftedInv = adjusted.data.items.find(
    (i) => i.reference === "INV-OPEN-1",
  );
  expect(shiftedInv?.dueDate).toBe("2026-05-05");
  expect(shiftedInv?.expectedDate).toBe("2026-05-25");
  expect(shiftedInv?.appliedDelayDays).toBe(20);
  expect(shiftedInv?.amount).toBe(1000);
  expect(shiftedInv?.bucket).toBe("days_31_60");

  // 30-day horizon (through 2026-05-15):
  // Inflows: INV-OPEN-2 (350.75 on Apr 20) + Retainer May (123.00 on May 11) = 473.75
  // Outflows: VAT (1,000.00 on Apr 27) + BILL-001 (500.00 on May 10) = 1,500.00
  // Net = -1,026.25; Closing = 5,399.75 - 1,026.25 = 4,373.50
  expect(adjusted.data.horizon30.expectedInflows).toBe(473.75);
  expect(adjusted.data.horizon30.expectedOutflows).toBe(1500);
  expect(adjusted.data.horizon30.netFlow).toBe(-1026.25);
  const firstMonth = filterForecastItems(adjusted.data.items, "days_0_30");
  expect(firstMonth.length).toBeGreaterThan(0);
  expect(firstMonth.every((item) => item.bucket === "days_0_30")).toBe(true);
  expect(firstMonth.length).toBe(
    adjusted.data.buckets.find((bucket) => bucket.bucket === "days_0_30")
      ?.itemCount ?? 0,
  );
  expect(filterForecastItems(adjusted.data.items, "all")).toEqual(
    adjusted.data.items,
  );
  expect(adjusted.data.horizon30.projectedClosingCash).toBe(4373.5);
  expect(adjusted.data.horizon30.lowCashWarning).toBe(false);

  // 60-day horizon (through 2026-06-14):
  // Adds INV-OPEN-1 (1,000.00 on May 25) + Retainer Jun (123.00 on Jun 11) = +1,123.00
  // Inflows = 1,596.75; Outflows = 1,500.00; Net = +96.75; Closing = 5,496.50
  expect(adjusted.data.horizon60.expectedInflows).toBe(1596.75);
  expect(adjusted.data.horizon60.expectedOutflows).toBe(1500);
  expect(adjusted.data.horizon60.netFlow).toBe(96.75);
  expect(adjusted.data.horizon60.projectedClosingCash).toBe(5496.5);

  // 90-day horizon matches 60-day here (no items in days_61_90)
  expect(adjusted.data.horizon90.projectedClosingCash).toBe(5496.5);

  // Run WITHOUT delay adjustment -> INV-OPEN-1 stays on 2026-05-05 (inside 30-day horizon!)
  const unadjusted = await CashForecastRepository.getForecast(
    {
      companyId: ctx.companyId,
      asOfDate: "2026-04-15",
      usePaymentDelayAdjustment: false,
    },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(unadjusted.success).toBe(true);
  if (!unadjusted.success) {
    return;
  }
  expect(unadjusted.data.customerDelaysAppliedCount).toBe(0);
  expect(unadjusted.data.horizon30.expectedInflows).toBe(1473.75);
  expect(unadjusted.data.horizon30.projectedClosingCash).toBe(5373.5);

  // Verify CSV export works
  const csv = buildCashForecastCsv({
    companyName: adjusted.data.reportCompanyName,
    currency: adjusted.data.reportCurrency,
    asOfDate: adjusted.data.asOfDateResponse,
    headers: {
      company: "Company",
      currency: "Currency",
      kind: "Kind",
      direction: "Direction",
      reference: "Ref",
      counterparty: "Partner",
      dueDate: "Due",
      expectedDate: "Expected",
      delayDays: "Delay",
      bucket: "Bucket",
      confidence: "Confidence",
      amount: "Amount",
    },
    kindLabels: {
      AR_INVOICE: "AR",
      RECURRING_INVOICE: "Recurring",
      AP_BILL: "AP",
      TAX_VAT_ESTIMATE: "VAT",
    },
    directionLabels: { inflow: "In", outflow: "Out" },
    bucketLabels: {
      overdue: "Overdue",
      days_0_30: "0-30",
      days_31_60: "31-60",
      days_61_90: "61-90",
      beyond_90: "90+",
    },
    confidenceLabels: {
      committed: "Committed",
      scheduled: "Scheduled",
      estimated: "Estimated",
    },
    items: adjusted.data.items,
  });
  expect(csv).not.toBeNull();
  expect(csv?.content).toContain("INV-OPEN-1");
});

test("mixed currency isolation never sums USD into EUR and explicitly lists excluded counts", async () => {
  const ctx = await seedLedgerCompany({
    name: "Multi-Currency Co",
    country: "DE",
    currency: "EUR",
  });

  // EUR bank = 1,000.00; USD bank = 5,000.00
  await postJournal({
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: "JE-EUR",
    date: "2026-03-01",
    currency: "EUR",
    lines: [
      { accountId: ctx.bankId, type: LineType.DEBIT, amount: 1000 },
      { accountId: ctx.capitalId, type: LineType.CREDIT, amount: 1000 },
    ],
  });
  await postJournal({
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: "JE-USD",
    date: "2026-03-01",
    currency: "USD",
    lines: [
      { accountId: ctx.bankId, type: LineType.DEBIT, amount: 5000 },
      { accountId: ctx.capitalId, type: LineType.CREDIT, amount: 5000 },
    ],
  });

  // USD open invoice + USD open bill + USD active recurring schedule
  await db.insert(paymentInvoices).values({
    companyId: ctx.companyId,
    providerInvoiceId: "usd-inv-1",
    invoiceNumber: "INV-USD-1",
    amount: "2500.00",
    currency: "USD",
    status: InvoiceStatus.OPEN,
    dueDate: new Date("2026-04-25T00:00:00.000Z"),
  });
  await db.insert(paymentBills).values({
    companyId: ctx.companyId,
    supplierName: "US SaaS",
    billNumber: "BILL-USD-1",
    billDate: new Date("2026-04-01T00:00:00.000Z"),
    dueDate: new Date("2026-04-28T00:00:00.000Z"),
    currency: "USD",
    status: BillStatus.APPROVED,
    total: 400,
  });
  await db.insert(recurringInvoiceSchedules).values({
    companyId: ctx.companyId,
    title: "USD Subscription",
    customerName: "US Client",
    frequency: "MONTHLY",
    nextRunDate: "2026-05-01",
    dueDays: 7,
    currency: "USD",
    lineTemplates: [
      { description: "SaaS", quantity: 1, unitPrice: 300, taxRate: 0 },
    ],
    isEnabled: true,
  });

  // EUR view excludes all USD records and reports exact excluded counts
  const eurRes = await CashForecastRepository.getForecast(
    { companyId: ctx.companyId, asOfDate: "2026-04-15" },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(eurRes.success).toBe(true);
  if (!eurRes.success) {
    return;
  }

  expect(eurRes.data.reportCurrency).toBe("EUR");
  expect(eurRes.data.startingCash).toBe(1000);
  expect(eurRes.data.horizon90.expectedInflows).toBe(0);
  expect(eurRes.data.horizon90.expectedOutflows).toBe(0);
  expect(eurRes.data.excludedOtherCurrencies).toEqual([
    {
      currency: "USD",
      openInvoicesCount: 1,
      openBillsCount: 1,
      recurringSchedulesCount: 1,
      glLinesCount: 1,
    },
  ]);

  // Explicit USD view includes USD records and lists EUR GL line as excluded
  const usdRes = await CashForecastRepository.getForecast(
    { companyId: ctx.companyId, asOfDate: "2026-04-15", currency: "USD" },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(usdRes.success).toBe(true);
  if (!usdRes.success) {
    return;
  }
  expect(usdRes.data.reportCurrency).toBe("USD");
  expect(usdRes.data.startingCash).toBe(5000);
  expect(usdRes.data.horizon30.expectedInflows).toBe(2800); // 2500 + 300 (May 8)
  expect(usdRes.data.horizon30.expectedOutflows).toBe(400);
  expect(usdRes.data.excludedOtherCurrencies).toEqual([
    {
      currency: "EUR",
      openInvoicesCount: 0,
      openBillsCount: 0,
      recurringSchedulesCount: 0,
      glLinesCount: 1,
    },
  ]);
});

test("forecasts company provider renewals as anonymous currency-specific estimates", async () => {
  const { companyId } = await seedLedgerCompany({
    name: "Provider forecast",
    country: "AT",
  });
  const now = new Date();
  const nextPayment = new Date(now);
  nextPayment.setUTCDate(now.getUTCDate() + 4);
  const addSubscription = async (
    provider: typeof PaymentProviderValue,
    amount: string,
    currency: "EUR" | "USD",
    cancelAtPeriodEnd = false,
  ): Promise<void> => {
    const userId = crypto.randomUUID();
    const membership = crypto.randomUUID();
    const providerInvoiceId = crypto.randomUUID();
    const prepaid = provider === PaymentProvider.NOWPAYMENTS;
    await db.insert(subscriptions).values({
      userId,
      provider,
      providerSubscriptionId: membership,
      status: SubscriptionStatus.ACTIVE,
      planId: SubscriptionPlan.SUBSCRIPTION,
      billingInterval: BillingInterval.MONTHLY,
      currentPeriodStart: now,
      currentPeriodEnd: nextPayment,
      cancelAtPeriodEnd,
    });
    await db.insert(paymentTransactions).values({
      userId,
      provider,
      providerInvoiceId,
      providerSessionId: prepaid ? membership : undefined,
      amount,
      currency,
      status: PaymentStatus.SUCCEEDED,
      mode: prepaid ? CheckoutMode.PAYMENT : CheckoutMode.SUBSCRIPTION,
      metadata: prepaid
        ? { type: "subscription" }
        : { subscriptionId: membership },
    });
    await db.insert(paymentInvoices).values({
      userId,
      companyId,
      providerInvoiceId,
      amount,
      currency,
      status: InvoiceStatus.PAID,
    });
  };
  await addSubscription(PaymentProvider.WHOP, "10.00", "EUR");
  await addSubscription(PaymentProvider.WHOP, "12.00", "EUR");
  await addSubscription(PaymentProvider.WHOP, "70.00", "EUR", true);
  await addSubscription(PaymentProvider.STRIPE, "15.00", "USD");
  await addSubscription(PaymentProvider.NOWPAYMENTS, "20.00", "EUR");

  const result = await CashForecastRepository.getForecast(
    { companyId, asOfDate: now.toISOString().slice(0, 10) },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  const renewals = result.data.items.filter(
    ({ kind, confidence }) =>
      kind === "RECURRING_INVOICE" && confidence === "estimated",
  );
  expect(renewals.length).toBeGreaterThan(0);
  expect(renewals.every(({ amount }) => amount === 22)).toBe(true);
  expect(renewals[0]).toMatchObject({
    counterparty: "",
    dueDate: nextPayment.toISOString().slice(0, 10),
    expectedDate: nextPayment.toISOString().slice(0, 10),
    appliedDelayDays: 0,
  });
  expect(result.data.excludedOtherCurrencies).toContainEqual(
    expect.objectContaining({ currency: "USD", recurringSchedulesCount: 1 }),
  );
});

test("negative-cash warning triggers when mid-period outflow dips liquidity below zero even if later inflow recovers", async () => {
  const ctx = await seedLedgerCompany({
    name: "Tight Liquidity Co",
    country: "AT",
    currency: "EUR",
  });

  // Starting cash: 500 EUR
  await postJournal({
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: "JE-SMALL-CASH",
    date: "2026-04-01",
    lines: [
      { accountId: ctx.bankId, type: LineType.DEBIT, amount: 500 },
      { accountId: ctx.capitalId, type: LineType.CREDIT, amount: 500 },
    ],
  });

  // Day 5 outflow: 1,200 EUR -> drops cash to -700 EUR!
  await db.insert(paymentBills).values({
    companyId: ctx.companyId,
    supplierName: "Equipment Supplier",
    billNumber: "BILL-CRUNCH",
    billDate: new Date("2026-04-01T00:00:00.000Z"),
    dueDate: new Date("2026-04-20T00:00:00.000Z"),
    currency: "EUR",
    status: BillStatus.RECEIVED,
    total: 1200,
  });

  // Day 20 inflow: 2,000 EUR -> closing cash recovers to +1,300 EUR
  await db.insert(paymentInvoices).values({
    companyId: ctx.companyId,
    providerInvoiceId: "recover-1",
    invoiceNumber: "INV-RECOVER",
    amount: "2000.00",
    currency: "EUR",
    status: InvoiceStatus.OPEN,
    dueDate: new Date("2026-05-05T00:00:00.000Z"),
  });

  const res = await CashForecastRepository.getForecast(
    { companyId: ctx.companyId, asOfDate: "2026-04-15" },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(res.success).toBe(true);
  if (!res.success) {
    return;
  }

  expect(res.data.horizon30.projectedClosingCash).toBe(1300);
  expect(res.data.horizon30.minimumProjectedCash).toBe(-700);
  expect(res.data.horizon30.lowCashWarning).toBe(true);
});

test("forecast and its 30-day total use the remaining bill after payments and allocated credits", async () => {
  const { companyId, periodId, bankId, capitalId, apId } =
    await seedLedgerCompany({ name: "Partial bill settlements", country: "AT" });
  const [bill] = await db
    .insert(paymentBills)
    .values({
      companyId,
      billNumber: "PARTIALLY-SETTLED",
      supplierName: "Supplier",
      billDate: new Date("2026-04-01"),
      dueDate: new Date("2026-04-20"),
      status: BillStatus.APPROVED,
      currency: "EUR",
      total: 71.4,
    })
    .returning({ id: paymentBills.id });
  if (!bill) {
    throw new Error("Missing test bill");
  }
  await postJournal({
    companyId,
    periodId,
    entryNumber: "OPEN-CASH",
    date: "2026-04-01",
    lines: [
      { accountId: bankId, type: LineType.DEBIT, amount: 500 },
      { accountId: capitalId, type: LineType.CREDIT, amount: 500 },
    ],
  });
  await postJournal({
    companyId,
    periodId,
    entryNumber: "PARTIAL-PAYMENT",
    date: "2026-04-10",
    sourceType: JournalSourceType.AP_PAYMENT,
    sourceId: bill.id,
    lines: [
      { accountId: apId, type: LineType.DEBIT, amount: 40 },
      { accountId: bankId, type: LineType.CREDIT, amount: 40 },
    ],
  });
  const creditId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO vendor_credit_notes (id, company_id, currency, status) VALUES ($1, $2, 'EUR', $3)",
    [creditId, companyId, VendorCreditStatus.POSTED],
  );
  await pg.query(
    `INSERT INTO vendor_credit_allocations
      (company_id, credit_note_id, kind, bill_id, amount, allocated_at)
      VALUES ($1, $2, $3, $4, 11.90, '2026-04-11'),
             ($1, $2, $3, $4, 5.95, '2026-04-16')`,
    [companyId, creditId, VendorCreditAllocationKind.BILL, bill.id],
  );

  const result = await CashForecastRepository.getForecast(
    { companyId, asOfDate: "2026-04-15" },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  expect(result.data.items).toContainEqual(
    expect.objectContaining({
      kind: "AP_BILL",
      sourceId: bill.id,
      dueDate: "2026-04-20",
      bucket: "days_0_30",
      amount: 19.5,
    }),
  );
  expect(result.data.startingCash).toBe(460);
  expect(result.data.horizon30.projectedClosingCash).toBe(440.5);
});

test("foreign user receives 403 FORBIDDEN", async () => {
  const ctx = await seedLedgerCompany({
    name: "Protected Cash Co",
    country: "SK",
  });

  const res = await CashForecastRepository.getForecast(
    { companyId: ctx.companyId, asOfDate: "2026-04-15" },
    logger,
    outsiderUser,
    defaultLocale,
  );
  expect(res.success).toBe(false);
  if (res.success) {
    return;
  }
  expect(res.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
});
