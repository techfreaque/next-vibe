import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { readTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Payroll import: pure parser/balance tests plus isolated PGlite DB tests for
 * import, account mapping, GL posting (asserting the journal rows), idempotent
 * replay, unbalanced refusal, closed period, reversal and company isolation.
 */

import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountType,
  JournalEntryStatus,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import { payrollImportBatches, payrollImportLines } from "./db";
import {
  applyPayrollCsvMapping,
  buildPayrollGlPreview,
  inspectPayrollCsv,
  parseMajorToCents,
  parsePayrollCsv,
  parsePayrollJson,
  payrollPaymentAmounts,
  SAMPLE_SYNTHETIC_PAYROLL_CSV,
} from "./parser";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let PayrollBatchRepository: (typeof import("./[batchId]/repository"))["PayrollBatchRepository"];
let PayrollPaymentsRepository: (typeof import("./[batchId]/payments/repository"))["PayrollPaymentsRepository"];
let PayrollImportRepository: (typeof import("./import/repository"))["PayrollImportRepository"];
let PayrollImportListRepository: (typeof import("./list/repository"))["PayrollImportListRepository"];
let PayrollPostRepository: (typeof import("./[batchId]/post/repository"))["PayrollPostRepository"];

const logger = createEndpointLogger(false, defaultLocale);

const companyA = crypto.randomUUID();
const companyB = crypto.randomUUID();
const accountantA = crypto.randomUUID();
const viewerA = crypto.randomUUID();
const accountantB = crypto.randomUUID();

const acc = {
  wages: crypto.randomUUID(),
  social: crypto.randomUUID(),
  employees: crypto.randomUUID(),
  tax: crypto.randomUUID(),
  funds: crypto.randomUUID(),
  other: crypto.randomUUID(),
  foreignB: crypto.randomUUID(),
};
const periodFebOpen = crypto.randomUUID();
const periodMarClosed = crypto.randomUUID();

const BALANCED_CSV = SAMPLE_SYNTHETIC_PAYROLL_CSV;
// EMP-002 net is 1 cent short of gross minus deductions.
const UNBALANCED_CSV = [
  "employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
  "EMP-001,CC-ENG,3000.00,756.00,300.00,282.00,120.00,418.00,0.00,2180.00",
  "EMP-002,CC-OPS,2500.00,630.00,250.00,235.00,100.00,315.00,50.00,1799.99",
].join("\n");

const mappingInput = {
  companyId: companyA,
  grossWageExpenseAccountId: acc.wages,
  employerSocialExpenseAccountId: acc.social,
  employerHealthExpenseAccountId: acc.social,
  netWagesPayableAccountId: acc.employees,
  incomeTaxPayableAccountId: acc.tax,
  socialFundPayableAccountId: acc.funds,
  healthFundPayableAccountId: acc.funds,
  otherDeductionsPayableAccountId: acc.other,
};

function payrollMigrationSql(): string {
  return readTestMigrations()
    .filter((migration) => migration.includes('CREATE TABLE "payroll_'))
    .flatMap((migration) => migration.split("--> statement-breakpoint"))
    .filter((statement) => statement.includes("payroll_"))
    .join(";\n");
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (
      id uuid PRIMARY KEY,
      name text NOT NULL DEFAULT 'Fixture Co',
      currency text,
      country text,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE company_members (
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
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      code text NOT NULL,
      name text NOT NULL,
      type text NOT NULL,
      subtype text NOT NULL DEFAULT 'OTHER',
      sort_order integer NOT NULL DEFAULT 0,
      is_active boolean NOT NULL DEFAULT true,
      is_postable boolean NOT NULL DEFAULT true
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid NOT NULL REFERENCES accounting_periods(id),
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
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id) ON DELETE cascade,
      account_id uuid NOT NULL REFERENCES account_nodes(id),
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
    CREATE TABLE bank_statement_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      matched_journal_line_id uuid,
      booked_date date,
      counterparty text,
      description text,
      amount numeric(14,4),
      currency text
    );
    CREATE TABLE bank_statement_line_splits (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      journal_line_id uuid
    );
  `);
  ({ PayrollPaymentsRepository } = await import("./[batchId]/payments/repository"));
  await pg.exec(payrollMigrationSql());

  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2), ($3)`, [
    accountantA,
    viewerA,
    accountantB,
  ]);
  await pg.query(
    `INSERT INTO companies (id, name, currency, country) VALUES
      ($1, 'Alpha Payroll SK', 'EUR', 'SK'),
      ($2, 'Beta Payroll US', 'USD', 'US')`,
    [companyA, companyB],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role) VALUES
      ($1, $2, $3), ($1, $4, $5), ($6, $7, $3)`,
    [
      companyA,
      accountantA,
      CompanyMemberRole.ACCOUNTANT,
      viewerA,
      CompanyMemberRole.VIEWER,
      companyB,
      accountantB,
    ],
  );
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, code, name, type) VALUES
      ($1, $8, '521', 'Wages', $10),
      ($2, $8, '524', 'Statutory insurance', $10),
      ($3, $8, '331', 'Employees', $11),
      ($4, $8, '342', 'Other direct taxes', $11),
      ($5, $8, '336', 'Social and health insurance', $11),
      ($6, $8, '333', 'Other liabilities to employees', $11),
      ($7, $9, '5000', 'Wages B', $10)`,
    [
      acc.wages,
      acc.social,
      acc.employees,
      acc.tax,
      acc.funds,
      acc.other,
      acc.foreignB,
      companyA,
      companyB,
      AccountType.EXPENSE,
      AccountType.LIABILITY,
    ],
  );
  await pg.query(
    `INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ($1, $3, '2026-02', '2026-02-01', '2026-02-28 23:59:59', $4),
      ($2, $3, '2026-03', '2026-03-01', '2026-03-31 23:59:59', $5)`,
    [
      periodFebOpen,
      periodMarClosed,
      companyA,
      PeriodStatus.OPEN,
      PeriodStatus.CLOSED,
    ],
  );

  ({ PayrollBatchRepository } = await import("./[batchId]/repository"));
  ({ PayrollImportRepository } = await import("./import/repository"));
  ({ PayrollImportListRepository } = await import("./list/repository"));
  ({ PayrollPostRepository } = await import("./[batchId]/post/repository"));
});

