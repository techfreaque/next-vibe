/**
 * Unit + Isolated PGlite DB Integration Tests for Accruals, Deferrals & Recurring Schedules
 * (Cent-Exact Splitting, Schedule Creation, 3-Month Progression, Concurrent Double-Run
 * Idempotency, Closed-Period Refusal Without Partial Writes, Opt-In autoPost Safety,
 * Cron Task Registration & Multi-Company Isolation).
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
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { CompanyMemberRole } from "@/companies/enum";

import { journalEntries, journalEntryLines } from "../../db";
import { JournalEntryStatus, LineType, PeriodStatus } from "../../enum";
import { journalAccrualInstallments, journalAccrualSchedules } from "./db";
import {
  buildInstallmentPlan,
  endOfMonthDate,
  formatCents,
  splitAmountIntoInstallments,
} from "./math";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let AccrualsCreateRepository: (typeof import("./create/repository"))["AccrualsCreateRepository"];
let AccrualsListRepository: (typeof import("./list/repository"))["AccrualsListRepository"];
let AccrualScheduleRepository: (typeof import("./[scheduleId]/repository"))["AccrualScheduleRepository"];
let AccrualsRunRepository: (typeof import("./run/repository"))["AccrualsRunRepository"];
let accrualCronTasks: (typeof import("./run/task"))["tasks"];

const logger = createEndpointLogger(false, defaultLocale);

const companyA = crypto.randomUUID();
const companyB = crypto.randomUUID();
const inactiveCompany = crypto.randomUUID();

const accountantA = crypto.randomUUID();
const viewerA = crypto.randomUUID();
const accountantB = crypto.randomUUID();

const expenseAccA = crypto.randomUUID();
const prepaidAccA = crypto.randomUUID();
const deferredRevAccA = crypto.randomUUID();
const revenueAccA = crypto.randomUUID();
const expenseAccB = crypto.randomUUID();
const prepaidAccB = crypto.randomUUID();
const expenseAccInactive = crypto.randomUUID();
const prepaidAccInactive = crypto.randomUUID();

const periodJanA = crypto.randomUUID();
const periodFebA = crypto.randomUUID();
const periodMarA = crypto.randomUUID();
const periodAprClosedA = crypto.randomUUID();
const periodJanB = crypto.randomUUID();
const periodJanInactive = crypto.randomUUID();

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
      type text NOT NULL DEFAULT 'EXPENSE',
      subtype text NOT NULL DEFAULT 'OPEX',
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
    CREATE TABLE IF NOT EXISTS journal_accrual_schedules (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE restrict,
      schedule_number text NOT NULL,
      kind text NOT NULL,
      name text NOT NULL,
      description text NOT NULL,
      evidence_reference text NOT NULL,
      debit_account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE restrict,
      credit_account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE restrict,
      currency text NOT NULL,
      total_amount numeric(14,2) NOT NULL,
      start_month text NOT NULL,
      installment_count integer NOT NULL,
      auto_post boolean NOT NULL DEFAULT false,
      status text NOT NULL DEFAULT 'ACTIVE',
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE restrict,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_journal_accrual_schedules_company_number
      ON journal_accrual_schedules (company_id, schedule_number);
    CREATE TABLE IF NOT EXISTS journal_accrual_installments (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      schedule_id uuid NOT NULL REFERENCES journal_accrual_schedules(id) ON DELETE cascade,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE restrict,
      installment_index integer NOT NULL,
      period_month text NOT NULL,
      posting_date date NOT NULL,
      amount numeric(14,2) NOT NULL,
      status text NOT NULL DEFAULT 'PENDING',
      journal_entry_id uuid REFERENCES journal_entries(id) ON DELETE restrict,
      last_error text,
      posted_by_user_id uuid REFERENCES users(id) ON DELETE set null,
      posted_at timestamp,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_journal_accrual_installments_schedule_index
      ON journal_accrual_installments (schedule_id, installment_index);
  `);

  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2), ($3)`, [
    accountantA,
    viewerA,
    accountantB,
  ]);
  await pg.query(
    `INSERT INTO companies (id, name, currency, country, is_active) VALUES
      ($1, 'Alpha Corp SK', 'EUR', 'SK', true),
      ($2, 'Beta GmbH DE', 'EUR', 'DE', true),
      ($3, 'Dormant Co AT', 'EUR', 'AT', false)`,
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
      ($1, $9, '548', 'Insurance expense', true, true),
      ($2, $9, '381', 'Prepaid expenses', true, true),
      ($3, $9, '384', 'Deferred revenue', true, true),
      ($4, $9, '602', 'Service revenue', true, true),
      ($5, $10, '4360', 'Insurance DE', true, true),
      ($6, $10, '0980', 'ARAP DE', true, true),
      ($7, $11, '7700', 'Insurance AT', true, true),
      ($8, $11, '2900', 'ARA AT', true, true)`,
    [
      expenseAccA,
      prepaidAccA,
      deferredRevAccA,
      revenueAccA,
      expenseAccB,
      prepaidAccB,
      expenseAccInactive,
      prepaidAccInactive,
      companyA,
      companyB,
      inactiveCompany,
    ],
  );
  await pg.query(
    `INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ($1, $7, 'Jan 2026', '2026-01-01T00:00:00.000Z', '2026-01-31T23:59:59.000Z', $10),
      ($2, $7, 'Feb 2026', '2026-02-01T00:00:00.000Z', '2026-02-28T23:59:59.000Z', $10),
      ($3, $7, 'Mar 2026', '2026-03-01T00:00:00.000Z', '2026-03-31T23:59:59.000Z', $10),
      ($4, $7, 'Apr 2026 (Closed)', '2026-04-01T00:00:00.000Z', '2026-04-30T23:59:59.000Z', $11),
      ($5, $8, 'Jan 2026 B', '2026-01-01T00:00:00.000Z', '2026-01-31T23:59:59.000Z', $10),
      ($6, $9, 'Jan 2026 Inactive', '2026-01-01T00:00:00.000Z', '2026-01-31T23:59:59.000Z', $10)`,
    [
      periodJanA,
      periodFebA,
      periodMarA,
      periodAprClosedA,
      periodJanB,
      periodJanInactive,
      companyA,
      companyB,
      inactiveCompany,
      PeriodStatus.OPEN,
      PeriodStatus.CLOSED,
    ],
  );

  ({ AccrualsCreateRepository } = await import("./create/repository"));
  ({ AccrualsListRepository } = await import("./list/repository"));
  ({ AccrualScheduleRepository } = await import("./[scheduleId]/repository"));
  ({ AccrualsRunRepository } = await import("./run/repository"));
  ({ tasks: accrualCronTasks } = await import("./run/task"));
});

afterAll(async () => {
  await pg.close();
});

describe("Accrual deterministic cent-exact math", () => {
  it("splits 100.00 across 3 months as 33.33, 33.33, 33.34 with remainder on final period", () => {
    const split = splitAmountIntoInstallments(10_000, 3);
    expect(split).toEqual([3333, 3333, 3334]);
    expect(split?.map(formatCents)).toEqual(["33.33", "33.33", "33.34"]);
    expect(split?.reduce((a, b) => a + b, 0)).toBe(10_000);

    const plan = buildInstallmentPlan({
      totalAmount: 100,
      startMonth: "2026-01",
      installmentCount: 3,
    });
    expect(plan).toHaveLength(3);
    expect(plan?.map((p) => p.amount)).toEqual(["33.33", "33.33", "33.34"]);
    expect(plan?.map((p) => p.postingDate)).toEqual([
      "2026-01-31",
      "2026-02-28",
      "2026-03-31",
    ]);
  });

  it("handles leap-year February, prime splits, and rejects invalid bounds", () => {
    expect(endOfMonthDate("2028-02")).toBe("2028-02-29");
    expect(endOfMonthDate("2026-02")).toBe("2026-02-28");

    const seven = splitAmountIntoInstallments(10_000, 7);
    expect(seven).toHaveLength(7);
    expect(seven?.reduce((a, b) => a + b, 0)).toBe(10_000);
    expect(seven?.[6]).toBeGreaterThan(seven?.[0] ?? 0);

    expect(splitAmountIntoInstallments(2, 3)).toBeNull();
    expect(splitAmountIntoInstallments(10_000, 0)).toBeNull();
    expect(splitAmountIntoInstallments(10_000, 121)).toBeNull();
  });
});

describe("Accruals schedules lifecycle, idempotency, closed period & opt-in cron", () => {
  let schedule3MonthId = "";

  it("creates a 3-month prepaid schedule atomically with autoPost=false default", async () => {
    const res = await AccrualsCreateRepository.create(
      {
        companyId: companyA,
        kind: "PREPAID_EXPENSE",
        name: "Q1 Insurance Release",
        description: "Amortize Q1 prepaid insurance",
        evidenceReference: "POL-2026-Q1",
        debitAccountId: expenseAccA,
        creditAccountId: prepaidAccA,
        totalAmount: 100,
        startMonth: "2026-01",
        installmentCount: 3,
        autoPost: false,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(res.success).toBe(true);
    if (!res.success) {
      return;
    }
    schedule3MonthId = res.data.id;
    expect(res.data.scheduleNumber).toBe("ACC-2026-0001");
    expect(res.data.autoPostOut).toBe(false);
    expect(res.data.status).toBe("ACTIVE");
    expect(res.data.installments.map((i) => i.amount)).toEqual([
      "33.33",
      "33.33",
      "33.34",
    ]);
  });

  it("progresses due postings month-by-month across 3 months and completes the schedule", async () => {
    // Dry run for January does NOT write any journal entries
    const dryJan = await AccrualsRunRepository.runDue({
      userId: accountantA,
      userRoles: [UserRole.CUSTOMER],
      platform: Platform.NEXT_API,
      data: {
        companyId: companyA,
        scheduleId: schedule3MonthId,
        asOfMonth: "2026-01",
        dryRun: true,
      },
      logger,
      locale: defaultLocale,
    });
    expect(dryJan.success).toBe(true);
    if (dryJan.success) {
      expect(dryJan.data.preview).toBe(true);
      expect(dryJan.data.previewCount).toBe(1);
      expect(dryJan.data.postedCount).toBe(0);
    }

    // Real run for January
    const runJan = await AccrualsRunRepository.runDue({
      userId: accountantA,
      userRoles: [UserRole.CUSTOMER],
      platform: Platform.NEXT_API,
      data: {
        companyId: companyA,
        scheduleId: schedule3MonthId,
        asOfMonth: "2026-01",
        dryRun: false,
      },
      logger,
      locale: defaultLocale,
    });
    expect(runJan.success).toBe(true);
    if (runJan.success) {
      expect(runJan.data.postedCount).toBe(1);
      expect(runJan.data.completedScheduleCount).toBe(0);
      expect(runJan.data.items[0]?.amount).toBe("33.33");
      expect(runJan.data.items[0]?.journalEntryId).toBeTruthy();
    }

    // Real run for February
    const runFeb = await AccrualsRunRepository.runDue({
      userId: accountantA,
      userRoles: [UserRole.CUSTOMER],
      platform: Platform.NEXT_API,
      data: {
        companyId: companyA,
        scheduleId: schedule3MonthId,
        asOfMonth: "2026-02",
        dryRun: false,
      },
      logger,
      locale: defaultLocale,
    });
    expect(runFeb.success).toBe(true);
    if (runFeb.success) {
      expect(runFeb.data.postedCount).toBe(1);
      expect(runFeb.data.completedScheduleCount).toBe(0);
      expect(runFeb.data.items[0]?.amount).toBe("33.33");
    }

    // Real run for March -> posts final 33.34 and completes schedule!
    const runMar = await AccrualsRunRepository.runDue({
      userId: accountantA,
      userRoles: [UserRole.CUSTOMER],
      platform: Platform.NEXT_API,
      data: {
        companyId: companyA,
        scheduleId: schedule3MonthId,
        asOfMonth: "2026-03",
        dryRun: false,
      },
      logger,
      locale: defaultLocale,
    });
    expect(runMar.success).toBe(true);
    if (runMar.success) {
      expect(runMar.data.postedCount).toBe(1);
      expect(runMar.data.completedScheduleCount).toBe(1);
      expect(runMar.data.items[0]?.amount).toBe("33.34");
    }

    const [sched] = await testDb
      .select()
      .from(journalAccrualSchedules)
      .where(eq(journalAccrualSchedules.id, schedule3MonthId));
    expect(sched?.status).toBe("COMPLETED");

    const insts = await testDb
      .select()
      .from(journalAccrualInstallments)
      .where(eq(journalAccrualInstallments.scheduleId, schedule3MonthId))
      .orderBy(asc(journalAccrualInstallments.installmentIndex));
    expect(insts.every((i) => i.status === "POSTED" && i.journalEntryId)).toBe(
      true,
    );

    const entryIds = insts
      .map((i) => i.journalEntryId)
      .filter((id): id is string => Boolean(id));
    expect(new Set(entryIds).size).toBe(3);

    let totalDebitCents = 0;
    let totalCreditCents = 0;
    for (const entryId of entryIds) {
      const [je] = await testDb
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, entryId));
      expect(je?.status).toBe(JournalEntryStatus.POSTED);
      const lines = await testDb
        .select()
        .from(journalEntryLines)
        .where(eq(journalEntryLines.journalEntryId, entryId));
      expect(lines).toHaveLength(2);
      for (const l of lines) {
        if (l.type === LineType.DEBIT) {
          totalDebitCents += Math.round(Number(l.amount) * 100);
        } else {
          totalCreditCents += Math.round(Number(l.amount) * 100);
        }
      }
    }
    expect(totalDebitCents).toBe(10_000);
    expect(totalCreditCents).toBe(10_000);
  });

  it("guarantees concurrent double-run idempotency with exactly 1 GL entry per installment", async () => {
    const created = await AccrualsCreateRepository.create(
      {
        companyId: companyA,
        kind: "DEFERRED_REVENUE",
        name: "Concurrent SaaS Recognition",
        description: "Monthly deferred revenue recognition",
        evidenceReference: "SUB-2026-CONC",
        debitAccountId: deferredRevAccA,
        creditAccountId: revenueAccA,
        totalAmount: 240,
        startMonth: "2026-01",
        installmentCount: 2,
        autoPost: false,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }

    const [run1, run2] = await Promise.all([
      AccrualsRunRepository.runDue({
        userId: accountantA,
        userRoles: [UserRole.CUSTOMER],
        platform: Platform.NEXT_API,
        data: {
          companyId: companyA,
          scheduleId: created.data.id,
          asOfMonth: "2026-02",
          dryRun: false,
        },
        logger,
        locale: defaultLocale,
      }),
      AccrualsRunRepository.runDue({
        userId: accountantA,
        userRoles: [UserRole.CUSTOMER],
        platform: Platform.NEXT_API,
        data: {
          companyId: companyA,
          scheduleId: created.data.id,
          asOfMonth: "2026-02",
          dryRun: false,
        },
        logger,
        locale: defaultLocale,
      }),
    ]);

    expect(run1.success).toBe(true);
    expect(run2.success).toBe(true);
    const totalPosted =
      (run1.success ? run1.data.postedCount : 0) +
      (run2.success ? run2.data.postedCount : 0);
    expect(totalPosted).toBe(2);

    const insts = await testDb
      .select()
      .from(journalAccrualInstallments)
      .where(eq(journalAccrualInstallments.scheduleId, created.data.id));
    expect(insts).toHaveLength(2);
    expect(insts.every((i) => i.status === "POSTED")).toBe(true);
    for (const inst of insts) {
      const linkedEntries = await testDb
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.sourceId, inst.id));
      expect(linkedEntries).toHaveLength(1);
    }
  });

  it("records lastError on closed-period installments without partial writes or crashing the batch", async () => {
    const created = await AccrualsCreateRepository.create(
      {
        companyId: companyA,
        kind: "ACCRUED_EXPENSE",
        name: "Mar-Apr Accrual Crossing Closed Period",
        description: "Accrual crossing open March into closed April",
        evidenceReference: "ACC-CROSS-04",
        debitAccountId: expenseAccA,
        creditAccountId: prepaidAccA,
        totalAmount: 200,
        startMonth: "2026-03",
        installmentCount: 2,
        autoPost: false,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }

    const res = await AccrualsRunRepository.runDue({
      userId: accountantA,
      userRoles: [UserRole.CUSTOMER],
      platform: Platform.NEXT_API,
      data: {
        companyId: companyA,
        scheduleId: created.data.id,
        asOfMonth: "2026-04",
        dryRun: false,
      },
      logger,
      locale: defaultLocale,
    });
    expect(res.success).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.postedCount).toBe(1);
    expect(res.data.failedCount).toBe(1);

    const insts = await testDb
      .select()
      .from(journalAccrualInstallments)
      .where(eq(journalAccrualInstallments.scheduleId, created.data.id))
      .orderBy(asc(journalAccrualInstallments.installmentIndex));
    expect(insts[0]?.status).toBe("POSTED");
    expect(insts[0]?.journalEntryId).toBeTruthy();
    expect(insts[1]?.status).toBe("PENDING");
    expect(insts[1]?.journalEntryId).toBeNull();
    expect(insts[1]?.lastError).toBeTruthy();
  });

  it("enforces autoPost opt-in safety on global cron and registers journal-accruals-runner task", async () => {
    // Verify cron task definition
    expect(accrualCronTasks).toHaveLength(1);
    const cronTask = accrualCronTasks[0];
    expect(cronTask?.type).toBe("cron");
    if (cronTask?.type === "cron") {
      expect(cronTask.id).toBe("journal-accruals-runner");
      expect(cronTask.schedule).toBe("43 6 * * *");
      expect(cronTask.taskInput).toEqual({ dryRun: false });
    }

    // Create one opt-in schedule (autoPost: true) in Company B and one opt-out (autoPost: false) in Company B
    const optIn = await AccrualsCreateRepository.create(
      {
        companyId: companyB,
        kind: "RECURRING",
        name: "AutoPost Monthly Hosting",
        description: "Opt-in recurring entry",
        evidenceReference: "HOST-AUTO-1",
        debitAccountId: expenseAccB,
        creditAccountId: prepaidAccB,
        totalAmount: 150,
        startMonth: "2026-01",
        installmentCount: 1,
        autoPost: true,
      },
      accountantB,
      logger,
      defaultLocale,
    );
    const optOut = await AccrualsCreateRepository.create(
      {
        companyId: companyB,
        kind: "RECURRING",
        name: "Manual-Only Monthly Hosting",
        description: "Opt-out recurring entry",
        evidenceReference: "HOST-MANUAL-1",
        debitAccountId: expenseAccB,
        creditAccountId: prepaidAccB,
        totalAmount: 90,
        startMonth: "2026-01",
        installmentCount: 1,
        autoPost: false,
      },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(optIn.success).toBe(true);
    expect(optOut.success).toBe(true);
    if (!optIn.success || !optOut.success) {
      return;
    }

    // Seed an autoPost=true schedule directly on the inactive company to ensure cron ignores inactive companies
    const inactiveScheduleId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO journal_accrual_schedules (
        id, company_id, schedule_number, kind, name, description, evidence_reference,
        debit_account_id, credit_account_id, currency, total_amount, start_month,
        installment_count, auto_post, status, created_by_user_id
      ) VALUES (
        $1, $2, 'ACC-2026-9999', 'RECURRING', 'Inactive Co Auto', 'Should skip', 'INACT-1',
        $3, $4, 'EUR', '50.00', '2026-01', 1, true, 'ACTIVE', $5
      )`,
      [
        inactiveScheduleId,
        inactiveCompany,
        expenseAccInactive,
        prepaidAccInactive,
        accountantA,
      ],
    );
    await pg.query(
      `INSERT INTO journal_accrual_installments (
        schedule_id, company_id, installment_index, period_month, posting_date, amount, status
      ) VALUES ($1, $2, 1, '2026-01', '2026-01-31', '50.00', 'PENDING')`,
      [inactiveScheduleId, inactiveCompany],
    );

    const cronRes = await AccrualsRunRepository.runDue({
      platform: Platform.CRON,
      data: { asOfMonth: "2026-01", dryRun: false },
      logger,
      locale: defaultLocale,
    });
    expect(cronRes.success).toBe(true);
    if (!cronRes.success) {
      return;
    }
    expect(cronRes.data.postedCount).toBe(1);
    expect(cronRes.data.items.map((i) => i.scheduleId)).toEqual([
      optIn.data.id,
    ]);

    // Verify optOut and inactiveCompany installments remain PENDING
    const [optOutInst] = await testDb
      .select()
      .from(journalAccrualInstallments)
      .where(eq(journalAccrualInstallments.scheduleId, optOut.data.id));
    expect(optOutInst?.status).toBe("PENDING");

    const [inactiveInst] = await testDb
      .select()
      .from(journalAccrualInstallments)
      .where(eq(journalAccrualInstallments.scheduleId, inactiveScheduleId));
    expect(inactiveInst?.status).toBe("PENDING");
  });

  it("enforces multi-company and role isolation on list, create, and run", async () => {
    const foreignList = await AccrualsListRepository.list(
      { companyId: companyA },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignList.success).toBe(false);
    if (!foreignList.success) {
      expect(foreignList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const viewerCreate = await AccrualsCreateRepository.create(
      {
        companyId: companyA,
        kind: "RECURRING",
        name: "Viewer Forbidden",
        description: "Should fail",
        evidenceReference: "VIEW-1",
        debitAccountId: expenseAccA,
        creditAccountId: prepaidAccA,
        totalAmount: 100,
        startMonth: "2026-01",
        installmentCount: 2,
        autoPost: false,
      },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerCreate.success).toBe(false);
    if (!viewerCreate.success) {
      expect(viewerCreate.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const nonAdminGlobalRun = await AccrualsRunRepository.runDue({
      userId: accountantA,
      userRoles: [UserRole.CUSTOMER],
      platform: Platform.NEXT_API,
      data: { asOfMonth: "2026-01", dryRun: true },
      logger,
      locale: defaultLocale,
    });
    expect(nonAdminGlobalRun.success).toBe(false);
    if (!nonAdminGlobalRun.success) {
      expect(nonAdminGlobalRun.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const viewerList = await AccrualsListRepository.list(
      { companyId: companyA },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerList.success).toBe(true);
    if (viewerList.success) {
      expect(viewerList.data.canWrite).toBe(false);
      expect(viewerList.data.schedules.length).toBeGreaterThanOrEqual(1);
      const row = viewerList.data.schedules[0];
      if (!row) {
        return;
      }
      const record = await AccrualScheduleRepository.get(
        row.id,
        viewerA,
        logger,
        defaultLocale,
      );
      expect(record.success).toBe(true);
      if (record.success) {
        expect(record.data.canWrite).toBe(false);
        expect(record.data.installments).toHaveLength(row.installmentCount);
        expect(record.data.postedCount).toBe(row.postedCount);
        expect(record.data.remainingAmount).toBe(row.remainingAmount);
      }
      const foreignRecord = await AccrualScheduleRepository.get(
        row.id,
        accountantB,
        logger,
        defaultLocale,
      );
      expect(foreignRecord.success).toBe(false);
      if (!foreignRecord.success) {
        expect(foreignRecord.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
      }
    }
  });
});
