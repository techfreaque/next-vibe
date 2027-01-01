import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
} from "@/chart-of-accounts/enum";
import { getCountryProfile } from "@/tax/compliance/profiles";

import {
  costBookingEntries,
  type ExistingBookingCandidate,
  pairReceiptsInOrder,
  pickExistingBooking,
  readExistingBookingLink,
} from "./existing-booking-match";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));
mock.module("server-only", () => ({}));

// Loaded after the database mock is in place.
const loadExistingBooking = () => import("./existing-booking");
const loadReverseCharge = () => import("@/tax/vat-return/bank-reverse-charge");
const findExistingBankBookings: Awaited<
  ReturnType<typeof loadExistingBooking>
>["findExistingBankBookings"] = async (...args) =>
  (await loadExistingBooking()).findExistingBankBookings(...args);
const loadBankReverseCharge: Awaited<
  ReturnType<typeof loadReverseCharge>
>["loadBankReverseCharge"] = async (...args) =>
  (await loadReverseCharge()).loadBankReverseCharge(...args);

const companyId = crypto.randomUUID();
const expenseId = crypto.randomUUID();
const prepaidId = crypto.randomUUID();
const bankId = crypto.randomUUID();
const vendorId = crypto.randomUUID();
const otherBillId = crypto.randomUUID();

const lineIds = {
  booked: crypto.randomUUID(),
  prepaid: crypto.randomUUID(),
  takenByOtherBill: crypto.randomUUID(),
  partlyBooked: crypto.randomUUID(),
  reversed: crypto.randomUUID(),
  otherSupplier: crypto.randomUUID(),
  billSettled: crypto.randomUUID(),
};

let entryCounter = 0;
async function bankLine(input: {
  id: string;
  date: string;
  amount: number;
  counterparty: string;
  splits: { amount: number; accountId: string; reversed?: boolean }[];
  supplierBill?: boolean;
}): Promise<void> {
  await pg.query(
    `INSERT INTO bank_statement_lines
       (id, company_id, booked_date, amount, currency, counterparty, description, supplier_bill_id)
     VALUES ($1, $2, $3, $4, 'EUR', $5, NULL, $6)`,
    [
      input.id,
      companyId,
      input.date,
      String(input.amount),
      input.counterparty,
      input.supplierBill ? crypto.randomUUID() : null,
    ],
  );
  for (const split of input.splits) {
    entryCounter++;
    const entryId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO journal_entries (id, company_id, entry_number, status, reversed_by_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        entryId,
        companyId,
        `JE-${entryCounter}`,
        JournalEntryStatus.POSTED,
        split.reversed ? crypto.randomUUID() : null,
      ],
    );
    await pg.query(
      `INSERT INTO bank_statement_line_splits
         (id, bank_statement_line_id, company_id, target_type, account_id, amount, created_journal_entry_id)
       VALUES ($1, $2, $3, 'account', $4, $5, $6)`,
      [
        crypto.randomUUID(),
        input.id,
        companyId,
        split.accountId,
        String(split.amount),
        entryId,
      ],
    );
  }
}

const bill = {
  id: crypto.randomUUID(),
  companyId,
  supplierName: "Router Inc",
  vendorId,
  metadata: { vendorId },
  currency: "EUR" as const,
  total: 20,
  billNumber: null,
  billDate: new Date("2026-03-04T00:00:00.000Z"),
};

