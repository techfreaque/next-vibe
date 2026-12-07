import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import { VatTreatment } from "@/tax/compliance/enum";

import { accountingPeriods } from "../../../db";
import { JournalEntryStatus, JournalSourceType, PeriodStatus } from "../../../enum";
import { accountingPeriodCloseReceipts } from "./db";
import { migrateCloseReceiptFixture } from "./test-fixture";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const id = (number: number): string =>
  `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;
const companyId = id(1);
const foreignCompanyId = id(2);
const periodId = id(3);
const adminId = id(4);
const viewerId = id(5);
const accountantId = id(6);
const foreignUserId = id(7);
const revision = "2026-04-01T10:00:00.000Z";
const logger = createEndpointLogger(false, defaultLocale);
const actor = (userId: string): JwtPrivatePayloadType => ({
  id: userId,
  isPublic: false,
  roles: [UserRole.CUSTOMER],
  leadId: id(8),
});
const data = { revision, accrualEvidence: " Q1 closing workpaper " };
const issuer = {
  name: "Fixture Seller",
  addressLine1: null,
  addressLine2: null,
  city: null,
  postalCode: null,
  country: "SK",
  registrationNumber: null,
  taxId: null,
  vatNumber: null,
  email: null,
};

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, name text, currency text, country text, is_active boolean);
    CREATE TABLE company_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    CREATE TABLE accounting_periods (id uuid PRIMARY KEY, company_id uuid, name text, start_date timestamp,
      end_date timestamp, status text, closed_at timestamp, closed_by_user_id uuid, created_at timestamp, updated_at timestamp);
    CREATE TABLE bank_statement_lines (id uuid PRIMARY KEY, company_id uuid, transaction_id text,
      booked_date date, matched_journal_line_id uuid, matched_at timestamp);
    CREATE TABLE payment_bills (id uuid PRIMARY KEY, company_id uuid, bill_number text, bill_date timestamp, status text, vendor_id uuid, purchase_order_id uuid);
    CREATE TABLE journal_entries (id uuid PRIMARY KEY, company_id uuid, period_id uuid, entry_number text,
      date timestamp, status text, source_type text);
    CREATE TABLE payment_invoices (id uuid PRIMARY KEY, company_id uuid, status text, invoice_number text, metadata jsonb, journal_entry_id uuid, partner_id uuid, payment_terms_id uuid);
    CREATE TABLE payment_invoice_lines (id uuid PRIMARY KEY, invoice_id uuid, tax_rate numeric, revenue_account_id uuid, dimension_id uuid);
    INSERT INTO companies VALUES ('${companyId}', 'Fixture Company', 'EUR', 'SK', true),
      ('${foreignCompanyId}', 'Foreign Fixture Company', 'EUR', 'SK', true);
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${adminId}', '${CompanyMemberRole.ADMIN}', true),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}', true),
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${foreignCompanyId}', '${foreignUserId}', '${CompanyMemberRole.OWNER}', true);
    INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status, updated_at) VALUES
      ('${periodId}', '${companyId}', 'Q1', '2026-01-01', '2026-03-31', '${PeriodStatus.OPEN}', '${revision}');
    INSERT INTO bank_statement_lines VALUES
      ('${id(10)}','${companyId}','BANK-1','2026-01-01',null,null),
      ('${id(11)}','${companyId}','BANK-2','2026-04-01',null,null),
      ('${id(12)}','${foreignCompanyId}','BANK-3','2026-02-01',null,null),
      ('${id(13)}','${companyId}','BANK-4','2026-03-31',null,'2026-04-01');
    INSERT INTO payment_bills VALUES
      ('${id(20)}','${companyId}','BILL-1','2026-03-31T23:59:59Z','${BillStatus.DRAFT}'),
      ('${id(21)}','${companyId}','BILL-2','2026-04-01','${BillStatus.RECEIVED}'),
      ('${id(22)}','${foreignCompanyId}','BILL-3','2026-01-01','${BillStatus.RECEIVED}'),
      ('${id(23)}','${companyId}','BILL-4','2026-03-31','${BillStatus.APPROVED}');
    INSERT INTO journal_entries VALUES
      ('${id(30)}','${companyId}','${periodId}','JE-1','2026-01-02','${JournalEntryStatus.DRAFT}','${JournalSourceType.MANUAL}'),
      ('${id(31)}','${foreignCompanyId}','${periodId}','JE-2','2026-01-02','${JournalEntryStatus.DRAFT}','${JournalSourceType.MANUAL}'),
      ('${id(32)}','${companyId}','${periodId}','JE-3','2026-02-01','${JournalEntryStatus.POSTED}','${JournalSourceType.AR_INVOICE}');
    INSERT INTO payment_invoice_lines VALUES ('${id(41)}','${id(40)}',0.17), ('${id(42)}','${id(40)}',0.16);
  `);
  await pg.query("INSERT INTO payment_invoices VALUES ($1,$2,$3,$4,$5,$6)", [
    id(40),
    companyId,
    InvoiceStatus.OPEN,
    "INV-1",
    JSON.stringify({
      legal: {
        version: 1,
        country: "SK",
        regime: "standard",
        treatment: VatTreatment.DOMESTIC,
        issueDate: "2026-02-01",
        supplyDate: "2026-02-01",
        issuer,
        customer: null,
        notes: [],
      },
    }),
    id(32),
  ]);
  await migrateCloseReceiptFixture(pg);
});

