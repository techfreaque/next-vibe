import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
} from "@/chart-of-accounts/enum";

import { BillStatus } from "../enum";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));
mock.module("server-only", () => ({}));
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
};
const bills = {
  one: crypto.randomUUID(),
  none: crypto.randomUUID(),
  two: crypto.randomUUID(),
  taken: crypto.randomUUID(),
  pending: crypto.randomUUID(),
  owner: crypto.randomUUID(),
};
const lines = {
  one: crypto.randomUUID(),
  twoA: crypto.randomUUID(),
  twoB: crypto.randomUUID(),
  taken: crypto.randomUUID(),
  pending: crypto.randomUUID(),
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
    [
      crypto.randomUUID(),
      id,
      companyId,
      expenseId,
      String(amount),
      entryId,
    ],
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

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, country text);
    CREATE TABLE purchasing_vendors (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, name text NOT NULL,
      bank_counterparty_names jsonb NOT NULL DEFAULT '[]'::jsonb
    );
    CREATE TABLE account_nodes (id uuid PRIMARY KEY, company_id uuid NOT NULL, type text NOT NULL, subtype text NOT NULL);
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, entry_number text NOT NULL,
      status text NOT NULL, reversal_of_id uuid, reversed_by_id uuid
    );
    CREATE TABLE bank_statement_lines (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, booked_date date NOT NULL,
      amount numeric(14, 4) NOT NULL, currency text NOT NULL, native_amount numeric(14, 4),
      native_currency text, counterparty text, description text, supplier_bill_id uuid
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
      `INSERT INTO purchasing_vendors (id, company_id, name, bank_counterparty_names) VALUES ($1, $2, $3, $4)`,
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
  await bookedLine(lines.taken, "2026-03-05", -50, "VENDOR TAKEN");
  await bill(
    bills.owner,
    vendors.taken,
    50,
    {
      settledByExistingBooking: {
        bankStatementLineId: lines.taken,
        journalEntryIds: [crypto.randomUUID()],
        bookedDate: "2026-03-05",
        amount: "-50.0000",
        currency: "EUR",
        linkedAt: "2026-03-10T00:00:00.000Z",
        linkedBy: actorId,
      },
    },
    BillStatus.PAID,
  );
  await bill(bills.taken, vendors.taken, 50, { mailboxReviewId: actorId });
  // Tax still unconfirmed: left for a person even with a matching payment.
  await bookedLine(lines.pending, "2026-03-05", -60, "VENDOR PENDING");
  await bill(bills.pending, vendors.pending, 60, {
    mailboxTaxPending: { debitAccountId: expenseId, reviewId: actorId },
  });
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

    expect(run).toEqual({ checked: 4, linked: 1, ambiguous: 1, unmatched: 2 });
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
    ).toEqual({ checked: 3, linked: 0, ambiguous: 1, unmatched: 2 });
  });
});
