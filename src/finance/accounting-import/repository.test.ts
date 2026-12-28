import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { readFileSync } from "node:fs";

import { CompanyMemberRole } from "@/companies/enum";
import { BillStatus } from "@/payment/enum";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
mock.module("next-vibe/identity/env", () => ({
  identityEnv: { JWT_SECRET_KEY: "local-isolated-accounting-import-tests" },
}));
const companyId = crypto.randomUUID();
const otherCompany = crypto.randomUUID();
const userId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const vendorId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const xml = readFileSync(
  new URL("./fixtures/received-invoice-v2.xml", import.meta.url),
  "utf8",
);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text, type text, vat_number text, tax_id text,
      registration_number text, country text, currency text, fiscal_year_start int,
      address_line1 text, address_line2 text, city text, region text, postal_code text,
      email text, phone text, website text, logo_url text, owner_user_id uuid,
      is_active boolean, created_at timestamp, updated_at timestamp
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    ${CONTACT_PARTNERS_TEST_DDL}
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, supplier_name text,
      supplier_vat_number text, bill_number text, bill_date timestamp, due_date timestamp,
      currency text, status text DEFAULT '${BillStatus.DRAFT}', subtotal numeric(12,4),
      tax_amount numeric(12,4), total numeric(12,4), notes text, journal_entry_id uuid,
      paid_at timestamp, metadata jsonb, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(),
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE payment_bill_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bill_id uuid REFERENCES payment_bills(id),
      description text, product_id uuid, expense_account_id uuid, quantity numeric(12,4),
      unit_price numeric(12,4), tax_rate numeric(12,4), tax_amount numeric(12,4), line_total numeric(12,4),
      sort_order int, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(),
      purchase_order_line_id uuid,
      dimension_id uuid
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      period_id uuid, entry_number text, date timestamp, description text,
      status text NOT NULL, source_type text NOT NULL, source_id uuid,
      reversal_of_id uuid, reversed_by_id uuid, created_at timestamp DEFAULT now()
    );
    INSERT INTO users VALUES ('${userId}'), ('${viewerId}');
    INSERT INTO companies (id, name, registration_number, country, currency, is_active) VALUES
      ('${companyId}', 'Fixture company', '12345678', 'SK', 'EUR', true),
      ('${otherCompany}', 'Other company', '87654321', 'AT', 'EUR', true);
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${userId}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}', true),
      ('${otherCompany}', '${userId}', '${CompanyMemberRole.ACCOUNTANT}', true);
    INSERT INTO contact_partners (id, company_id, name, vat_number, tax_id, country, is_active, vendor_payment_terms_days, is_vendor) VALUES
      ('${vendorId}', '${companyId}', 'Žitný & syn', 'SK2020765512', '2020765512', 'SK', true, 30, true),
      (gen_random_uuid(), '${otherCompany}', 'Unrelated vendor', 'SK2020765512', '2020765512', 'SK', true, 30, true);
  `);
  await pg.exec(`
