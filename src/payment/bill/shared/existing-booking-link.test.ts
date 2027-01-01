import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import {
  BankMatchKind,
  UploadOutcome,
} from "@/finance/supplier-evidence/upload/enum";

import { BillStatus } from "../../enum";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));
mock.module("server-only", () => ({}));
mock.module("@/finance/document-company-scope", () => ({
  getDocumentAccess: async () => ({ canManage: true }),
}));
mock.module("@/messenger/system-mailbox/bills/pdf-text-worker", () => ({
  parseBillPdf: async (bytes: Buffer) => ({
    text: bytes.toString("utf8").slice("%PDF-1.4\n".length),
    incomplete: false,
  }),
}));
// Exact-duplicate detection has its own tests and tables.
mock.module("./duplicates", () => ({
  hasPostedBillDuplicate: async (): Promise<boolean> => false,
}));

const logger = createEndpointLogger(false, defaultLocale);
const companyId = crypto.randomUUID();
const actorId = crypto.randomUUID();
const expenseId = crypto.randomUUID();

const vendors = {
  one: crypto.randomUUID(),
  none: crypto.randomUUID(),
  two: crypto.randomUUID(),
  taken: crypto.randomUUID(),
  pending: crypto.randomUUID(),
  late: crypto.randomUUID(),
  ambiguous: crypto.randomUUID(),
  ordinary: crypto.randomUUID(),
  bankDraft: crypto.randomUUID(),
};
const bills = {
  one: crypto.randomUUID(),
  none: crypto.randomUUID(),
  two: crypto.randomUUID(),
  taken: crypto.randomUUID(),
  pending: crypto.randomUUID(),
  owner: crypto.randomUUID(),
  late: crypto.randomUUID(),
  ambiguous: crypto.randomUUID(),
  ordinary: crypto.randomUUID(),
  bankDraft: crypto.randomUUID(),
};
const lines = {
  one: crypto.randomUUID(),
  twoA: crypto.randomUUID(),
  twoB: crypto.randomUUID(),
  taken: crypto.randomUUID(),
  pending: crypto.randomUUID(),
  late: crypto.randomUUID(),
  ambiguousEarly: crypto.randomUUID(),
  ambiguousNear: crypto.randomUUID(),
  ordinary: crypto.randomUUID(),
  bankDraft: crypto.randomUUID(),
};

async function bookedLine(
  id: string,
  date: string,
  amount: number,
  counterparty: string,
): Promise<void> {
  const entryId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO bank_statement_lines (id, company_id, booked_date, amount, currency, counterparty)
     VALUES ($1, $2, $3, $4, 'EUR', $5)`,
    [id, companyId, date, String(amount), counterparty],
  );
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, entry_number, status) VALUES ($1, $2, $3, $4)`,
    [entryId, companyId, `JE-${id.slice(0, 6)}`, JournalEntryStatus.POSTED],
  );
  await pg.query(
    `INSERT INTO bank_statement_line_splits
       (id, bank_statement_line_id, company_id, target_type, account_id, amount, created_journal_entry_id)
     VALUES ($1, $2, $3, 'account', $4, $5, $6)`,
    [crypto.randomUUID(), id, companyId, expenseId, String(amount), entryId],
  );
}

async function bill(
  id: string,
  vendorId: string | null,
  total: number,
  metadata: Record<string, unknown>,
  status: string = BillStatus.DRAFT,
): Promise<void> {
  await pg.query(
    `INSERT INTO payment_bills (id, company_id, supplier_name, vendor_id, bill_date, currency, status, total, metadata)
     VALUES ($1, $2, 'Supplier', $3, '2026-03-04', 'EUR', $4, $5, $6)`,
    [
      id,
      companyId,
      vendorId,
      status,
      String(total),
      JSON.stringify({ ...(vendorId ? { vendorId } : {}), ...metadata }),
    ],
  );
}