beforeAll(async () => {
  await pg.exec(`
    ${CONTACT_PARTNERS_TEST_DDL}
    CREATE TABLE tax_rates (id uuid PRIMARY KEY, company_id uuid NOT NULL, rate numeric(10, 4) NOT NULL);
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      type text NOT NULL,
      subtype text NOT NULL
    );
    ${CHART_TEST_DDL}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      entry_number text NOT NULL,
      status text NOT NULL,
      reversal_of_id uuid,
      reversed_by_id uuid
    );
    CREATE TABLE bank_statement_lines (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      booked_date date NOT NULL,
      amount numeric(14, 4) NOT NULL,
      currency text NOT NULL,
      native_amount numeric(14, 4),
      native_currency text,
      counterparty text,
      description text,
      supplier_bill_id uuid
    );
    CREATE TABLE bank_statement_line_splits (
      id uuid PRIMARY KEY,
      bank_statement_line_id uuid NOT NULL,
      company_id uuid NOT NULL,
      target_type text NOT NULL,
      account_id uuid,
      amount numeric(14, 4) NOT NULL,
      created_journal_entry_id uuid
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      status text,
      journal_entry_id uuid,
      tax_amount numeric NOT NULL DEFAULT 0,
      metadata jsonb
    );
    CREATE TABLE exchange_rates (
      company_id uuid,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      base_currency text NOT NULL,
      quote_currency text NOT NULL,
      rate numeric(16, 8) NOT NULL,
      rate_date date NOT NULL,
      source text NOT NULL
    );
  `);
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, type, subtype) VALUES
      ($1, $4, $5, $6), ($2, $4, $5, $7), ($3, $4, $8, $9)`,
    [
      expenseId,
      prepaidId,
      bankId,
      companyId,
      AccountType.EXPENSE,
      AccountSubtype.OPEX,
      AccountSubtype.PREPAID,
      AccountType.ASSET,
      AccountSubtype.BANK,
    ],
  );
  // Prepaid is an asset subtype; fix its type.
  await pg.query(`UPDATE account_nodes SET type = $1 WHERE id = $2`, [
    AccountType.ASSET,
    prepaidId,
  ]);
  await pg.query(
    `INSERT INTO contact_partners
       (id, company_id, name, country, reverse_charge_services, bank_counterparty_names, is_vendor)
     VALUES ($1, $2, 'Router Inc', 'US', true, '["openrouter"]', true)`,
    [vendorId, companyId],
  );

  await bankLine({
    id: lineIds.booked,
    date: "2026-03-05",
    amount: -20,
    counterparty: "OPENROUTER, INC",
    splits: [{ amount: -20, accountId: expenseId }],
  });
  await bankLine({
    id: lineIds.prepaid,
    date: "2026-03-20",
    amount: -20,
    counterparty: "OpenRouter Inc",
    splits: [{ amount: -20, accountId: prepaidId }],
  });
  await bankLine({
    id: lineIds.takenByOtherBill,
    date: "2026-03-04",
    amount: -20,
    counterparty: "OPENROUTER",
    splits: [{ amount: -20, accountId: expenseId }],
  });
  await bankLine({
    id: lineIds.partlyBooked,
    date: "2026-03-04",
    amount: -20,
    counterparty: "OPENROUTER",
    splits: [{ amount: -5, accountId: expenseId }],
  });
  await bankLine({
    id: lineIds.reversed,
    date: "2026-03-04",
    amount: -20,
    counterparty: "OPENROUTER",
    splits: [{ amount: -20, accountId: expenseId, reversed: true }],
  });
  await bankLine({
    id: lineIds.otherSupplier,
    date: "2026-03-04",
    amount: -20,
    counterparty: "Someone Else",
    splits: [{ amount: -20, accountId: expenseId }],
  });
  await bankLine({
    id: lineIds.billSettled,
    date: "2026-03-04",
    amount: -20,
    counterparty: "OPENROUTER",
    splits: [{ amount: -20, accountId: expenseId }],
    supplierBill: true,
  });
  await pg.query(
    `INSERT INTO payment_bills (id, company_id, metadata) VALUES ($1, $2, $3)`,
    [
      otherBillId,
      companyId,
      JSON.stringify({
        settledByExistingBooking: {
          bankStatementLineId: lineIds.takenByOtherBill,
          journalEntryIds: [crypto.randomUUID()],
          bookedDate: "2026-03-04",
          amount: "-20.0000",
          currency: "EUR",
          linkedAt: "2026-03-10T00:00:00.000Z",
          linkedBy: crypto.randomUUID(),
        },
      }),
    ],
  );
});

const candidate = (
  lineId: string,
  rank: number,
  dayDistance: number,
): ExistingBookingCandidate => ({
  lineId,
  bookedDate: "2026-03-05",
  amount: "-20",
  currency: "EUR",
  counterparty: null,
  journalEntries: [{ id: lineId, number: null }],
  rank,
  dayDistance,
});

describe("existing bank booking rules", () => {
  it("accepts only lines booked completely to cost by live entries", () => {
    const live = {
      targetType: "account" as const,
      journalEntryId: "a",
      journalNumber: "JE-1",
      journalLive: true,
      costAccount: true,
    };
    expect(costBookingEntries("-20", [{ ...live, amount: "-20" }])).toEqual([
      { id: "a", number: "JE-1" },
    ]);
    expect(costBookingEntries("-20", [{ ...live, amount: "-5" }])).toBeNull();
    expect(
      costBookingEntries("-20", [
        { ...live, amount: "-20", journalLive: false },
      ]),
    ).toBeNull();
    expect(
      costBookingEntries("-20", [
        { ...live, amount: "-20", targetType: "bill" },
      ]),
    ).toBeNull();
    expect(costBookingEntries("-20", [])).toBeNull();
  });

  it("picks the closest payment and asks when two are equally close", () => {
    expect(pickExistingBooking([])).toEqual({ kind: "none" });
    const near = candidate("near", 0, 1);
    const far = candidate("far", 0, 9);
    expect(pickExistingBooking([far, near])).toEqual({
      kind: "one",
      candidate: near,
    });
    const tie = candidate("tie", 0, -1);
    expect(pickExistingBooking([near, tie]).kind).toBe("choose");
    expect(pickExistingBooking([near, tie], "tie")).toEqual({
      kind: "one",
      candidate: tie,
    });
    expect(pickExistingBooking([near], "missing")).toEqual({
      kind: "unknownChoice",
    });
    // An exact amount beats a converted one even when further away.
    expect(pickExistingBooking([candidate("fx", 1, 0), far])).toEqual({
      kind: "one",
      candidate: far,
    });
  });

  it("pairs repeated charges in order and leaves the odd ones out", () => {
    const receipts = ["03-01", "03-01", "03-02", "03-09"].map((day) => ({
      date: `2026-${day}`,
    }));
    const payments = ["02-28", "03-01", "03-02", "03-02", "03-20"].map(
      (day) => ({ bookedDate: `2026-${day}` }),
    );
    const pairs = pairReceiptsInOrder(receipts, payments, () => true);
    // Neither the payment before the first receipt nor the late one is used.
    expect(receipts.map((receipt) => pairs.get(receipt)?.bookedDate)).toEqual([
      "2026-03-01",
      "2026-03-02",
      "2026-03-02",
      undefined,
    ]);
    expect(pairReceiptsInOrder(receipts, payments, () => false).size).toBe(0);
  });

  it("reads the stored link only when it is complete", () => {
    expect(readExistingBookingLink({ vendorId: "x" })).toBeNull();
    expect(
      readExistingBookingLink({
        settledByExistingBooking: {
          bankStatementLineId: lineIds.booked,
          journalEntryIds: [lineIds.booked],
          bookedDate: "2026-03-05",
          amount: "-20.0000",
          currency: "EUR",
          linkedAt: "2026-03-10T00:00:00.000Z",
          linkedBy: lineIds.booked,
        },
      })?.bankStatementLineId,
    ).toBe(lineIds.booked);
  });
});

describe("findExistingBankBookings", () => {
  it("finds the supplier's booked payments that carry no invoice yet", async () => {
    const found = await findExistingBankBookings(testDb, bill);
    expect(found.map(({ lineId }) => lineId).toSorted()).toEqual(
      [lineIds.booked, lineIds.prepaid].toSorted(),
    );
    expect(pickExistingBooking(found)).toMatchObject({
      kind: "one",
      candidate: {
        lineId: lineIds.booked,
        journalEntries: [{ number: "JE-1" }],
      },
    });
  });

  it("finds nothing for another amount", async () => {
    expect(
      await findExistingBankBookings(testDb, { ...bill, total: 21 }),
    ).toEqual([]);
  });

  it("keeps § 13b on the bank booking once the invoice is attached", async () => {
    await pg.query(
      `INSERT INTO payment_bills (id, company_id, metadata) VALUES ($1, $2, $3)`,
      [
        bill.id,
        companyId,
        JSON.stringify({
          settledByExistingBooking: {
            bankStatementLineId: lineIds.booked,
            journalEntryIds: [crypto.randomUUID()],
            bookedDate: "2026-03-05",
            amount: "-20.0000",
            currency: "EUR",
            linkedAt: "2026-03-10T00:00:00.000Z",
            linkedBy: crypto.randomUUID(),
          },
        }),
      ],
    );
    const result = await loadBankReverseCharge({
      companyId,
      companyCountry: "DE",
      companyCurrency: "EUR",
      profile: getCountryProfile("DE"),
      deductible: false,
      smallBusiness: true,
      start: new Date("2026-03-05T00:00:00.000Z"),
      end: new Date("2026-03-06T00:00:00.000Z"),
    });
    expect(
      result.lines.map(({ bankLineId, base, tax }) => ({
        bankLineId,
        base,
        tax,
      })),
    ).toEqual([{ bankLineId: lineIds.booked, base: 20, tax: 3.8 }]);
    // Linked once, the payment is no longer offered to another invoice.
    const again = await findExistingBankBookings(testDb, {
      ...bill,
      id: crypto.randomUUID(),
    });
    expect(again.map(({ lineId }) => lineId)).toEqual([lineIds.prepaid]);
  });
});
