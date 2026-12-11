import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import {
  bankStatementLines,
  bankStatementLineSplits,
  bankStatements,
} from "../db";
import {
  parsePdfStatement,
  parsePdfStatementBase64,
  parsePdfStatementPages,
} from "../pdf-statement";

/**
 * Minimal deterministic PDF 1.4 generator for synthetic test fixtures.
 * Zero external binary fixtures; every page's lines are rendered with Type1
 * Helvetica text operators (or an empty/vector stream for scanned-PDF tests).
 */
function buildSyntheticPdf(pages: readonly (readonly string[])[]): Buffer {
  const escapePdfText = (value: string): string =>
    value
      .replaceAll("\\", "\\\\")
      .replaceAll("(", "\\(")
      .replaceAll(")", "\\)");

  const objects: string[] = [];
  const pageIds: number[] = [];
  for (let index = 0; index < pages.length; index++) {
    pageIds.push(4 + index * 2);
  }

  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  objects.push(
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`,
  );
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");

  for (const [index, lines] of pages.entries()) {
    const contentId = 5 + index * 2;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    let stream = "";
    if (lines.length === 0) {
      // Vector box with zero text operators (simulates an image-only scan)
      stream = "0 0 200 200 re f\n";
    } else {
      const ops: string[] = ["BT", "/F1 10 Tf", "40 760 Td", "14 TL"];
      for (const [lineIdx, line] of lines.entries()) {
        const prefix = lineIdx === 0 ? "" : "T* ";
        ops.push(`${prefix}(${escapePdfText(line)}) Tj`);
      }
      ops.push("ET");
      stream = `${ops.join("\n")}\n`;
    }
    const byteLength = Buffer.byteLength(stream, "latin1");
    objects.push(`<< /Length ${byteLength} >>\nstream\n${stream}endstream`);
  }

  const header = "%PDF-1.4\n";
  const chunks: string[] = [header];
  const offsets: number[] = [0];
  let cursor = Buffer.byteLength(header, "latin1");

  for (const [index, body] of objects.entries()) {
    offsets.push(cursor);
    const obj = `${index + 1} 0 obj\n${body}\nendobj\n`;
    chunks.push(obj);
    cursor += Buffer.byteLength(obj, "latin1");
  }

  const xrefOffset = cursor;
  const xrefLines = [
    "xref",
    `0 ${objects.length + 1}`,
    "0000000000 65535 f ",
    ...offsets
      .slice(1)
      .map((offset) => `${String(offset).padStart(10, "0")} 00000 n `),
    "trailer",
    `<< /Size ${objects.length + 1} /Root 1 0 R >>`,
    "startxref",
    String(xrefOffset),
    "%%EOF",
    "",
  ];
  chunks.push(xrefLines.join("\n"));
  return Buffer.from(chunks.join(""), "latin1");
}

function buildMultiPageIsoStatementPdf(overrides?: {
  currency?: string;
  closingBalance?: string;
  pages?: readonly (readonly string[])[];
}): Buffer {
  const ccy = overrides?.currency ?? "EUR";
  const closing = overrides?.closingBalance ?? "1,185.0101";
  const pages = overrides?.pages ?? [
    [
      "SYNTHETIC BANK STATEMENT",
      "IBAN: DE89 3704 0044 0532 0130 00",
      `Currency: ${ccy}`,
      "Statement period: 2026-11-25 - 2026-11-26",
      `Opening balance: 1,000.0000 ${ccy}`,
      "Date  Value Date  Description  Reference  Amount",
      `2026-11-25  2026-11-25  Cloud Hosting Fixture  Ref: PDF-TX-01  -15.3400 ${ccy}`,
      "  IBAN: SK3112000000198742637541  Monthly infrastructure",
      "Page 1 of 2",
    ],
    [
      "SYNTHETIC BANK STATEMENT",
      "IBAN: DE89 3704 0044 0532 0130 00",
      "Date  Value Date  Description  Reference  Amount",
      `2026-11-26  2026-11-26  Customer Retainer Fixture  Ref: PDF-TX-02  +200.3501 ${ccy}`,
      `Closing balance: ${closing} ${ccy}`,
      "Page 2 of 2",
    ],
  ];
  return buildSyntheticPdf(pages);
}

describe("PDF bank statement deterministic parser", () => {
  it("extracts a multi-page ISO PDF statement with exact 4-decimal BigInt balance check", async () => {
    const pdf = buildMultiPageIsoStatementPdf();
    const result = await parsePdfStatement(new Uint8Array(pdf), "EUR");
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.pdfMetadata).toMatchObject({
      pageCount: 2,
      declaredPageCount: 2,
      accountIban: "DE89370400440532013000",
      currency: "EUR",
      periodStart: "2026-11-25",
      periodEnd: "2026-11-26",
      openingBalance: "1000.0000",
      closingBalance: "1185.0101",
      rowCount: 2,
      layout: "iso-table",
    });
    expect(result.statements).toEqual([
      {
        startDate: "2026-11-25",
        endDate: "2026-11-26",
        openingBalance: "1000.0000",
        closingBalance: "1185.0101",
        currency: "EUR",
      },
    ]);
    expect(result.rows).toMatchObject([
      {
        transactionId: "PDF-TX-01",
        bookedDate: "2026-11-25",
        valueDate: "2026-11-25",
        amount: "-15.3400",
        currency: "EUR",
        counterpartyIban: "SK3112000000198742637541",
      },
      {
        transactionId: "PDF-TX-02",
        bookedDate: "2026-11-26",
        valueDate: "2026-11-26",
        amount: "200.3501",
        currency: "EUR",
      },
    ]);
    expect(result.rows[0]?.description).toContain("Monthly infrastructure");
  });

  it("supports German and Slovak European layouts with decimal commas and running balances", async () => {
    const germanPdf = buildSyntheticPdf([
      [
        "KONTOAUSZUG",
        "IBAN: DE89370400440532013000",
        "Zeitraum: 01.11.2026 bis 30.11.2026",
        "Anfangssaldo: 1.250,00 EUR",
        "Buchungsdatum  Wertstellung  Verwendungszweck  Betrag  Saldo",
        "05.11.2026  05.11.2026  Miete Buero Ref: DE-01  -250,50  999,50",
        "Seite 1 von 2",
      ],
      [
        "KONTOAUSZUG",
        "Buchungsdatum  Wertstellung  Verwendungszweck  Betrag  Saldo",
        "20.11.2026  20.11.2026  Kundenzahlung Ref: DE-02  +500,50  1.500,00",
        "Endsaldo: 1.500,00 EUR",
        "Seite 2 von 2",
      ],
    ]);
    const german = await parsePdfStatement(new Uint8Array(germanPdf), "EUR");
    expect(german).toMatchObject({
      success: true,
      statements: [
        {
          startDate: "2026-11-01",
          endDate: "2026-11-30",
          openingBalance: "1250.0000",
          closingBalance: "1500.0000",
          currency: "EUR",
        },
      ],
      rows: [
        { transactionId: "DE-01", bookedDate: "2026-11-05", amount: "-250.5000" },
        { transactionId: "DE-02", bookedDate: "2026-11-20", amount: "500.5000" },
      ],
    });

    const slovak = parsePdfStatementPages(
      [
        {
          num: 1,
          text: [
            "VYPIS Z UCTU",
            "IBAN: SK31 1200 0000 1987 4263 7541",
            "Mena: EUR",
            "Obdobie: 01.11.2026 do 30.11.2026",
            "Počiatočný zostatok: 2 000,00 EUR",
            "Dátum  Popis  Suma  Zostatok",
            "10.11.2026  Platba faktury Ref: SK-01  -125,25  1 874,75",
            "Strana 1 / 2",
          ].join("\n"),
        },
        {
          num: 2,
          text: [
            "Dátum  Popis  Suma  Zostatok",
            "15.11.2026  Uhrada odberatel Ref: SK-02  +300,25  2 175,00",
            "Konečný zostatok: 2 175,00 EUR",
            "Strana 2 / 2",
          ].join("\n"),
        },
      ],
      "EUR",
    );
    expect(slovak).toMatchObject({
      success: true,
      pdfMetadata: {
        pageCount: 2,
        declaredPageCount: 2,
        accountIban: "SK3112000000198742637541",
        openingBalance: "2000.0000",
        closingBalance: "2175.0000",
      },
      rows: [
        { transactionId: "SK-01", amount: "-125.2500" },
        { transactionId: "SK-02", amount: "300.2500" },
      ],
    });
  });

  it("supports separate Debit and Credit column layouts", () => {
    const parsed = parsePdfStatementPages(
      [
        {
          num: 1,
          text: [
            "Account No: 00112233",
            "Currency: GBP",
            "Period: 2026-11-01 - 2026-11-30",
            "Opening balance: 500.00 GBP",
            "Date\tDescription\tDebit\tCredit\tBalance",
            "2026-11-03\tOffice supplies Ref: UK-1\t45.50\t\t454.50",
            "2026-11-08\tClient settlement Ref: UK-2\t\t145.50\t600.00",
            "Closing balance: 600.00 GBP",
            "Page 1 of 1",
          ].join("\n"),
        },
      ],
      "GBP",
    );
    expect(parsed).toMatchObject({
      success: true,
      pdfMetadata: {
        accountNumber: "00112233",
        currency: "GBP",
        openingBalance: "500.0000",
        closingBalance: "600.0000",
      },
      rows: [
        { transactionId: "UK-1", amount: "-45.5000", currency: "GBP" },
        { transactionId: "UK-2", amount: "145.5000", currency: "GBP" },
      ],
    });
  });

  it("rejects missing pages, scanned PDFs, invalid headers, balance mismatch and ambiguous dates", async () => {
    // Missing page (declares Page 1 of 3 & Page 3 of 3, only 2 pages present)
    const missingPagePdf = buildMultiPageIsoStatementPdf({
      pages: [
        [
          "Currency: EUR",
          "Period: 2026-11-25 - 2026-11-26",
          "Opening balance: 1,000.00 EUR",
          "Date  Description  Amount",
          "2026-11-25  Item 1  -15.00 EUR",
          "Page 1 of 3",
        ],
        [
          "Date  Description  Amount",
          "2026-11-26  Item 2  +15.00 EUR",
          "Closing balance: 1,000.00 EUR",
          "Page 3 of 3",
        ],
      ],
    });
    expect(
      await parsePdfStatement(new Uint8Array(missingPagePdf), "EUR"),
    ).toEqual({
      success: false,
      error: "pdfIncompletePages",
    });

    // Scanned / image-only PDF (zero text layer)
    const scannedPdf = buildSyntheticPdf([[]]);
    expect(await parsePdfStatement(new Uint8Array(scannedPdf), "EUR")).toEqual({
      success: false,
      error: "pdfScanned",
    });

    // Invalid header / non-PDF base64
    expect(
      await parsePdfStatementBase64(
        Buffer.from("NOT A PDF FILE").toString("base64"),
        "EUR",
      ),
    ).toEqual({
      success: false,
      error: "pdfFormat",
    });

    // 4-decimal balance mismatch (off by 0.0001)
    const mismatchPdf = buildMultiPageIsoStatementPdf({
      closingBalance: "1,185.0100",
    });
    expect(
      await parsePdfStatement(new Uint8Array(mismatchPdf), "EUR"),
    ).toEqual({
      success: false,
      error: "balanceMismatch",
    });

    // Ambiguous slash date (04/05/2026 without any day > 12 in document)
    expect(
      parsePdfStatementPages(
        [
          {
            num: 1,
            text: [
              "Currency: EUR",
              "Opening balance: 100.00 EUR",
              "Date  Description  Amount",
              "04/05/2026  Ambiguous date tx  -10.00 EUR",
              "Closing balance: 90.00 EUR",
            ].join("\n"),
          },
        ],
        "EUR",
      ),
    ).toMatchObject({ success: false, error: "row" });

    // Missing opening / closing balances
    expect(
      parsePdfStatementPages(
        [
          {
            num: 1,
            text: [
              "Currency: EUR",
              "Date  Description  Amount",
              "2026-11-25  Unverified statement  -10.00 EUR",
            ].join("\n"),
          },
        ],
        "EUR",
      ),
    ).toEqual({ success: false, error: "pdfUnsupportedLayout" });
  });
});

// Isolated PGlite DB integration tests for full Phase 6 + Phase 7 pipeline
const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const bankAccountId = crypto.randomUUID();
const expenseAccountId = crypto.randomUUID();
const foreignAccountId = crypto.randomUUID();
const periodId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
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
    CREATE TABLE accounting_periods (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      name text NOT NULL,
      start_date timestamp NOT NULL,
      end_date timestamp NOT NULL,
      status text NOT NULL,
      closed_at timestamp,
      closed_by_user_id uuid,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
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
    CREATE TABLE payment_invoices (
      id uuid PRIMARY KEY,
      user_id uuid NOT NULL,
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
    CREATE TABLE finance_bank_feed_mappings (
      consent_account_id uuid,
      actor_id uuid,
      company_id uuid,
      account_id uuid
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
      max_date_distance_days int DEFAULT 7 NOT NULL,
      gain_account_id uuid,
      loss_account_id uuid,
      fee_account_id uuid,
      configured_by_user_id uuid NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
  `);
  await pg.exec(
    await Bun.file(
      new URL("../../../../drizzle/20261207105600_bank_statements.sql", import.meta.url),
    ).text(),
  );
  await pg.exec(`
    INSERT INTO users VALUES ('${accountantId}'), ('${viewerId}');
    INSERT INTO companies (id, is_active, currency, name) VALUES
      ('${companyId}', true, 'EUR', 'PDF Ledger Fixture'),
      ('${otherCompanyId}', true, 'EUR', 'Foreign PDF Fixture');
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}', true);
    INSERT INTO account_nodes (id, company_id, code, name, type, subtype, is_active, is_postable) VALUES
      ('${bankAccountId}', '${companyId}', '1100', 'Operating EUR Bank', '${AccountType.ASSET}', '${AccountSubtype.BANK}', true, true),
      ('${expenseAccountId}', '${companyId}', '6100', 'Hosting Expenses', '${AccountType.EXPENSE}', '${AccountSubtype.FINANCIAL_EXPENSE}', true, true),
      ('${foreignAccountId}', '${otherCompanyId}', '1100', 'Foreign Bank', '${AccountType.ASSET}', '${AccountSubtype.BANK}', true, true);
    INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ('${periodId}', '${companyId}', 'November 2026', '2026-11-01T00:00:00Z', '2026-11-30T23:59:59.999Z', '${PeriodStatus.OPEN}');
  `);

  // Seed GL opening balance of 1000.0000 EUR before 2026-11-25 and the 200.3501 EUR credit on 2026-11-26
  // leaving only the -15.3400 EUR expense unposted in GL (closing difference = -15.3400).
  const openingEntryId = crypto.randomUUID();
  const creditEntryId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, period_id, entry_number, date, description, status, posted_at, posted_by_user_id)
     VALUES
       ($1, $2, $3, 'JE-PDF-OPEN', '2026-11-24T12:00:00Z', 'Opening balance seed', $4, '2026-11-24T12:00:00Z', $5),
       ($6, $2, $3, 'JE-PDF-RET', '2026-11-26T12:00:00Z', 'Customer retainer posted', $4, '2026-11-26T12:00:00Z', $5)`,
    [
      openingEntryId,
      companyId,
      periodId,
      JournalEntryStatus.POSTED,
      accountantId,
      creditEntryId,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, description)
     VALUES
       ($1, $2, $3, 1000.0000, 'EUR', 'Opening bank'),
       ($1, $4, $5, 1000.0000, 'EUR', 'Opening offset'),
       ($6, $2, $3, 200.3501, 'EUR', 'Customer retainer'),
       ($6, $4, $5, 200.3501, 'EUR', 'Retainer offset')`,
    [
      openingEntryId,
      bankAccountId,
      LineType.DEBIT,
      expenseAccountId,
      LineType.CREDIT,
      creditEntryId,
    ],
  );
});