afterAll(async () => {
  await pg.close();
});

describe("payroll parser", () => {
  it("keeps the name and staff number and uses absent deductions only after confirmation", () => {
    const file = [
      "Personalnummer;Name;Brutto;Netto;Lohnsteuer;Sozialversicherung Arbeitnehmer;Sozialversicherung Arbeitgeber",
      "AT831;Mira Muster;3000,00;1900,00;350,00;750,00;600,00",
    ].join("\n");
    expect(parsePayrollCsv(file)).toEqual({ ok: false, code: "INVALID_HEADER", lineNumber: 1 });
    const csv = inspectPayrollCsv(file);
    expect(csv).toBeDefined();
    if (!csv) {
      return;
    }
    const result = parsePayrollCsv(applyPayrollCsvMapping(csv, csv.fields));
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.data.lines).toMatchObject([
      { employeeRef: "Mira Muster (AT831)", grossCents: 300_000, employerSocialCents: 60_000, employerHealthCents: 0, netPayableCents: 190_000 },
    ]);
    expect(result.data.totals).toMatchObject({ isBalanced: true, totalEmployerCostCents: 360_000 });
  });

  it("parses the sample CSV into exact cents and balances it", () => {
    const outcome = parsePayrollCsv(BALANCED_CSV);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) {
      return;
    }
    const { totals, lines } = outcome.data;
    expect(lines).toHaveLength(2);
    expect(totals.totalGrossCents).toBe(550_000);
    expect(totals.totalNetPayableCents).toBe(398_000);
    expect(totals.totalDebitsCents).toBe(totals.totalCreditsCents);
    expect(totals.isBalanced).toBe(true);
    expect(totals.discrepancyCents).toBe(0);
  });

  it("maps reordered payroll exports with decimal commas and extra reference columns", () => {
    const csv = [
      "Auszahlungsbetrag;Notiz;Personalnummer;Gesamtbrutto;Sozialversicherung AG;Krankenversicherung AG;Sozialversicherung AN;Krankenversicherung AN;Lohnsteuer;Sonstige Abzüge",
      '2180,00;"Team; Berlin";EMP-001;3000,00;756,00;300,00;282,00;120,00;418,00;0,00',
    ].join("\n");
    expect(parsePayrollCsv(csv)).toMatchObject({
      ok: true,
      data: {
        lines: [
          {
            employeeRef: "EMP-001",
            costCentreCode: null,
            grossCents: 300_000,
            netPayableCents: 218_000,
          },
        ],
        totals: { isBalanced: true },
      },
    });
    expect(parsePayrollCsv(csv.replace("Notiz", "Nettolohn"))).toMatchObject({
      ok: false,
      code: "INVALID_HEADER",
    });
  });

  it("flags a one-cent line discrepancy", () => {
    const outcome = parsePayrollCsv(UNBALANCED_CSV);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) {
      return;
    }
    expect(outcome.data.totals.isBalanced).toBe(false);
    expect(outcome.data.lines[1]?.lineDiscrepancyCents).toBe(1);
  });

  it("rejects a wrong header, negatives and three decimals", () => {
    expect(parsePayrollCsv("a,b\n1,2")).toMatchObject({
      ok: false,
      code: "INVALID_HEADER",
    });
    expect(parseMajorToCents("-1.00")).toBeNull();
    expect(parseMajorToCents("1.005")).toBeNull();
    expect(parseMajorToCents("12.3")).toBe(1230);
  });

  it("parses JSON v1 to the same totals as the CSV", () => {
    const csv = parsePayrollCsv(BALANCED_CSV);
    const json = parsePayrollJson(
      JSON.stringify({
        version: 1,
        lines: [
          {
            employeeRef: "EMP-001",
            costCentreCode: "CC-ENG",
            gross: "3000.00",
            employerSocial: "756.00",
            employerHealth: "300.00",
            employeeSocial: "282.00",
            employeeHealth: "120.00",
            incomeTax: "418.00",
            otherDeductions: "0.00",
            netPayable: "2180.00",
          },
          {
            employeeRef: "EMP-002",
            costCentreCode: "CC-OPS",
            gross: "2500.00",
            employerSocial: "630.00",
            employerHealth: "250.00",
            employeeSocial: "235.00",
            employeeHealth: "100.00",
            incomeTax: "315.00",
            otherDeductions: "50.00",
            netPayable: "1800.00",
          },
        ],
      }),
    );
    expect(json.ok).toBe(true);
    if (!json.ok || !csv.ok) {
      return;
    }
    expect(json.data.totals).toEqual(csv.data.totals);
  });

  it("builds a balanced preview and needs the other deductions account", () => {
    const outcome = parsePayrollCsv(BALANCED_CSV);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) {
      return;
    }
    const preview = buildPayrollGlPreview({
      totals: outcome.data.totals,
      mapping: { ...mappingInput, otherDeductionsPayableAccountId: null },
    });
    expect(preview.missingOtherDeductionsAccount).toBe(true);
  });
});

