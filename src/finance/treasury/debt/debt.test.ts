/**
 * Unit + Isolated PGlite DB Integration Tests for Treasury Debt, Loans & Lease Liabilities
 * (Cent-Exact Amortization Engine, Annuity / Linear / Interest-Only / 0% Loans,
 * Finance & Operating Lease PV & ROU Draft Schedules, Multi-Currency List Grouping,
 * Concurrent Idempotent 3-Leg GL Posting, Closed-Period 409 Refusal, PAID_OFF Transition,
 * and VIEWER / Foreign-Company 403 Isolation).
 */

import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import { treasuryDebtFacilities, treasuryDebtInstalments } from "./db";
import {
  buildLeaseAccountingSummary,
  computeLeasePresentValue,
  generateAmortizationSchedule,
  parseDecimalStringToCents,
} from "./schedule";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let DebtCreateRepository: (typeof import("./create/repository"))["DebtCreateRepository"];
let DebtListRepository: (typeof import("./list/repository"))["DebtListRepository"];
let DebtFacilityRepository: (typeof import("./[facilityId]/repository"))["DebtFacilityRepository"];
let DebtPostInstalmentRepository: (typeof import("./[facilityId]/post-instalment/repository"))["DebtPostInstalmentRepository"];

const logger = createEndpointLogger(false, defaultLocale);

const companyA = crypto.randomUUID();
const companyB = crypto.randomUUID();
const inactiveCompany = crypto.randomUUID();

const accountantA = crypto.randomUUID();
const viewerA = crypto.randomUUID();
const accountantB = crypto.randomUUID();

const liabilityAccA = crypto.randomUUID();
const interestAccA = crypto.randomUUID();
const bankAccA = crypto.randomUUID();
const liabilityAccB = crypto.randomUUID();
const interestAccB = crypto.randomUUID();
const bankAccB = crypto.randomUUID();

const periodFebOpenA = crypto.randomUUID();
const periodMarOpenA = crypto.randomUUID();
const periodAprOpenA = crypto.randomUUID();
const periodMayClosedA = crypto.randomUUID();
const periodFebOpenB = crypto.randomUUID();

