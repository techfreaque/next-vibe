import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
} from "@/chart-of-accounts/enum";
import { matchSuppliersByBankName } from "@/contacts/bank-names";
import { BillStatus } from "@/payment/enum";

import { getCountryProfile } from "../compliance/profiles";
import {
  bankReverseChargeAmounts,
  loadBankReverseCharge,
} from "./bank-reverse-charge";
import { buildDeUstva } from "./de-ustva";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));


const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const expenseId = crypto.randomUUID();
const privateId = crypto.randomUUID();
const taxRateId = crypto.randomUUID();
const usVendor = crypto.randomUUID();
const euVendor = crypto.randomUUID();
const domesticVendor = crypto.randomUUID();
const unflaggedVendor = crypto.randomUUID();

let lineCounter = 0;
async function bankCost(input: {
  date: string;
  amount: number;
  counterparty: string;
  description?: string;
  accountId?: string;
  currency?: string;
  status?: string;
  reversed?: boolean;
  bill?: boolean;
}): Promise<string> {
  lineCounter++;
  const lineId = crypto.randomUUID();
  const entryId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, status, reversed_by_id)
     VALUES ($1, $2, $3, $4)`,
    [
      entryId,
      companyId,
      input.status ?? JournalEntryStatus.POSTED,
      input.reversed ? crypto.randomUUID() : null,
    ],
  );
  await pg.query(
    `INSERT INTO bank_statement_lines
       (id, company_id, booked_date, counterparty, description, currency,
        supplier_bill_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      lineId,
      companyId,
      input.date,
      input.counterparty,
      input.description ?? null,
      input.currency ?? "EUR",
      input.bill ? crypto.randomUUID() : null,
    ],
  );
  await pg.query(
    `INSERT INTO bank_statement_line_splits
       (id, bank_statement_line_id, company_id, target_type, account_id, amount,
        created_journal_entry_id)
     VALUES ($1, $2, $3, 'account', $4, $5, $6)`,
    [
      crypto.randomUUID(),
      lineId,
      companyId,
      input.accountId ?? expenseId,
      String(input.amount),
      entryId,
    ],
  );
  return lineId;
}

