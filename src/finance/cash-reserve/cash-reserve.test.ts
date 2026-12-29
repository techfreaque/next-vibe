import { applyTestMigrationStatements } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Minimum cash reserve (r154): the pure reserve walk, and the report on
 * isolated PGlite with the real migration SQL for cash_reserve_policies:
 * bank balance from the ledger, running costs from the month series (COGS
 * excluded), planned bill payments, receivables due and the saved policy.
 * The payment plan itself has its own DB test; here its rows are fixed.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { LEDGER_TEST_TABLES_SQL } from "@/inventory/stock/ledger-test-schema";
import { PlanStatus } from "@/payment/bill/payment-plan/enum";
import { InvoiceStatus } from "@/payment/enum";

import { ReserveState } from "./enum";
import { averageMonthlyCents, computeCashReserve } from "./model";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

function day(offset: number): string {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

/** First day of the month `back` months before the current one. */
function monthDay(back: number, dayOfMonth: number): string {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, dayOfMonth),
  )
    .toISOString()
    .slice(0, 10);
}

const planRows = [
  {
    currency: "EUR",
    status: PlanStatus.PLANNED,
    plannedDate: day(5),
    plannedCents: 300_000,
  },
  {
    currency: "EUR",
    status: PlanStatus.HELD,
    plannedDate: day(6),
    plannedCents: 50_000,
  },
  {
    currency: "USD",
    status: PlanStatus.PLANNED,
    plannedDate: day(7),
    plannedCents: 10_000,
  },
  {
    currency: "EUR",
    status: PlanStatus.PLANNED,
    plannedDate: day(90),
    plannedCents: 999_999,
  },
];
mock.module("@/payment/bill/payment-plan/shared/load-plan", () => ({
  loadPaymentPlan: async () => planRows,
}));

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;
const company = crypto.randomUUID();
const accountant = crypto.randomUUID();
const viewer = crypto.randomUUID();
const bank = crypto.randomUUID();
const equity = crypto.randomUUID();
const opex = crypto.randomUUID();
const cogs = crypto.randomUUID();
const payable = crypto.randomUUID();

const policy = {
  reserveMonths: 2,
  minimumCents: 0,
  horizonDays: 30,
  outflowBufferPercent: 10,
  receivablesPercent: 50,
};

describe("reserve walk, pure", () => {
  it("holds when the lowest point stays above the reserve", () => {
    const result = computeCashReserve({
      cashCents: 1_000_000,
      monthlyCostCents: 300_000,
      policy,
      outflows: [{ date: "2026-12-15", cents: 300_000 }],
      inflows: [],
      today: "2026-12-11",
    });
    expect(result.requiredCents).toBe(600_000);
    expect(result.bufferedOutflowCents).toBe(330_000);
    expect(result.lowestCents).toBe(670_000);
    expect(result.freeCashCents).toBe(70_000);
    expect(result.state).toBe("ok");
  });

  it("turns tight on the day the balance breaks the reserve", () => {
    const result = computeCashReserve({
      cashCents: 1_000_000,
      monthlyCostCents: 300_000,
      policy,
      outflows: [
        { date: "2026-12-15", cents: 300_000 },
        { date: "2026-12-20", cents: 100_000 },
      ],
      inflows: [{ date: "2026-12-30", cents: 200_000 }],
      today: "2026-12-11",
    });
    expect(result.state).toBe("tight");
    expect(result.breachDate).toBe("2026-12-20");
    expect(result.lowestCents).toBe(560_000);
    expect(result.countedInflowCents).toBe(100_000);
    expect(result.projectedCents).toBe(660_000);
    expect(result.freeCashCents).toBe(0);
  });

  it("is short today when cash is under the floor; overdue flows land today", () => {
    const result = computeCashReserve({
      cashCents: 100_000,
      monthlyCostCents: 0,
      policy: { ...policy, minimumCents: 200_000 },
      outflows: [{ date: "2026-11-01", cents: 10_000 }],
      inflows: [],
      today: "2026-12-11",
    });
    expect(result.state).toBe("short");
    expect(result.breachDate).toBe("2026-12-11");
    expect(result.days[0]?.date).toBe("2026-12-11");
    expect(averageMonthlyCents([100, 200, 0])).toBe(100);
  });
});

async function runPolicyMigration(): Promise<void> {
  await applyTestMigrationStatements(
    pg,
    "20261211173519_landed_costs_direct_debit_cash_reserve_ratios",
    (statement) => statement.includes("cash_reserve_policies"),
  );
}