afterAll(() => pg.close());

describe("PDF bank statement DB integration", () => {
  it("rejects invalid, scanned, missing-page, mismatched, wrong-currency and unauthorized PDFs with 0 DB writes", async () => {
    const { BankReconciliationRepository: Bank } = await import("../repository");

    const validPdfBase64 = buildMultiPageIsoStatementPdf().toString("base64");
    const scannedBase64 = buildSyntheticPdf([[]]).toString("base64");
    const mismatchBase64 = buildMultiPageIsoStatementPdf({
      closingBalance: "1,185.0100",
    }).toString("base64");
    const wrongCurrencyBase64 = buildMultiPageIsoStatementPdf({
      currency: "USD",
    }).toString("base64");
    const missingPageBase64 = buildMultiPageIsoStatementPdf({
      pages: [
        [
          "Currency: EUR",
          "Period: 2026-11-25 - 2026-11-26",
          "Opening balance: 1,000.0000 EUR",
          "Date  Description  Amount",
          "2026-11-25  Item  -15.3400 EUR",
          "Closing balance: 984.6600 EUR",
          "Page 1 of 2",
        ],
      ],
    }).toString("base64");

    // Viewer denied (403)
    expect(
      await Bank.importStatement(
        viewerId,
        {
          companyId,
          accountId: bankAccountId,
          format: "pdf",
          pdfBase64: validPdfBase64,
        },
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });

    // Foreign company denied (403)
    expect(
      await Bank.importStatement(
        accountantId,
        {
          companyId: otherCompanyId,
          accountId: foreignAccountId,
          format: "pdf",
          pdfBase64: validPdfBase64,
        },
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });

    // Scanned, missing page, balance mismatch, wrong currency all rejected (400)
    for (const badPayload of [
      scannedBase64,
      missingPageBase64,
      mismatchBase64,
      wrongCurrencyBase64,
    ]) {
      expect(
        await Bank.importStatement(
          accountantId,
          {
            companyId,
            accountId: bankAccountId,
            format: "pdf",
            pdfBase64: badPayload,
          },
          logger,
          defaultLocale,
        ),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    // Zero rows written after all rejected attempts
    expect(
      await testDb
        .select()
        .from(bankStatements)
        .where(eq(bankStatements.companyId, companyId)),
    ).toEqual([]);
    expect(
      await testDb
        .select()
        .from(bankStatementLines)
        .where(eq(bankStatementLines.companyId, companyId)),
    ).toEqual([]);
  });

  it("previews, persists, deduplicates, checks continuity, and reconciles a multi-page PDF statement to 0.0000 difference", async () => {
    const { BankReconciliationRepository: Bank } = await import("../repository");
    const pdfBase64 = buildMultiPageIsoStatementPdf().toString("base64");

    // 1. Dry-run preview returns metadata, rows & GL comparison with 0 DB writes
    const preview = await Bank.importStatement(
      accountantId,
      {
        companyId,
        accountId: bankAccountId,
        format: "pdf",
        pdfBase64,
        dryRun: true,
      },
      logger,
      defaultLocale,
    );
    expect(preview).toMatchObject({
      success: true,
      data: {
        preview: true,
        imported: 2,
        skipped: 0,
        pdfMetadata: {
          pageCount: 2,
          declaredPageCount: 2,
          accountIban: "DE89370400440532013000",
          currency: "EUR",
          periodStart: "2026-11-25",
          periodEnd: "2026-11-26",
          openingBalance: "1000.0000",
          closingBalance: "1185.0101",
          rowCount: 2,
        },
        statementComparison: {
          openingBalance: "1000.0000",
          closingBalance: "1185.0101",
          ledgerOpening: "1000.0000",
          ledgerClosing: "1200.3501",
          openingDifference: "0.0000",
          closingDifference: "-15.3400",
        },
      },
    });
    if (preview.success) {
      expect(preview.data.previewRows).toHaveLength(2);
    }
    expect(
      await testDb
        .select()
        .from(bankStatements)
        .where(eq(bankStatements.companyId, companyId)),
    ).toEqual([]);

    // 2. Confirm persists bank_statements + bank_statement_lines
    const confirmed = await Bank.importStatement(
      accountantId,
      {
        companyId,
        accountId: bankAccountId,
        format: "pdf",
        pdfBase64,
        dryRun: false,
      },
      logger,
      defaultLocale,
    );
    expect(confirmed).toMatchObject({
      success: true,
      data: {
        preview: false,
        imported: 2,
        skipped: 0,
        statementBalances: [
          {
            startDate: "2026-11-25",
            endDate: "2026-11-26",
            openingBalance: "1000.0000",
            closingBalance: "1185.0101",
            currency: "EUR",
            isNew: true,
          },
        ],
      },
    });
    const storedStatements = await testDb
      .select()
      .from(bankStatements)
      .where(eq(bankStatements.companyId, companyId));
    expect(storedStatements).toHaveLength(1);
    const storedStatement = storedStatements[0];
    expect(storedStatement).toBeDefined();
    if (!storedStatement) {
      return;
    }
    const rawFormat = await pg.query<{ source_format: string }>(
      "SELECT source_format FROM bank_statements WHERE id = $1",
      [storedStatement.id],
    );
    expect(rawFormat.rows[0]?.source_format).toBe("pdf");

    const storedLines = await testDb
      .select()
      .from(bankStatementLines)
      .where(eq(bankStatementLines.companyId, companyId));
    expect(storedLines).toHaveLength(2);
    expect(
      storedLines.every(
        (line) =>
          line.statementId === storedStatement.id &&
          line.sourceFormat === "pdf",
      ),
    ).toBe(true);

    // 3. Idempotent re-import produces 0 imported, 2 skipped
    const reimport = await Bank.importStatement(
      accountantId,
      {
        companyId,
        accountId: bankAccountId,
        format: "pdf",
        pdfBase64,
        dryRun: false,
      },
      logger,
      defaultLocale,
    );
    expect(reimport).toMatchObject({
      success: true,
      data: { imported: 0, skipped: 2 },
    });

    // 4. Adjacent-period continuity check: mismatched opening balance rejected with CONFLICT
    const brokenNextPeriodPdf = buildSyntheticPdf([
      [
        "IBAN: DE89370400440532013000",
        "Currency: EUR",
        "Statement period: 2026-11-27 - 2026-11-27",
        "Opening balance: 1,185.0000 EUR",
        "Date  Description  Amount",
        "2026-11-27  Broken boundary tx Ref: PDF-NEXT-BAD  -5.0000 EUR",
        "Closing balance: 1,180.0000 EUR",
        "Page 1 of 1",
      ],
    ]).toString("base64");
    expect(
      await Bank.importStatement(
        accountantId,
        {
          companyId,
          accountId: bankAccountId,
          format: "pdf",
          pdfBase64: brokenNextPeriodPdf,
        },
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });

    // 5. Reconcile the -15.3400 EUR PDF line via split allocation -> posts balanced GL entry
    // and clears closingDifference to 0.0000!
    const expenseLine = storedLines.find(
      (line) => line.transactionId === "PDF-TX-01",
    );
    expect(expenseLine).toBeDefined();
    if (!expenseLine) {
      return;
    }
    const splitResult = await Bank.applySplit(
      accountantId,
      {
        companyId,
        lineId: expenseLine.id,
        confirm: true,
        allocations: [
          {
            targetType: "account",
            targetId: expenseAccountId,
            amount: "-15.3400",
          },
        ],
      },
      logger,
      defaultLocale,
    );
    expect(splitResult.success).toBe(true);

    const [splitRecord] = await testDb
      .select()
      .from(bankStatementLineSplits)
      .where(
        and(
          eq(bankStatementLineSplits.companyId, companyId),
          eq(bankStatementLineSplits.bankStatementLineId, expenseLine.id),
        ),
      );
    expect(splitRecord?.createdJournalEntryId).toBeDefined();
    if (!splitRecord?.createdJournalEntryId) {
      return;
    }
    const [postedEntry] = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, splitRecord.createdJournalEntryId));
    expect(postedEntry?.status).toBe(JournalEntryStatus.POSTED);
    if (!postedEntry) {
      return;
    }

    const legs = await testDb
      .select()
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, postedEntry.id));
    expect(legs).toHaveLength(2);
    expect(legs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          accountId: bankAccountId,
          type: LineType.CREDIT,
          amount: 15.34,
          currency: "EUR",
        }),
        expect.objectContaining({
          accountId: expenseAccountId,
          type: LineType.DEBIT,
          amount: 15.34,
          currency: "EUR",
        }),
      ]),
    );

    // Bank list now reports closingDifference === "0.0000"
    const listed = await Bank.listOpen(
      viewerId,
      {
        companyId,
        accountId: bankAccountId,
        statementId: storedStatement.id,
        status: "all",
        page: 1,
      },
      logger,
      defaultLocale,
    );
    expect(listed).toMatchObject({
      success: true,
      data: {
        statementCounts: { total: 2, matched: 1 },
        statementComparison: {
          openingBalance: "1000.0000",
          closingBalance: "1185.0101",
          ledgerClosing: "1185.0101",
          openingDifference: "0.0000",
          closingDifference: "0.0000",
        },
      },
    });
  });
});
