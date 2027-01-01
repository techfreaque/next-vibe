/**
 * Unit + Isolated PGlite DB Integration Tests for Numbered Internal Vouchers
 * (Template -> Voucher -> Balanced Posted GL, Idempotency, Validation,
 * Closed Period 409, RBAC/Tenant 403, and A09 Journal CSV Export Tie-Out).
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

import { CompanyMemberRole } from "@/companies/enum";

import { journalEntries, journalEntryLines } from "../../db";
import { JournalEntryStatus, LineType, PeriodStatus } from "../../enum";
import { internalVouchers } from "./db";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let InternalVoucherRepository: (typeof import("./repository"))["InternalVoucherRepository"];
let JournalTemplatesRepository: (typeof import("../templates/repository"))["JournalTemplatesRepository"];
let JournalExportRepository: (typeof import("../../reports/journal-export/repository"))["JournalExportRepository"];

const logger = createEndpointLogger(false, defaultLocale);

const companyA = crypto.randomUUID();
const companyB = crypto.randomUUID();
const accountantA = crypto.randomUUID();
const viewerA = crypto.randomUUID();
const accountantB = crypto.randomUUID();

const expenseAccA = crypto.randomUUID();
const accruedLiabAccA = crypto.randomUUID();
const inactiveAccA = crypto.randomUUID();
const nonPostableAccA = crypto.randomUUID();
const foreignAccB = crypto.randomUUID();

const periodOpenJan = crypto.randomUUID();
const periodOpenFeb = crypto.randomUUID();
const periodClosedMar = crypto.randomUUID();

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
    CREATE TABLE IF NOT EXISTS journal_templates (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE cascade,
      name text NOT NULL,
      country text,
      currency text NOT NULL,
      description text NOT NULL,
      memo text,
      lines jsonb NOT NULL,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_journal_template_company_name
      ON journal_templates (company_id, lower(name));
    CREATE TABLE IF NOT EXISTS internal_vouchers (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE restrict,
      voucher_number text NOT NULL,
      template_id uuid REFERENCES journal_templates(id) ON DELETE set null,
      voucher_type text NOT NULL DEFAULT 'GENERAL',
      accounting_date date NOT NULL,
      currency text NOT NULL,
      description text NOT NULL,
      evidence_reference text NOT NULL,
      idempotency_key text,
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id) ON DELETE restrict,
      status text NOT NULL DEFAULT 'POSTED',
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE restrict,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_internal_vouchers_company_number
      ON internal_vouchers (company_id, voucher_number);
    CREATE UNIQUE INDEX IF NOT EXISTS uq_internal_vouchers_company_idempotency
      ON internal_vouchers (company_id, idempotency_key)
      WHERE idempotency_key IS NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS uq_internal_vouchers_journal_entry
      ON internal_vouchers (journal_entry_id);
  `);

  await pg.query(
    `INSERT INTO users (id) VALUES ($1), ($2), ($3)`,
    [accountantA, viewerA, accountantB],
  );
  await pg.query(
    `INSERT INTO companies (id, name, currency, country, is_active) VALUES
      ($1, 'Alpha Accounting SK', 'EUR', 'SK', true),
      ($2, 'Beta Holdings DE', 'EUR', 'DE', true)`,
    [companyA, companyB],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ($1, $2, $3, true),
      ($1, $4, $5, true),
      ($6, $7, $3, true)`,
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
    `INSERT INTO account_nodes (id, company_id, code, name, is_active, is_postable) VALUES
      ($1, $6, '502', 'Energy consumption', true, true),
      ($2, $6, '383', 'Accrued expenses', true, true),
      ($3, $6, '599', 'Archived expense', false, true),
      ($4, $6, '500', 'Expense group header', true, false),
      ($5, $7, '4980', 'Foreign company expense', true, true)`,
    [
      expenseAccA,
      accruedLiabAccA,
      inactiveAccA,
      nonPostableAccA,
      foreignAccB,
      companyA,
      companyB,
    ],
  );
  await pg.query(
    `INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ($1, $4, 'January 2026', '2026-01-01T00:00:00.000Z', '2026-01-31T23:59:59.000Z', $5),
      ($2, $4, 'February 2026', '2026-02-01T00:00:00.000Z', '2026-02-28T23:59:59.000Z', $5),
      ($3, $4, 'March 2026', '2026-03-01T00:00:00.000Z', '2026-03-31T23:59:59.000Z', $6)`,
    [
      periodOpenJan,
      periodOpenFeb,
      periodClosedMar,
      companyA,
      PeriodStatus.OPEN,
      PeriodStatus.CLOSED,
    ],
  );

  ({ InternalVoucherRepository } = await import("./repository"));
  ({ JournalTemplatesRepository } = await import("../templates/repository"));
  ({ JournalExportRepository } = await import(
    "../../reports/journal-export/repository"
  ));
});

afterAll(async () => {
  await pg.close();
});

describe("InternalVoucherRepository", () => {
  let savedTemplateId = "";
  let firstVoucherId = "";
  let firstEntryNumber = "";

  it("posts a numbered internal voucher from a saved company template with atomic balanced GL legs", async () => {
    const tplResult = await JournalTemplatesRepository.save(
      {
        companyId: companyA,
        name: "Monthly utility estimate",
        description: "Monthly electricity accrual",
        memo: "Meter reading estimate",
        lines: [
          {
            accountId: expenseAccA,
            type: LineType.DEBIT,
            amount: 425.5,
            description: "Electricity expense",
          },
          {
            accountId: accruedLiabAccA,
            type: LineType.CREDIT,
            amount: 425.5,
            description: "Accrued utility liability",
          },
        ],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(tplResult.success).toBe(true);
    if (!tplResult.success) {
      return;
    }
    savedTemplateId = tplResult.data.id;

    const posted = await InternalVoucherRepository.create(
      {
        companyId: companyA,
        templateId: savedTemplateId,
        voucherType: "ESTIMATED_ITEM",
        accountingDate: "2026-01-31",
        evidenceReference: "EST-2026-01-METER",
        idempotencyKey: "iv-jan-2026-meter",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(posted.success).toBe(true);
    if (!posted.success) {
      return;
    }
    firstVoucherId = posted.data.id;
    firstEntryNumber = posted.data.journalEntryNumber;

    expect(posted.data.voucherNumber).toBe("IV-2026-0001");
    expect(posted.data.templateIdOut).toBe(savedTemplateId);
    expect(posted.data.voucherTypeOut).toBe("ESTIMATED_ITEM");
    expect(posted.data.descriptionOut).toBe("Monthly electricity accrual");
    expect(posted.data.evidenceReferenceOut).toBe("EST-2026-01-METER");
    expect(posted.data.status).toBe("POSTED");
    expect(posted.data.idempotentReplay).toBe(false);
    expect(posted.data.totalDebit).toBe(425.5);
    expect(posted.data.totalCredit).toBe(425.5);
    expect(posted.data.postedLines).toHaveLength(2);

    const [entry] = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, posted.data.journalEntryId));
    expect(entry?.status).toBe(JournalEntryStatus.POSTED);
    expect(entry?.sourceId).toBe(posted.data.id);
    expect(entry?.periodId).toBe(periodOpenJan);
    expect(entry?.postedByUserId).toBe(accountantA);

    const legs = await testDb
      .select()
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, posted.data.journalEntryId))
      .orderBy(asc(journalEntryLines.sortOrder));
    expect(legs).toHaveLength(2);
    expect(legs[0]?.accountId).toBe(expenseAccA);
    expect(legs[0]?.type).toBe(LineType.DEBIT);
    expect(Number(legs[0]?.amount)).toBe(425.5);
    expect(legs[1]?.accountId).toBe(accruedLiabAccA);
    expect(legs[1]?.type).toBe(LineType.CREDIT);
    expect(Number(legs[1]?.amount)).toBe(425.5);
  });

  it("replays idempotently without creating a second voucher or journal entry", async () => {
    const replay = await InternalVoucherRepository.create(
      {
        companyId: companyA,
        templateId: savedTemplateId,
        voucherType: "ESTIMATED_ITEM",
        accountingDate: "2026-01-31",
        evidenceReference: "EST-2026-01-METER",
        idempotencyKey: "iv-jan-2026-meter",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(replay.success).toBe(true);
    if (!replay.success) {
      return;
    }
    expect(replay.data.idempotentReplay).toBe(true);
    expect(replay.data.id).toBe(firstVoucherId);
    expect(replay.data.voucherNumber).toBe("IV-2026-0001");
    expect(replay.data.journalEntryNumber).toBe(firstEntryNumber);

    const allVouchers = await testDb
      .select()
      .from(internalVouchers)
      .where(eq(internalVouchers.companyId, companyA));
    expect(allVouchers).toHaveLength(1);
  });

  it("rejects inactive, non-postable, and foreign accounts as well as unbalanced lines", async () => {
    const inactiveRes = await InternalVoucherRepository.create(
      {
        companyId: companyA,
        voucherType: "ADJUSTMENT",
        accountingDate: "2026-01-15",
        evidenceReference: "ADJ-INACTIVE",
        description: "Uses inactive account",
        lines: [
          { accountId: inactiveAccA, type: "DEBIT", amount: 50 },
          { accountId: accruedLiabAccA, type: "CREDIT", amount: 50 },
        ],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(inactiveRes.success).toBe(false);
    if (!inactiveRes.success) {
      expect(inactiveRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    const nonPostableRes = await InternalVoucherRepository.create(
      {
        companyId: companyA,
        voucherType: "ADJUSTMENT",
        accountingDate: "2026-01-15",
        evidenceReference: "ADJ-NONPOST",
        description: "Uses group header",
        lines: [
          { accountId: nonPostableAccA, type: "DEBIT", amount: 50 },
          { accountId: accruedLiabAccA, type: "CREDIT", amount: 50 },
        ],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(nonPostableRes.success).toBe(false);
    if (!nonPostableRes.success) {
      expect(nonPostableRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    const foreignRes = await InternalVoucherRepository.create(
      {
        companyId: companyA,
        voucherType: "ADJUSTMENT",
        accountingDate: "2026-01-15",
        evidenceReference: "ADJ-FOREIGN",
        description: "Uses company B account",
        lines: [
          { accountId: foreignAccB, type: "DEBIT", amount: 50 },
          { accountId: accruedLiabAccA, type: "CREDIT", amount: 50 },
        ],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(foreignRes.success).toBe(false);
    if (!foreignRes.success) {
      expect(foreignRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    const unbalancedRes = await InternalVoucherRepository.create(
      {
        companyId: companyA,
        voucherType: "ADJUSTMENT",
        accountingDate: "2026-01-15",
        evidenceReference: "ADJ-UNBAL",
        description: "Unbalanced voucher",
        lines: [
          { accountId: expenseAccA, type: "DEBIT", amount: 100 },
          { accountId: accruedLiabAccA, type: "CREDIT", amount: 99.99 },
        ],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(unbalancedRes.success).toBe(false);
    if (!unbalancedRes.success) {
      expect(unbalancedRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }
  });

  it("refuses posting into a closed accounting period with 409 CONFLICT and zero writes", async () => {
    const beforeCount = (
      await testDb
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.companyId, companyA))
    ).length;

    const closedRes = await InternalVoucherRepository.create(
      {
        companyId: companyA,
        voucherType: "PROVISION",
        accountingDate: "2026-03-15",
        evidenceReference: "PROV-2026-03",
        description: "Closed period attempt",
        lines: [
          { accountId: expenseAccA, type: "DEBIT", amount: 200 },
          { accountId: accruedLiabAccA, type: "CREDIT", amount: 200 },
        ],
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(closedRes.success).toBe(false);
    if (!closedRes.success) {
      expect(closedRes.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    const afterCount = (
      await testDb
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.companyId, companyA))
    ).length;
    expect(afterCount).toBe(beforeCount);
  });

  it("enforces VIEWER read-only and foreign company 403 isolation", async () => {
    const viewerRead = await InternalVoucherRepository.list(
      { companyId: companyA },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerRead.success).toBe(true);
    if (viewerRead.success) {
      expect(viewerRead.data.canWrite).toBe(false);
      expect(viewerRead.data.vouchers).toHaveLength(1);
      const row = viewerRead.data.vouchers[0];
      expect(row).toBeDefined();
      if (row) {
        const { InternalVoucherRecordRepository } = await import("./[id]/repository");
        const visible = await InternalVoucherRecordRepository.get(row.id, viewerA, logger, defaultLocale);
        expect(visible.success).toBe(true);
        const foreign = await InternalVoucherRecordRepository.get(row.id, accountantB, logger, defaultLocale);
        expect(foreign.success).toBe(false);
        if (!foreign.success) {
          expect(foreign.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
        }
      }
    }

    const viewerWrite = await InternalVoucherRepository.create(
      {
        companyId: companyA,
        voucherType: "GENERAL",
        accountingDate: "2026-01-20",
        evidenceReference: "VIEWER-TRY",
        description: "Viewer attempt",
        lines: [
          { accountId: expenseAccA, type: "DEBIT", amount: 10 },
          { accountId: accruedLiabAccA, type: "CREDIT", amount: 10 },
        ],
      },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerWrite.success).toBe(false);
    if (!viewerWrite.success) {
      expect(viewerWrite.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const foreignRead = await InternalVoucherRepository.list(
      { companyId: companyA },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignRead.success).toBe(false);
    if (!foreignRead.success) {
      expect(foreignRead.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const foreignWrite = await InternalVoucherRepository.create(
      {
        companyId: companyA,
        voucherType: "GENERAL",
        accountingDate: "2026-01-20",
        evidenceReference: "FOREIGN-TRY",
        description: "Foreign attempt",
        lines: [
          { accountId: expenseAccA, type: "DEBIT", amount: 10 },
          { accountId: accruedLiabAccA, type: "CREDIT", amount: 10 },
        ],
      },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignWrite.success).toBe(false);
    if (!foreignWrite.success) {
      expect(foreignWrite.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
  });

  it("ties out posted internal voucher entries in A09 JournalExportRepository for that period and NOT adjacent periods", async () => {
    const janExport = await JournalExportRepository.exportJournal(
      {
        companyId: companyA,
        currency: "EUR",
        dateFrom: new Date("2026-01-01T00:00:00.000Z"),
        dateTo: new Date("2026-01-31T00:00:00.000Z"),
        periodId: periodOpenJan,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(janExport.success).toBe(true);
    if (!janExport.success) {
      return;
    }
    expect(janExport.data.rowCount).toBe(2);
    expect(janExport.data.debitCount).toBe(1);
    expect(janExport.data.creditCount).toBe(1);
    expect(janExport.data.csv).toContain(firstEntryNumber);
    expect(janExport.data.csv).toContain("502");
    expect(janExport.data.csv).toContain("383");
    expect(janExport.data.csv).toContain("425.5");

    const febExport = await JournalExportRepository.exportJournal(
      {
        companyId: companyA,
        currency: "EUR",
        dateFrom: new Date("2026-02-01T00:00:00.000Z"),
        dateTo: new Date("2026-02-28T00:00:00.000Z"),
        periodId: periodOpenFeb,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(febExport.success).toBe(true);
    if (!febExport.success) {
      return;
    }
    expect(febExport.data.rowCount).toBe(0);
    expect(febExport.data.csv).not.toContain(firstEntryNumber);
  });
});