function receiptPdf(reference: string, gross: number, paid: boolean): Buffer {
  return Buffer.from(
    [
      "%PDF-1.4",
      `Invoice number: ${reference}`,
      "Date: March 4, 2026",
      `Total: EUR ${gross}.00`,
      ...(paid ? ["Payment status: Paid"] : []),
    ].join("\n"),
  );
}

async function recordReceipt(
  billId: string,
  reference: string,
  contents: Buffer,
): Promise<void> {
  await pg.query("UPDATE payment_bills SET bill_number = $2 WHERE id = $1", [
    billId,
    reference,
  ]);
  await pg.query(
    `INSERT INTO accounting_originals (company_id, bill_id, mime_type, contents)
     VALUES ($1, $2, 'application/pdf', $3)`,
    [companyId, billId, contents],
  );
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, country text);
    ${CONTACT_PARTNERS_TEST_DDL}
    CREATE TABLE account_nodes (id uuid PRIMARY KEY, company_id uuid NOT NULL, type text NOT NULL, subtype text NOT NULL);
    ${CHART_TEST_DDL}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, entry_number text NOT NULL,
      status text NOT NULL, reversal_of_id uuid, reversed_by_id uuid,
      source_type text, source_id uuid
    );
    CREATE TABLE journal_entry_lines (id uuid PRIMARY KEY, journal_entry_id uuid NOT NULL);
    CREATE TABLE bank_statement_lines (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, booked_date date NOT NULL,
      amount numeric(14, 4) NOT NULL, currency text NOT NULL, native_amount numeric(14, 4),
      native_currency text, counterparty text, description text, supplier_bill_id uuid,
      matched_journal_line_id uuid
    );
    CREATE TABLE bank_statement_line_splits (
      id uuid PRIMARY KEY, bank_statement_line_id uuid NOT NULL, company_id uuid NOT NULL,
      target_type text NOT NULL, account_id uuid, amount numeric(14, 4) NOT NULL,
      created_journal_entry_id uuid
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, supplier_name text NOT NULL,
      supplier_vat_number text, vendor_id uuid, purchase_order_id uuid, bill_number text,
      bill_date timestamp NOT NULL, due_date timestamp, currency text NOT NULL DEFAULT 'EUR',
      status text NOT NULL, subtotal numeric NOT NULL DEFAULT 0, tax_amount numeric NOT NULL DEFAULT 0,
      total numeric NOT NULL DEFAULT 0, notes text, journal_entry_id uuid, paid_at timestamp,
      metadata jsonb, created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE supplier_evidence_records (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, bill_id uuid, kind text NOT NULL
    );
    CREATE TABLE accounting_originals (
      id uuid, company_id uuid, bill_id uuid, mime_type text, contents bytea,
      sha256 text, sequence integer
    );
    CREATE TABLE bill_mailbox_review (
      namespace text, uid_validity text, uid text, issue text, evidence text,
      company_id uuid, vendor_id uuid, bill_id uuid, status text
    );
  `);
  await pg.query(
    `INSERT INTO companies (id, currency, country) VALUES ($1, 'EUR', 'DE')`,
    [companyId],
  );
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, type, subtype) VALUES ($1, $2, $3, $4)`,
    [expenseId, companyId, AccountType.EXPENSE, AccountSubtype.OPEX],
  );
  for (const [key, id] of Object.entries(vendors)) {
    await pg.query(
      `INSERT INTO contact_partners (id, company_id, name, bank_counterparty_names, is_vendor) VALUES ($1, $2, $3, $4, true)`,
      [id, companyId, `Vendor ${key}`, JSON.stringify([`vendor ${key}`])],
    );
  }

  // Exactly one booked payment.
  await bookedLine(lines.one, "2026-03-05", -20, "VENDOR ONE");
  await bill(bills.one, vendors.one, 20, { mailboxReviewId: actorId });
  // No payment at all.
  await bill(bills.none, vendors.none, 30, { supplierEvidenceId: actorId });
  // Two payments one day before and after: a person must choose.
  await bookedLine(lines.twoA, "2026-03-03", -40, "VENDOR TWO");
  await bookedLine(lines.twoB, "2026-03-05", -40, "VENDOR TWO");
  await bill(bills.two, vendors.two, 40, { mailboxReviewId: actorId });
  // The only payment already carries another bill.
  await bookedLine(lines.taken, "2026-02-01", -50, "VENDOR TAKEN");
  await bill(
    bills.owner,
    vendors.taken,
    50,
    {
      settledByExistingBooking: {
        bankStatementLineId: lines.taken,
        journalEntryIds: [crypto.randomUUID()],
        bookedDate: "2026-02-01",
        amount: "-50.0000",
        currency: "EUR",
        linkedAt: "2026-03-10T00:00:00.000Z",
        linkedBy: actorId,
      },
    },
    BillStatus.PAID,
  );
  await bill(bills.taken, vendors.taken, 50, { mailboxReviewId: actorId });
  await recordReceipt(
    bills.taken,
    "INV-TAKEN",
    receiptPdf("INV-TAKEN", 50, true),
  );
  // Tax still unconfirmed: left for a person even with a matching payment.
  await bookedLine(lines.pending, "2026-03-05", -60, "VENDOR PENDING");
  await bill(bills.pending, vendors.pending, 60, {
    mailboxTaxPending: { debitAccountId: expenseId, reviewId: actorId },
  });

  await bookedLine(lines.late, "2025-11-10", -70, "VENDOR LATE");
  await bookedLine(crypto.randomUUID(), "2025-11-11", -71, "VENDOR LATE");
  await bookedLine(crypto.randomUUID(), "2025-11-11", -70, "SOMEONE ELSE");
  await bookedLine(crypto.randomUUID(), "2026-06-11", -70, "VENDOR LATE");
  await bill(bills.late, vendors.late, 70, { supplierEvidenceId: actorId });
  await recordReceipt(bills.late, "INV-LATE", receiptPdf("INV-LATE", 70, true));

  await bookedLine(lines.ambiguousEarly, "2026-02-01", -80, "VENDOR AMBIGUOUS");
  await bookedLine(lines.ambiguousNear, "2026-03-02", -80, "VENDOR AMBIGUOUS");
  await bill(bills.ambiguous, vendors.ambiguous, 80, {
    mailboxReviewId: actorId,
  });
  const { encryptEvidence } =
    await import("@/messenger/system-mailbox/bills/attachments");
  const encrypted = encryptEvidence(
    [
      {
        kind: "pdf",
        data: receiptPdf("INV-AMBIGUOUS", 80, true).toString("base64"),
      },
    ],
    JSON.stringify(["test", "1", "1", companyId]),
  );
  await pg.query(
    "UPDATE payment_bills SET bill_number = 'INV-AMBIGUOUS' WHERE id = $1",
    [bills.ambiguous],
  );
  await pg.query(
    `INSERT INTO bill_mailbox_review
       (namespace, uid_validity, uid, evidence, company_id, vendor_id, bill_id, status)
     VALUES ('test', '1', '1', $1, $2, $3, $4, 'posted')`,
    [encrypted, companyId, vendors.ambiguous, bills.ambiguous],
  );

  await bookedLine(lines.ordinary, "2026-02-01", -90, "VENDOR ORDINARY");
  await bill(bills.ordinary, vendors.ordinary, 90, {
    supplierEvidenceId: actorId,
  });
  await recordReceipt(
    bills.ordinary,
    "INV-ORDINARY",
    receiptPdf("INV-ORDINARY", 90, false),
  );

  await bill(
    bills.bankDraft,
    vendors.bankDraft,
    65,
    {
      originalSupplierInvoicePending: true,
      bankStatementLineId: lines.bankDraft,
      expenseAccountId: expenseId,
    },
    BillStatus.PAID,
  );
  const paymentId = crypto.randomUUID();
  const paymentLineId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, entry_number, status, source_type, source_id)
     VALUES ($1, $2, 'JE-PAYMENT', $3, $4, $5)`,
    [
      paymentId,
      companyId,
      JournalEntryStatus.POSTED,
      JournalSourceType.AP_PAYMENT,
      bills.bankDraft,
    ],
  );
  await pg.query("INSERT INTO journal_entry_lines VALUES ($1, $2)", [
    paymentLineId,
    paymentId,
  ]);
  await pg.query(
    `INSERT INTO bank_statement_lines
       (id, company_id, booked_date, amount, currency, counterparty, supplier_bill_id, matched_journal_line_id)
     VALUES ($1, $2, '2026-02-01', -65, 'EUR', 'VENDOR BANKDRAFT', $3, $4)`,
    [lines.bankDraft, companyId, bills.bankDraft, paymentLineId],
  );
});

const status = async (
  id: string,
): Promise<{ status: string; line: string | null; paid: string | null }> => {
  const result = await pg.query<{
    status: string;
    line: string | null;
    paid: string | null;
  }>(
    `SELECT status, metadata->'settledByExistingBooking'->>'bankStatementLineId' AS line,
            to_char(paid_at, 'YYYY-MM-DD') AS paid
       FROM payment_bills WHERE id = $1`,
    [id],
  );
  const row = result.rows[0];
  if (!row) {
    throw new Error("bill missing");
  }
  return row;
};

describe("linkEvidenceBillsToBankBookings", () => {
  it("previews the earlier booked payment only for an explicitly paid upload", async () => {
    const { SupplierInvoiceUploadRepository } =
      await import("@/finance/supplier-evidence/upload/repository");
    const upload = (vendorId: string, gross: number, paid: boolean) =>
      SupplierInvoiceUploadRepository.upload(
        {
          companyId,
          vendorId,
          debitAccountId: expenseId,
          file: receiptPdf("INV-LATE", gross, paid).toString("base64"),
          taxAmount: "0",
          dryRun: true,
        },
        { userId: actorId, platform: "cli", locale: defaultLocale, logger },
      );
    expect(await upload(vendors.late, 70, true)).toMatchObject({
      success: true,
      data: {
        outcome: UploadOutcome.PREVIEW,
        bankMatches: [
          {
            lineId: lines.late,
            kind: BankMatchKind.EXACT,
            bookedDate: "2025-11-10",
          },
        ],
      },
    });
    expect(await upload(vendors.late, 70, false)).toMatchObject({
      success: true,
      data: { outcome: UploadOutcome.PREVIEW, bankMatches: [] },
    });
    expect(await upload(vendors.bankDraft, 65, true)).toMatchObject({
      success: true,
      data: {
        outcome: UploadOutcome.PREVIEW,
        bankMatches: [
          {
            lineId: lines.bankDraft,
            kind: BankMatchKind.BANK_DRAFT,
            billId: bills.bankDraft,
          },
        ],
      },
    });
    expect(await upload(vendors.bankDraft, 65, false)).toMatchObject({
      success: true,
      data: { outcome: UploadOutcome.PREVIEW, bankMatches: [] },
    });
  });

  it("links only unique booked payments and posts nothing", async () => {
    const { linkEvidenceBillsToBankBookings } =
      await import("./existing-booking-link");
    const entriesBefore = (
      await pg.query<{ n: number }>(
        "SELECT count(*)::int AS n FROM journal_entries",
      )
    ).rows[0]?.n;

    const run = await linkEvidenceBillsToBankBookings({
      companyId,
      actorId,
      logger,
    });

    expect(run).toEqual({ checked: 7, linked: 2, ambiguous: 2, unmatched: 3 });
    expect(await status(bills.one)).toEqual({
      status: BillStatus.PAID,
      line: lines.one,
      paid: "2026-03-05",
    });
    expect((await status(bills.none)).status).toBe(BillStatus.DRAFT);
    expect(await status(bills.two)).toEqual({
      status: BillStatus.DRAFT,
      line: null,
      paid: null,
    });
    expect(await status(bills.taken)).toEqual({
      status: BillStatus.DRAFT,
      line: null,
      paid: null,
    });
    expect((await status(bills.pending)).status).toBe(BillStatus.DRAFT);
    expect(await status(bills.late)).toEqual({
      status: BillStatus.PAID,
      line: lines.late,
      paid: "2025-11-10",
    });
    expect(
      (
        await pg.query<{ issued: string }>(
          "SELECT to_char(bill_date, 'YYYY-MM-DD') AS issued FROM payment_bills WHERE id = $1",
          [bills.late],
        )
      ).rows[0]?.issued,
    ).toBe("2026-03-04");
    expect(await status(bills.ambiguous)).toEqual({
      status: BillStatus.DRAFT,
      line: null,
      paid: null,
    });
    expect(await status(bills.ordinary)).toEqual({
      status: BillStatus.DRAFT,
      line: null,
      paid: null,
    });
    expect(
      (
        await pg.query<{ n: number }>(
          "SELECT count(*)::int AS n FROM journal_entries",
        )
      ).rows[0]?.n,
    ).toBe(entriesBefore);

    // A second run changes nothing.
    expect(
      await linkEvidenceBillsToBankBookings({ companyId, actorId, logger }),
    ).toEqual({ checked: 5, linked: 0, ambiguous: 2, unmatched: 3 });
  });

  it("pairs repeated top-ups in order and moves a slipped link back", async () => {
    const { linkEvidenceBillsToBankBookings } =
      await import("./existing-booking-link");
    const vendorId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO contact_partners (id, company_id, name, bank_counterparty_names, is_vendor) VALUES ($1, $2, 'Top-up', '["topup"]', true)`,
      [vendorId, companyId],
    );
    const payment = async (day: string): Promise<string> => {
      const id = crypto.randomUUID();
      await bookedLine(id, day, -10, "TOPUP");
      return id;
    };
    // PGlite's clock counts milliseconds: two receipts could share one.
    let receipts = 0;
    const receipt = async (day: string): Promise<string> => {
      const id = crypto.randomUUID();
      await bill(id, vendorId, 10, { supplierEvidenceId: actorId });
      await pg.query(
        "UPDATE payment_bills SET bill_date = $2, created_at = now() + $3 * interval '1 second' WHERE id = $1",
        [id, day, ++receipts],
      );
      await pg.query(
        "INSERT INTO supplier_evidence_records VALUES ($1, $2, $3, 'fundBill')",
        [crypto.randomUUID(), companyId, id],
      );
      return id;
    };
    const run = () =>
      linkEvidenceBillsToBankBookings({ companyId, actorId, logger });
    const paidDays = async (ids: string[]): Promise<(string | null)[]> =>
      (await Promise.all(ids.map(status))).map(({ paid }) => paid);

    // The nearest payment was taken while the receipt's own was missing.
    const slipped = await payment("2026-04-02");
    const later = await receipt("2026-04-03");
    await run();
    expect((await status(later)).line).toBe(slipped);

    const earlier = [await receipt("2026-04-01"), await receipt("2026-04-01")];
    await payment("2026-04-01");
    // `later` would lose its link, so the series waits for its own payment.
    expect(await run()).toMatchObject({ linked: 0, ambiguous: 4 });
    expect(await paidDays([...earlier, later])).toEqual([
      null,
      null,
      "2026-04-02",
    ]);

    const own = await payment("2026-04-03");
    expect(await run()).toMatchObject({ linked: 2, ambiguous: 2 });
    expect(await paidDays([...earlier, later])).toEqual([
      "2026-04-01",
      "2026-04-02",
      "2026-04-03",
    ]);
    expect((await status(later)).line).toBe(own);
    const replaced = await pg.query<{ line: string }>(
      "SELECT metadata->'settledByExistingBooking'->>'replacedBankLineId' AS line FROM payment_bills WHERE id = $1",
      [later],
    );
    expect(replaced.rows[0]?.line).toBe(slipped);

    // The next receipt waits for its payment instead of taking another's.
    const next = await receipt("2026-04-04");
    expect(await run()).toMatchObject({ linked: 0 });
    expect((await status(next)).line).toBeNull();
    await payment("2026-04-05");
    expect(await run()).toMatchObject({ linked: 1 });
    expect(await paidDays([next])).toEqual(["2026-04-05"]);
  });
});
