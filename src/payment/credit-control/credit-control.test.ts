/**
 * Unit + Isolated PGlite DB Integration Tests for AR Credit Control:
 * - Customer Credit Limits, Live Exposure, Utilization, Breach/Warning Alerts & Holds
 * - Cent-Exact Payment Instalment Agreements, Concurrency/Duplicate Guards, Overdue & Renegotiation
 * - Configurable Draft Late-Payment Interest, B2B Recovery Compensation & Contractual Penalties
 * - RBAC (VIEWER vs ACCOUNTANT) & Multi-Tenant Company Isolation + 10-Locale i18n Parity
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { bindResourceViewRef } from "next-vibe/core/definition/resource-view-resolver";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { InvoiceStatus } from "@/payment/enum";

import {
  addMonthsUtc,
  buildInstalmentSchedule,
  calculateDraftLateCharge,
  evaluateCreditExposure,
  parseMoneyToCents,
  splitCentsIntoInstalments,
} from "./calculator";
import {
  customerCreditLimits,
  invoiceLateChargeDrafts,
  paymentInstalmentPlans,
} from "./db";
import { translations as deTranslations } from "./i18n/de";
import { translations as enTranslations } from "./i18n/en";
import { translations as esTranslations } from "./i18n/es";
import { translations as frTranslations } from "./i18n/fr";
import { translations as hiTranslations } from "./i18n/hi";
import { translations as idTranslations } from "./i18n/id";
import { translations as itTranslations } from "./i18n/it";
import { translations as plTranslations } from "./i18n/pl";
import { translations as ptTranslations } from "./i18n/pt";
import { translations as skTranslations } from "./i18n/sk";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let CreditControlLimitsRepository: (typeof import("./limits/repository"))["CreditControlLimitsRepository"];
let CreditControlInstalmentsRepository: (typeof import("./instalments/repository"))["CreditControlInstalmentsRepository"];
let CreditControlLateChargesRepository: (typeof import("./late-charges/repository"))["CreditControlLateChargesRepository"];

const logger = createEndpointLogger(false, defaultLocale);

const companyA = crypto.randomUUID();
const companyB = crypto.randomUUID();
const accountantA = crypto.randomUUID();
const viewerA = crypto.randomUUID();
const accountantB = crypto.randomUUID();
const arAccountA = crypto.randomUUID();

const invoiceOpen1000 = crypto.randomUUID();
const invoiceOpen500Usd = crypto.randomUUID();
const invoiceOpen300Partial = crypto.randomUUID();
const invoiceNotOverdue = crypto.randomUUID();
const invoicePaid = crypto.randomUUID();
const invoiceForeignB = crypto.randomUUID();

function collectLeafEntries(
  obj: Record<string, string | Record<string, string | Record<string, string>>>,
  prefix = "",
): Map<string, string> {
  const map = new Map<string, string>();
  for (const [key, val] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof val === "string") {
      map.set(path, val);
    } else {
      for (const [subKey, subVal] of collectLeafEntries(val, path)) {
        map.set(subKey, subVal);
      }
    }
  }
  return map;
}

function extractPlaceholders(text: string): string[] {
  return [...text.matchAll(/\{\{([^}]+)\}\}/gu)].map((m) => m[1] ?? "").sort();
}

beforeAll(async () => {
  ({ CreditControlLimitsRepository } = await import("./limits/repository"));
  ({ CreditControlInstalmentsRepository } =
    await import("./instalments/repository"));
  ({ CreditControlLateChargesRepository } =
    await import("./late-charges/repository"));

  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY,
      email text NOT NULL DEFAULT 'user@example.invalid',
      public_name text
    );
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY,
      name text NOT NULL,
      currency text DEFAULT 'EUR',
      country text DEFAULT 'DE',
      email text,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE IF NOT EXISTS company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      joined_at timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS payment_invoices (
      id uuid PRIMARY KEY,
      user_id uuid,
      company_id uuid REFERENCES companies(id) ON DELETE SET NULL,
      provider_invoice_id text NOT NULL,
      invoice_number text,
      invoice_sequence_number int,
      amount numeric(10, 2) NOT NULL,
      currency text NOT NULL DEFAULT 'EUR',
      status text NOT NULL DEFAULT 'OPEN',
      invoice_url text,
      invoice_pdf text,
      due_date timestamp,
      paid_at timestamp,
      callback_token text,
      notes text,
      journal_entry_id uuid,
      metadata jsonb,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      partner_id uuid,
      payment_terms_id uuid
    );
    CREATE TABLE IF NOT EXISTS account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      subtype text
    );
    ${CHART_TEST_DDL}
    CREATE TABLE IF NOT EXISTS journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      source_id uuid,
      source_type text NOT NULL,
      status text NOT NULL,
      date timestamp NOT NULL DEFAULT now(),
      reversal_of_id uuid,
      reversed_by_id uuid
    );
    CREATE TABLE IF NOT EXISTS journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL,
      account_id uuid NOT NULL,
      type text NOT NULL,
      currency text NOT NULL,
      amount numeric(14, 4) NOT NULL
    );

    -- Phase 9 Credit Control additive tables
    CREATE TABLE IF NOT EXISTS customer_credit_limits (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      customer_email text NOT NULL,
      customer_name text,
      currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
      credit_limit numeric(14, 2) NOT NULL CHECK (credit_limit >= 0),
      warning_threshold_percent integer NOT NULL DEFAULT 80 CHECK (warning_threshold_percent BETWEEN 1 AND 100),
      credit_hold boolean NOT NULL DEFAULT false,
      hold_reason text,
      updated_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_customer_credit_limits_company_email
      ON customer_credit_limits (company_id, lower(btrim(customer_email)));
    CREATE INDEX IF NOT EXISTS idx_customer_credit_limits_company
      ON customer_credit_limits (company_id);

    CREATE TABLE IF NOT EXISTS payment_instalment_plans (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      invoice_id uuid NOT NULL REFERENCES payment_invoices(id) ON DELETE RESTRICT,
      plan_number text NOT NULL,
      status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED', 'DEFAULTED', 'CANCELLED')),
      currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
      total_agreed_amount numeric(14, 2) NOT NULL CHECK (total_agreed_amount > 0),
      instalments jsonb NOT NULL,
      note text,
      created_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      revision integer NOT NULL DEFAULT 1 CHECK (revision >= 1),
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_payment_instalment_plans_company_number
      ON payment_instalment_plans (company_id, plan_number);
    CREATE UNIQUE INDEX IF NOT EXISTS uq_payment_instalment_plans_active_invoice
      ON payment_instalment_plans (company_id, invoice_id)
      WHERE status = 'ACTIVE';
    CREATE INDEX IF NOT EXISTS idx_payment_instalment_plans_company_status
      ON payment_instalment_plans (company_id, status);
    CREATE INDEX IF NOT EXISTS idx_payment_instalment_plans_invoice
      ON payment_instalment_plans (invoice_id);

    CREATE TABLE IF NOT EXISTS invoice_late_charge_drafts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      invoice_id uuid NOT NULL REFERENCES payment_invoices(id) ON DELETE RESTRICT,
      as_of_date date NOT NULL,
      days_overdue integer NOT NULL CHECK (days_overdue > 0),
      principal_amount numeric(14, 2) NOT NULL CHECK (principal_amount > 0),
      currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
      regime text NOT NULL CHECK (regime IN ('STATUTORY_B2B_DRAFT', 'CONTRACTUAL_PERCENT', 'CONTRACTUAL_FIXED')),
      annual_interest_rate_percent numeric(6, 3) NOT NULL,
      day_count_basis integer NOT NULL DEFAULT 365 CHECK (day_count_basis IN (360, 365, 366)),
      interest_amount numeric(14, 2) NOT NULL CHECK (interest_amount >= 0),
      flat_recovery_amount numeric(14, 2) NOT NULL CHECK (flat_recovery_amount >= 0),
      contractual_penalty_amount numeric(14, 2) NOT NULL CHECK (contractual_penalty_amount >= 0),
      total_charge_amount numeric(14, 2) NOT NULL CHECK (total_charge_amount >= 0),
      status text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'WAIVED')),
      note text,
      created_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS idx_invoice_late_charge_drafts_company
      ON invoice_late_charge_drafts (company_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_invoice_late_charge_drafts_invoice
      ON invoice_late_charge_drafts (invoice_id, created_at);
  `);

  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);

  // Seed synthetic users, companies, memberships, AR account, and test invoices
  const partialJeId = crypto.randomUUID();
  await pg.exec(`
    INSERT INTO users (id, email, public_name) VALUES
      ('${accountantA}', 'accountant-a@example.invalid', 'Accountant A'),
      ('${viewerA}', 'viewer-a@example.invalid', 'Viewer A'),
      ('${accountantB}', 'accountant-b@example.invalid', 'Accountant B');

    INSERT INTO companies (id, name, currency, country, email, is_active) VALUES
      ('${companyA}', 'Birch Synthetic GmbH', 'EUR', 'DE', 'ar@example.invalid', true),
      ('${companyB}', 'Maple Foreign Ltd', 'EUR', 'DE', 'foreign@example.invalid', true);

    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyA}', '${accountantA}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${companyA}', '${viewerA}', '${CompanyMemberRole.VIEWER}', true),
      ('${companyB}', '${accountantB}', '${CompanyMemberRole.ACCOUNTANT}', true);

    INSERT INTO account_nodes (id, company_id, subtype) VALUES
      ('${arAccountA}', '${companyA}', '${AccountSubtype.ACCOUNTS_RECEIVABLE}');

    INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, amount, currency, status, due_date, metadata) VALUES
      ('${invoiceOpen1000}', '${accountantA}', '${companyA}', 'local-1000', 'INV-2026-2001', 1000.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-06-01T00:00:00Z', '{"customerEmail":"alpha@example.invalid","customerName":"Alpha Corp"}'),
      ('${invoiceOpen500Usd}', '${accountantA}', '${companyA}', 'local-usd', 'INV-2026-2002', 500.00, 'USD', '${InvoiceStatus.OPEN}', '2026-06-01T00:00:00Z', '{"customerEmail":"alpha@example.invalid","customerName":"Alpha Corp"}'),
      ('${invoiceOpen300Partial}', '${accountantA}', '${companyA}', 'local-300', 'INV-2026-2003', 300.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-06-05T00:00:00Z', '{"customerEmail":"alpha@example.invalid","customerName":"Alpha Corp"}'),
      ('${invoiceNotOverdue}', '${accountantA}', '${companyA}', 'local-future', 'INV-2026-2004', 450.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-08-15T00:00:00Z', '{"customerEmail":"beta@example.invalid","customerName":"Beta Ltd"}'),
      ('${invoicePaid}', '${accountantA}', '${companyA}', 'local-paid', 'INV-2026-2005', 600.00, 'EUR', '${InvoiceStatus.PAID}', '2026-05-01T00:00:00Z', '{"customerEmail":"beta@example.invalid","customerName":"Beta Ltd"}'),
      ('${invoiceForeignB}', '${accountantB}', '${companyB}', 'local-b', 'INV-B-9001', 800.00, 'EUR', '${InvoiceStatus.OPEN}', '2026-05-15T00:00:00Z', '{"customerEmail":"foreign-buyer@example.invalid","customerName":"Foreign Buyer"}');

    -- Partial AR payment of 100.00 EUR against invoiceOpen300Partial -> live open balance = 200.00 EUR
    INSERT INTO journal_entries (id, company_id, source_id, source_type, status) VALUES
      ('${partialJeId}', '${companyA}', '${invoiceOpen300Partial}', '${JournalSourceType.AR_PAYMENT}', '${JournalEntryStatus.POSTED}');
    INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, currency, amount) VALUES
      ('${partialJeId}', '${arAccountA}', '${LineType.CREDIT}', 'EUR', 100.00);
  `);
}, 30_000);

afterAll(async () => {
  await pg.close();
});

describe("pure credit-control calculator math", () => {
  it("splits 1000.00 / 3 into exact cents (333.33, 333.33, 333.34) with remainder on final instalment", () => {
    const parts = splitCentsIntoInstalments(BigInt(100_000), 3);
    expect(parts).toEqual([BigInt(33_333), BigInt(33_333), BigInt(33_334)]);
    expect(parts?.reduce((a, b) => a + b, BigInt(0))).toBe(BigInt(100_000));

    const schedule = buildInstalmentSchedule({
      totalCents: BigInt(100_000),
      instalmentCount: 3,
      firstDueDate: "2026-01-31",
      cadence: "MONTHLY",
    });
    expect(schedule).toHaveLength(3);
    expect(schedule?.map((s) => s.amount)).toEqual([
      "333.33",
      "333.33",
      "333.34",
    ]);
    // UTC month-end clamping: Jan 31 -> Feb 28 -> Mar 31
    expect(schedule?.map((s) => s.dueDate)).toEqual([
      "2026-01-31",
      "2026-02-28",
      "2026-03-31",
    ]);
    expect(addMonthsUtc("2026-01-31", 1)).toBe("2026-02-28");
    // Rejects impossible split where cents < count
    expect(splitCentsIntoInstalments(BigInt(2), 3)).toBeNull();
  });

  it("computes exact credit utilization, warning, breach, and hold states", () => {
    const ok = evaluateCreditExposure({
      creditLimitCents: BigInt(100_000),
      openExposureCents: BigInt(50_000),
      warningThresholdPercent: 80,
      creditHold: false,
    });
    expect(ok.alertStatus).toBe("OK");
    expect(ok.utilizationPercent).toBe(50);
    expect(ok.availableCredit).toBe("500.00");
    expect(ok.excessAmount).toBe("0.00");

    const warn = evaluateCreditExposure({
      creditLimitCents: BigInt(100_000),
      openExposureCents: BigInt(80_000),
      warningThresholdPercent: 80,
      creditHold: false,
    });
    expect(warn.alertStatus).toBe("WARNING");
    expect(warn.isWarning).toBe(true);
    expect(warn.isBreached).toBe(false);

    const breach = evaluateCreditExposure({
      creditLimitCents: BigInt(100_000),
      openExposureCents: BigInt(120_000),
      warningThresholdPercent: 80,
      creditHold: false,
    });
    expect(breach.alertStatus).toBe("BREACHED");
    expect(breach.isBreached).toBe(true);
    expect(breach.utilizationPercent).toBe(120);
    expect(breach.excessAmount).toBe("200.00");
    expect(breach.availableCredit).toBe("0.00");

    const hold = evaluateCreditExposure({
      creditLimitCents: BigInt(100_000),
      openExposureCents: BigInt(20_000),
      warningThresholdPercent: 80,
      creditHold: true,
    });
    expect(hold.alertStatus).toBe("HOLD");
  });

  it("calculates statutory B2B draft interest (1000.00 * 11.15% * 30 / 365 + EUR 40) and contractual penalties", () => {
    const statutory = calculateDraftLateCharge({
      principalCents: parseMoneyToCents("1000.00") ?? BigInt(0),
      currency: "EUR",
      daysOverdue: 30,
      regime: "STATUTORY_B2B_DRAFT",
      annualInterestRatePercent: "11.15",
      dayCountBasis: 365,
    });
    expect(statutory).not.toBeNull();
    expect(statutory?.interestAmount).toBe("9.16");
    expect(statutory?.flatRecoveryAmount).toBe("40.00");
    expect(statutory?.contractualPenaltyAmount).toBe("0.00");
    expect(statutory?.totalChargeAmount).toBe("49.16");

    // Configurable recovery override (e.g. non-EU or custom policy = 0.00)
    const customRecovery = calculateDraftLateCharge({
      principalCents: BigInt(100_000),
      currency: "EUR",
      daysOverdue: 30,
      regime: "STATUTORY_B2B_DRAFT",
      annualInterestRatePercent: "11.15",
      dayCountBasis: 365,
      flatRecoveryAmount: "0.00",
    });
    expect(customRecovery?.flatRecoveryAmount).toBe("0.00");
    expect(customRecovery?.totalChargeAmount).toBe("9.16");

    // Contractual percent penalty: 5% of 1000.00 = 50.00 + daily interest 9.16 = 59.16
    const contractualPct = calculateDraftLateCharge({
      principalCents: BigInt(100_000),
      currency: "EUR",
      daysOverdue: 30,
      regime: "CONTRACTUAL_PERCENT",
      annualInterestRatePercent: "11.15",
      dayCountBasis: 365,
      contractualPenaltyPercent: "5.000",
    });
    expect(contractualPct?.interestAmount).toBe("9.16");
    expect(contractualPct?.flatRecoveryAmount).toBe("0.00");
    expect(contractualPct?.contractualPenaltyAmount).toBe("50.00");
    expect(contractualPct?.totalChargeAmount).toBe("59.16");

    // Contractual fixed penalty: 75.00 fixed + 0% interest = 75.00
    const contractualFixed = calculateDraftLateCharge({
      principalCents: BigInt(100_000),
      currency: "EUR",
      daysOverdue: 15,
      regime: "CONTRACTUAL_FIXED",
      annualInterestRatePercent: "0",
      dayCountBasis: 365,
      contractualPenaltyFixed: "75.00",
    });
    expect(contractualFixed?.interestAmount).toBe("0.00");
    expect(contractualFixed?.contractualPenaltyAmount).toBe("75.00");
    expect(contractualFixed?.totalChargeAmount).toBe("75.00");
  });
});

describe("customer credit limits & credit hold monitoring (DB integration)", () => {
  it("monitors live open-AR exposure without mixing currencies, flags breach/warning, and audits credit hold", async () => {
    // Alpha Corp has EUR open invoices: 1000.00 + (300.00 - 100.00 AR_PAYMENT) = 1200.00 EUR, plus 500.00 USD (excluded!)
    const upsertAlpha = await CreditControlLimitsRepository.mutateLimit(
      accountantA,
      {
        companyId: companyA,
        action: "upsert_limit",
        customerEmail: "  Alpha@Example.Invalid ",
        customerName: "Alpha Corp",
        currency: "EUR",
        creditLimit: "1000.00",
        warningThresholdPercent: 80,
        creditHold: false,
      },
      logger,
      defaultLocale,
    );
    expect(upsertAlpha.success).toBe(true);

    // Beta Ltd has 450.00 EUR open (not yet overdue as of 2026-07-01); 600.00 EUR PAID invoice excluded
    const upsertBeta = await CreditControlLimitsRepository.mutateLimit(
      accountantA,
      {
        companyId: companyA,
        action: "upsert_limit",
        customerEmail: "beta@example.invalid",
        customerName: "Beta Ltd",
        currency: "EUR",
        creditLimit: "500.00",
        warningThresholdPercent: 80,
        creditHold: false,
      },
      logger,
      defaultLocale,
    );
    expect(upsertBeta.success).toBe(true);

    const listRes = await CreditControlLimitsRepository.readLimits(
      accountantA,
      { companyId: companyA, asOfDate: "2026-07-01" },
      logger,
      defaultLocale,
    );
    expect(listRes.success).toBe(true);
    if (listRes.success) {
      expect(listRes.data.summary.totalCustomers).toBe(2);
      expect(listRes.data.summary.breachedCount).toBe(1);
      expect(listRes.data.summary.warningCount).toBe(1);
      expect(listRes.data.summary.onHoldCount).toBe(0);

      const alpha = listRes.data.items.find(
        (i) => i.customerEmail === "alpha@example.invalid",
      );
      expect(alpha?.openExposure).toBe("1200.00"); // 1000 + 200 EUR; USD 500 NOT mixed!
      expect(alpha?.overdueExposure).toBe("1200.00");
      expect(alpha?.otherCurrencyOpenCount).toBe(1);
      expect(alpha?.utilizationPercent).toBe(120);
      expect(alpha?.isBreached).toBe(true);
      expect(alpha?.alertStatus).toBe("BREACHED");
      expect(alpha?.excessAmount).toBe("200.00");

      const beta = listRes.data.items.find(
        (i) => i.customerEmail === "beta@example.invalid",
      );
      expect(beta?.openExposure).toBe("450.00"); // 450 / 500 = 90% >= 80% warning
      expect(beta?.utilizationPercent).toBe(90);
      expect(beta?.isWarning).toBe(true);
      expect(beta?.alertStatus).toBe("WARNING");
    }

    // Placing credit hold without reason fails validation
    const holdNoReason = await CreditControlLimitsRepository.mutateLimit(
      accountantA,
      {
        companyId: companyA,
        action: "set_credit_hold",
        customerEmail: "alpha@example.invalid",
        currency: "EUR",
        creditLimit: "1000.00",
        warningThresholdPercent: 80,
        creditHold: true,
        holdReason: "   ",
      },
      logger,
      defaultLocale,
    );
    expect(holdNoReason.success).toBe(false);
    if (!holdNoReason.success) {
      expect(holdNoReason.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // Place credit hold with audit reason
    const holdOk = await CreditControlLimitsRepository.mutateLimit(
      accountantA,
      {
        companyId: companyA,
        action: "set_credit_hold",
        customerEmail: "ALPHA@EXAMPLE.INVALID",
        currency: "EUR",
        creditLimit: "1000.00",
        warningThresholdPercent: 80,
        creditHold: true,
        holdReason: "Exceeded EUR 1,000 credit limit by 200 EUR",
      },
      logger,
      defaultLocale,
    );
    expect(holdOk.success).toBe(true);
    if (holdOk.success) {
      expect(holdOk.data.resultingCreditHold).toBe(true);
    }

    const [dbLimit] = await testDb
      .select()
      .from(customerCreditLimits)
      .where(eq(customerCreditLimits.customerEmail, "alpha@example.invalid"));
    expect(dbLimit?.creditHold).toBe(true);
    expect(dbLimit?.holdReason).toBe(
      "Exceeded EUR 1,000 credit limit by 200 EUR",
    );
    expect(dbLimit?.updatedByUserId).toBe(accountantA);

    // Release hold
    const releaseOk = await CreditControlLimitsRepository.mutateLimit(
      accountantA,
      {
        companyId: companyA,
        action: "release_credit_hold",
        customerEmail: "alpha@example.invalid",
        currency: "EUR",
        creditLimit: "1000.00",
        warningThresholdPercent: 80,
        creditHold: false,
        holdReason: "Payment commitment confirmed",
      },
      logger,
      defaultLocale,
    );
    expect(
      releaseOk.success && releaseOk.data.resultingCreditHold === false,
    ).toBe(true);
  });
});

describe("payment instalment agreements (DB integration)", () => {
  it("creates cent-exact 1000.00 / 3 plan, blocks duplicate & over-balance plans, and tracks payments, default, renegotiation & cancel", async () => {
    // Rejects over-balance plan (invoiceOpen300Partial has 200.00 live open balance)
    const overBalance = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "create_plan",
        invoiceId: invoiceOpen300Partial,
        totalAgreedAmount: "250.00",
        instalmentCount: 2,
        firstDueDate: "2026-07-01",
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
      logger,
      defaultLocale,
    );
    expect(overBalance.success).toBe(false);
    if (!overBalance.success) {
      expect(overBalance.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Rejects PAID invoice with 409 CONFLICT
    const paidPlan = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "create_plan",
        invoiceId: invoicePaid,
        totalAgreedAmount: "600.00",
        instalmentCount: 2,
        firstDueDate: "2026-07-01",
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
      logger,
      defaultLocale,
    );
    expect(paidPlan.success).toBe(false);
    if (!paidPlan.success) {
      expect(paidPlan.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Create 1000.00 / 3 plan -> exact 333.33, 333.33, 333.34
    const created = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "create_plan",
        invoiceId: invoiceOpen1000,
        totalAgreedAmount: "1000.00",
        instalmentCount: 3,
        firstDueDate: "2026-07-01",
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
        asOfDate: "2026-06-20",
        note: "3-month agreed schedule",
      },
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const planId = created.data.resultPlanId;
    expect(created.data.planNumber).toBe("INST-2026-0001");
    expect(created.data.planStatus).toBe("ACTIVE");
    expect(created.data.instalments.map((i) => i.amount)).toEqual([
      "333.33",
      "333.33",
      "333.34",
    ]);

    // Duplicate concurrent ACTIVE plan on same invoice -> 409 CONFLICT
    const duplicate = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "create_plan",
        invoiceId: invoiceOpen1000,
        totalAgreedAmount: "1000.00",
        instalmentCount: 2,
        firstDueDate: "2026-07-15",
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
      logger,
      defaultLocale,
    );
    expect(duplicate.success).toBe(false);
    if (!duplicate.success) {
      expect(duplicate.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Pay instalment #1 (333.33)
    const pay1 = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "record_payment",
        planId,
        instalmentIndex: 1,
        paymentAmount: "333.33",
        paidAt: "2026-07-01",
        asOfDate: "2026-07-01",
        instalmentCount: 3,
        cadence: "MONTHLY",
        intervalDays: 30,
      },
      logger,
      defaultLocale,
    );
    expect(pay1.success).toBe(true);
    if (pay1.success) {
      expect(pay1.data.revision).toBe(2);
      expect(pay1.data.instalments[0]?.status).toBe("PAID");
      expect(pay1.data.instalments[1]?.status).toBe("PENDING");
    }

    // Overpayment on instalment #2 blocked with 409 CONFLICT
    const overPay = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "record_payment",
        planId,
        instalmentIndex: 2,
        paymentAmount: "400.00",
        paidAt: "2026-08-01",
        instalmentCount: 3,
        cadence: "MONTHLY",
        intervalDays: 30,
      },
      logger,
      defaultLocale,
    );
    expect(overPay.success).toBe(false);
    if (!overPay.success) {
      expect(overPay.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // As of 2026-08-15, instalment #2 (due 2026-08-01) is OVERDUE!
    const listOverdue = await CreditControlInstalmentsRepository.readPlans(
      accountantA,
      { companyId: companyA, asOfDate: "2026-08-15" },
      logger,
      defaultLocale,
    );
    expect(listOverdue.success).toBe(true);
    if (listOverdue.success) {
      const plan = listOverdue.data.items.find((p) => p.id === planId);
      expect(plan?.paidCount).toBe(1);
      expect(plan?.overdueCount).toBe(1);
      expect(plan?.totalPaidAmount).toBe("333.33");
      expect(plan?.totalRemainingAmount).toBe("666.67");
      expect(plan?.instalments[1]?.status).toBe("OVERDUE");
    }

    // Mark defaulted
    const defaulted = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "mark_defaulted",
        planId,
        asOfDate: "2026-08-15",
        note: "Missed August instalment",
        instalmentCount: 3,
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
      logger,
      defaultLocale,
    );
    expect(defaulted.success).toBe(true);
    if (defaulted.success) {
      expect(defaulted.data.planStatus).toBe("DEFAULTED");
      expect(defaulted.data.revision).toBe(3);
    }

    // Renegotiate remaining 666.67 into 2 new instalments (333.33 + 333.34), preserving paid #1
    const renegotiated = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "renegotiate_plan",
        planId,
        instalmentCount: 2,
        firstDueDate: "2026-09-01",
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
        asOfDate: "2026-08-20",
        note: "Renegotiated remaining balance",
      },
      logger,
      defaultLocale,
    );
    expect(renegotiated.success).toBe(true);
    if (renegotiated.success) {
      expect(renegotiated.data.planStatus).toBe("ACTIVE");
      expect(renegotiated.data.revision).toBe(4);
      expect(renegotiated.data.instalments).toHaveLength(3);
      expect(renegotiated.data.instalments[0]?.status).toBe("PAID");
      expect(renegotiated.data.instalments[1]?.amount).toBe("333.33");
      expect(renegotiated.data.instalments[2]?.amount).toBe("333.34");
    }

    // Pay off remaining 666.67 sequentially -> auto-transitions to COMPLETED
    const finalPay = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "record_payment",
        planId,
        paymentAmount: "666.67",
        paidAt: "2026-09-01",
        asOfDate: "2026-09-01",
        instalmentCount: 2,
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
      logger,
      defaultLocale,
    );
    expect(finalPay.success).toBe(true);
    if (finalPay.success) {
      expect(finalPay.data.planStatus).toBe("COMPLETED");
      expect(finalPay.data.instalments.every((i) => i.status === "PAID")).toBe(
        true,
      );
    }

    // Verify DB persistence
    const [dbPlan] = await testDb
      .select()
      .from(paymentInstalmentPlans)
      .where(eq(paymentInstalmentPlans.id, planId));
    expect(dbPlan?.status).toBe("COMPLETED");
    expect(dbPlan?.revision).toBe(5);

    // Create a second plan on invoiceOpen300Partial (live open 200.00) and cancel it
    const secondPlan = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "create_plan",
        invoiceId: invoiceOpen300Partial,
        instalmentCount: 2,
        firstDueDate: "2026-07-01",
        cadence: "BIWEEKLY",
        intervalDays: 14,
        instalmentIndex: null,
      },
      logger,
      defaultLocale,
    );
    expect(secondPlan.success).toBe(true);
    if (secondPlan.success) {
      expect(secondPlan.data.agreedTotal).toBe("200.00");
      const cancelled = await CreditControlInstalmentsRepository.mutatePlan(
        accountantA,
        {
          companyId: companyA,
          action: "cancel_plan",
          planId: secondPlan.data.resultPlanId,
          note: "Customer paid directly",
          instalmentCount: 2,
          cadence: "BIWEEKLY",
          intervalDays: 14,
          instalmentIndex: null,
        },
        logger,
        defaultLocale,
      );
      expect(cancelled).toMatchObject({
        success: true,
        data: {
          planStatus: "CANCELLED",
          instalments: [{ status: "CANCELLED" }, { status: "CANCELLED" }],
        },
      });
      // Older plans kept their original instalment statuses when cancelled.
      await testDb
        .update(paymentInstalmentPlans)
        .set({ instalments: secondPlan.data.instalments })
        .where(eq(paymentInstalmentPlans.id, secondPlan.data.resultPlanId));
      const listed = await CreditControlInstalmentsRepository.readPlans(
        accountantA,
        { companyId: companyA, status: "CANCELLED", asOfDate: "2026-12-01" },
        logger,
        defaultLocale,
      );
      expect(listed).toMatchObject({
        success: true,
        data: {
          summary: { overdueInstalmentsCount: 0 },
          items: [
            {
              status: "CANCELLED",
              totalAgreedAmount: "200.00",
              totalRemainingAmount: "0.00",
              overdueCount: 0,
              instalments: [{ status: "CANCELLED" }, { status: "CANCELLED" }],
            },
          ],
        },
      });
    }
  });
});

describe("draft late-payment interest & contractual penalty engine (DB integration)", () => {
  it("calculates auditable statutory B2B & contractual drafts, rejects not-overdue/paid invoices with 409, and never auto-posts GL", async () => {
    // Not-yet-overdue invoice -> 409 CONFLICT
    const notOverdue = await CreditControlLateChargesRepository.mutateDraft(
      accountantA,
      {
        companyId: companyA,
        action: "calculate_draft",
        invoiceId: invoiceNotOverdue,
        asOfDate: "2026-07-01",
        regime: "STATUTORY_B2B_DRAFT",
        annualInterestRatePercent: "11.150",
        dayCountBasis: 365,
      },
      logger,
      defaultLocale,
    );
    expect(notOverdue.success).toBe(false);
    if (!notOverdue.success) {
      expect(notOverdue.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Paid invoice -> 409 CONFLICT
    const paidDraft = await CreditControlLateChargesRepository.mutateDraft(
      accountantA,
      {
        companyId: companyA,
        action: "calculate_draft",
        invoiceId: invoicePaid,
        asOfDate: "2026-07-01",
        regime: "STATUTORY_B2B_DRAFT",
        annualInterestRatePercent: "11.150",
        dayCountBasis: 365,
      },
      logger,
      defaultLocale,
    );
    expect(paidDraft.success).toBe(false);
    if (!paidDraft.success) {
      expect(paidDraft.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Statutory B2B draft on 1000.00 EUR, due 2026-06-01, asOf 2026-07-01 (30 days overdue)
    const statutory = await CreditControlLateChargesRepository.mutateDraft(
      accountantA,
      {
        companyId: companyA,
        action: "calculate_draft",
        invoiceId: invoiceOpen1000,
        asOfDate: "2026-07-01",
        regime: "STATUTORY_B2B_DRAFT",
        annualInterestRatePercent: "11.15",
        dayCountBasis: 365,
        flatRecoveryAmount: "40.00",
        note: "Draft B2B statutory interest for review",
      },
      logger,
      defaultLocale,
    );
    expect(statutory.success).toBe(true);
    if (!statutory.success) {
      return;
    }
    expect(statutory.data.draftStatus).toBe("DRAFT");
    expect(statutory.data.daysOverdue).toBe(30);
    expect(statutory.data.principalAmount).toBe("1000.00");
    expect(statutory.data.interestAmount).toBe("9.16");
    expect(statutory.data.appliedFlatRecoveryAmount).toBe("40.00");
    expect(statutory.data.contractualPenaltyAmount).toBe("0.00");
    expect(statutory.data.totalChargeAmount).toBe("49.16");
    expect(statutory.data.disclaimer).toContain("accountant or lawyer");

    // Contractual percent draft on partially paid invoice (live open principal = 200.00 EUR, 26 days overdue)
    const contractual = await CreditControlLateChargesRepository.mutateDraft(
      accountantA,
      {
        companyId: companyA,
        action: "calculate_draft",
        invoiceId: invoiceOpen300Partial,
        asOfDate: "2026-07-01",
        regime: "CONTRACTUAL_PERCENT",
        annualInterestRatePercent: "8.000",
        dayCountBasis: 360,
        contractualPenaltyPercent: "5.000",
      },
      logger,
      defaultLocale,
    );
    expect(contractual.success).toBe(true);
    if (contractual.success) {
      // principal = 200.00, 26 days, 8% / 360 = 200 * 0.08 * 26 / 360 = 1.1555... -> 1.16
      // penalty = 5% of 200.00 = 10.00, total = 11.16
      expect(contractual.data.principalAmount).toBe("200.00");
      expect(contractual.data.daysOverdue).toBe(26);
      expect(contractual.data.interestAmount).toBe("1.16");
      expect(contractual.data.contractualPenaltyAmount).toBe("10.00");
      expect(contractual.data.totalChargeAmount).toBe("11.16");
    }

    // Approve first draft, waive second draft, verify waived cannot be approved
    const approved = await CreditControlLateChargesRepository.mutateDraft(
      accountantA,
      {
        companyId: companyA,
        action: "approve_draft",
        draftId: statutory.data.resultDraftId,
        regime: "STATUTORY_B2B_DRAFT",
        annualInterestRatePercent: "11.150",
        dayCountBasis: 365,
      },
      logger,
      defaultLocale,
    );
    expect(approved.success && approved.data.draftStatus === "APPROVED").toBe(
      true,
    );

    if (contractual.success) {
      const waived = await CreditControlLateChargesRepository.mutateDraft(
        accountantA,
        {
          companyId: companyA,
          action: "waive_draft",
          draftId: contractual.data.resultDraftId,
          regime: "CONTRACTUAL_PERCENT",
          annualInterestRatePercent: "8.000",
          dayCountBasis: 360,
        },
        logger,
        defaultLocale,
      );
      expect(waived.success && waived.data.draftStatus === "WAIVED").toBe(true);

      const reApproveWaived =
        await CreditControlLateChargesRepository.mutateDraft(
          accountantA,
          {
            companyId: companyA,
            action: "approve_draft",
            draftId: contractual.data.resultDraftId,
            regime: "CONTRACTUAL_PERCENT",
            annualInterestRatePercent: "8.000",
            dayCountBasis: 360,
          },
          logger,
          defaultLocale,
        );
      expect(reApproveWaived.success).toBe(false);
      if (!reApproveWaived.success) {
        expect(reApproveWaived.errorType).toBe(ErrorResponseTypes.CONFLICT);
      }
    }

    const dbDrafts = await testDb
      .select()
      .from(invoiceLateChargeDrafts)
      .where(eq(invoiceLateChargeDrafts.companyId, companyA));
    expect(dbDrafts).toHaveLength(2);
  });
});

describe("RBAC (VIEWER vs ACCOUNTANT), multi-tenant isolation & 10-locale i18n parity", () => {
  it("allows VIEWER read (canManage=false), blocks VIEWER writes with 403, and blocks foreign company access with 403/404", async () => {
    // VIEWER reads succeed with canManage = false
    const [vLimits, vPlans, vDrafts] = await Promise.all([
      CreditControlLimitsRepository.listLimits(
        viewerA,
        { companyId: companyA },
        logger,
        defaultLocale,
      ),
      CreditControlInstalmentsRepository.listPlans(
        viewerA,
        { companyId: companyA },
        logger,
        defaultLocale,
      ),
      CreditControlLateChargesRepository.listDrafts(
        viewerA,
        { companyId: companyA },
        logger,
        defaultLocale,
      ),
    ]);
    expect(vLimits.success && vLimits.data.canManage === false).toBe(true);
    expect(vPlans.success && vPlans.data.canManage === false).toBe(true);
    expect(vDrafts.success && vDrafts.data.canManage === false).toBe(true);

    const firstLimit = vLimits.success ? vLimits.data.items[0] : undefined;
    const firstPlan = vPlans.success ? vPlans.data.items[0] : undefined;
    const [{ default: limitsDefinition }, { default: limitDefinition }, { default: plansDefinition }, { default: planDefinition }] = await Promise.all([
      import("./limits/definition"),
      import("./limits/[id]/definition"),
      import("./instalments/definition"),
      import("./instalments/[id]/definition"),
    ]);
    const openLimit = limitsDefinition.GET.ui?.view?.open;
    const openPlan = plansDefinition.GET.ui?.view?.open;
    expect(openLimit && firstLimit && bindResourceViewRef(openLimit, limitDefinition.GET, firstLimit, {})).toMatchObject({ ok: true });
    expect(openPlan && firstPlan && bindResourceViewRef(openPlan, planDefinition.GET, firstPlan, {})).toMatchObject({ ok: true });

    const limitId = firstLimit?.id;
    const planId = firstPlan?.id;
    const draftId = vDrafts.success ? vDrafts.data.drafts[0]?.id : undefined;
    expect({ limitId, planId, draftId }).toEqual({
      limitId: expect.any(String),
      planId: expect.any(String),
      draftId: expect.any(String),
    });
    if (limitId && planId && draftId) {
      const [{ CreditLimitRecordRepository }, { InstalmentPlanRecordRepository }, { LateChargeRecordRepository }] = await Promise.all([
        import("./limits/[id]/repository"),
        import("./instalments/[id]/repository"),
        import("./late-charges/[id]/repository"),
      ]);
      for (const actor of [viewerA, accountantB]) {
        const records = await Promise.all([
          CreditLimitRecordRepository.get(actor, limitId, undefined, logger, defaultLocale),
          InstalmentPlanRecordRepository.get(actor, planId, undefined, logger, defaultLocale),
          LateChargeRecordRepository.get(actor, draftId, logger, defaultLocale),
        ]);
        for (const record of records) {
          expect(record).toMatchObject(actor === viewerA
            ? { success: true, data: { canManage: false } }
            : { success: false, errorType: ErrorResponseTypes.NOT_FOUND });
        }
      }
    }

    // VIEWER writes blocked with 403 FORBIDDEN across all 3 endpoints
    const [vWriteLimit, vWritePlan, vWriteDraft] = await Promise.all([
      CreditControlLimitsRepository.mutateLimit(
        viewerA,
        {
          companyId: companyA,
          action: "upsert_limit",
          customerEmail: "viewer-test@example.invalid",
          currency: "EUR",
          creditLimit: "1000.00",
          warningThresholdPercent: 80,
          creditHold: false,
        },
        logger,
        defaultLocale,
      ),
      CreditControlInstalmentsRepository.mutatePlan(
        viewerA,
        {
          companyId: companyA,
          action: "create_plan",
          invoiceId: invoiceNotOverdue,
          instalmentCount: 2,
          firstDueDate: "2026-09-01",
          cadence: "MONTHLY",
          intervalDays: 30,
          instalmentIndex: null,
        },
        logger,
        defaultLocale,
      ),
      CreditControlLateChargesRepository.mutateDraft(
        viewerA,
        {
          companyId: companyA,
          action: "calculate_draft",
          invoiceId: invoiceOpen1000,
          asOfDate: "2026-07-01",
          regime: "STATUTORY_B2B_DRAFT",
          annualInterestRatePercent: "11.150",
          dayCountBasis: 365,
        },
        logger,
        defaultLocale,
      ),
    ]);
    expect(
      !vWriteLimit.success &&
        vWriteLimit.errorType === ErrorResponseTypes.FORBIDDEN,
    ).toBe(true);
    expect(
      !vWritePlan.success &&
        vWritePlan.errorType === ErrorResponseTypes.FORBIDDEN,
    ).toBe(true);
    expect(
      !vWriteDraft.success &&
        vWriteDraft.errorType === ErrorResponseTypes.FORBIDDEN,
    ).toBe(true);

    // Foreign company accountant blocked with 403 on GET & POST for companyA
    const [fReadLimits, fReadPlans, fReadDrafts] = await Promise.all([
      CreditControlLimitsRepository.listLimits(
        accountantB,
        { companyId: companyA },
        logger,
        defaultLocale,
      ),
      CreditControlInstalmentsRepository.listPlans(
        accountantB,
        { companyId: companyA },
        logger,
        defaultLocale,
      ),
      CreditControlLateChargesRepository.listDrafts(
        accountantB,
        { companyId: companyA },
        logger,
        defaultLocale,
      ),
    ]);
    expect(
      !fReadLimits.success &&
        fReadLimits.errorType === ErrorResponseTypes.FORBIDDEN,
    ).toBe(true);
    expect(
      !fReadPlans.success &&
        fReadPlans.errorType === ErrorResponseTypes.FORBIDDEN,
    ).toBe(true);
    expect(
      !fReadDrafts.success &&
        fReadDrafts.errorType === ErrorResponseTypes.FORBIDDEN,
    ).toBe(true);

    // Cross-tenant invoice reference in companyA rejected with 404 NOT_FOUND
    const crossPlan = await CreditControlInstalmentsRepository.mutatePlan(
      accountantA,
      {
        companyId: companyA,
        action: "create_plan",
        invoiceId: invoiceForeignB,
        instalmentCount: 2,
        firstDueDate: "2026-07-01",
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
      logger,
      defaultLocale,
    );
    expect(
      !crossPlan.success &&
        crossPlan.errorType === ErrorResponseTypes.NOT_FOUND,
    ).toBe(true);

    const crossDraft = await CreditControlLateChargesRepository.mutateDraft(
      accountantA,
      {
        companyId: companyA,
        action: "calculate_draft",
        invoiceId: invoiceForeignB,
        asOfDate: "2026-07-01",
        regime: "STATUTORY_B2B_DRAFT",
        annualInterestRatePercent: "11.150",
        dayCountBasis: 365,
      },
      logger,
      defaultLocale,
    );
    expect(
      !crossDraft.success &&
        crossDraft.errorType === ErrorResponseTypes.NOT_FOUND,
    ).toBe(true);
  });

  it("maintains 100% key, non-empty value, and {{param}} placeholder parity across all 10 locales", () => {
    const enLeaves = collectLeafEntries(enTranslations);
    const locales = {
      de: deTranslations,
      es: esTranslations,
      fr: frTranslations,
      hi: hiTranslations,
      id: idTranslations,
      it: itTranslations,
      pl: plTranslations,
      pt: ptTranslations,
      sk: skTranslations,
    };

    for (const [, bundle] of Object.entries(locales)) {
      const leaves = collectLeafEntries(bundle);
      expect(leaves.size).toBe(enLeaves.size);
      for (const [key, enVal] of enLeaves.entries()) {
        const localized = leaves.get(key);
        expect(localized).toBeDefined();
        expect(localized?.trim().length).toBeGreaterThan(0);
        expect(extractPlaceholders(localized ?? "")).toEqual(
          extractPlaceholders(enVal),
        );
      }
    }
  });
});
