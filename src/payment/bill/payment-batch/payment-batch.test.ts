import {
  applyTestMigrationStatements,
  applyTestMigrations,
} from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { accountingImportApplications } from "@/finance/accounting-import/db";
import { accountingOriginals } from "@/finance/document-archive/db";
import { billMailboxReview } from "@/messenger/system-mailbox/bills/db";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { BillStatus } from "@/payment/enum";
import {
  VendorCreditAllocationKind,
  VendorCreditStatus,
} from "@/payment/vendor-credit/enum";

import {
  amountToCents,
  buildSepaPain001Xml,
  formatCentsDecimal,
  isValidBic,
  isValidIban,
  usesIban,
  normalizeIban,
  sanitizeSepaText,
  SEPA_PAIN_001_NAMESPACE,
  sha256Hex,
} from "./sepa-pain001";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);

const companyId = crypto.randomUUID();
const foreignCompanyId = crypto.randomUUID();
const makerAccountantId = crypto.randomUUID();
const makerAdminId = crypto.randomUUID();
const checkerAdminId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();
const apAccountId = crypto.randomUUID();
const bankAccountId = crypto.randomUUID();

// Synthetic ISO 13616 Mod-97 valid test IBANs (public test fixtures only)
const DEBTOR_IBAN_DE = "DE89370400440532013000";
const CREDITOR_IBAN_SK = "SK3112000000198742637541";
const CREDITOR_IBAN_AT = "AT611904300234573201";
const CREDITOR_IBAN_NL = "NL91ABNA0417164300";

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY,
      email text NOT NULL,
      public_name text NOT NULL DEFAULT '',
      locale text NOT NULL DEFAULT 'en-GLOBAL',
      is_active boolean NOT NULL DEFAULT true,
      is_banned boolean NOT NULL DEFAULT false
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type text NOT NULL,
      title text NOT NULL,
      body text,
      link text,
      read boolean NOT NULL DEFAULT false,
      dedupe_key text,
      metadata jsonb NOT NULL DEFAULT '{}',
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (user_id, dedupe_key)
    );
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY,
      name text NOT NULL,
      currency text DEFAULT 'EUR',
      country text DEFAULT 'SK',
      is_active boolean NOT NULL DEFAULT true,
      owner_user_id uuid NOT NULL
    );
    CREATE TABLE IF NOT EXISTS company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS company_payment_settings (
      company_id uuid PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
      bank_account_holder text,
      bank_iban text,
      bank_bic text,
      shared_supplier_accounts jsonb NOT NULL DEFAULT '[]',
      stripe_enabled boolean NOT NULL DEFAULT false,
      stripe_account_label text,
      stripe_clearing_account_id uuid,
      auto_book_stripe_payments boolean NOT NULL DEFAULT true,
      recurring_invoices_enabled boolean NOT NULL DEFAULT false,
      updated_by_user_id uuid,
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS payment_bills (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      supplier_name text NOT NULL,
      supplier_vat_number text,
      bill_number text,
      bill_date timestamp NOT NULL DEFAULT now(),
      due_date timestamp,
      currency text NOT NULL DEFAULT 'EUR',
      status text NOT NULL DEFAULT 'DRAFT',
      subtotal numeric(12, 4) NOT NULL DEFAULT 0,
      tax_amount numeric(12, 4) NOT NULL DEFAULT 0,
      total numeric(12, 4) NOT NULL DEFAULT 0,
      notes text,
      journal_entry_id uuid,
      paid_at timestamp,
      metadata jsonb,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE IF NOT EXISTS account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      type text NOT NULL,
      subtype text NOT NULL,
      code text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      is_postable boolean NOT NULL DEFAULT true
    );
    ${CHART_TEST_DDL}
    CREATE TABLE IF NOT EXISTS journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid,
      entry_number text,
      date timestamp NOT NULL DEFAULT now(),
      description text,
      memo text,
      status text NOT NULL,
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      source_type text,
      source_id uuid,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id),
      account_id uuid NOT NULL REFERENCES account_nodes(id),
      type text NOT NULL,
      amount numeric(14, 4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14, 4),
      functional_currency text,
      exchange_rate numeric(16, 8),
      description text,
      sort_order int DEFAULT 0,
      created_at timestamp NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS payment_batches (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      batch_number text NOT NULL,
      status text NOT NULL DEFAULT 'PENDING_APPROVAL',
      currency text NOT NULL,
      debtor_name text NOT NULL,
      debtor_iban text NOT NULL,
      debtor_bic text,
      requested_execution_date date NOT NULL,
      item_count integer NOT NULL,
      control_sum numeric(14, 2) NOT NULL,
      idempotency_key text,
      prepared_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      approved_by_user_id uuid REFERENCES users(id) ON DELETE RESTRICT,
      approved_at timestamp,
      approval_note text,
      exported_by_user_id uuid REFERENCES users(id) ON DELETE RESTRICT,
      exported_at timestamp,
      export_sha256 text,
      revision integer NOT NULL DEFAULT 1,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      CONSTRAINT uq_payment_batches_company_number UNIQUE (company_id, batch_number),
      CONSTRAINT uq_payment_batches_company_idempotency UNIQUE (company_id, idempotency_key)
    );
    CREATE INDEX IF NOT EXISTS idx_payment_batches_company_status
      ON payment_batches (company_id, status);
    CREATE INDEX IF NOT EXISTS idx_payment_batches_company_created
      ON payment_batches (company_id, created_at);

    CREATE TABLE IF NOT EXISTS payment_batch_items (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      batch_id uuid NOT NULL REFERENCES payment_batches(id) ON DELETE CASCADE,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      bill_id uuid NOT NULL REFERENCES payment_bills(id) ON DELETE RESTRICT,
      supplier_name text NOT NULL,
      bill_number text NOT NULL,
      creditor_iban text NOT NULL,
      creditor_bic text,
      remittance_info text NOT NULL,
      end_to_end_id text NOT NULL,
      amount numeric(14, 2) NOT NULL,
      currency text NOT NULL,
      bill_open_amount_at_prep numeric(14, 2) NOT NULL,
      discount_amount numeric(14,2),
      discount_until date,
      created_at timestamp NOT NULL DEFAULT now(),
      CONSTRAINT uq_payment_batch_items_batch_bill UNIQUE (batch_id, bill_id)
    );
    CREATE INDEX IF NOT EXISTS idx_payment_batch_items_company_bill
      ON payment_batch_items (company_id, bill_id);
    CREATE INDEX IF NOT EXISTS idx_payment_batch_items_batch
      ON payment_batch_items (batch_id);
  `);

  await pg.query(
    `INSERT INTO users (id, email) VALUES
      ($1, 'maker.accountant@example.test'),
      ($2, 'maker.admin@example.test'),
      ($3, 'checker.admin@example.test'),
      ($4, 'viewer@example.test'),
      ($5, 'outsider@example.test')`,
    [makerAccountantId, makerAdminId, checkerAdminId, viewerId, outsiderId],
  );
  await pg.query(
    `INSERT INTO companies (id, name, currency, country, owner_user_id) VALUES
      ($1, 'Danube Ledger GmbH', 'EUR', 'DE', $3),
      ($2, 'Foreign Holdings AG', 'EUR', 'AT', $4)`,
    [companyId, foreignCompanyId, checkerAdminId, outsiderId],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ($1, $2, $7, true),
      ($1, $3, $8, true),
      ($1, $4, $9, true),
      ($1, $5, $10, true),
      ($6, $11, $9, true)`,
    [
      companyId,
      makerAccountantId,
      makerAdminId,
      checkerAdminId,
      viewerId,
      foreignCompanyId,
      CompanyMemberRole.ACCOUNTANT,
      CompanyMemberRole.ADMIN,
      CompanyMemberRole.OWNER,
      CompanyMemberRole.VIEWER,
      outsiderId,
    ],
  );
  await pg.query(
    `INSERT INTO company_payment_settings (company_id, bank_account_holder, bank_iban, bank_bic)
     VALUES ($1, 'Danube Ledger GmbH', $2, 'COBADEFFXXX')`,
    [companyId, DEBTOR_IBAN_DE],
  );
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, type, subtype, code) VALUES
      ($1, $3, $4, $5, '321'),
      ($2, $3, $6, $7, '221')`,
    [
      apAccountId,
      bankAccountId,
      companyId,
      AccountType.LIABILITY,
      AccountSubtype.ACCOUNTS_PAYABLE,
      AccountType.ASSET,
      AccountSubtype.BANK,
    ],
  );
});

beforeAll(async () => {
  // Bill open balances also subtract bank-split allocations and supplier credit notes.
  await pg.exec(CONTACT_PARTNERS_TEST_DDL);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  await pg.exec(
    "CREATE TABLE IF NOT EXISTS supplier_evidence_records (id uuid PRIMARY KEY, company_id uuid NOT NULL, bill_id uuid, kind text NOT NULL)",
  );
  // What the search for bills that exist twice reads.
  await pg.exec(
    [accountingOriginals, billMailboxReview, accountingImportApplications]
      .map(looseTable)
      .join("\n"),
  );
  await pg.exec(
    "ALTER TABLE payment_bills ADD COLUMN IF NOT EXISTS supplier_vat_number text, ADD COLUMN IF NOT EXISTS tax_amount numeric(12,4)",
  );
  await pg.exec(
    "ALTER TABLE contact_partners ADD COLUMN IF NOT EXISTS vendor_payment_terms_id uuid, ADD COLUMN IF NOT EXISTS iban text, ADD COLUMN IF NOT EXISTS bic text, ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true",
  );
  await applyTestMigrations(pg, "20261211141306_dusty_fallen_one");
  await applyTestMigrationStatements(
    pg,
    "20261211162538_sourcing_payment_plan",
    (statement) =>
      statement.includes('"payment_bill_schedules"') &&
      !statement.includes("purchase"),
  );
});

afterAll(async () => {
  await pg.close();
});

async function insertBill(params: {
  companyId?: string;
  supplierName: string;
  billNumber: string;
  status: string;
  currency?: string;
  total: number;
  paidAt?: Date | null;
  metadata?: Record<string, string>;
}): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_bills
      (id, company_id, supplier_name, bill_number, bill_date, currency, status, subtotal, tax_amount, total, paid_at, metadata)
     VALUES ($1, $2, $3, $4, now(), $5, $6, $7, 0, $7, $8, $9::jsonb)`,
    [
      id,
      params.companyId ?? companyId,
      params.supplierName,
      params.billNumber,
      params.currency ?? "EUR",
      params.status,
      params.total,
      params.paidAt ? params.paidAt.toISOString() : null,
      params.metadata ? JSON.stringify(params.metadata) : null,
    ],
  );
  return id;
}