describe("payroll import, posting and reversal (PGlite)", () => {
  let batchId = "";

  it("refuses a viewer and a member of another company", async () => {
    const viewer = await PayrollImportRepository.importBatch(
      viewerA,
      {
        companyId: companyA,
        sourceFormat: "CSV_STANDARD",
        payrollPeriod: "2026-01",
        payDate: "2026-02-10",
        rawPayload: BALANCED_CSV,
      },
      logger,
    );
    expect(viewer.success).toBe(false);
    const foreign = await PayrollImportRepository.importBatch(
      accountantB,
      {
        companyId: companyA,
        sourceFormat: "CSV_STANDARD",
        payrollPeriod: "2026-01",
        payDate: "2026-02-10",
        rawPayload: BALANCED_CSV,
      },
      logger,
    );
    expect(foreign.success).toBe(false);
  });

  it("imports a balanced CSV as RECONCILED and replays by idempotency key", async () => {
    const input = {
      companyId: companyA,
      sourceFormat: "CSV_STANDARD" as const,
      payrollPeriod: "2026-01",
      payDate: "2026-02-10",
      rawPayload: BALANCED_CSV,
      idempotencyKey: "import-2026-01",
    };
    const first = await PayrollImportRepository.importBatch(
      accountantA,
      input,
      logger,
    );
    expect(first.success).toBe(true);
    if (!first.success) {
      return;
    }
    expect(first.data.status).toBe("RECONCILED");
    expect(first.data.batchNumber).toBe("PAY-2026-01-001");
    expect(first.data.currencyResponse).toBe("EUR");
    batchId = first.data.id;

    const replay = await PayrollImportRepository.importBatch(
      accountantA,
      input,
      logger,
    );
    expect(replay.success).toBe(true);
    expect(replay.success && replay.data.id).toBe(batchId);
    expect(replay.success && replay.data.idempotentReplay).toBe(true);

    const lines = await testDb
      .select()
      .from(payrollImportLines)
      .where(eq(payrollImportLines.batchId, batchId));
    expect(lines).toHaveLength(2);
  });

  it("shows staff costs and amounts to transfer only within the right access scope", async () => {
    const statement = await PayrollBatchRepository.get(batchId, accountantA, logger, defaultLocale);
    expect(statement.success).toBe(true);
    if (!statement.success) {
      return;
    }
    const { people } = statement.data;
    expect(people).toEqual([
      { employeeRef: "Anna Berger (EMP-001)", employerCostCents: 405_600, netPayableCents: 218_000 },
      { employeeRef: "Robin Klein (EMP-002)", employerCostCents: 338_000, netPayableCents: 180_000 },
    ]);
    expect(payrollPaymentAmounts(statement.data)).toEqual({
      NET_WAGES_PAYABLE: 398_000,
      INCOME_TAX_PAYABLE: 73_300,
      SOCIAL_FUND_PAYABLE: 190_300,
      HEALTH_FUND_PAYABLE: 77_000,
      OTHER_DEDUCTIONS_PAYABLE: 5_000,
    });
    const viewer = await PayrollBatchRepository.get(batchId, viewerA, logger, defaultLocale);
    expect(viewer.success && viewer.data.people).toEqual([]);
    const outside = await PayrollBatchRepository.get(batchId, accountantB, logger, defaultLocale);
    expect(outside.success).toBe(false);
  });

  it("persists individual and bank payments, rejects duplicate or foreign links, and restores the balance on undo", async () => {
    const bankLineId = crypto.randomUUID();
    const wrongCompanyLine = crypto.randomUUID();
    await pg.query(
      `INSERT INTO bank_statement_lines (id, company_id, booked_date, amount, currency)
       VALUES ($1, $2, '2026-02-28', -1000, 'EUR'), ($3, $4, '2026-02-28', -1000, 'EUR')`,
      [bankLineId, companyA, wrongCompanyLine, companyB],
    );
    const partial = { paymentId: crypto.randomUUID(), recipient: "person:Anna Berger (EMP-001)", amountCents: 100_000, bankLineId };
    const save = (data: { paymentId: string; recipient?: string; amountCents?: number; bankLineId?: string; undo?: boolean }, user = accountantA) =>
      PayrollPaymentsRepository.save(batchId, data, user, logger, defaultLocale);
    expect((await save(partial, viewerA)).success).toBe(false);
    expect((await save(partial, accountantB)).success).toBe(false);
    expect((await save({ ...partial, bankLineId: wrongCompanyLine })).success).toBe(false);
    expect((await save(partial)).success).toBe(true);
    expect((await save(partial)).success).toBe(true);
    expect((await save({ ...partial, paymentId: crypto.randomUUID(), recipient: "person:Robin Klein (EMP-002)" })).success).toBe(false);
    expect((await save({ ...partial, paymentId: crypto.randomUUID(), bankLineId: undefined, amountCents: 118_001 })).success).toBe(false);

    const reopened = await PayrollBatchRepository.get(batchId, accountantA, logger, defaultLocale);
    expect(reopened.success && reopened.data.paidCents).toBe(100_000);
    expect(reopened.success && reopened.data.payments).toEqual([{ id: partial.paymentId, recipient: partial.recipient, amountCents: partial.amountCents, bankLineId, bankBookedDate: "2026-02-28", bankCounterparty: null }]);
    const viewer = await PayrollBatchRepository.get(batchId, viewerA, logger, defaultLocale);
    expect(viewer.success && viewer.data.payments).toEqual([]);
    const list = await PayrollImportListRepository.listBatches(accountantA, { companyId: companyA, page: 1, pageSize: 20 }, logger);
    expect(list.success && list.data.batches.find((batch) => batch.id === batchId)?.totalOpen).toBe("6436.00");
    expect((await save({ paymentId: partial.paymentId, undo: true })).success).toBe(true);
    const undone = await PayrollBatchRepository.get(batchId, accountantA, logger, defaultLocale);
    expect(undone.success && undone.data.paidCents).toBe(0);
  });

  it("refuses the same payload under a new key as a duplicate", async () => {
    const duplicate = await PayrollImportRepository.importBatch(
      accountantA,
      {
        companyId: companyA,
        sourceFormat: "CSV_STANDARD",
        payrollPeriod: "2026-01",
        payDate: "2026-02-10",
        rawPayload: BALANCED_CSV,
        idempotencyKey: "import-2026-01-other",
      },
      logger,
    );
    expect(duplicate.success).toBe(false);
    expect(!duplicate.success && duplicate.errorType).toBe(
      ErrorResponseTypes.CONFLICT,
    );
  });

  it("stores an unbalanced batch as DRAFT and refuses to post it", async () => {
    const draft = await PayrollImportRepository.importBatch(
      accountantA,
      {
        companyId: companyA,
        sourceFormat: "CSV_STANDARD",
        payrollPeriod: "2026-01",
        payDate: "2026-02-10",
        rawPayload: UNBALANCED_CSV,
      },
      logger,
    );
    expect(draft.success).toBe(true);
    if (!draft.success) {
      return;
    }
    expect(draft.data.status).toBe("DRAFT");
    expect(draft.data.discrepantLines).toEqual([
      { employeeRef: "EMP-002", lineDiscrepancyCents: 1 },
    ]);
    const post = await PayrollPostRepository.postOrReverseBatch(
      accountantA,
      { batchId: draft.data.id },
      { action: "POST" },
      logger,
    );
    expect(post.success).toBe(false);
    expect(!post.success && post.errorType).toBe(ErrorResponseTypes.CONFLICT);
  });

  it("refuses posting without an account mapping", async () => {
    const post = await PayrollPostRepository.postOrReverseBatch(
      accountantA,
      { batchId },
      { action: "POST" },
      logger,
    );
    expect(post.success).toBe(false);
    expect(!post.success && post.errorType).toBe(ErrorResponseTypes.CONFLICT);
  });

  it("rejects mapping a foreign or wrong-type account", async () => {
    const foreign = await PayrollImportListRepository.saveMapping(
      accountantA,
      { ...mappingInput, grossWageExpenseAccountId: acc.foreignB },
      logger,
    );
    expect(foreign.success).toBe(false);
    const wrongType = await PayrollImportListRepository.saveMapping(
      accountantA,
      { ...mappingInput, netWagesPayableAccountId: acc.wages },
      logger,
    );
    expect(wrongType.success).toBe(false);
    const saved = await PayrollImportListRepository.saveMapping(
      accountantA,
      mappingInput,
      logger,
    );
    expect(saved.success).toBe(true);
  });

  it("posts one balanced journal entry with the expected legs", async () => {
    const post = await PayrollPostRepository.postOrReverseBatch(
      accountantA,
      { batchId },
      { action: "POST", idempotencyKey: "post-1" },
      logger,
    );
    expect(post.success).toBe(true);
    if (!post.success || !post.data.journalEntryId) {
      return;
    }
    const entryId = post.data.journalEntryId;
    const [entry] = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, entryId));
    expect(entry?.status).toBe(JournalEntryStatus.POSTED);
    expect(entry?.periodId).toBe(periodFebOpen);

    const rows = await testDb
      .select({
        type: journalEntryLines.type,
        amount: journalEntryLines.amount,
        code: accountNodes.code,
      })
      .from(journalEntryLines)
      .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
      .where(eq(journalEntryLines.journalEntryId, entryId))
      .orderBy(asc(journalEntryLines.sortOrder));

    const byKey = new Map<string, number>();
    let debit = 0;
    let credit = 0;
    for (const row of rows) {
      const cents = Math.round(Number(row.amount) * 100);
      const key = `${row.type}:${row.code}`;
      byKey.set(key, (byKey.get(key) ?? 0) + cents);
      if (row.type === LineType.DEBIT) {
        debit += cents;
      } else {
        credit += cents;
      }
    }
    expect(debit).toBe(credit);
    // Gross 5,500.00 + employer social 1,386.00 + employer health 550.00.
    expect(debit).toBe(743_600);
    expect(byKey.get(`${LineType.DEBIT}:521`)).toBe(550_000);
    expect(byKey.get(`${LineType.DEBIT}:524`)).toBe(193_600);
    expect(byKey.get(`${LineType.CREDIT}:331`)).toBe(398_000);
    expect(byKey.get(`${LineType.CREDIT}:342`)).toBe(73_300);
    // Social 517 + 1386, health 220 + 550.
    expect(byKey.get(`${LineType.CREDIT}:336`)).toBe(267_300);
    expect(byKey.get(`${LineType.CREDIT}:333`)).toBe(5_000);

    const replay = await PayrollPostRepository.postOrReverseBatch(
      accountantA,
      { batchId },
      { action: "POST", idempotencyKey: "post-1" },
      logger,
    );
    expect(replay.success && replay.data.idempotentReplay).toBe(true);
    const entries = await testDb
      .select({ id: journalEntries.id })
      .from(journalEntries)
      .where(eq(journalEntries.companyId, companyA));
    expect(entries).toHaveLength(1);
  });

  it("refuses a reversal into a closed period, then reverses in the open one", async () => {
    const closed = await PayrollPostRepository.postOrReverseBatch(
      accountantA,
      { batchId },
      { action: "REVERSE", reversalDate: "2026-03-05" },
      logger,
    );
    expect(closed.success).toBe(false);
    expect(!closed.success && closed.errorType).toBe(
      ErrorResponseTypes.CONFLICT,
    );

    const reversed = await PayrollPostRepository.postOrReverseBatch(
      accountantA,
      { batchId },
      {
        action: "REVERSE",
        reversalDate: "2026-02-20",
        idempotencyKey: "rev-1",
      },
      logger,
    );
    expect(reversed.success).toBe(true);
    if (!reversed.success || !reversed.data.reversalJournalEntryId) {
      return;
    }
    const reversalLines = await testDb
      .select()
      .from(journalEntryLines)
      .where(
        eq(
          journalEntryLines.journalEntryId,
          reversed.data.reversalJournalEntryId,
        ),
      );
    const net = reversalLines.reduce(
      (sum, line) =>
        sum +
        (line.type === LineType.DEBIT ? 1 : -1) *
          Math.round(Number(line.amount) * 100),
      0,
    );
    expect(net).toBe(0);
    const wagesCredit = reversalLines.find(
      (line) => line.accountId === acc.wages,
    );
    expect(wagesCredit?.type).toBe(LineType.CREDIT);

    const [batch] = await testDb
      .select({ status: payrollImportBatches.status })
      .from(payrollImportBatches)
      .where(eq(payrollImportBatches.id, batchId));
    expect(batch?.status).toBe("REVERSED");
  });

  it("lists only the caller's company batches", async () => {
    const list = await PayrollImportListRepository.listBatches(
      accountantB,
      { companyId: companyB, page: 1, pageSize: 20 },
      logger,
    );
    expect(list.success).toBe(true);
    expect(list.success && list.data.totalCount).toBe(0);
    const own = await PayrollImportListRepository.listBatches(
      accountantA,
      { companyId: companyA, page: 1, pageSize: 20 },
      logger,
    );
    expect(own.success && own.data.totalCount).toBe(2);
    expect(own.success && own.data.profileStatus).toBe("DRAFT_NEEDS_REVIEW");
    const draft = own.success ? own.data.batches.find((batch) => batch.status === "DRAFT") : undefined;
    expect(draft).toBeDefined();
    if (!draft) {
      return;
    }
    expect(draft).not.toHaveProperty("discrepantLines");
    const { PayrollBatchRepository } = await import("./[batchId]/repository");
    const record = await PayrollBatchRepository.get(draft.id, accountantA, logger, defaultLocale);
    expect(record.success && record.data.discrepantLines.length).toBe(1);
    const stranger = await PayrollBatchRepository.get(draft.id, accountantB, logger, defaultLocale);
    expect(stranger).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });
  });
});