beforeAll(async () => {
  await pg.exec(`
    ${CONTACT_PARTNERS_TEST_DDL}
    CREATE TABLE tax_rates (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      rate numeric(10, 4) NOT NULL
    );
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
      status text NOT NULL,
      reversal_of_id uuid,
      reversed_by_id uuid
    );
    CREATE TABLE bank_statement_lines (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      booked_date date NOT NULL,
      counterparty text,
      description text,
      currency text NOT NULL,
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
      status text NOT NULL,
      journal_entry_id uuid,
      tax_amount numeric NOT NULL,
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
      ($1, $3, $4, $5), ($2, $3, 'enums.accountType.EQUITY', 'enums.accountSubtype.OTHER')`,
    [expenseId, privateId, companyId, AccountType.EXPENSE, AccountSubtype.OPEX],
  );
  await pg.query(
    `INSERT INTO tax_rates (id, company_id, rate) VALUES ($1, $2, 0.19)`,
    [taxRateId, companyId],
  );
  await pg.query(
    `INSERT INTO contact_partners
      (id, company_id, name, country, default_tax_rate_id, reverse_charge_services, bank_counterparty_names, is_vendor)
     VALUES
      ($1, $5, 'Router Inc', 'US', NULL, true, '["OPENROUTER", "router inc"]', true),
      ($2, $5, 'Host EU', 'CY', $6, true, '["hostco"]', true),
      ($3, $5, 'Local GmbH', 'DE', NULL, true, '["local gmbh"]', true),
      ($4, $5, 'Unflagged', 'US', NULL, false, '["unflagged"]', true),
      (gen_random_uuid(), $7, 'Foreign tenant', 'US', NULL, true, '["openrouter"]', true)`,
    [usVendor, euVendor, domesticVendor, unflaggedVendor, companyId, taxRateId, otherCompanyId],
  );
  await pg.query(
    `INSERT INTO exchange_rates (base_currency, quote_currency, rate, rate_date, source) VALUES
      ('EUR', 'USD', 1.10, '2026-03-02', 'ECB'),
      ('EUR', 'USD', 1.20, '2026-03-03', 'ECB'),
      ('EUR', 'USD', 1.50, '2026-04-01', 'ECB')`,
  );

  await bankCost({ date: "2026-03-05", amount: -10, counterparty: "OPENROUTER, INC" });
  await bankCost({ date: "2026-03-06", amount: 2, counterparty: "OpenRouter, Inc" });
  await bankCost({ date: "2026-03-07", amount: -119, counterparty: "HostCo Ltd" });
  await bankCost({ date: "2026-03-08", amount: -23, counterparty: "openrouter", currency: "USD" });
  // Paid through PayPal: the supplier is named only in the booking text.
  await bankCost({
    date: "2026-03-10",
    amount: -11.9,
    counterparty: "PayPal Europe S.a.r.l. et Cie S.C.A",
    description: "1047300018330/. HostCo Ltd, Ihr Einkauf bei HostCo Ltd",
  });
  // Excluded: domestic vendor, unflagged vendor, private booking,
  // reversed entry, draft entry, bill-settled line, other month.
  await bankCost({ date: "2026-03-09", amount: -50, counterparty: "Local GmbH" });
  await bankCost({ date: "2026-03-09", amount: -50, counterparty: "Unflagged" });
  await bankCost({ date: "2026-03-09", amount: -50, counterparty: "OPENROUTER", accountId: privateId });
  await bankCost({ date: "2026-03-09", amount: -50, counterparty: "OPENROUTER", reversed: true });
  await bankCost({ date: "2026-03-09", amount: -50, counterparty: "OPENROUTER", status: JournalEntryStatus.DRAFT });
  await bankCost({ date: "2026-03-09", amount: -50, counterparty: "OPENROUTER", bill: true });
  await bankCost({ date: "2026-04-01", amount: -50, counterparty: "OPENROUTER" });
});