CREATE TABLE "accounting_import_applications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "company_id" uuid NOT NULL,
  "applied_by" uuid,
  "source_unit" text NOT NULL,
  "format" text NOT NULL,
  "source_book_number" text NOT NULL,
  "source_id" text,
  "source_external_id" text,
  "fingerprint" text NOT NULL,
  "vendor_id" uuid NOT NULL,
  "document" jsonb NOT NULL,
  "provenance" jsonb NOT NULL,
  "bill_id" uuid,
  "created_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "uq_acct_import_book" UNIQUE ("company_id", "format", "source_unit", "source_book_number"),
  CONSTRAINT "uq_acct_import_id" UNIQUE ("company_id", "format", "source_unit", "source_id"),
  CONSTRAINT "uq_acct_import_external" UNIQUE ("company_id", "format", "source_unit", "source_external_id")
);
--> statement-breakpoint
ALTER TABLE "accounting_import_applications"
  ADD CONSTRAINT "accounting_import_applications_company_id_companies_id_fk"
  FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "accounting_import_applications"
  ADD CONSTRAINT "accounting_import_applications_applied_by_users_id_fk"
  FOREIGN KEY ("applied_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "idx_acct_import_bill" ON "accounting_import_applications" USING btree ("company_id", "bill_id");

  `);
});
afterAll(() => pg.close());

it("requires accountants and refuses a different accounting unit", async () => {
  const { AccountingImportRepository } = await import("./repository");
  const source = Buffer.from(xml).toString("base64");
  expect(
    await AccountingImportRepository.preview(
      { companyId, source, sourceCurrency: "EUR" },
      viewerId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
  expect(
    await AccountingImportRepository.preview(
      { companyId: otherCompany, source, sourceCurrency: "EUR" },
      userId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
});

it("previews without writes and replays one authorized draft across concurrent application and link recovery", async () => {
  const { AccountingImportRepository } = await import("./repository");
  const input = {
    companyId,
    source: Buffer.from(xml).toString("base64"),
    sourceCurrency: "EUR",
  };
  const reviewed = await AccountingImportRepository.preview(
    input,
    userId,
    logger,
    defaultLocale,
  );
  expect(reviewed).toMatchObject({
    success: true,
    data: {
      review: {
        sourceCount: 1,
        readyCount: 1,
        reconciledCount: 1,
        reconciledTotals: { net: 102.5, tax: 23, gross: 125.5 },
      },
    },
  });
  const token = reviewed.success ? reviewed.data.review.rows[0]?.token : null;
  expect(token).toBeTruthy();
  if (!token) {
    return;
  }
  expect((await pg.query("SELECT id FROM payment_bills")).rows).toEqual([]);
  expect(
    (await pg.query("SELECT id FROM accounting_import_applications")).rows,
  ).toEqual([]);
  expect(
    await AccountingImportRepository.apply(
      token,
      false,
      userId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false });
  expect(
    await AccountingImportRepository.apply(
      token,
      true,
      viewerId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false });
  const [first, second] = await Promise.all([
    AccountingImportRepository.apply(
      token,
      true,
      userId,
      logger,
      defaultLocale,
    ),
    AccountingImportRepository.apply(
      token,
      true,
      userId,
      logger,
      defaultLocale,
    ),
  ]);
  expect(first).toMatchObject({ success: true });
  expect(second).toMatchObject({ success: true });
  if (!first.success || !second.success) {
    return;
  }
  const billId = first.data.receipt.billId;
  expect(second.data.receipt.billId).toBe(billId);
  expect(
    [
      first.data.receipt.alreadyApplied,
      second.data.receipt.alreadyApplied,
    ].sort(),
  ).toEqual([false, true]);
  expect(
    (
      await pg.query(
        "SELECT id, bill_number, status, subtotal, tax_amount, total, journal_entry_id FROM payment_bills",
      )
    ).rows,
  ).toEqual([
    {
      id: billId,
      bill_number: "SUP-26-41",
      status: BillStatus.DRAFT,
      subtotal: "102.5000",
      tax_amount: "23.0000",
      total: "125.5000",
      journal_entry_id: null,
    },
  ]);
  const stored = await pg.query(
    "SELECT document, provenance, source_id, bill_id FROM accounting_import_applications",
  );
  expect(stored.rows).toMatchObject([
    {
      source_id: "41",
      bill_id: billId,
      provenance: { itemId: "received", packId: "received-export" },
      document: { bookNumber: "PF-2026-041", externalId: { id: "EXT-44" } },
    },
  ]);
  expect(
    (
      await pg.query("SELECT id FROM payment_bill_lines WHERE bill_id = $1", [
        billId,
      ])
    ).rows,
  ).toHaveLength(2);
  await pg.query(
    "UPDATE accounting_import_applications SET bill_id = NULL WHERE bill_id = $1",
    [billId],
  );
  expect(
    await AccountingImportRepository.apply(
      token,
      true,
      userId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({
    success: true,
    data: { receipt: { billId, alreadyApplied: true } },
  });
  expect(
    await AccountingImportRepository.preview(
      input,
      userId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({
    success: true,
    data: {
      review: {
        readyCount: 0,
        appliedCount: 1,
        rows: [{ billId, token: null }],
      },
    },
  });
  const altered = Buffer.from(xml.replace("SUP-26-41", "SUP-26-42")).toString(
    "base64",
  );
  expect(
    await AccountingImportRepository.preview(
      { ...input, source: altered },
      userId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({
    success: true,
    data: {
      review: { readyCount: 0, rows: [{ issue: "conflict", token: null }] },
    },
  });
});