async function postPartialApPayment(
  billId: string,
  amount: number,
  currency = "EUR",
): Promise<void> {
  const jeId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, entry_number, status, source_type, source_id)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      jeId,
      companyId,
      `JE-TEST-${jeId.slice(0, 6)}`,
      JournalEntryStatus.POSTED,
      JournalSourceType.AP_PAYMENT,
      billId,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency) VALUES
      ($1, $2, $4, $6, $7),
      ($1, $3, $5, $6, $7)`,
    [
      jeId,
      apAccountId,
      bankAccountId,
      LineType.DEBIT,
      LineType.CREDIT,
      amount,
      currency,
    ],
  );
}

async function countJournalRows(): Promise<{
  entries: number;
  lines: number;
}> {
  const { rows: entryRows } = await pg.query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM journal_entries`,
  );
  const { rows: lineRows } = await pg.query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM journal_entry_lines`,
  );
  return {
    entries: entryRows[0]?.count ?? 0,
    lines: lineRows[0]?.count ?? 0,
  };
}

describe("SEPA pain.001.001.03 & IBAN Mod-97 pure unit tests", () => {
  it("validates ISO 13616 IBAN checksums and country lengths strictly", () => {
    expect(isValidIban(DEBTOR_IBAN_DE)).toBe(true);
    expect(isValidIban("de89 3704 0044 0532 0130 00")).toBe(true);
    expect(isValidIban(CREDITOR_IBAN_SK)).toBe(true);
    expect(isValidIban(CREDITOR_IBAN_AT)).toBe(true);
    // Companies outside the IBAN area keep their plain account number.
    expect(usesIban("DE")).toBe(true);
    expect(usesIban("IN")).toBe(false);
    expect(usesIban(null)).toBe(false);
    expect(isValidIban(CREDITOR_IBAN_NL)).toBe(true);
    expect(normalizeIban(" sk31 1200 0000 1987 4263 7541 ")).toBe(
      CREDITOR_IBAN_SK,
    );

    // Invalid check digits
    expect(isValidIban("DE00370400440532013000")).toBe(false);
    expect(isValidIban("DE89370400440532013001")).toBe(false);
    // Wrong country length (DE must be 22)
    expect(isValidIban("DE893704004405320130")).toBe(false);
    // Non-alphanumeric / too short
    expect(isValidIban("DE89-3704-0044")).toBe(false);
    expect(isValidIban("")).toBe(false);

    // BIC validation
    expect(isValidBic("COBADEFFXXX")).toBe(true);
    expect(isValidBic("GIBASKBX")).toBe(true);
    expect(isValidBic("BAD")).toBe(false);
    expect(isValidBic("1234DEFF")).toBe(false);
  });

  it("builds strict pain.001.001.03 XML with escaping, exact CtrlSum, NbOfTxs, and deterministic SHA-256", () => {
    expect(sanitizeSepaText("Müller & Söhne <Test>", 70)).toBe(
      "Muller + Sohne Test",
    );
    expect(
      formatCentsDecimal(amountToCents("100.10") + amountToCents("200.20")),
    ).toBe("300.30");

    const input = {
      messageId: "MSG-PAY-2026-0001",
      paymentInfoId: "PMT-PAY-2026-0001",
      creationDateTime: new Date("2026-12-07T12:30:00.000Z"),
      requestedExecutionDate: "2026-12-10",
      debtorName: "Danube O'Brien & Co. GmbH",
      debtorIban: DEBTOR_IBAN_DE,
      debtorBic: "COBADEFFXXX",
      currency: "EUR",
      items: [
        {
          endToEndId: "E2E-PAY-2026-0001-1",
          amountCents: 10_010,
          creditorName: "O'Reilly <Parts> s.r.o.",
          creditorIban: CREDITOR_IBAN_SK,
          creditorBic: "GIBASKBX",
          remittanceInfo: "Bill INV-2026-001 <urgent> & O'Brien",
        },
        {
          endToEndId: "E2E-PAY-2026-0001-2",
          amountCents: 20_020,
          creditorName: "Bäcker Wien GmbH",
          creditorIban: CREDITOR_IBAN_AT,
          creditorBic: null,
          remittanceInfo: "Rechnung 2026-002",
        },
      ],
    };

    const first = buildSepaPain001Xml(input);
    const second = buildSepaPain001Xml(input);

    expect(first.xml).toBe(second.xml);
    expect(first.sha256).toBe(second.sha256);
    expect(first.sha256).toBe(sha256Hex(first.xml));
    expect(first.nbOfTxs).toBe(2);
    expect(first.ctrlSum).toBe("300.30");

    expect(first.xml).toContain(`xmlns="${SEPA_PAIN_001_NAMESPACE}"`);
    expect(first.xml).toContain("<CstmrCdtTrfInitn>");
    expect(first.xml).toContain("<MsgId>MSG-PAY-2026-0001</MsgId>");
    expect(first.xml).toContain("<CreDtTm>2026-12-07T12:30:00Z</CreDtTm>");
    expect(first.xml).toContain("<NbOfTxs>2</NbOfTxs>");
    expect(first.xml).toContain("<CtrlSum>300.30</CtrlSum>");
    expect(first.xml).toContain("<PmtMtd>TRF</PmtMtd>");
    expect(first.xml).toContain("<BtchBookg>true</BtchBookg>");
    expect(first.xml).toContain("<Cd>SEPA</Cd>");
    expect(first.xml).toContain("<ReqdExctnDt>2026-12-10</ReqdExctnDt>");
    expect(first.xml).toContain("<ChrgBr>SLEV</ChrgBr>");
    expect(first.xml).toContain(`<IBAN>${DEBTOR_IBAN_DE}</IBAN>`);
    expect(first.xml).toContain("<BIC>COBADEFFXXX</BIC>");
    expect(first.xml).toContain('<InstdAmt Ccy="EUR">100.10</InstdAmt>');
    expect(first.xml).toContain('<InstdAmt Ccy="EUR">200.20</InstdAmt>');
    // Apostrophe is XML-escaped and angle brackets cannot inject tags
    expect(first.xml).toContain("O&apos;Reilly Parts s.r.o.");
    expect(first.xml).toContain("Danube O&apos;Brien + Co. GmbH");
    expect(first.xml).not.toContain("<Parts>");
    expect(first.xml).not.toContain("<urgent>");
    // Second item has no BIC -> no empty CdtrAgt
    expect(first.xml.match(/<CdtrAgt>/g)?.length).toBe(1);

    // Without debtorBic -> EPC NOTPROVIDED fallback
    const noBic = buildSepaPain001Xml({ ...input, debtorBic: null });
    expect(noBic.xml).toContain("<Othr>\n            <Id>NOTPROVIDED</Id>");
  });
});

describe("AP Mass Payment Batch DB integration tests (PGlite)", () => {
  it("holds approval and export until Audit Checks verifies the changed payout account", async () => {
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");
    const { PaymentBatchApproveRepository } =
      await import("./[batchId]/approve/repository");
    const { PaymentBatchExportRepository } =
      await import("./[batchId]/export/repository");
    const { AuditControlsResolveRepository } =
      await import("@/finance/audit-controls/[findingId]/resolve/repository");
    const { AuditControlsScanRepository } =
      await import("@/finance/audit-controls/scan/repository");
    const supplierName = "Supplier with a verified bank-account change";
    const prior = await insertBill({
      supplierName,
      billNumber: "IBAN-PRIOR",
      status: BillStatus.PAID,
      total: 25,
      metadata: { supplierIban: CREDITOR_IBAN_SK },
    });
    const changeBill = await insertBill({
      supplierName,
      billNumber: "IBAN-CHANGE",
      status: BillStatus.APPROVED,
      total: 25,
      metadata: { supplierIban: CREDITOR_IBAN_AT },
    });
    const nextBill = await insertBill({
      supplierName,
      billNumber: "IBAN-NEXT",
      status: BillStatus.APPROVED,
      total: 25,
      metadata: { supplierIban: CREDITOR_IBAN_AT },
    });
    await pg.query(
      `UPDATE payment_bills SET bill_date = CASE
         WHEN id = $1 THEN '2026-01-03'::timestamp
         WHEN id = $2 THEN '2026-01-04'::timestamp ELSE '2026-01-05'::timestamp END
       WHERE id IN ($1, $2, $3)`,
      [prior, changeBill, nextBill],
    );
    const prepared = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-12",
        items: [{ billId: nextBill }],
      },
      logger,
    );
    expect(prepared.success).toBe(true);
    if (!prepared.success || !prepared.data.id) {
      return;
    }
    const batchId = prepared.data.id;
    const approve = () =>
      PaymentBatchApproveRepository.reviewBatch(
        checkerAdminId,
        { batchId },
        { action: "approve", expectedRevision: 1 },
        logger,
      );
    const exportBatch = () =>
      PaymentBatchExportRepository.exportBatch(
        makerAccountantId,
        { batchId },
        { format: "sepa_pain001" },
        logger,
      );
    expect(await approve()).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
      message: expect.stringContaining("IBAN-NEXT"),
    });

    async function scanIban() {
      // IBAN checks remain available for companies without a finance profile.
      await pg.query("UPDATE companies SET country = 'US' WHERE id = $1", [
        companyId,
      ]);
      try {
        return await AuditControlsScanRepository.scan(
          { companyId, periodFrom: "2026-01-01", periodTo: "2026-01-31" },
          makerAccountantId,
          logger,
          defaultLocale,
        );
      } finally {
        await pg.query("UPDATE companies SET country = 'DE' WHERE id = $1", [
          companyId,
        ]);
      }
    }
    const scanned = await scanIban();
    expect(scanned).toMatchObject({
      success: true,
      data: {
        profileId: null,
        scannedRules: ["SUPPLIER_IBAN_CHANGE"],
        newFindings: 1,
        findings: [{ entityId: changeBill, status: "OPEN" }],
      },
    });
    const findingId = scanned.success
      ? scanned.data.findings[0]?.id
      : undefined;
    if (!findingId) {
      return;
    }
    const review = async (status: "OPEN" | "RESOLVED_VALID") => {
      const { rows } = await pg.query<{ updated_at: Date }>(
        // The app writes UTC; a bare timestamp would be read as local time.
        "SELECT updated_at AT TIME ZONE 'UTC' AS updated_at FROM audit_control_findings WHERE id = $1",
        [findingId],
      );
      return AuditControlsResolveRepository.resolve(
        findingId,
        {
          companyId,
          status,
          expectedUpdatedAt: rows[0]?.updated_at.toISOString(),
          resolutionNote: "Matched to the supplier confirmation.",
        },
        makerAccountantId,
        logger,
        defaultLocale,
      );
    };
    expect(
      await AuditControlsResolveRepository.resolve(
        findingId,
        {
          companyId,
          status: "RESOLVED_VALID",
          expectedUpdatedAt: "2026-01-01T00:00:00.000Z",
          resolutionNote: "I reviewed a prior version of the finding.",
        },
        makerAccountantId,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });
    expect(await review("RESOLVED_VALID")).toMatchObject({ success: true });
    expect(await approve()).toMatchObject({
      success: true,
      data: { status: "APPROVED" },
    });
    await pg.query("UPDATE payment_bills SET metadata = $1 WHERE id = $2", [
      JSON.stringify({ supplierIban: CREDITOR_IBAN_NL }),
      prior,
    ]);
    expect(await scanIban()).toMatchObject({
      success: true,
      data: {
        newFindings: 0,
        findings: [
          {
            id: findingId,
            status: "OPEN",
            evidence: { previousIban: CREDITOR_IBAN_NL },
          },
        ],
      },
    });
    expect(await exportBatch()).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });
    expect(await review("RESOLVED_VALID")).toMatchObject({ success: true });
    expect(await exportBatch()).toMatchObject({
      success: true,
      data: {
        status: "EXPORTED",
        content: expect.stringContaining(CREDITOR_IBAN_AT),
      },
    });
    await pg.query(
      "UPDATE payment_batch_items SET creditor_iban = $1 WHERE batch_id = $2",
      [CREDITOR_IBAN_NL, batchId],
    );
    expect(await exportBatch()).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });
  });

  it("prepares batch, enforces idempotency, maker-checker approval, SEPA export, and leaves AP bills + GL 100% unchanged", async () => {
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");
    const { PaymentBatchGetRepository } =
      await import("./[batchId]/get/repository");
    const { PaymentBatchListRepository } = await import("./list/repository");
    const { PaymentBatchApproveRepository } =
      await import("./[batchId]/approve/repository");
    const { PaymentBatchExportRepository } =
      await import("./[batchId]/export/repository");

    const bill1 = await insertBill({
      supplierName: "Danube Parts s.r.o.",
      billNumber: "INV-2026-101",
      status: BillStatus.APPROVED,
      total: 150.25,
      metadata: { creditorIban: CREDITOR_IBAN_SK },
    });
    const bill2 = await insertBill({
      supplierName: "Alpine Tools GmbH",
      billNumber: "INV-2026-102",
      status: BillStatus.APPROVED,
      total: 249.75,
      metadata: { creditorIban: CREDITOR_IBAN_AT },
    });

    const glBefore = await countJournalRows();

    // Dry run validates without saving
    const dryRun = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-12",
        debtorIban: DEBTOR_IBAN_DE,
        debtorBic: "COBADEFFXXX",
        dryRun: true,
        items: [
          {
            billId: bill1,
            creditorIban: CREDITOR_IBAN_SK,
            creditorBic: "GIBASKBX",
            remittanceInfo: "Bill INV-2026-101",
          },
          { billId: bill2 },
        ],
      },
      logger,
      defaultLocale,
    );
    expect(dryRun.success).toBe(true);
    if (!dryRun.success) {
      return;
    }
    expect(dryRun.data.dryRunResult).toBe(true);
    expect(dryRun.data.id).toBeNull();
    expect(dryRun.data.controlSum).toBe("400.00");
    expect(dryRun.data.itemCount).toBe(2);

    // Real creation by maker (ACCOUNTANT) with idempotency key
    const created = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-12",
        idempotencyKey: "run-2026-12-12-eur",
        items: [
          {
            billId: bill1,
            creditorIban: CREDITOR_IBAN_SK,
            creditorBic: "GIBASKBX",
            remittanceInfo: "Bill INV-2026-101",
          },
          { billId: bill2 },
        ],
      },
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success || !created.data.id) {
      return;
    }
    const batchId = created.data.id;
    expect(created.data.status).toBe("PENDING_APPROVAL");
    expect(created.data.controlSum).toBe("400.00");
    expect(created.data.debtorIbanResponse).toBe(DEBTOR_IBAN_DE);
    expect(created.data.idempotentReplay).toBe(false);
    expect(created.data.revision).toBe(1);

    // Idempotent retry returns the exact same batch without duplicating
    const retry = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-12",
        idempotencyKey: "run-2026-12-12-eur",
        items: [
          {
            billId: bill1,
            creditorIban: CREDITOR_IBAN_SK,
          },
        ],
      },
      logger,
      defaultLocale,
    );
    expect(retry.success).toBe(true);
    if (retry.success) {
      expect(retry.data.id).toBe(batchId);
      expect(retry.data.idempotentReplay).toBe(true);
    }

    // Duplicate active batch inclusion for bill1 MUST fail with 409 CONFLICT
    const dupBatch = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-12",
        items: [{ billId: bill1, creditorIban: CREDITOR_IBAN_SK }],
      },
      logger,
      defaultLocale,
    );
    expect(dupBatch.success).toBe(false);
    if (!dupBatch.success) {
      expect(dupBatch.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Export BEFORE approval MUST fail with 409 CONFLICT
    const exportBeforeApproval = await PaymentBatchExportRepository.exportBatch(
      makerAccountantId,
      { batchId },
      { format: "sepa_pain001" },
      logger,
      defaultLocale,
    );
    expect(exportBeforeApproval.success).toBe(false);
    if (!exportBeforeApproval.success) {
      expect(exportBeforeApproval.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Accountant (not ADMIN) cannot approve -> 403 FORBIDDEN
    const accountantApprove = await PaymentBatchApproveRepository.reviewBatch(
      makerAccountantId,
      { batchId },
      { action: "approve", expectedRevision: 1 },
      logger,
      defaultLocale,
    );
    expect(accountantApprove.success).toBe(false);
    if (!accountantApprove.success) {
      expect(accountantApprove.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Stale revision -> 409 CONFLICT
    const staleRev = await PaymentBatchApproveRepository.reviewBatch(
      checkerAdminId,
      { batchId },
      { action: "approve", expectedRevision: 99 },
      logger,
      defaultLocale,
    );
    expect(staleRev.success).toBe(false);
    if (!staleRev.success) {
      expect(staleRev.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Second user (company OWNER/ADMIN) approves -> 200 OK
    const approved = await PaymentBatchApproveRepository.reviewBatch(
      checkerAdminId,
      { batchId },
      {
        action: "approve",
        expectedRevision: 1,
        note: "Verified both supplier IBANs",
      },
      logger,
      defaultLocale,
    );
    expect(approved.success).toBe(true);
    if (!approved.success) {
      return;
    }
    expect(approved.data.status).toBe("APPROVED");
    expect(approved.data.revision).toBe(2);
    expect(approved.data.approvedByUserId).toBe(checkerAdminId);

    // Export SEPA pain.001.001.03 XML succeeds
    const exported = await PaymentBatchExportRepository.exportBatch(
      makerAccountantId,
      { batchId },
      { format: "sepa_pain001" },
      logger,
      defaultLocale,
    );
    expect(exported.success).toBe(true);
    if (!exported.success) {
      return;
    }
    expect(exported.data.status).toBe("EXPORTED");
    expect(exported.data.controlSum).toBe("400.00");
    expect(exported.data.itemCount).toBe(2);
    expect(exported.data.sha256).toBe(sha256Hex(exported.data.content));
    expect(exported.data.content).toContain(
      `xmlns="${SEPA_PAIN_001_NAMESPACE}"`,
    );
    expect(exported.data.content).toContain("<NbOfTxs>2</NbOfTxs>");
    expect(exported.data.content).toContain("<CtrlSum>400.00</CtrlSum>");
    expect(exported.data.content).toContain(`<IBAN>${CREDITOR_IBAN_SK}</IBAN>`);
    expect(exported.data.content).toContain(`<IBAN>${CREDITOR_IBAN_AT}</IBAN>`);
    expect(exported.data.disclaimer).toContain("Check IBANs and amounts");

    // Re-exporting returns identical deterministic XML & SHA-256
    const reExported = await PaymentBatchExportRepository.exportBatch(
      checkerAdminId,
      { batchId },
      { format: "sepa_pain001" },
      logger,
      defaultLocale,
    );
    expect(reExported.success).toBe(true);
    if (reExported.success) {
      expect(reExported.data.sha256).toBe(exported.data.sha256);
      expect(reExported.data.content).toBe(exported.data.content);
    }

    // List & Get verify persisted state
    const detail = await PaymentBatchGetRepository.getBatch(
      checkerAdminId,
      { batchId },
      logger,
      defaultLocale,
    );
    expect(detail.success).toBe(true);
    if (detail.success) {
      expect(detail.data.status).toBe("EXPORTED");
      expect(detail.data.exportSha256).toBe(exported.data.sha256);
      expect(detail.data.items.length).toBe(2);
    }

    const listed = await PaymentBatchListRepository.listBatches(
      makerAccountantId,
      { companyId, status: "EXPORTED", page: 1, pageSize: 20 },
      logger,
      defaultLocale,
    );
    expect(listed.success).toBe(true);
    if (listed.success) {
      expect(listed.data.batches.some((b) => b.id === batchId)).toBe(true);
    }

    // CRITICAL: AP bill statuses & GL journal tables are 100% unchanged!
    const { rows: billRows } = await pg.query<{
      id: string;
      status: string;
      paid_at: string | null;
    }>(`SELECT id, status, paid_at FROM payment_bills WHERE id IN ($1, $2)`, [
      bill1,
      bill2,
    ]);
    for (const row of billRows) {
      expect(row.status).toBe(BillStatus.APPROVED);
      expect(row.paid_at).toBeNull();
    }
    const glAfter = await countJournalRows();
    expect(glAfter).toEqual(glBefore);
  });

  it("enforces strict maker-checker separation when an ADMIN prepares a batch and tries to self-approve", async () => {
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");
    const { PaymentBatchGetRepository } =
      await import("./[batchId]/get/repository");
    const { PaymentBatchApproveRepository } =
      await import("./[batchId]/approve/repository");

    const billId = await insertBill({
      supplierName: "Self Approval Guard Vendor",
      billNumber: "INV-SELF-001",
      status: BillStatus.APPROVED,
      total: 88.5,
    });

    // makerAdminId has CompanyMemberRole.ADMIN
    const created = await PaymentBatchCreateRepository.createBatch(
      makerAdminId,
      {
        companyId,
        requestedExecutionDate: "2026-12-15",
        items: [{ billId, creditorIban: CREDITOR_IBAN_NL }],
      },
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success || !created.data.id) {
      return;
    }
    const batchId = created.data.id;

    // Detail view flags maker self-approval as blocked
    const detailAsMaker = await PaymentBatchGetRepository.getBatch(
      makerAdminId,
      { batchId },
      logger,
      defaultLocale,
    );
    expect(detailAsMaker.success).toBe(true);
    if (detailAsMaker.success) {
      expect(detailAsMaker.data.canApprove).toBe(false);
      expect(detailAsMaker.data.isMakerSelfApprovalBlocked).toBe(true);
    }

    // Maker attempting to self-approve MUST fail with 403 FORBIDDEN
    const selfApprove = await PaymentBatchApproveRepository.reviewBatch(
      makerAdminId,
      { batchId },
      { action: "approve", expectedRevision: 1 },
      logger,
      defaultLocale,
    );
    expect(selfApprove.success).toBe(false);
    if (!selfApprove.success) {
      expect(selfApprove.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Maker attempting to self-reject MUST also fail with 403 FORBIDDEN
    const selfReject = await PaymentBatchApproveRepository.reviewBatch(
      makerAdminId,
      { batchId },
      { action: "reject", expectedRevision: 1 },
      logger,
      defaultLocale,
    );
    expect(selfReject.success).toBe(false);
    if (!selfReject.success) {
      expect(selfReject.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Second admin sends it back: a draft its maker changes or cancels
    const rejected = await PaymentBatchApproveRepository.reviewBatch(
      checkerAdminId,
      { batchId },
      { action: "reject", expectedRevision: 1, note: "Wrong execution date" },
      logger,
      defaultLocale,
    );
    expect(rejected.success).toBe(true);
    if (rejected.success) {
      expect(rejected.data.status).toBe("DRAFT");
    }
    const cancelled = await PaymentBatchApproveRepository.reviewBatch(
      makerAdminId,
      { batchId },
      { action: "cancel", expectedRevision: 2 },
      logger,
      defaultLocale,
    );
    expect(cancelled.success && cancelled.data.status).toBe("CANCELLED");

    // Re-batching the freed bill now succeeds
    const recreated = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-16",
        items: [{ billId, creditorIban: CREDITOR_IBAN_NL }],
      },
      logger,
      defaultLocale,
    );
    expect(recreated.success).toBe(true);
  });

  it("lets the preparer take a run back and reminds the approvers once a day", async () => {
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");
    const { PaymentBatchGetRepository } =
      await import("./[batchId]/get/repository");
    const { PaymentBatchApproveRepository } =
      await import("./[batchId]/approve/repository");
    const { PaymentBatchRemindRepository } =
      await import("./[batchId]/remind/repository");
    const billId = await insertBill({
      supplierName: "Reminder Vendor",
      billNumber: "INV-REMIND-001",
      status: BillStatus.APPROVED,
      total: 12.5,
    });
    const created = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-15",
        items: [{ billId, creditorIban: CREDITOR_IBAN_NL }],
      },
      logger,
      defaultLocale,
    );
    if (!created.success || !created.data.id) {
      throw new Error("Expected a payment run");
    }
    const batchId = created.data.id;
    const approvers = ["checker.admin@example.test", "maker.admin@example.test"];
    const told = await pg.query<{ user_id: string }>(
      `SELECT user_id FROM notifications WHERE link = $1`,
      [`/tools/payment-batch-get?batchId=${batchId}`],
    );
    expect(told.rows.map((row) => row.user_id).toSorted()).toEqual(
      [checkerAdminId, makerAdminId].toSorted(),
    );

    const detail = await PaymentBatchGetRepository.getBatch(
      makerAccountantId,
      { batchId },
      logger,
      defaultLocale,
    );
    expect(detail).toMatchObject({
      success: true,
      data: {
        canApprove: false,
        canCancel: true,
        isSoleApprover: false,
        approverNames: approvers,
      },
    });

    const remind = (
      userId: string,
    ): ReturnType<typeof PaymentBatchRemindRepository.remind> =>
      PaymentBatchRemindRepository.remind(
        userId,
        batchId,
        logger,
        defaultLocale,
      );
    expect(await remind(makerAccountantId)).toMatchObject({
      data: { reminded: approvers },
    });
    expect(await remind(makerAccountantId)).toMatchObject({
      data: { reminded: [] },
    });
    expect((await remind(outsiderId)).success).toBe(false);

    const review = (
      userId: string,
      action: "approve" | "cancel",
    ): ReturnType<typeof PaymentBatchApproveRepository.reviewBatch> =>
      PaymentBatchApproveRepository.reviewBatch(
        userId,
        { batchId },
        { action, expectedRevision: 1 },
        logger,
        defaultLocale,
      );
    expect((await review(viewerId, "cancel")).success).toBe(false);
    expect((await review(makerAccountantId, "approve")).success).toBe(false);
    expect(await review(makerAccountantId, "cancel")).toMatchObject({
      data: { status: "CANCELLED" },
    });
    expect((await remind(makerAccountantId)).success).toBe(false);
    const waiting = await pg.query(
      `SELECT id FROM notifications WHERE link = $1 AND NOT read`,
      [`/tools/payment-batch-get?batchId=${batchId}`],
    );
    expect(waiting.rows).toEqual([]);
  });

  it("lets an owner approve their own run only while nobody else could", async () => {
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");
    const { PaymentBatchApproveRepository } =
      await import("./[batchId]/approve/repository");
    const billId = await insertBill({
      supplierName: "One Person Vendor",
      billNumber: "INV-SOLE-001",
      status: BillStatus.APPROVED,
      total: 40,
      metadata: { creditorIban: CREDITOR_IBAN_NL },
    });
    const created = await PaymentBatchCreateRepository.createBatch(
      checkerAdminId,
      {
        companyId,
        requestedExecutionDate: "2026-12-15",
        items: [{ billId, creditorIban: CREDITOR_IBAN_NL }],
      },
      logger,
      defaultLocale,
    );
    if (!created.success || !created.data.id) {
      throw new Error("Expected a payment run");
    }
    const batchId = created.data.id;
    const approve = (): ReturnType<
      typeof PaymentBatchApproveRepository.reviewBatch
    > =>
      PaymentBatchApproveRepository.reviewBatch(
        checkerAdminId,
        { batchId },
        { action: "approve", expectedRevision: 1 },
        logger,
        defaultLocale,
      );
    expect(await approve()).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    const setAdminActive = (active: boolean): ReturnType<typeof pg.query> =>
      pg.query(
        `UPDATE company_members SET is_active = $1 WHERE company_id = $2 AND user_id = $3`,
        [active, companyId, makerAdminId],
      );
    await setAdminActive(false);
    try {
      expect(await approve()).toMatchObject({ data: { status: "APPROVED" } });
    } finally {
      await setAdminActive(true);
    }
  });

  it("pays only what a bank split and a supplier credit note left open", async () => {
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");
    const bill = await insertBill({
      supplierName: "Split Supplier GmbH",
      billNumber: "INV-2026-SPLIT",
      status: BillStatus.APPROVED,
      total: 100,
      metadata: { creditorIban: CREDITOR_IBAN_AT },
    });
    const splitEntry = crypto.randomUUID();
    const splitLine = crypto.randomUUID();
    const creditNote = crypto.randomUUID();
    await pg.query(
      `INSERT INTO journal_entries (id, company_id, entry_number, status, source_type, source_id)
       VALUES ($1, $2, 'JE-SPLIT', $3, $4, $5)`,
      [
        splitEntry,
        companyId,
        JournalEntryStatus.POSTED,
        JournalSourceType.BANK_RECONCILIATION,
        splitLine,
      ],
    );
    await pg.query(
      `INSERT INTO bank_statement_lines (id, company_id, currency, amount) VALUES ($1, $2, 'EUR', -40)`,
      [splitLine, companyId],
    );
    await pg.query(
      `INSERT INTO bank_statement_line_splits (bank_statement_line_id, company_id, target_type, bill_id, amount, created_journal_entry_id)
       VALUES ($1, $2, 'bill', $3, -40, $4)`,
      [splitLine, companyId, bill, splitEntry],
    );
    await pg.query(
      `INSERT INTO vendor_credit_notes (id, company_id, currency, status, total) VALUES ($1, $2, 'EUR', $3, 25)`,
      [creditNote, companyId, VendorCreditStatus.POSTED],
    );
    await pg.query(
      `INSERT INTO vendor_credit_allocations (company_id, credit_note_id, kind, bill_id, amount)
       VALUES ($1, $2, $3, $4, 25)`,
      [companyId, creditNote, VendorCreditAllocationKind.BILL, bill],
    );

    const dryRun = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-12",
        debtorIban: DEBTOR_IBAN_DE,
        debtorBic: "COBADEFFXXX",
        dryRun: true,
        items: [{ billId: bill }],
      },
      logger,
      defaultLocale,
    );
    expect(dryRun.success).toBe(true);
    if (dryRun.success) {
      expect(dryRun.data.controlSum).toBe("35.00");
    }
  });

  it("reopens the saved amounts next to the live balance and refuses approval after settlement", async () => {
    const { PaymentBatchGetRepository } = await import("./[batchId]/get/repository");
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");
    const { PaymentBatchApproveRepository } =
      await import("./[batchId]/approve/repository");

    const billId = await insertBill({
      supplierName: "Settled Mid-Flight Supplier",
      billNumber: "INV-RACE-001",
      status: BillStatus.APPROVED,
      total: 300,
    });

    const created = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-18",
        items: [{ billId, creditorIban: CREDITOR_IBAN_SK }],
      },
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success || !created.data.id) {
      return;
    }

    // Simulate bill being partially paid (or settled) in GL before checker approves
    await postPartialApPayment(billId, 100, "EUR");

    const reopened = await PaymentBatchGetRepository.getBatch(
      makerAccountantId,
      { batchId: created.data.id },
      logger,
      defaultLocale,
    );
    expect(reopened.success && reopened.data.controlSum).toBe("300.00");
    expect(reopened.success && reopened.data.items[0]).toMatchObject({
      amount: "300.00",
      billOpenAmountAtPrep: "300.00",
      currentOpenAmount: "200.00",
    });
    expect(reopened.success && reopened.data.canExport).toBe(false);

    const approveAfterPartial = await PaymentBatchApproveRepository.reviewBatch(
      checkerAdminId,
      { batchId: created.data.id },
      { action: "approve", expectedRevision: 1 },
      logger,
      defaultLocale,
    );
    expect(approveAfterPartial.success).toBe(false);
    if (!approveAfterPartial.success) {
      expect(approveAfterPartial.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Simulate full settlement (status = PAID)
    await pg.query(
      `UPDATE payment_bills SET status = $2, paid_at = now() WHERE id = $1`,
      [billId, BillStatus.PAID],
    );
    const approveAfterPaid = await PaymentBatchApproveRepository.reviewBatch(
      checkerAdminId,
      { batchId: created.data.id },
      { action: "approve", expectedRevision: 1 },
      logger,
      defaultLocale,
    );
    expect(approveAfterPaid.success).toBe(false);
    if (!approveAfterPaid.success) {
      expect(approveAfterPaid.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }
  });

  it("rejects DRAFT/RECEIVED/PAID bills, mixed currencies, invalid IBANs, foreign bills, and viewer role", async () => {
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");

    const draftBill = await insertBill({
      supplierName: "Draft Vendor",
      billNumber: "INV-DRAFT",
      status: BillStatus.DRAFT,
      total: 50,
    });
    const receivedBill = await insertBill({
      supplierName: "Received Vendor",
      billNumber: "INV-RECV",
      status: BillStatus.RECEIVED,
      total: 50,
    });
    const paidBill = await insertBill({
      supplierName: "Paid Vendor",
      billNumber: "INV-PAID",
      status: BillStatus.PAID,
      total: 50,
      paidAt: new Date(),
    });
    const approvedEur = await insertBill({
      supplierName: "EUR Vendor",
      billNumber: "INV-EUR",
      status: BillStatus.APPROVED,
      currency: "EUR",
      total: 75,
    });
    const approvedUsd = await insertBill({
      supplierName: "USD Vendor",
      billNumber: "INV-USD",
      status: BillStatus.APPROVED,
      currency: "USD",
      total: 90,
    });
    const foreignBill = await insertBill({
      companyId: foreignCompanyId,
      supplierName: "Foreign Vendor",
      billNumber: "INV-FOREIGN",
      status: BillStatus.APPROVED,
      total: 120,
    });

    for (const badBillId of [draftBill, receivedBill, paidBill]) {
      const res = await PaymentBatchCreateRepository.createBatch(
        makerAccountantId,
        {
          companyId,
          requestedExecutionDate: "2026-12-20",
          items: [{ billId: badBillId, creditorIban: CREDITOR_IBAN_SK }],
        },
        logger,
        defaultLocale,
      );
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.errorType).toBe(ErrorResponseTypes.CONFLICT);
      }
    }

    // Mixed currencies -> 409 CONFLICT
    const mixed = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-20",
        items: [
          { billId: approvedEur, creditorIban: CREDITOR_IBAN_SK },
          { billId: approvedUsd, creditorIban: CREDITOR_IBAN_AT },
        ],
      },
      logger,
      defaultLocale,
    );
    expect(mixed.success).toBe(false);
    if (!mixed.success) {
      expect(mixed.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Invalid creditor IBAN -> 400 VALIDATION_ERROR
    const badIban = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-20",
        items: [
          { billId: approvedEur, creditorIban: "DE00370400440532013000" },
        ],
      },
      logger,
      defaultLocale,
    );
    expect(badIban.success).toBe(false);
    if (!badIban.success) {
      expect(badIban.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // Amount exceeding open balance -> 409 CONFLICT
    const overAmount = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-20",
        items: [
          {
            billId: approvedEur,
            amount: 75.01,
            creditorIban: CREDITOR_IBAN_SK,
          },
        ],
      },
      logger,
      defaultLocale,
    );
    expect(overAmount.success).toBe(false);
    if (!overAmount.success) {
      expect(overAmount.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Foreign company bill -> 404 NOT_FOUND
    const foreignRes = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-20",
        items: [{ billId: foreignBill, creditorIban: CREDITOR_IBAN_SK }],
      },
      logger,
      defaultLocale,
    );
    expect(foreignRes.success).toBe(false);
    if (!foreignRes.success) {
      expect(foreignRes.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }

    // Viewer role -> 403 FORBIDDEN
    const viewerRes = await PaymentBatchCreateRepository.createBatch(
      viewerId,
      {
        companyId,
        requestedExecutionDate: "2026-12-20",
        items: [{ billId: approvedEur, creditorIban: CREDITOR_IBAN_SK }],
      },
      logger,
      defaultLocale,
    );
    expect(viewerRes.success).toBe(false);
    if (!viewerRes.success) {
      expect(viewerRes.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
  });

  it("supports non-EUR batches with structured CSV and JSON export while refusing SEPA pain.001", async () => {
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");
    const { PaymentBatchApproveRepository } =
      await import("./[batchId]/approve/repository");
    const { PaymentBatchExportRepository } =
      await import("./[batchId]/export/repository");

    const usdBill = await insertBill({
      supplierName: "Atlantic Cloud Corp",
      billNumber: "INV-USD-77",
      status: BillStatus.APPROVED,
      currency: "USD",
      total: 512.4,
      metadata: { creditorIban: CREDITOR_IBAN_NL },
    });

    const created = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-22",
        items: [{ billId: usdBill, creditorIban: CREDITOR_IBAN_NL }],
      },
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success || !created.data.id) {
      return;
    }
    const batchId = created.data.id;
    expect(created.data.currency).toBe("USD");

    const approved = await PaymentBatchApproveRepository.reviewBatch(
      checkerAdminId,
      { batchId },
      { action: "approve", expectedRevision: 1 },
      logger,
      defaultLocale,
    );
    expect(approved.success).toBe(true);

    // Explicitly requesting SEPA pain.001 for USD must fail cleanly
    const sepaFail = await PaymentBatchExportRepository.exportBatch(
      makerAccountantId,
      { batchId },
      { format: "sepa_pain001" },
      logger,
      defaultLocale,
    );
    expect(sepaFail.success).toBe(false);
    if (!sepaFail.success) {
      expect(sepaFail.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // Default export on non-EUR chooses CSV
    const csvExport = await PaymentBatchExportRepository.exportBatch(
      makerAccountantId,
      { batchId },
      {},
      logger,
      defaultLocale,
    );
    expect(csvExport.success).toBe(true);
    if (csvExport.success) {
      expect(csvExport.data.formatResponse).toBe("csv");
      expect(csvExport.data.content).toContain("INV-USD-77");
      expect(csvExport.data.content).toContain("512.40");
      expect(csvExport.data.sha256).toBe(sha256Hex(csvExport.data.content));
    }

    // JSON export also works cleanly
    const jsonExport = await PaymentBatchExportRepository.exportBatch(
      makerAccountantId,
      { batchId },
      { format: "json" },
      logger,
      defaultLocale,
    );
    expect(jsonExport.success).toBe(true);
    if (jsonExport.success) {
      expect(jsonExport.data.formatResponse).toBe("json");
      expect(jsonExport.data.content).toContain("next-vibe.payment-batch.v1");
      expect(jsonExport.data.content).toContain("Atlantic Cloud Corp");
    }
  });

  it("supports DRAFT save/cancel, billIds shorthand, and enforces cross-company isolation on list/get/approve/export", async () => {
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");
    const { PaymentBatchListRepository } = await import("./list/repository");
    const { PaymentBatchGetRepository } =
      await import("./[batchId]/get/repository");
    const { PaymentBatchApproveRepository } =
      await import("./[batchId]/approve/repository");
    const { PaymentBatchExportRepository } =
      await import("./[batchId]/export/repository");

    const billId = await insertBill({
      supplierName: "Draft Mode Supplier",
      billNumber: "INV-DRAFT-BATCH",
      status: BillStatus.APPROVED,
      total: 42.1,
      metadata: {
        creditorIban: CREDITOR_IBAN_SK,
        creditorBic: "GIBASKBX",
        remittanceInfo: "Metadata ref 42",
      },
    });

    const draft = await PaymentBatchCreateRepository.createBatch(
      makerAccountantId,
      {
        companyId,
        requestedExecutionDate: "2026-12-23",
        saveAsDraft: true,
        billIds: [billId],
      },
      logger,
      defaultLocale,
    );
    expect(draft.success).toBe(true);
    if (!draft.success || !draft.data.id) {
      return;
    }
    const batchId = draft.data.id;
    expect(draft.data.status).toBe("DRAFT");
    expect(draft.data.preparedItems[0]?.remittanceInfo).toBe("Metadata ref 42");

    // Draft cannot be approved or exported directly
    const approveDraft = await PaymentBatchApproveRepository.reviewBatch(
      checkerAdminId,
      { batchId },
      { action: "approve", expectedRevision: 1 },
      logger,
      defaultLocale,
    );
    expect(approveDraft.success).toBe(false);
    if (!approveDraft.success) {
      expect(approveDraft.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    const exportDraft = await PaymentBatchExportRepository.exportBatch(
      makerAccountantId,
      { batchId },
      {},
      logger,
      defaultLocale,
    );
    expect(exportDraft.success).toBe(false);
    if (!exportDraft.success) {
      expect(exportDraft.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Outsider is forbidden on list (for companyId), get, approve, and export
    const outsiderList = await PaymentBatchListRepository.listBatches(
      outsiderId,
      { companyId, page: 1, pageSize: 20 },
      logger,
      defaultLocale,
    );
    expect(outsiderList.success).toBe(false);
    if (!outsiderList.success) {
      expect(outsiderList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const outsiderGet = await PaymentBatchGetRepository.getBatch(
      outsiderId,
      { batchId },
      logger,
      defaultLocale,
    );
    expect(outsiderGet.success).toBe(false);
    if (!outsiderGet.success) {
      expect(outsiderGet.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const outsiderApprove = await PaymentBatchApproveRepository.reviewBatch(
      outsiderId,
      { batchId },
      { action: "cancel", expectedRevision: 1 },
      logger,
      defaultLocale,
    );
    expect(outsiderApprove.success).toBe(false);
    if (!outsiderApprove.success) {
      expect(outsiderApprove.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const outsiderExport = await PaymentBatchExportRepository.exportBatch(
      outsiderId,
      { batchId },
      {},
      logger,
      defaultLocale,
    );
    expect(outsiderExport.success).toBe(false);
    if (!outsiderExport.success) {
      expect(outsiderExport.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Admin cancels the DRAFT batch -> transitions to CANCELLED
    const cancelled = await PaymentBatchApproveRepository.reviewBatch(
      checkerAdminId,
      { batchId },
      { action: "cancel", expectedRevision: 1, note: "Superseded" },
      logger,
      defaultLocale,
    );
    expect(cancelled.success).toBe(true);
    if (cancelled.success) {
      expect(cancelled.data.status).toBe("CANCELLED");
      expect(cancelled.data.revision).toBe(2);
    }

    // Whoever prepares runs can start a new one with the bills still open
    expect(
      await PaymentBatchGetRepository.getBatch(
        makerAccountantId,
        { batchId },
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      success: true,
      data: { canCreateAgain: true, canApprove: false, canExport: false },
    });

    // Cancelled batch cannot be exported
    const exportCancelled = await PaymentBatchExportRepository.exportBatch(
      makerAccountantId,
      { batchId },
      {},
      logger,
      defaultLocale,
    );
    expect(exportCancelled.success).toBe(false);
    if (!exportCancelled.success) {
      expect(exportCancelled.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }
  });

  it("saves a supplier's account once for all of its bills", async () => {
    const { SupplierAccountRepository } =
      await import("../payment-plan/supplier-account/repository");
    const { extractBillBankDetails } = await import("./model");
    const { readPartnerBillBalances } =
      await import("@/contacts/partner/shared/bill-balances");
    const bill = (
      billNumber: string,
      supplierName: string,
      metadata?: Record<string, string>,
    ): Promise<string> =>
      insertBill({
        supplierName,
        billNumber,
        status: BillStatus.APPROVED,
        total: 60,
        metadata,
      });
    const first = await bill("ONCE-1", "Once Paper GmbH");
    await bill("ONCE-2", " once  paper GmbH", {
      supplierIban: CREDITOR_IBAN_AT,
    });
    const save = (
      billId: string,
      iban: string,
    ): ReturnType<typeof SupplierAccountRepository.save> =>
      SupplierAccountRepository.save(
        { billId, iban },
        makerAccountantId,
        logger,
        defaultLocale,
      );
    const account = "AT022050302101023600";
    expect(await save(first, account)).toMatchObject({ success: true });
    const { rows } = await pg.query<{
      vendor_id: string;
      iban: string;
      metadata: Record<string, string>;
    }>(
      `SELECT b.vendor_id, c.iban, b.metadata FROM payment_bills b
         JOIN contact_partners c ON c.id = b.vendor_id
        WHERE b.bill_number LIKE 'ONCE-%' ORDER BY b.bill_number`,
    );
    expect(rows).toHaveLength(2);
    const [one, two] = rows;
    expect(one?.vendor_id).toBe(two?.vendor_id ?? "");
    expect(one?.iban).toBe(account);
    // The account printed on a bill would win, so it moves along.
    expect(extractBillBankDetails(two?.metadata ?? null).iban).toBe(account);
    // And the contact owes what its bills say.
    const owed = await readPartnerBillBalances(
      [companyId],
      [one?.vendor_id ?? ""],
    );
    expect([...owed.values()].flat()).toMatchObject([
      { currency: "EUR", amount: 120 },
    ]);
    // Our own account is an input mistake, not the question about sharing.
    expect(await save(first, DEBTOR_IBAN_DE)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  });

  it("changes, sends, updates and pays a draft, and never lets money go to the wrong account", async () => {
    const { PaymentBatchCreateRepository } =
      await import("./create/repository");
    const { PaymentBatchGetRepository } =
      await import("./[batchId]/get/repository");
    const { PaymentBatchListRepository } = await import("./list/repository");
    const { PaymentBatchApproveRepository } =
      await import("./[batchId]/approve/repository");
    const { PaymentBatchExportRepository } =
      await import("./[batchId]/export/repository");
    const { SupplierAccountRepository } =
      await import("../payment-plan/supplier-account/repository");
    const account = "AT483200000012345864";
    const bill = (billNumber: string, supplierName: string): Promise<string> =>
      insertBill({
        supplierName,
        billNumber,
        status: BillStatus.APPROVED,
        total: 40,
        metadata: { creditorIban: account },
      });
    const first = await bill("FLOW-1", "Flow Paper");
    const second = await bill("FLOW-2", "Flow Paper");
    const save = (
      billIds: string[],
      change: { batchId?: string; expectedRevision?: number; dryRun?: boolean },
      creditorIban?: string,
    ): ReturnType<typeof PaymentBatchCreateRepository.createBatch> =>
      PaymentBatchCreateRepository.createBatch(
        makerAccountantId,
        {
          companyId,
          requestedExecutionDate: "2099-12-12",
          saveAsDraft: true,
          items: billIds.map((billId) => ({ billId, creditorIban })),
          ...change,
        },
        logger,
        defaultLocale,
      );

    // The company's own account is no supplier's account, also not in a draft.
    expect(await save([first], {}, DEBTOR_IBAN_DE)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
      message: expect.stringContaining("FLOW-1"),
    });
    const draft = await save([first], {});
    const batchId = draft.success ? draft.data.id : null;
    if (!batchId) {
      expect.unreachable("Expected a draft");
      return;
    }
    const read = (): ReturnType<typeof PaymentBatchGetRepository.getBatch> =>
      PaymentBatchGetRepository.getBatch(
        makerAccountantId,
        { batchId },
        logger,
        defaultLocale,
      );
    const step = (
      userId: string,
      action: "approve" | "submit" | "update",
      expectedRevision: number,
    ): ReturnType<typeof PaymentBatchApproveRepository.reviewBatch> =>
      PaymentBatchApproveRepository.reviewBatch(
        userId,
        { batchId },
        { action, expectedRevision },
        logger,
        defaultLocale,
      );

    // A second run cannot pay the same bill.
    expect(await save([first], {})).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
      message: expect.stringContaining("FLOW-1"),
    });

    // Checking a change saves nothing, saving keeps the same run.
    const change = { batchId, expectedRevision: 1 };
    expect(
      await save([first, second], { ...change, dryRun: true }),
    ).toMatchObject({ data: { id: null, itemCount: 2 } });
    expect(await read()).toMatchObject({ data: { itemCount: 1, revision: 1 } });
    expect(await save([first, second], change)).toMatchObject({
      data: { id: batchId, controlSum: "80.00", revision: 2 },
    });
    expect(await save([first], change)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });

    // Another supplier with the same account holds the run back.
    const stranger = await bill("FLOW-3", "Flow Paint");
    await pg.query(
      "INSERT INTO contact_partners (id, company_id, name, is_vendor, iban) VALUES ($1, $2, 'Flow Paint', true, $3)",
      [crypto.randomUUID(), companyId, account],
    );
    expect(await step(makerAccountantId, "submit", 2)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
      message: expect.stringContaining("Flow Paint"),
    });
    const confirm = (
      confirmShared: boolean,
    ): ReturnType<typeof SupplierAccountRepository.save> =>
      SupplierAccountRepository.save(
        { billId: stranger, iban: account, confirmShared },
        makerAccountantId,
        logger,
        defaultLocale,
      );
    expect((await confirm(false)).success).toBe(false);
    expect(await confirm(true)).toMatchObject({
      data: { savedIban: account },
    });
    expect(await step(makerAccountantId, "submit", 2)).toMatchObject({
      data: { status: "PENDING_APPROVAL", revision: 3 },
    });
    expect(await read()).toMatchObject({
      data: {
        items: expect.arrayContaining([
          expect.objectContaining({
            warnings: expect.arrayContaining([
              expect.objectContaining({
                kind: "sharedConfirmed",
                names: ["Flow Paint"],
                confirmedBy: expect.stringMatching(/./),
                confirmedOn: expect.stringMatching(/^\d{4}-\d\d-\d\dT/),
              }),
            ]),
          }),
        ]),
      },
    });
    // A day that passes while the run waits is named, not paid into the past.
    await pg.query(
      "UPDATE payment_batches SET requested_execution_date = '2026-01-02' WHERE id = $1",
      [batchId],
    );
    expect(await read()).toMatchObject({
      data: { dayWarnings: [{ kind: "dayOver", day: "2026-01-02" }] },
    });

    // The supplier's account is deleted: the money waits until one is saved.
    const keepAccount = (creditorIban?: string): Promise<object> =>
      pg.query("UPDATE payment_bills SET metadata = $2::jsonb WHERE id = $1", [
        first,
        JSON.stringify({ creditorIban }),
      ]);
    await keepAccount();
    expect(await read()).toMatchObject({
      data: {
        items: expect.arrayContaining([
          expect.objectContaining({
            billId: first,
            problems: [{ kind: "unsavedAccount" }],
          }),
        ]),
      },
    });
    expect((await step(checkerAdminId, "approve", 3)).success).toBe(false);
    await keepAccount(account);

    // A part payment in between: the run pays too much until it is updated.
    await postPartialApPayment(second, 15);
    expect(await read()).toMatchObject({
      data: {
        items: expect.arrayContaining([
          expect.objectContaining({
            billId: second,
            problems: [expect.objectContaining({ kind: "tooMuch" })],
          }),
        ]),
      },
    });
    expect((await step(checkerAdminId, "approve", 3)).success).toBe(false);
    expect(await step(makerAccountantId, "update", 3)).toMatchObject({
      data: { status: "PENDING_APPROVAL", revision: 4 },
    });
    expect(await read()).toMatchObject({ data: { controlSum: "65.00" } });
    expect(await step(checkerAdminId, "approve", 4)).toMatchObject({
      data: { status: "APPROVED" },
    });
    expect(
      await PaymentBatchExportRepository.exportBatch(
        makerAccountantId,
        { batchId },
        {},
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      data: { status: "EXPORTED", controlSum: "65.00", alreadyMade: false },
    });
    // Whoever gets the file again is told not to pay twice with it.
    expect(
      await PaymentBatchExportRepository.exportBatch(
        makerAccountantId,
        { batchId },
        {},
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ data: { alreadyMade: true } });

    // Paid is what the books say, not what somebody clicked.
    const listed = async (): Promise<string[]> => {
      const list = await PaymentBatchListRepository.listBatches(
        makerAccountantId,
        { companyId, status: "PAID", page: 1, pageSize: 20 },
        logger,
        defaultLocale,
      );
      return list.success ? list.data.batches.map(({ id }) => id) : [];
    };
    expect(await listed()).not.toContain(batchId);
    await postPartialApPayment(first, 40);
    await postPartialApPayment(second, 25);
    expect(await listed()).toContain(batchId);
    expect(await read()).toMatchObject({ data: { status: "PAID" } });

    // The bank statement was faster: entering the run as paid books nothing.
    const rows = await countJournalRows();
    const paid = await read();
    const enteredAgain = await PaymentBatchApproveRepository.reviewBatch(
      makerAccountantId,
      { batchId },
      {
        action: "paid",
        expectedRevision: paid.success ? paid.data.revision : 0,
      },
      logger,
      defaultLocale,
    );
    expect(enteredAgain.success).toBe(false);
    expect(await countJournalRows()).toEqual(rows);
  });
});