function assertCentConservation(
  schedule: NonNullable<ReturnType<typeof generateAmortizationSchedule>>,
): void {
  const { instalments, principalCents, residualCents } = schedule;
  expect(instalments.length).toBeGreaterThan(0);
  expect(instalments[0]?.openingBalanceCents).toBe(principalCents);

  let principalSum = 0;
  for (let i = 0; i < instalments.length; i += 1) {
    const row = instalments[i];
    expect(row).toBeDefined();
    if (!row) {
      continue;
    }
    expect(row.principalPaymentCents).toBeGreaterThanOrEqual(0);
    expect(row.interestPaymentCents).toBeGreaterThanOrEqual(0);
    expect(row.totalPaymentCents).toBe(
      row.principalPaymentCents + row.interestPaymentCents,
    );
    expect(row.closingBalanceCents).toBe(
      row.openingBalanceCents - row.principalPaymentCents,
    );
    if (i > 0) {
      expect(row.openingBalanceCents).toBe(
        instalments[i - 1]?.closingBalanceCents,
      );
    }
    principalSum += row.principalPaymentCents;
  }

  expect(principalSum).toBe(principalCents - residualCents);
  expect(instalments.at(-1)?.closingBalanceCents).toBe(residualCents);
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY
    );
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY,
      name text NOT NULL DEFAULT 'Fixture Co',
      currency text,
      country text,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE IF NOT EXISTS company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      user_id uuid NOT NULL,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      code text NOT NULL,
      name text NOT NULL,
      type text NOT NULL DEFAULT 'LIABILITY',
      subtype text NOT NULL DEFAULT 'LONG_TERM_DEBT',
      sort_order integer NOT NULL DEFAULT 0,
      is_active boolean NOT NULL DEFAULT true,
      is_postable boolean NOT NULL DEFAULT true
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE IF NOT EXISTS journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid NOT NULL REFERENCES accounting_periods(id) ON DELETE restrict,
      entry_number text NOT NULL,
      date timestamp NOT NULL,
      description text NOT NULL,
      memo text,
      status text NOT NULL DEFAULT 'DRAFT',
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      source_type text NOT NULL DEFAULT 'MANUAL',
      source_id uuid,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id) ON DELETE cascade,
      account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE restrict,
      type text NOT NULL,
      amount numeric(14,4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14,4),
      functional_currency text,
      exchange_rate numeric(16,8),
      description text,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS treasury_debt_facilities (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE restrict,
      facility_number text NOT NULL,
      facility_type text NOT NULL,
      amortization_method text NOT NULL,
      day_count_basis text NOT NULL DEFAULT '30_360',
      name text NOT NULL,
      lender_name text NOT NULL,
      currency text NOT NULL,
      principal_amount numeric(14,2) NOT NULL,
      annual_interest_rate_percent numeric(6,3) NOT NULL,
      start_date date NOT NULL,
      term_months integer NOT NULL,
      residual_value numeric(14,2) NOT NULL DEFAULT 0.00,
      liability_account_id uuid REFERENCES account_nodes(id) ON DELETE restrict,
      interest_expense_account_id uuid REFERENCES account_nodes(id) ON DELETE restrict,
      cash_account_id uuid REFERENCES account_nodes(id) ON DELETE restrict,
      status text NOT NULL DEFAULT 'ACTIVE',
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE restrict,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_treasury_debt_facilities_company_number
      ON treasury_debt_facilities (company_id, facility_number);
    CREATE TABLE IF NOT EXISTS treasury_debt_instalments (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      facility_id uuid NOT NULL REFERENCES treasury_debt_facilities(id) ON DELETE cascade,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE restrict,
      instalment_number integer NOT NULL,
      due_date date NOT NULL,
      opening_balance numeric(14,2) NOT NULL,
      principal_payment numeric(14,2) NOT NULL,
      interest_payment numeric(14,2) NOT NULL,
      total_payment numeric(14,2) NOT NULL,
      closing_balance numeric(14,2) NOT NULL,
      status text NOT NULL DEFAULT 'SCHEDULED',
      journal_entry_id uuid REFERENCES journal_entries(id) ON DELETE restrict,
      posted_by_user_id uuid REFERENCES users(id) ON DELETE set null,
      posted_at timestamp,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_treasury_debt_instalments_facility_number
      ON treasury_debt_instalments (facility_id, instalment_number);
  `);

  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2), ($3)`, [
    accountantA,
    viewerA,
    accountantB,
  ]);
  await pg.query(
    `INSERT INTO companies (id, name, currency, country, is_active) VALUES
      ($1, 'Alpha Treasury SK', 'EUR', 'SK', true),
      ($2, 'Beta Treasury DE', 'EUR', 'DE', true),
      ($3, 'Dormant Treasury AT', 'EUR', 'AT', false)`,
    [companyA, companyB, inactiveCompany],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ($1, $2, $3, true),
      ($1, $4, $5, true),
      ($6, $7, $3, true),
      ($8, $2, $3, true)`,
    [
      companyA,
      accountantA,
      CompanyMemberRole.ACCOUNTANT,
      viewerA,
      CompanyMemberRole.VIEWER,
      companyB,
      accountantB,
      inactiveCompany,
    ],
  );
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, code, name, is_active, is_postable) VALUES
      ($1, $7, '461', 'Bank Loans', true, true),
      ($2, $7, '562', 'Interest Expense', true, true),
      ($3, $7, '221', 'Bank EUR', true, true),
      ($4, $8, '3150', 'Bank Loans DE', true, true),
      ($5, $8, '7310', 'Interest Expense DE', true, true),
      ($6, $8, '1800', 'Bank DE', true, true)`,
    [
      liabilityAccA,
      interestAccA,
      bankAccA,
      liabilityAccB,
      interestAccB,
      bankAccB,
      companyA,
      companyB,
    ],
  );
  await pg.query(
    `INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ($1, $6, 'Feb 2026', '2026-02-01T00:00:00.000Z', '2026-02-28T23:59:59.000Z', $8),
      ($2, $6, 'Mar 2026', '2026-03-01T00:00:00.000Z', '2026-03-31T23:59:59.000Z', $8),
      ($3, $6, 'Apr 2026', '2026-04-01T00:00:00.000Z', '2026-04-30T23:59:59.000Z', $8),
      ($4, $6, 'May 2026 (Closed)', '2026-05-01T00:00:00.000Z', '2026-05-31T23:59:59.000Z', $9),
      ($5, $7, 'Feb 2026 B', '2026-02-01T00:00:00.000Z', '2026-02-28T23:59:59.000Z', $8)`,
    [
      periodFebOpenA,
      periodMarOpenA,
      periodAprOpenA,
      periodMayClosedA,
      periodFebOpenB,
      companyA,
      companyB,
      PeriodStatus.OPEN,
      PeriodStatus.CLOSED,
    ],
  );

  ({ DebtCreateRepository } = await import("./create/repository"));
  ({ DebtListRepository } = await import("./list/repository"));
  ({ DebtFacilityRepository } = await import("./[facilityId]/repository"));
  ({ DebtPostInstalmentRepository } =
    await import("./[facilityId]/post-instalment/repository"));
});

