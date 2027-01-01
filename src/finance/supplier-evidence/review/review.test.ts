import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createHash } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { journalEntries } from "@/chart-of-accounts/db";
import { CompanyMemberRole } from "@/companies/enum";
import { accountingOriginals } from "@/finance/document-archive/db";
import {
  buildUblInvoice,
  type UblInvoiceInput,
  type UblParty,
} from "@/finance/e-invoice/ubl";
import { paymentBillLines, paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";
import { VatTreatment } from "@/tax/compliance/enum";

import { supplierDocumentReviewItems } from "./db";
import {
  ReviewDocumentType,
  ReviewResolveAction,
  ReviewSourceChannel,
  ReviewStatus,
} from "./enum";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let ListRepo: typeof import("./list/repository").SupplierDocumentReviewListRepository;
/** The intake reads only who is asking and with which roles. */
function signedIn(id: string): JwtPrivatePayloadType {
  return { id, leadId: id, roles: [], isPublic: false };
}
let IntakeRepo: typeof import("./intake/repository").SupplierDocumentReviewIntakeRepository;
let ResolveRepo: typeof import("./[reviewId]/resolve/repository").SupplierDocumentReviewResolveRepository;

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const foreignUserId = crypto.randomUUID();
const vendorId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

const supplierParty: UblParty = {
  name: "Tatra Cloud s.r.o.",
  addressLine1: "Hlavná 1",
  addressLine2: null,
  city: "Bratislava",
  postalCode: "811 01",
  country: "SK",
  registrationNumber: "35757442",
  taxId: "2020123456",
  vatNumber: "SK2020123456",
  email: "billing@tatracloud.example",
};

const companyBuyerParty: UblParty = {
  name: "Review Fixture Buyer s.r.o.",
  addressLine1: "Obchodná 5",
  addressLine2: null,
  city: "Košice",
  postalCode: "040 01",
  country: "SK",
  registrationNumber: "31322832",
  taxId: "2021999999",
  vatNumber: "SK2021999999",
  email: "ap@buyer.example",
};

function sampleUblXml(overrides: Partial<UblInvoiceInput> = {}): string {
  return buildUblInvoice({
    documentType: "INVOICE",
    number: "INV-2026-1001",
    issueDate: "2026-11-20",
    dueDate: "2026-12-04",
    supplyDate: "2026-11-18",
    currency: "EUR",
    treatment: VatTreatment.DOMESTIC,
    vatPayer: true,
    notes: ["Pay by SEPA transfer"],
    exemptionReason: null,
    buyerReference: "PO-1001",
    originalInvoice: null,
    iban: "SK3112000000198742637541",
    bic: "SUBASKBX",
    seller: supplierParty,
    buyer: companyBuyerParty,
    lines: [
      {
        description: "Dedicated cluster",
        quantity: 2,
        unitPrice: 100,
        taxRate: 0.23,
        taxAmount: 46,
        lineTotal: 246,
      },
      {
        description: "Backup storage",
        quantity: 3,
        unitPrice: 9.99,
        taxRate: 0.23,
        taxAmount: 6.89,
        lineTotal: 36.86,
      },
    ],
    ...overrides,
  });
}

beforeAll(async () => {
  const listMod = await import("./list/repository");
  const intakeMod = await import("./intake/repository");
  const resolveMod = await import("./[reviewId]/resolve/repository");
  ListRepo = listMod.SupplierDocumentReviewListRepository;
  IntakeRepo = intakeMod.SupplierDocumentReviewIntakeRepository;
  ResolveRepo = resolveMod.SupplierDocumentReviewResolveRepository;

  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY
    );
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY,
      name text NOT NULL,
      vat_number text,
      country text,
      currency text DEFAULT 'EUR',
      fiscal_year_start integer DEFAULT 1,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE IF NOT EXISTS company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS contact_partners (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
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
    CREATE TABLE IF NOT EXISTS payment_bills (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      supplier_name text NOT NULL,
      supplier_vat_number text,
      bill_number text,
      bill_date timestamp NOT NULL,
      due_date timestamp,
      currency text NOT NULL DEFAULT 'EUR',
      status text NOT NULL DEFAULT '${BillStatus.DRAFT}',
      subtotal numeric(12,4) NOT NULL DEFAULT 0,
      tax_amount numeric(12,4) NOT NULL DEFAULT 0,
      total numeric(12,4) NOT NULL DEFAULT 0,
      notes text,
      journal_entry_id uuid,
      paid_at timestamp,
      metadata jsonb,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE IF NOT EXISTS payment_bill_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      bill_id uuid NOT NULL REFERENCES payment_bills(id) ON DELETE CASCADE,
      description text NOT NULL,
      product_id uuid,
      expense_account_id uuid,
      quantity numeric(12,4) NOT NULL DEFAULT 1,
      unit_price numeric(12,4) NOT NULL DEFAULT 0,
      tax_rate numeric(12,4) NOT NULL DEFAULT 0,
      tax_amount numeric(12,4) NOT NULL DEFAULT 0,
      line_total numeric(12,4) NOT NULL DEFAULT 0,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      purchase_order_line_id uuid,
      dimension_id uuid
    );
    CREATE TABLE IF NOT EXISTS journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid,
      entry_number text,
      date timestamp NOT NULL,
      description text,
      memo text,
      status text NOT NULL,
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      source_type text,
      source_id uuid,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS accounting_originals (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      sequence serial NOT NULL UNIQUE,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      bill_id uuid NOT NULL REFERENCES payment_bills(id) ON DELETE RESTRICT,
      document_date date NOT NULL,
      document_year integer NOT NULL,
      bill_number text NOT NULL,
      supplier text NOT NULL,
      amount text NOT NULL,
      currency text NOT NULL,
      filename text NOT NULL,
      mime_type text NOT NULL,
      extension text NOT NULL,
      length integer NOT NULL,
      contents bytea NOT NULL,
      sha256 text NOT NULL,
      recorded_at timestamptz NOT NULL DEFAULT now(),
      recorded_by uuid NOT NULL,
      platform text NOT NULL,
      country text,
      profile text,
      act text,
      source_url text,
      minimum_through date,
      review_reason text NOT NULL,
      UNIQUE (company_id, bill_id, sha256)
    );
    CREATE TABLE IF NOT EXISTS supplier_document_review_items (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      source_channel text NOT NULL,
      status text NOT NULL DEFAULT 'PENDING_REVIEW',
      document_type text NOT NULL DEFAULT 'INVOICE',
      source_filename text,
      source_mime_type text,
      source_sha256 text NOT NULL,
      raw_payload_text text,
      original_file text,
      supplier_name text,
      supplier_vat_number text,
      supplier_registration_number text,
      supplier_iban text,
      matched_vendor_id uuid REFERENCES contact_partners(id) ON DELETE SET NULL,
      document_number text,
      issue_date date,
      due_date date,
      currency text,
      subtotal numeric(14,2),
      tax_amount numeric(14,2),
      total_amount numeric(14,2),
      extracted_lines jsonb NOT NULL DEFAULT '[]'::jsonb,
      field_confidences jsonb NOT NULL DEFAULT '{}'::jsonb,
      overall_confidence numeric(4,3) NOT NULL,
      uncertainty_reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
      duplicate_candidate_bill_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
      correction_history jsonb NOT NULL DEFAULT '[]'::jsonb,
      created_bill_id uuid REFERENCES payment_bills(id) ON DELETE SET NULL,
      resolution_note text,
      resolved_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      resolved_at timestamptz,
      submitted_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      revision integer NOT NULL DEFAULT 1,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  await pg.query("INSERT INTO users (id) VALUES ($1), ($2), ($3)", [
    accountantId,
    viewerId,
    foreignUserId,
  ]);
  await pg.query(
    `INSERT INTO companies (id, name, vat_number, country, currency, fiscal_year_start, is_active)
     VALUES ($1, 'Review Fixture Buyer s.r.o.', 'SK2021999999', 'SK', 'EUR', 1, true),
            ($2, 'Foreign Co Ltd', 'DE123456789', 'DE', 'EUR', 1, true)`,
    [companyId, otherCompanyId],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active)
     VALUES ($1, $2, $3, true),
            ($1, $4, $5, true),
            ($6, $7, $8, true)`,
    [
      companyId,
      accountantId,
      CompanyMemberRole.ACCOUNTANT,
      viewerId,
      CompanyMemberRole.VIEWER,
      otherCompanyId,
      foreignUserId,
      CompanyMemberRole.ACCOUNTANT,
    ],
  );
  await pg.query(
    `INSERT INTO contact_partners (id, company_id, name, vat_number, tax_id, country, is_active, is_vendor)
     VALUES ($1, $2, 'Tatra Cloud s.r.o.', 'SK2020123456', '35757442', 'SK', true, true)`,
    [vendorId, companyId],
  );
});

afterAll(async () => {
  await pg.close();
});

describe("Supplier Document Review Inbox & UBL Intake", () => {
  it("ingests valid UBL XML with vendor matching, high calibrated confidence, and SHA-256 idempotency", async () => {
    const xml = sampleUblXml();
    const expectedSha = createHash("sha256")
      .update(Buffer.from(xml, "utf8"))
      .digest("hex");

    const first = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        ublXml: xml,
        sourceFilename: "tatra-inv-1001.xml",
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );

    expect(first.success).toBe(true);
    if (!first.success) {
      return;
    }
    expect(first.data.reused).toBe(false);
    const { item } = first.data;
    expect(item.status).toBe(ReviewStatus.PENDING_REVIEW);
    expect(item.sourceChannel).toBe(ReviewSourceChannel.UBL_XML);
    expect(item.documentType).toBe(ReviewDocumentType.INVOICE);
    expect(item.sourceSha256).toBe(expectedSha);
    expect(item.matchedVendorId).toBe(vendorId);
    expect(item.supplierName).toBe("Tatra Cloud s.r.o.");
    expect(item.supplierIban).toBe("SK3112000000198742637541");
    expect(item.documentNumber).toBe("INV-2026-1001");
    expect(item.subtotal).toBe("229.97");
    expect(item.taxAmount).toBe("52.89");
    expect(item.totalAmount).toBe("282.86");
    expect(item.extractedLines).toHaveLength(2);
    expect(item.uncertaintyReasons).toEqual([]);
    expect(Number(item.overallConfidence)).toBeGreaterThanOrEqual(0.95);
    expect(item.fieldConfidences["supplierName"]).toMatchObject({
      provenance: "vendor_directory_match",
    });
    expect(
      item.fieldConfidences["supplierName"]?.score ?? 0,
    ).toBeGreaterThanOrEqual(0.95);

    // Re-submitting identical XML is idempotent by (companyId, sourceSha256)
    const second = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        ublXml: xml,
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );
    expect(second.success).toBe(true);
    if (!second.success) {
      return;
    }
    expect(second.data.reused).toBe(true);
    expect(second.data.item.id).toBe(item.id);
  });

  it("scores uncertain email/manual intake with missing fields, low confidence, and unresolved supplier", async () => {
    const res = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        sourceChannel: ReviewSourceChannel.EMAIL_ATTACHMENT,
        documentType: ReviewDocumentType.INVOICE,
        sourceFilename: "scan-receipt-blurry.pdf",
        supplierName: "Unknown Coffee Roasters",
        issueDate: "2026-11-21",
        currency: "EUR",
        subtotal: 40,
        taxAmount: 8,
        totalAmount: 48,
        rawConfidenceHints: {
          supplierName: 0.45,
          totalAmount: 0.55,
        },
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );

    expect(res.success).toBe(true);
    if (!res.success) {
      return;
    }
    const { item } = res.data;
    expect(item.status).toBe(ReviewStatus.PENDING_REVIEW);
    expect(item.matchedVendorId).toBeNull();
    expect(item.fieldConfidences["documentNumber"]).toEqual({
      score: 0,
      provenance: "missing",
      reason: "missing_document_number",
    });
    expect(item.fieldConfidences["supplierName"]?.provenance).toBe(
      "extracted_unverified",
    );
    expect(item.fieldConfidences["supplierName"]?.score).toBe(0.45);
    expect(item.uncertaintyReasons).toContain("missing_document_number");
    expect(item.uncertaintyReasons).toContain("missing_lines");
    expect(item.uncertaintyReasons).toContain("unresolved_supplier");
    expect(item.uncertaintyReasons).toContain("low_extraction_confidence");
    expect(Number(item.overallConfidence)).toBeLessThan(0.65);
  });

  it("flags buyer VAT mismatch and arithmetic line-sum mismatch with lowered confidence", async () => {
    const mismatchedBuyerXml = sampleUblXml({
      number: "INV-2026-WRONG-BUYER",
      buyer: { ...companyBuyerParty, vatNumber: "DE999888777" },
    }).replace(
      '<cbc:TaxExclusiveAmount currencyID="EUR">229.97</cbc:TaxExclusiveAmount>',
      '<cbc:TaxExclusiveAmount currencyID="EUR">230.50</cbc:TaxExclusiveAmount>',
    );

    const res = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        ublXml: mismatchedBuyerXml,
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );

    expect(res.success).toBe(true);
    if (!res.success) {
      return;
    }
    const { item } = res.data;
    expect(item.uncertaintyReasons).toContain("buyer_vat_mismatch");
    expect(item.uncertaintyReasons).toContain("line_sum_mismatch");
    expect(item.uncertaintyReasons).toContain("tax_total_mismatch");
    expect(
      item.fieldConfidences["totalAmount"]?.score ?? 1,
    ).toBeLessThanOrEqual(0.4);
    expect(item.fieldConfidences["lines"]?.score ?? 1).toBeLessThanOrEqual(0.4);
    expect(Number(item.overallConfidence)).toBeLessThanOrEqual(0.45);
  });

  it("rejects XXE/DOCTYPE XML payloads on intake without persisting any row", async () => {
    const beforeCount = (
      await testDb
        .select({ id: supplierDocumentReviewItems.id })
        .from(supplierDocumentReviewItems)
        .where(eq(supplierDocumentReviewItems.companyId, companyId))
    ).length;

    const xxe = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        ublXml:
          '<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><Invoice><ID>&xxe;</ID></Invoice>',
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );
    expect(xxe.success).toBe(false);
    if (!xxe.success) {
      expect(xxe.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    const afterCount = (
      await testDb
        .select({ id: supplierDocumentReviewItems.id })
        .from(supplierDocumentReviewItems)
        .where(eq(supplierDocumentReviewItems.companyId, companyId))
    ).length;
    expect(afterCount).toBe(beforeCount);
  });

  it("detects possible duplicate AP bills by supplier + document number", async () => {
    const existingBillId = crypto.randomUUID();
    await testDb.insert(paymentBills).values({
      id: existingBillId,
      companyId,
      supplierName: "Tatra Cloud s.r.o.",
      supplierVatNumber: "SK2020123456",
      billNumber: "INV-2026-DUP-77",
      billDate: new Date("2026-11-20T00:00:00Z"),
      currency: "EUR",
      status: BillStatus.DRAFT,
      subtotal: 229.97,
      taxAmount: 52.89,
      total: 282.86,
    });

    const dupXml = sampleUblXml({ number: "INV-2026-DUP-77" });
    const res = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        ublXml: dupXml,
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );

    expect(res.success).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.item.uncertaintyReasons).toContain("possible_duplicate");
    expect(res.data.item.duplicateCandidateBillIds).toContain(existingBillId);
  });

  it("records field correction audit trail and enforces optimistic revision concurrency", async () => {
    const intakeRes = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        sourceChannel: ReviewSourceChannel.PDF_UPLOAD,
        supplierName: "Tatra C1oud s.r.o.",
        documentNumber: "INV-OCR-009",
        issueDate: "2026-11-22",
        currency: "EUR",
        subtotal: 100,
        taxAmount: 23,
        totalAmount: 123,
        extractedLines: [
          {
            description: "OCR line",
            quantity: 1,
            unitPrice: 100,
            taxRate: 0.23,
            taxAmount: 23,
            lineTotal: 123,
          },
        ],
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );
    expect(intakeRes.success).toBe(true);
    if (!intakeRes.success) {
      return;
    }
    const reviewId = intakeRes.data.item.id;

    const saved = await ResolveRepo.resolve(
      accountantId,
      { reviewId },
      {
        companyId,
        action: ReviewResolveAction.SAVE_CORRECTIONS,
        expectedRevision: 1,
        supplierName: "Tatra Cloud s.r.o.",
        documentNumber: "INV-2026-009",
        correctionReason: "Fixed OCR typo in supplier name and document number",
      },
      logger,
      defaultLocale,
    );

    expect(saved.success).toBe(true);
    if (!saved.success) {
      return;
    }
    expect(saved.data.createdBillId).toBeNull();
    expect(saved.data.item.revision).toBe(2);
    expect(saved.data.item.matchedVendorId).toBe(vendorId);
    expect(saved.data.item.correctionHistory).toHaveLength(2);
    expect(saved.data.item.correctionHistory[0]).toMatchObject({
      field: "supplierName",
      before: "Tatra C1oud s.r.o.",
      after: "Tatra Cloud s.r.o.",
      reason: "Fixed OCR typo in supplier name and document number",
      actorUserId: accountantId,
    });
    expect(saved.data.item.fieldConfidences["supplierName"]).toMatchObject({
      score: 0.99,
      provenance: "manual_correction",
    });

    // Stale revision fails cleanly with CONFLICT
    const stale = await ResolveRepo.resolve(
      accountantId,
      { reviewId },
      {
        companyId,
        action: ReviewResolveAction.SAVE_CORRECTIONS,
        expectedRevision: 1,
        documentNumber: "STALE-UPDATE",
      },
      logger,
      defaultLocale,
    );
    expect(stale.success).toBe(false);
    if (!stale.success) {
      expect(stale.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }
  });

  it("handles concurrent approve_to_draft calls idempotently: AT MOST ONE DRAFT bill + lines + archived XML + ZERO GL entries", async () => {
    const xml = sampleUblXml({ number: "INV-2026-CONCURRENT-1" });
    const intakeRes = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        ublXml: xml,
        sourceFilename: "concurrent-1.xml",
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );
    expect(intakeRes.success).toBe(true);
    if (!intakeRes.success) {
      return;
    }
    const reviewId = intakeRes.data.item.id;
    const expectedSha = intakeRes.data.item.sourceSha256;

    const [r1, r2] = await Promise.all([
      ResolveRepo.resolve(
        accountantId,
        { reviewId },
        {
          companyId,
          action: ReviewResolveAction.APPROVE_TO_DRAFT,
          expectedRevision: 1,
          resolutionNote: "Approved into AP draft",
        },
        logger,
        defaultLocale,
      ),
      ResolveRepo.resolve(
        accountantId,
        { reviewId },
        {
          companyId,
          action: ReviewResolveAction.APPROVE_TO_DRAFT,
          expectedRevision: 1,
          resolutionNote: "Concurrent duplicate approval click",
        },
        logger,
        defaultLocale,
      ),
    ]);

    const outcomes = [r1, r2];
    const successes = outcomes.filter((o) => o.success);
    const conflicts = outcomes.filter(
      (o) => !o.success && o.errorType === ErrorResponseTypes.CONFLICT,
    );
    expect(successes).toHaveLength(1);
    expect(conflicts).toHaveLength(1);

    const winner = successes[0];
    if (!winner?.success) {
      return;
    }
    const createdBillId = winner.data.createdBillId;
    expect(createdBillId).toBeTruthy();
    if (!createdBillId) {
      return;
    }

    // Verify AT MOST ONE DRAFT bill was inserted
    const bills = await testDb
      .select()
      .from(paymentBills)
      .where(eq(paymentBills.billNumber, "INV-2026-CONCURRENT-1"));
    expect(bills).toHaveLength(1);
    expect(bills[0]).toMatchObject({
      id: createdBillId,
      companyId,
      status: BillStatus.DRAFT,
      supplierName: "Tatra Cloud s.r.o.",
      currency: "EUR",
      subtotal: 229.97,
      taxAmount: 52.89,
      total: 282.86,
      journalEntryId: null,
    });

    // Verify lines were persisted
    const lines = await testDb
      .select()
      .from(paymentBillLines)
      .where(eq(paymentBillLines.billId, createdBillId));
    expect(lines).toHaveLength(2);
    expect(lines[0]?.description).toBe("Dedicated cluster");
    expect(lines[1]?.description).toBe("Backup storage");

    // Verify original UBL XML archived with exact SHA-256
    const originals = await testDb
      .select()
      .from(accountingOriginals)
      .where(eq(accountingOriginals.billId, createdBillId));
    expect(originals).toHaveLength(1);
    expect(originals[0]?.sha256).toBe(expectedSha);

    // Verify ZERO GL journal entries created (never auto-posts!)
    const journals = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.companyId, companyId));
    expect(journals).toHaveLength(0);
  });

  it("never turns a supplier's credit note into a bill to pay", async () => {
    const intake = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        sourceChannel: ReviewSourceChannel.MANUAL_INTAKE,
        documentType: ReviewDocumentType.CREDIT_NOTE,
        supplierName: "Refunding Supplier",
        documentNumber: "CN-1",
        issueDate: "2026-12-01",
        currency: "EUR",
        totalAmount: 119,
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );
    expect(intake.success).toBe(true);
    if (!intake.success) {
      return;
    }
    const approved = await ResolveRepo.resolve(
      accountantId,
      { reviewId: intake.data.item.id },
      { companyId, action: ReviewResolveAction.APPROVE_TO_DRAFT },
      logger,
      defaultLocale,
    );
    expect(approved.success).toBe(false);
    if (!approved.success) {
      expect(approved.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }
  });

  it("rejects documents with a mandatory note and creates 0 bills and 0 GL entries", async () => {
    const intakeRes = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        sourceChannel: ReviewSourceChannel.PHOTO_UPLOAD,
        supplierName: "Spam Invoice Co",
        documentNumber: "SPAM-404",
        issueDate: "2026-11-23",
        currency: "EUR",
        totalAmount: 999,
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );
    expect(intakeRes.success).toBe(true);
    if (!intakeRes.success) {
      return;
    }
    const reviewId = intakeRes.data.item.id;

    // Missing resolutionNote fails validation
    const noNote = await ResolveRepo.resolve(
      accountantId,
      { reviewId },
      {
        companyId,
        action: ReviewResolveAction.REJECT,
        expectedRevision: 1,
      },
      logger,
      defaultLocale,
    );
    expect(noNote.success).toBe(false);
    if (!noNote.success) {
      expect(noNote.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    const rejected = await ResolveRepo.resolve(
      accountantId,
      { reviewId },
      {
        companyId,
        action: ReviewResolveAction.REJECT,
        expectedRevision: 1,
        resolutionNote: "Unrecognized vendor / fraudulent solicitation",
      },
      logger,
      defaultLocale,
    );
    expect(rejected.success).toBe(true);
    if (!rejected.success) {
      return;
    }
    expect(rejected.data.item.status).toBe(ReviewStatus.REJECTED);
    expect(rejected.data.item.resolvedByUserId).toBe(accountantId);
    expect(rejected.data.item.resolvedAt).toBeTruthy();
    expect(rejected.data.createdBillId).toBeNull();

    // Verify 0 bills created for rejected doc
    const spamBills = await testDb
      .select()
      .from(paymentBills)
      .where(eq(paymentBills.billNumber, "SPAM-404"));
    expect(spamBills).toHaveLength(0);
  });

  it("searches supplier documents by localized amount before paging", async () => {
    const intake = await IntakeRepo.intake(
      signedIn(accountantId),
      {
        companyId,
        sourceChannel: ReviewSourceChannel.MANUAL_INTAKE,
        supplierName: "Paging fixture",
        documentNumber: "PAGING-50",
        totalAmount: 783.41,
        currency: "EUR",
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );
    expect(intake.success).toBe(true);
    const result = await ListRepo.list(
      viewerId,
      { companyId, limit: 1, page: 2, search: "783,41" },
      logger,
      "de-DE",
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.pagination).toEqual({
        currentPage: 1,
        pageCount: 1,
        pageSizeApplied: 1,
        totalCount: 1,
      });
      expect(result.data.items.map((item) => item.documentNumber)).toEqual([
        "PAGING-50",
      ]);
    }
  });

  it("enforces VIEWER read-only permissions and foreign company 403 isolation", async () => {
    const viewerList = await ListRepo.list(
      viewerId,
      { companyId, limit: 50 },
      logger,
      defaultLocale,
    );
    expect(viewerList.success).toBe(true);
    if (viewerList.success) {
      expect(viewerList.data.canManage).toBe(false);
      expect(viewerList.data.items.length).toBeGreaterThan(0);
    }

    const firstReviewId = viewerList.success
      ? viewerList.data.items[0]?.id
      : undefined;
    expect(firstReviewId).toBeDefined();
    if (!firstReviewId) {
      return;
    }

    // VIEWER cannot intake or resolve
    const viewerIntake = await IntakeRepo.intake(
      signedIn(viewerId),
      {
        companyId,
        sourceChannel: ReviewSourceChannel.MANUAL_INTAKE,
        supplierName: "Blocked Viewer",
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );
    expect(viewerIntake.success).toBe(false);
    if (!viewerIntake.success) {
      expect(viewerIntake.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const viewerResolve = await ResolveRepo.resolve(
      viewerId,
      { reviewId: firstReviewId },
      {
        companyId,
        action: ReviewResolveAction.REJECT,
        resolutionNote: "Not allowed",
      },
      logger,
      defaultLocale,
    );
    expect(viewerResolve.success).toBe(false);
    if (!viewerResolve.success) {
      expect(viewerResolve.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Foreign company member gets 403 across list, intake, detail, and resolve
    const foreignList = await ListRepo.list(
      foreignUserId,
      { companyId, limit: 50 },
      logger,
      defaultLocale,
    );
    expect(foreignList.success).toBe(false);
    if (!foreignList.success) {
      expect(foreignList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const foreignIntake = await IntakeRepo.intake(
      signedIn(foreignUserId),
      {
        companyId,
        sourceChannel: ReviewSourceChannel.MANUAL_INTAKE,
        supplierName: "Foreign Attempt",
        forceDuplicate: false,
      },
      logger,
      defaultLocale,
    );
    expect(foreignIntake.success).toBe(false);
    if (!foreignIntake.success) {
      expect(foreignIntake.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const foreignDetail = await ResolveRepo.get(
      foreignUserId,
      { reviewId: firstReviewId },
      { companyId },
      logger,
      defaultLocale,
    );
    expect(foreignDetail.success).toBe(false);
    if (!foreignDetail.success) {
      expect(foreignDetail.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
  });
});