describe("bank reverse charge", () => {
  it("matches counterparty names case-insensitively", () => {
    const vendors = [
      { id: "a", name: "A", country: "US", names: ["openrouter"], supplierTaxRate: 0 },
      { id: "b", name: "B", country: "US", names: ["ab"], supplierTaxRate: 0 },
    ];
    expect(matchSuppliersByBankName(vendors, "OPENROUTER, INC").map((v) => v.id)).toEqual(["a"]);
    expect(matchSuppliersByBankName(vendors, "AB")).toEqual([]);
    expect(
      matchSuppliersByBankName(vendors, "PayPal Europe", "Ihr Einkauf bei OpenRouter").map(
        (v) => v.id,
      ),
    ).toEqual(["a"]);
  });

  it("removes supplier VAT before applying the rate", () => {
    expect(
      bankReverseChargeAmounts({ paid: 119, supplierTaxRate: 0.19, exchangeRate: 1, rate: 0.19 }),
    ).toEqual({ base: 100, tax: 19 });
  });

  it("derives German small-business § 13b rows from bank bookings", async () => {
    const result = await loadBankReverseCharge({
      companyId,
      companyCountry: "DE",
      companyCurrency: "EUR",
      profile: getCountryProfile("DE"),
      deductible: false,
      smallBusiness: true,
      start: new Date("2026-03-01T00:00:00.000Z"),
      end: new Date("2026-04-01T00:00:00.000Z"),
    });
    expect(
      result.lines.map(({ counterparty, scope, base, tax, exchangeRate }) => ({
        counterparty,
        scope,
        base,
        tax,
        exchangeRate,
      })),
    ).toEqual([
      { counterparty: "OPENROUTER, INC", scope: "thirdCountry", base: 10, tax: 1.9, exchangeRate: 1 },
      { counterparty: "OpenRouter, Inc", scope: "thirdCountry", base: -2, tax: -0.38, exchangeRate: 1 },
      { counterparty: "HostCo Ltd", scope: "eu", base: 100, tax: 19, exchangeRate: 1 },
      // USD at the March monthly average (1.15 USD per EUR).
      { counterparty: "openrouter", scope: "thirdCountry", base: 20, tax: 3.8, exchangeRate: 0.86956522 },
      { counterparty: "PayPal Europe S.a.r.l. et Cie S.C.A", scope: "eu", base: 10, tax: 1.9, exchangeRate: 1 },
    ]);
    expect(result.rows.every((row) => row.reverseChargeDeductible === false)).toBe(true);

    const ustva = buildDeUstva(
      result.rows,
      { euGoods: 0, exports: 0, otherExempt: 0, euServicesReverseCharge: 0, taxableAbroad: 0 },
      {
        companyName: "Test",
        steuernummer: null,
        vatId: null,
        street: null,
        postalCode: null,
        city: null,
        region: null,
        phone: null,
        email: null,
      },
      { year: 2026, month: 3 },
      "2026-03",
    );
    const line = (
      id: string,
    ): { base: number | undefined; amount: number } | undefined => {
      const found = ustva.lines.find((row) => row.line === id);
      return found ? { base: found.base, amount: found.amount } : undefined;
    };
    expect(line("Kz 46/47")).toEqual({ base: 110, amount: 20.9 });
    expect(line("Kz 84/85")).toEqual({ base: 28, amount: 5.32 });
    expect(line("Kz 67")?.amount).toBe(0);
  });

  it("returns nothing where the profile has no reverse charge", async () => {
    const result = await loadBankReverseCharge({
      companyId,
      companyCountry: "US",
      companyCurrency: "EUR",
      profile: getCountryProfile("US"),
      deductible: true,
      smallBusiness: false,
      start: new Date("2026-03-01T00:00:00.000Z"),
      end: new Date("2026-04-01T00:00:00.000Z"),
    });
    expect(result.rows).toEqual([]);
  });

  it("excludes only the payment linked to a confirmed supplier VAT bill", async () => {
    const confirmedLineId = await bankCost({
      date: "2026-01-04",
      amount: -10,
      counterparty: "HostCo Ltd",
    });
    const unconfirmedLineId = await bankCost({
      date: "2026-01-05",
      amount: -10,
      counterparty: "HostCo Ltd",
    });
    async function insertBill(
      bankStatementLineId: string,
      ownerCompanyId: string,
      status: string,
      confirmed: boolean,
    ): Promise<void> {
      const { rows } = await pg.query<{ id: string }>(
        `SELECT created_journal_entry_id AS id FROM bank_statement_line_splits
         WHERE bank_statement_line_id = $1`,
        [bankStatementLineId],
      );
      await pg.query(
        `INSERT INTO payment_bills (id, company_id, status, tax_amount, metadata)
           VALUES (gen_random_uuid(), $1, $2, 1.60, $3)`,
        [
          ownerCompanyId,
          status,
          JSON.stringify({
            settledByExistingBooking: {
              bankStatementLineId,
              journalEntryIds: rows.map(({ id }) => id),
              vatReviews: [
                { useSupplierVat: true },
                { useSupplierVat: confirmed },
              ],
            },
          }),
        ],
      );
    }
    await insertBill(confirmedLineId, companyId, BillStatus.PAID, true);
    await insertBill(unconfirmedLineId, companyId, BillStatus.PAID, false);
    await insertBill(unconfirmedLineId, companyId, BillStatus.DRAFT, true);
    await insertBill(unconfirmedLineId, otherCompanyId, BillStatus.PAID, true);

    const result = await loadBankReverseCharge({
      companyId,
      companyCountry: "DE",
      companyCurrency: "EUR",
      profile: getCountryProfile("DE"),
      deductible: false,
      smallBusiness: true,
      start: new Date("2026-01-01T00:00:00.000Z"),
      end: new Date("2026-02-01T00:00:00.000Z"),
    });

    expect(
      result.lines.map(({ bankLineId, base, tax }) => ({
        bankLineId,
        base,
        tax,
      })),
    ).toEqual([{ bankLineId: unconfirmedLineId, base: 8.4, tax: 1.6 }]);
  });
});