async function book(
  date: string,
  debit: string,
  credit: string,
  amount: number,
): Promise<void> {
  const entry = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, entry_number, date, description, status)
     VALUES ($1, $2, $3, $4::timestamp, 'Fixture', $5)`,
    [
      entry,
      company,
      `JE-${entry.slice(0, 6)}`,
      date,
      JournalEntryStatus.POSTED,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency)
     VALUES ($1, $2, $4, $5, 'EUR'), ($1, $3, $6, $5, 'EUR')`,
    [entry, debit, credit, LineType.DEBIT, amount, LineType.CREDIT],
  );
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (id uuid PRIMARY KEY, name text NOT NULL DEFAULT 'Co', currency text, country text, fiscal_year_start int NOT NULL DEFAULT 1, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    CREATE TABLE payment_invoices (id uuid PRIMARY KEY, company_id uuid, user_id uuid, invoice_number text,
      invoice_sequence_number int, amount numeric(10,2), currency text, status text, due_date timestamp, metadata jsonb);
    CREATE TABLE accounting_year_closings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      year_end date NOT NULL, postings jsonb NOT NULL DEFAULT '[]'::jsonb
    );
    ${LEDGER_TEST_TABLES_SQL}
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  await runPolicyMigration();

  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2)`, [
    accountant,
    viewer,
  ]);
  await pg.query(
    `INSERT INTO companies (id, currency, country) VALUES ($1, 'EUR', 'AT')`,
    [company],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES ($1, $2, $3, true), ($1, $4, $5, true)`,
    [
      company,
      accountant,
      CompanyMemberRole.ACCOUNTANT,
      viewer,
      CompanyMemberRole.VIEWER,
    ],
  );
  const accounts: Array<[string, string, string, string]> = [
    [bank, "1200", AccountType.ASSET, AccountSubtype.BANK],
    [equity, "2000", AccountType.EQUITY, AccountSubtype.SHARE_CAPITAL],
    [opex, "6000", AccountType.EXPENSE, AccountSubtype.OPEX],
    [cogs, "5000", AccountType.EXPENSE, AccountSubtype.COGS],
    [payable, "3300", AccountType.LIABILITY, AccountSubtype.ACCOUNTS_PAYABLE],
  ];
  for (const [id, code, type, subtype] of accounts) {
    await pg.query(
      `INSERT INTO account_nodes (id, company_id, code, type, subtype) VALUES ($1, $2, $3, $4, $5)`,
      [id, company, code, type, subtype],
    );
  }
  // 20,000 into the bank; 3,000 running costs in each of the last 3 full
  // months, paid from the bank; 9,000 of COGS that must not count.
  await book(monthDay(4, 2), bank, equity, 20_000);
  for (const back of [1, 2, 3]) {
    await book(monthDay(back, 10), opex, bank, 3000);
    await book(monthDay(back, 11), cogs, payable, 3000);
  }
  await pg.query(
    `INSERT INTO payment_invoices (id, company_id, invoice_number, amount, currency, status, invoice_date, due_date)
     VALUES ($1, $2, 'INV-1', 2000, 'EUR', $3, $4::date, $5::timestamp)`,
    [crypto.randomUUID(), company, InvoiceStatus.OPEN, day(-5), day(10)],
  );
});

afterAll(() => pg.close());

describe("cash reserve report", () => {
  it("uses the standard policy until one is saved", async () => {
    const { CashReserveRepository } = await import("./repository");
    const result = await CashReserveRepository.report(
      { companyId: company },
      viewer,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.policy.saved).toBe(false);
    expect(result.data.canManage).toBe(false);
    expect(result.data.cash).toBe("11000.00");
    expect(result.data.monthlyCosts).toBe("3000.00");
    // 1 month of running costs.
    expect(result.data.requiredReserve).toBe("3000.00");
    // Planned EUR in horizon: 3,000 (+10 % = 3,300); held and USD apart.
    expect(result.data.plannedPayments).toBe("3000.00");
    expect(result.data.plannedPaymentsBuffered).toBe("3300.00");
    expect(result.data.heldBills).toBe("500.00");
    expect(result.data.excludedCurrencies).toEqual(["USD"]);
    expect(result.data.receivablesDue).toBe("2000.00");
    expect(result.data.receivablesCounted).toBe("0.00");
    expect(result.data.state).toBe(ReserveState.OK);
    expect(result.data.freeCash).toBe("4700.00");
  });

  it("lets viewers read but only accountants save a policy", async () => {
    const { CashReservePolicyRepository } = await import("./policy/repository");
    const input = {
      companyId: company,
      reserveMonths: 3,
      minimumAmount: 1000,
      horizonDays: 30,
      outflowBufferPercent: 10,
      receivablesPercent: 50,
      averageMonths: 3,
    };
    const denied = await CashReservePolicyRepository.save(
      input,
      viewer,
      logger,
      locale,
    );
    expect(denied.success).toBe(false);
    const saved = await CashReservePolicyRepository.save(
      input,
      accountant,
      logger,
      locale,
    );
    expect(saved.success).toBe(true);
  });

  it("applies the saved policy: 3 months makes the plan break the reserve", async () => {
    const { CashReserveRepository } = await import("./repository");
    const result = await CashReserveRepository.report(
      { companyId: company },
      accountant,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.policy.saved).toBe(true);
    expect(result.data.canManage).toBe(true);
    expect(result.data.requiredReserve).toBe("9000.00");
    expect(result.data.receivablesCounted).toBe("1000.00");
    // 11,000 - 3,300 on day +5 = 7,700 < 9,000.
    expect(result.data.state).toBe(ReserveState.TIGHT);
    expect(result.data.breachDate).toBe(day(5));
    expect(result.data.lowestBalance).toBe("7700.00");
  });
});