afterAll(async () => {
  await pg.close();
});

describe("Treasury debt & lease amortization engine", () => {
  it("computes cent-exact ANNUITY schedules across 30/360, ACT/365, and ACT/360 with residual value", () => {
    for (const basis of ["30_360", "ACT_365", "ACT_360"] as const) {
      const schedule = generateAmortizationSchedule({
        facilityType: "BANK_LOAN",
        amortizationMethod: "ANNUITY",
        dayCountBasis: basis,
        principalAmount: 10_000.01,
        annualInterestRatePercent: 5.75,
        startDate: "2026-01-15",
        termMonths: 13,
        residualValue: 1500,
      });
      expect(schedule).not.toBeNull();
      if (!schedule) {
        return;
      }
      assertCentConservation(schedule);
      expect(schedule.totalPrincipalCents).toBe(850_001);
      expect(schedule.instalments.at(-1)?.closingBalance).toBe("1500.00");
    }
  });

  it("computes cent-exact LINEAR_PRINCIPAL schedule placing rounding remainder on final period", () => {
    const schedule = generateAmortizationSchedule({
      facilityType: "BANK_LOAN",
      amortizationMethod: "LINEAR_PRINCIPAL",
      dayCountBasis: "30_360",
      principalAmount: 1000,
      annualInterestRatePercent: 6,
      startDate: "2026-01-01",
      termMonths: 3,
      residualValue: 0,
    });
    expect(schedule).not.toBeNull();
    if (!schedule) {
      return;
    }
    assertCentConservation(schedule);
    expect(schedule.instalments[0]?.principalPayment).toBe("333.33");
    expect(schedule.instalments[1]?.principalPayment).toBe("333.33");
    expect(schedule.instalments[2]?.principalPayment).toBe("333.34");
    expect(schedule.instalments[0]?.interestPayment).toBe("5.00");
    expect(schedule.instalments[2]?.closingBalance).toBe("0.00");
  });

  it("computes INTEREST_ONLY bullet schedule with optional residual value", () => {
    const schedule = generateAmortizationSchedule({
      facilityType: "SHAREHOLDER_LOAN",
      amortizationMethod: "INTEREST_ONLY",
      dayCountBasis: "30_360",
      principalAmount: 24_000,
      annualInterestRatePercent: 6,
      startDate: "2026-01-01",
      termMonths: 4,
      residualValue: 4000,
    });
    expect(schedule).not.toBeNull();
    if (!schedule) {
      return;
    }
    assertCentConservation(schedule);
    expect(schedule.instalments[0]?.principalPayment).toBe("0.00");
    expect(schedule.instalments[0]?.interestPayment).toBe("120.00");
    expect(schedule.instalments[1]?.principalPayment).toBe("0.00");
    expect(schedule.instalments[2]?.principalPayment).toBe("0.00");
    expect(schedule.instalments[3]?.principalPayment).toBe("20000.00");
    expect(schedule.instalments[3]?.interestPayment).toBe("120.00");
    expect(schedule.instalments[3]?.closingBalance).toBe("4000.00");
  });

  it("handles 0% interest loan with zero interest across all instalments", () => {
    const schedule = generateAmortizationSchedule({
      facilityType: "SHAREHOLDER_LOAN",
      amortizationMethod: "ANNUITY",
      dayCountBasis: "30_360",
      principalAmount: 1000,
      annualInterestRatePercent: 0,
      startDate: "2026-01-01",
      termMonths: 3,
      residualValue: 0,
    });
    expect(schedule).not.toBeNull();
    if (!schedule) {
      return;
    }
    assertCentConservation(schedule);
    expect(schedule.totalInterestCents).toBe(0);
    expect(schedule.totalPaymentsCents).toBe(100_000);
    for (const row of schedule.instalments) {
      expect(row.interestPaymentCents).toBe(0);
    }
  });

  it("calculates Finance & Operating Lease Present Value and cent-exact draft ROU summary", () => {
    // 1,000.00 EUR/month for 12 months at 6% annual IBR (0.5%/month)
    // PV = 1000 * (1 - 1.005^-12) / 0.005 = 11,618.93 EUR = 1,161,893 cents
    const pvCents = computeLeasePresentValue(100_000, 12, 6);
    expect(pvCents).toBe(1_161_893);

    // 0% rate PV === monthly * term
    expect(computeLeasePresentValue(50_000, 12, 0)).toBe(600_000);

    const leaseSchedule = generateAmortizationSchedule({
      facilityType: "FINANCE_LEASE",
      amortizationMethod: "ANNUITY",
      dayCountBasis: "30_360",
      principalAmount: 11_618.93,
      annualInterestRatePercent: 6,
      startDate: "2026-01-01",
      termMonths: 12,
      residualValue: 0,
    });
    expect(leaseSchedule).not.toBeNull();
    if (!leaseSchedule) {
      return;
    }
    assertCentConservation(leaseSchedule);
    expect(leaseSchedule.leaseSummary).not.toBeNull();
    expect(leaseSchedule.leaseSummary?.isDraftPolicyReview).toBe(true);
    if (leaseSchedule.leaseSummary) {
      const rouSum =
        leaseSchedule.leaseSummary.monthlyRouAmortizationCents * 11 +
        leaseSchedule.leaseSummary.finalMonthRouAmortizationCents;
      expect(rouSum).toBe(leaseSchedule.leaseSummary.initialRouAssetCents);
    }

    const opLease = buildLeaseAccountingSummary({
      facilityType: "OPERATING_LEASE",
      principalCents: 1_000_000,
      residualCents: 0,
      termMonths: 3,
      annualInterestRatePercent: 4.5,
      totalInterestCents: 7500,
      totalPaymentsCents: 1_007_500,
    });
    expect(opLease?.isDraftPolicyReview).toBe(true);
    expect(opLease?.monthlyRouAmortization).toBe("3333.33");
    expect(opLease?.finalMonthRouAmortization).toBe("3333.34");
  });
});