afterAll(async () => {
  await pg.close();
});

test("rechecks quarter blockers inside close, protects permissions and preserves the original receipt on retry", async () => {
  const { readCloseChecks } = await import("./checks");
  const { CoaPeriodCloseRepository } = await import("./repository");
  const [period] = await db
    .select()
    .from(accountingPeriods)
    .where(eq(accountingPeriods.id, periodId));
  const read = () => readCloseChecks(db, period, "SK");
  const close = (userId: string, input = data) =>
    CoaPeriodCloseRepository.closePeriod(periodId, input, actor(userId), logger, defaultLocale);
  const conflict = { success: false, errorType: ErrorResponseTypes.CONFLICT };
  for (const userId of [viewerId, accountantId, foreignUserId]) {
    expect(await close(userId)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  expect(await close(adminId, { ...data, revision: "2026-04-01T09:00:00.000Z" })).toMatchObject(
    conflict,
  );
  expect(await close(adminId, { ...data, accrualEvidence: " " })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await read()).toMatchObject({
    bank: { count: 1, rows: [{ id: id(10), reference: "BANK-1" }] },
    bills: { count: 1, rows: [{ id: id(20), reference: "BILL-1" }] },
    drafts: { count: 1, rows: [{ id: id(30), reference: "JE-1" }] },
    vat: { count: 1, reviewed: 1, rows: [{ id: id(32), reference: "INV-1" }] },
  });
  const reject = async (): Promise<void> => {
    expect(await close(adminId)).toMatchObject(conflict);
    expect(await db.select().from(accountingPeriodCloseReceipts)).toHaveLength(0);
  };
  await reject();
  await pg.query("UPDATE bank_statement_lines SET matched_at = now() WHERE id = $1", [id(10)]);
  await reject();
  await pg.query("UPDATE payment_bills SET status = $1 WHERE id = $2", [
    BillStatus.APPROVED,
    id(20),
  ]);
  await reject();
  await pg.query("UPDATE journal_entries SET status = $1 WHERE id = $2", [
    JournalEntryStatus.POSTED,
    id(30),
  ]);
  await reject();
  await pg.query("UPDATE payment_invoice_lines SET tax_rate = 0.23 WHERE invoice_id = $1", [
    id(40),
  ]);
  expect(await read()).toMatchObject({
    bank: { count: 0 },
    bills: { count: 0 },
    drafts: { count: 0 },
    vat: { count: 0, reviewed: 1 },
  });
  const results = await Promise.all([
    close(adminId),
    close(adminId, { ...data, accrualEvidence: "Later retry" }),
  ]);
  expect(results.every((result) => result.success)).toBe(true);
  const rows = await db.select().from(accountingPeriodCloseReceipts);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ companyId, periodId, closedByUserId: adminId });
  expect(["Q1 closing workpaper", "Later retry"]).toContain(rows[0]?.accrualEvidence);
  expect(await close(adminId, { ...data, accrualEvidence: "Overwrite attempt" })).toMatchObject({
    success: true,
  });
  expect(await db.select().from(accountingPeriodCloseReceipts)).toEqual(rows);
  expect(
    await db.select().from(accountingPeriods).where(eq(accountingPeriods.id, periodId)),
  ).toMatchObject([
    { status: PeriodStatus.CLOSED, closedByUserId: adminId, closedAt: rows[0]?.closedAt },
  ]);
});

test("returns every scoped VAT exception across pages without changing the blocker count", async () => {
  const { readCloseChecks } = await import("./checks");
  const { hasCloseBlockers } = await import("./model");
  const [period] = await db
    .select()
    .from(accountingPeriods)
    .where(eq(accountingPeriods.id, periodId));
  await pg.query(
    `
    INSERT INTO journal_entries
    SELECT gen_random_uuid(), $1, $2, 'VAT-' || n, '2026-03-01'::timestamp + n * interval '1 minute', $3, $4
    FROM generate_series(1, 14) n
  `,
    [companyId, periodId, JournalEntryStatus.POSTED, JournalSourceType.AR_INVOICE],
  );
  await pg.query(
    `
    INSERT INTO payment_invoices
    SELECT gen_random_uuid(), $1, $2, j.entry_number, source.metadata, j.id
    FROM journal_entries j CROSS JOIN payment_invoices source
    WHERE j.company_id = $1 AND j.entry_number LIKE 'VAT-%' AND source.id = $3
  `,
    [companyId, InvoiceStatus.OPEN, id(40)],
  );
  await pg.query(
    `
    INSERT INTO payment_invoice_lines
    SELECT gen_random_uuid(), id, .17 FROM payment_invoices
    WHERE company_id = $1 AND invoice_number LIKE 'VAT-%'
  `,
    [companyId],
  );
  const first = await readCloseChecks(db, period, "SK");
  const second = await readCloseChecks(db, period, "SK", 2);
  const pastEnd = await readCloseChecks(db, period, "SK", 3);
  expect(first.vat?.count).toBe(14);
  expect(first.vat?.rows).toHaveLength(12);
  expect(second.vat?.rows.map((row) => row.reference)).toEqual(["VAT-13", "VAT-14"]);
  expect(pastEnd.vat?.rows).toEqual([]);
  expect(hasCloseBlockers(pastEnd)).toBe(true);
});