describe("Treasury debt endpoints & idempotent GL posting", () => {
  it("supports dryRun preview without persisting rows", async () => {
    const res = await DebtCreateRepository.create(
      {
        companyId: companyA,
        facilityType: "FINANCE_LEASE",
        amortizationMethod: "ANNUITY",
        dayCountBasis: "30_360",
        name: "Warehouse forklift lease (preview)",
        lenderName: "Erste Leasing",
        currency: "EUR",
        principalAmount: 12_000,
        annualInterestRatePercent: 4.8,
        startDate: "2026-01-01",
        termMonths: 12,
        residualValue: 0,
        liabilityAccountId: liabilityAccA,
        interestExpenseAccountId: interestAccA,
        cashAccountId: bankAccA,
        dryRun: true,
      },
      accountantA,
      logger,
      defaultLocale,
    );

    expect(res.success).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.dryRunOut).toBe(true);
    expect(res.data.id).toBeNull();
    expect(res.data.facilityNumber).toBe("LEASE-2026-PREVIEW");
    expect(res.data.leaseSummary?.isDraftPolicyReview).toBe(true);
    expect(res.data.instalments).toHaveLength(12);

    const persisted = await testDb
      .select()
      .from(treasuryDebtFacilities)
      .where(eq(treasuryDebtFacilities.companyId, companyA));
    expect(persisted).toHaveLength(0);
  });

  it("posts a 3-leg balanced GL entry atomically and prevents double-posting under concurrent Promise.all", async () => {
    const created = await DebtCreateRepository.create(
      {
        companyId: companyA,
        facilityType: "BANK_LOAN",
        amortizationMethod: "LINEAR_PRINCIPAL",
        dayCountBasis: "30_360",
        name: "Equipment Term Loan",
        lenderName: "Tatra banka",
        currency: "EUR",
        principalAmount: 3000,
        annualInterestRatePercent: 6,
        startDate: "2026-01-01",
        termMonths: 3,
        residualValue: 0,
        liabilityAccountId: liabilityAccA,
        interestExpenseAccountId: interestAccA,
        cashAccountId: bankAccA,
        dryRun: false,
      },
      accountantA,
      logger,
      defaultLocale,
    );

    expect(created.success).toBe(true);
    if (!created.success || !created.data.id) {
      return;
    }
    const facilityId = created.data.id;
    const firstInst = created.data.instalments[0];
    expect(firstInst?.id).toBeTruthy();
    if (!firstInst?.id) {
      return;
    }

    // Fire two concurrent post-instalment requests for the exact same instalment
    const [r1, r2] = await Promise.all([
      DebtPostInstalmentRepository.postInstalment(
        {
          facilityId,
          companyId: companyA,
          instalmentId: firstInst.id,
        },
        accountantA,
        logger,
        defaultLocale,
      ),
      DebtPostInstalmentRepository.postInstalment(
        {
          facilityId,
          companyId: companyA,
          instalmentId: firstInst.id,
        },
        accountantA,
        logger,
        defaultLocale,
      ),
    ]);

    const successes = [r1, r2].filter((r) => r.success);
    const failures = [r1, r2].filter((r) => !r.success);
    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(1);
    if (!failures[0] || failures[0].success) {
      return;
    }
    expect(failures[0].errorType).toBe(ErrorResponseTypes.CONFLICT);

    const winner = successes[0];
    if (!winner || !winner.success) {
      return;
    }
    expect(winner.data.facilityStatus).toBe("ACTIVE");
    expect(winner.data.remainingInstalments).toBe(2);

    // Assert AT MOST ONE journal entry exists for this instalment with exact 3-leg balance
    const entries = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.sourceId, firstInst.id));
    expect(entries).toHaveLength(1);
    const entry = entries[0];
    expect(entry?.status).toBe(JournalEntryStatus.POSTED);
    if (!entry) {
      return;
    }

    const lines = await testDb
      .select()
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, entry.id))
      .orderBy(asc(journalEntryLines.sortOrder));
    expect(lines).toHaveLength(3);
    expect(lines[0]).toMatchObject({
      accountId: liabilityAccA,
      type: LineType.DEBIT,
      amount: 1000,
      currency: "EUR",
    });
    expect(lines[1]).toMatchObject({
      accountId: interestAccA,
      type: LineType.DEBIT,
      amount: 15,
      currency: "EUR",
    });
    expect(lines[2]).toMatchObject({
      accountId: bankAccA,
      type: LineType.CREDIT,
      amount: 1015,
      currency: "EUR",
    });

    // Post remaining 2 instalments -> transitions facility to PAID_OFF
    const post2 = await DebtPostInstalmentRepository.postInstalment(
      { facilityId, companyId: companyA, instalmentNumber: 2 },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(post2.success).toBe(true);
    const post3 = await DebtPostInstalmentRepository.postInstalment(
      { facilityId, companyId: companyA, instalmentNumber: 3 },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(post3.success).toBe(true);
    if (post3.success) {
      expect(post3.data.facilityStatus).toBe("PAID_OFF");
      expect(post3.data.remainingInstalments).toBe(0);
    }

    const [dbFacility] = await testDb
      .select()
      .from(treasuryDebtFacilities)
      .where(eq(treasuryDebtFacilities.id, facilityId));
    expect(dbFacility?.status).toBe("PAID_OFF");

    // Reversing the last booking opens the instalment and the loan again.
    if (!post3.success) {
      return;
    }
    const [lastEntry] = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, post3.data.journalEntryId));
    const { releaseReversedSource } =
      await import("@/chart-of-accounts/journal/[entryId]/reverse/release-source");
    const { db: appDb } = await import("next-vibe/database");
    if (!lastEntry) {
      return;
    }
    expect(
      await appDb.transaction((tx) => releaseReversedSource(tx, lastEntry)),
    ).toBe(true);
    const [reopened] = await testDb
      .select()
      .from(treasuryDebtFacilities)
      .where(eq(treasuryDebtFacilities.id, facilityId));
    expect(reopened?.status).toBe("ACTIVE");
    const again = await DebtPostInstalmentRepository.postInstalment(
      { facilityId, companyId: companyA, instalmentNumber: 3 },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(again.success).toBe(true);
  });

  it("refuses closed-period posting with 409 CONFLICT and zero partial writes", async () => {
    // Start date 2026-04-01 -> instalment #1 due 2026-05-01 (May 2026 is CLOSED)
    const created = await DebtCreateRepository.create(
      {
        companyId: companyA,
        facilityType: "BANK_LOAN",
        amortizationMethod: "ANNUITY",
        dayCountBasis: "30_360",
        name: "Closed Period Loan",
        lenderName: "Erste Bank",
        currency: "EUR",
        principalAmount: 2000,
        annualInterestRatePercent: 6,
        startDate: "2026-04-01",
        termMonths: 2,
        residualValue: 0,
        liabilityAccountId: liabilityAccA,
        interestExpenseAccountId: interestAccA,
        cashAccountId: bankAccA,
        dryRun: false,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success || !created.data.id) {
      return;
    }
    const inst1 = created.data.instalments[0];
    if (!inst1?.id) {
      return;
    }

    const closedRes = await DebtPostInstalmentRepository.postInstalment(
      {
        facilityId: created.data.id,
        companyId: companyA,
        instalmentId: inst1.id,
      },
      accountantA,
      logger,
      defaultLocale,
    );

    expect(closedRes.success).toBe(false);
    if (!closedRes.success) {
      expect(closedRes.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Verify zero partial writes
    const [dbInst] = await testDb
      .select()
      .from(treasuryDebtInstalments)
      .where(eq(treasuryDebtInstalments.id, inst1.id));
    expect(dbInst?.status).toBe("SCHEDULED");
    expect(dbInst?.journalEntryId).toBeNull();

    const entries = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.sourceId, inst1.id));
    expect(entries).toHaveLength(0);
  });

  it("posts 0% interest loan with clean 2-leg GL entry and groups multi-currency totals separately in list", async () => {
    const usdLoan = await DebtCreateRepository.create(
      {
        companyId: companyA,
        facilityType: "SHAREHOLDER_LOAN",
        amortizationMethod: "LINEAR_PRINCIPAL",
        dayCountBasis: "30_360",
        name: "Founder USD Bridge",
        lenderName: "Founder HoldCo",
        currency: "USD",
        principalAmount: 1000,
        annualInterestRatePercent: 0,
        startDate: "2026-01-01",
        termMonths: 2,
        residualValue: 0,
        liabilityAccountId: liabilityAccA,
        cashAccountId: bankAccA,
        dryRun: false,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(usdLoan.success).toBe(true);
    if (!usdLoan.success || !usdLoan.data.id) {
      return;
    }

    // Without exchange rate -> VALIDATION_ERROR (USD facility in EUR company)
    const missingFx = await DebtPostInstalmentRepository.postInstalment(
      {
        facilityId: usdLoan.data.id,
        companyId: companyA,
        instalmentNumber: 1,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(missingFx.success).toBe(false);
    if (!missingFx.success) {
      expect(missingFx.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // With exchange rate -> balanced 2-leg entry (no 0-interest leg)
    const postedUsd = await DebtPostInstalmentRepository.postInstalment(
      {
        facilityId: usdLoan.data.id,
        companyId: companyA,
        instalmentNumber: 1,
        exchangeRate: 0.92,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(postedUsd.success).toBe(true);
    if (!postedUsd.success) {
      return;
    }

    const usdLines = await testDb
      .select()
      .from(journalEntryLines)
      .where(
        eq(journalEntryLines.journalEntryId, postedUsd.data.journalEntryId),
      )
      .orderBy(asc(journalEntryLines.sortOrder));
    expect(usdLines).toHaveLength(2);
    expect(usdLines[0]?.type).toBe(LineType.DEBIT);
    expect(usdLines[0]?.amount).toBe(500);
    expect(usdLines[0]?.functionalAmount).toBe(460);
    expect(usdLines[1]?.type).toBe(LineType.CREDIT);
    expect(usdLines[1]?.amount).toBe(500);
    expect(usdLines[1]?.functionalAmount).toBe(460);

    // List must separate EUR and USD totals strictly
    const listed = await DebtListRepository.list(
      { companyId: companyA },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(listed.success).toBe(true);
    if (!listed.success) {
      return;
    }
    expect(listed.data.canWrite).toBe(false);
    const currencies = listed.data.currencyTotals.map((ct) => ct.currency);
    expect(currencies).toEqual(["EUR", "USD"]);

    const usdBucket = listed.data.currencyTotals.find(
      (ct) => ct.currency === "USD",
    );
    expect(usdBucket?.remainingPrincipal).toBe("500.00");
    expect(usdBucket?.remainingInterest).toBe("0.00");
    expect(
      parseDecimalStringToCents(usdBucket?.totalScheduledOutflow ?? "0"),
    ).toBe(50_000);

    const listedLoan = listed.data.facilities.find(
      ({ currency }) => currency === "USD",
    );
    const record = await DebtFacilityRepository.get(
      listedLoan?.id ?? "",
      viewerA,
      logger,
      defaultLocale,
    );
    expect(record).toMatchObject({
      success: true,
      data: {
        canWrite: false,
        currency: "USD",
        remainingPrincipal: "500.00",
        postedCount: listedLoan?.postedCount,
      },
    });
    if (record.success) {
      expect(record.data.instalments.find(({ status }) => status === "SCHEDULED")?.dueDate).toBe(listedLoan?.nextDueDate ?? undefined);
    }
    const foreignRecord = await DebtFacilityRepository.get(
      listedLoan?.id ?? "",
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignRecord.success).toBe(false);
  });

  it("enforces VIEWER 403 on mutations and foreign company 403/404 isolation", async () => {
    // VIEWER cannot create
    const viewerCreate = await DebtCreateRepository.create(
      {
        companyId: companyA,
        facilityType: "BANK_LOAN",
        amortizationMethod: "ANNUITY",
        dayCountBasis: "30_360",
        name: "Unauthorized Loan",
        lenderName: "Bank",
        currency: "EUR",
        principalAmount: 1000,
        annualInterestRatePercent: 5,
        startDate: "2026-01-01",
        termMonths: 6,
        residualValue: 0,
        dryRun: false,
      },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerCreate.success).toBe(false);
    if (!viewerCreate.success) {
      expect(viewerCreate.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Foreign company user cannot list companyA
    const foreignList = await DebtListRepository.list(
      { companyId: companyA },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignList.success).toBe(false);
    if (!foreignList.success) {
      expect(foreignList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Foreign company user cannot create in companyA
    const foreignCreate = await DebtCreateRepository.create(
      {
        companyId: companyA,
        facilityType: "BANK_LOAN",
        amortizationMethod: "ANNUITY",
        dayCountBasis: "30_360",
        name: "Cross Tenant Loan",
        lenderName: "Bank",
        currency: "EUR",
        principalAmount: 1000,
        annualInterestRatePercent: 5,
        startDate: "2026-01-01",
        termMonths: 6,
        residualValue: 0,
        dryRun: false,
      },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignCreate.success).toBe(false);
    if (!foreignCreate.success) {
      expect(foreignCreate.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Foreign company accountant cannot post a companyA facility even when passing companyB as companyId
    const [facilityA] = await testDb
      .select()
      .from(treasuryDebtFacilities)
      .where(eq(treasuryDebtFacilities.companyId, companyA));
    expect(facilityA).toBeDefined();
    if (!facilityA) {
      return;
    }

    const viewerPost = await DebtPostInstalmentRepository.postInstalment(
      {
        facilityId: facilityA.id,
        companyId: companyA,
        instalmentNumber: 1,
      },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerPost.success).toBe(false);
    if (!viewerPost.success) {
      expect(viewerPost.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const crossCompanyPost = await DebtPostInstalmentRepository.postInstalment(
      {
        facilityId: facilityA.id,
        companyId: companyB,
        instalmentNumber: 1,
      },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(crossCompanyPost.success).toBe(false);
    if (!crossCompanyPost.success) {
      expect(crossCompanyPost.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }

    // Inactive company is rejected
    const inactiveCreate = await DebtCreateRepository.create(
      {
        companyId: inactiveCompany,
        facilityType: "BANK_LOAN",
        amortizationMethod: "ANNUITY",
        dayCountBasis: "30_360",
        name: "Dormant Loan",
        lenderName: "Bank",
        currency: "EUR",
        principalAmount: 1000,
        annualInterestRatePercent: 5,
        startDate: "2026-01-01",
        termMonths: 6,
        residualValue: 0,
        dryRun: false,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(inactiveCreate.success).toBe(false);
    if (!inactiveCreate.success) {
      expect(inactiveCreate.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
  });
});
