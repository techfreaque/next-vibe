import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { and, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  accountingPeriods,
  accountNodes,
  exchangeRates,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import {
  paymentBills,
  paymentInvoiceReceipts,
  paymentInvoices,
} from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import { cashBookVouchers } from "./db";
import definition, {
  type CashBookReceipt,
  type CashBookRecord,
} from "./definition";
import { CashAction } from "./enum";
import { translations as de } from "./i18n/de";
import { translations as en } from "./i18n/en";
import { translations as es } from "./i18n/es";
import { translations as fr } from "./i18n/fr";
import { translations as hi } from "./i18n/hi";
import { translations as id } from "./i18n/id";
import { translations as it } from "./i18n/it";
import { translations as pl } from "./i18n/pl";
import { translations as pt } from "./i18n/pt";
import { translations as sk } from "./i18n/sk";
import { nextAccountCode } from "./model";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import {
  insertPayingRun,
  setRunStatus,
} from "@/payment/bill/payment-batch/tests/paying-run";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));
// Loaded after the database mock so every module sees the PGlite db.
let CashBookRepository: typeof import("./repository").CashBookRepository;
let postJournalEntry: typeof import("@/chart-of-accounts/shared/auto-post").postJournalEntry;
let ledgerDb: typeof import("next-vibe/database").db;
const logger = createEndpointLogger(false, defaultLocale);
const userId = crypto.randomUUID();
const otherUser = crypto.randomUUID();
const day = new Date("2026-03-10");

beforeAll(async () => {
  ({ CashBookRepository } = await import("./repository"));
  ({ postJournalEntry } = await import("@/chart-of-accounts/shared/auto-post"));
  ({ db: ledgerDb } = await import("next-vibe/database"));
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, name text NOT NULL, country text, currency text, is_active boolean NOT NULL);
    CREATE TABLE company_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid, role text, is_active boolean);
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, code text NOT NULL,
      name text NOT NULL, type text NOT NULL, subtype text NOT NULL, template_node_id uuid, parent_id uuid,
      is_active boolean DEFAULT true, is_postable boolean DEFAULT true, is_system boolean DEFAULT false,
      description text, sort_order integer DEFAULT 0, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    ${CHART_TEST_DDL}
    ${looseTable(users)}
    ${looseTable(accountingPeriods)}
    CREATE TABLE accounting_year_closings (
      id uuid PRIMARY KEY, company_id uuid, year_end date, postings jsonb
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, period_id uuid NOT NULL,
      entry_number text NOT NULL, date timestamp NOT NULL, description text, memo text, status text NOT NULL,
      reversal_of_id uuid, reversed_by_id uuid, posted_at timestamp, posted_by_user_id uuid,
      source_type text, source_id uuid, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid REFERENCES journal_entries(id),
      account_id uuid REFERENCES account_nodes(id), type text, amount numeric(14,4),
      functional_amount numeric(14,4), functional_currency text, exchange_rate numeric(16,8),
      currency text, description text, sort_order int, created_at timestamp DEFAULT now()
    );
    ${looseTable(paymentInvoices)}
    CREATE TABLE payment_invoice_receipts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid NOT NULL REFERENCES payment_invoices(id),
      scope_id uuid NOT NULL, is_company_scope boolean NOT NULL, receipt_key text NOT NULL,
      request_digest text NOT NULL, journal_entry_id uuid, response jsonb NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(), UNIQUE(scope_id, is_company_scope, receipt_key)
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, bill_number text, currency text, status text,
      total numeric(14,4), journal_entry_id uuid, paid_at timestamp, updated_at timestamp DEFAULT now(),
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE exchange_rates (
      company_id uuid,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), base_currency text, quote_currency text, rate numeric(16,8),
      rate_date date, source text, created_by_user_id uuid, created_at timestamp DEFAULT now()
    );
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  const ddl = await Bun.file(
    new URL("./migration.sql", import.meta.url),
  ).text();
  for (const statement of ddl.split("--> statement-breakpoint")) {
    await pg.exec(statement);
  }
  await pg.query(
    "INSERT INTO users (id, email, public_name) VALUES ($1, 'vera@example.com', 'Vera Cash')",
    [userId],
  );
});
afterAll(() => pg.close());

interface CashBookCompanyFixture {
  companyId: string;
  periodId: string;
  accounts: Map<string, string>;
}

async function company(country = "SK"): Promise<CashBookCompanyFixture> {
  const companyId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO companies VALUES ($1, 'Example', $2, 'EUR', true)",
    [companyId, country],
  );
  await pg.query(
    "INSERT INTO company_members (company_id, user_id, role, is_active) VALUES ($1,$2,$3,true)",
    [companyId, userId, CompanyMemberRole.ACCOUNTANT],
  );
  const [period] = await db
    .insert(accountingPeriods)
    .values({
      companyId,
      name: "2026",
      startDate: new Date("2026-01-01"),
      endDate: new Date("2026-12-31"),
      status: PeriodStatus.OPEN,
    })
    .returning();
  const accounts = [
    { code: "211.1", type: AccountType.ASSET, subtype: AccountSubtype.CASH },
    { code: "211.2", type: AccountType.ASSET, subtype: AccountSubtype.CASH },
    { code: "221", type: AccountType.ASSET, subtype: AccountSubtype.BANK },
    {
      code: "311",
      type: AccountType.ASSET,
      subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
    },
    {
      code: "321",
      type: AccountType.LIABILITY,
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
    },
    { code: "501", type: AccountType.EXPENSE, subtype: AccountSubtype.OPEX },
    {
      code: "602",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SERVICE,
    },
  ];
  const entries = await db
    .insert(accountNodes)
    .values(
      accounts.map((account) => ({
        ...account,
        companyId,
        name: account.code,
      })),
    )
    .returning();
  return {
    companyId,
    periodId: period?.id ?? "",
    accounts: new Map(entries.map(({ code, id }) => [code, id])),
  };
}

function opening(
  companyId: string,
  patch: Partial<CashBookRecord> = {},
): CashBookRecord {
  return {
    companyId,
    action: CashAction.OPEN,
    code: "HQ",
    currency: "EUR",
    day,
    amount: "0.0000",
    accountCode: "211.1",
    evidence: "COUNT",
    accountant: "External accountant",
    acceptedOn: day,
    acceptanceReference: "ACC-SIGNED",
    confirmed: true,
    ...patch,
  };
}

function movement(
  companyId: string,
  evidence: string,
  patch: Partial<CashBookRecord> = {},
): CashBookRecord {
  return {
    companyId,
    action: CashAction.IN,
    code: "HQ",
    currency: "EUR",
    day,
    amount: "100.0000",
    accountCode: "221",
    evidence,
    reason: "Cash movement",
    counterparty: "Counterparty",
    relationship: evidence,
    relationshipTotalEur: "100.0000",
    confirmed: true,
    ...patch,
  };
}

function record(
  data: CashBookRecord,
  actor = userId,
): Promise<ResponseType<CashBookReceipt>> {
  return CashBookRepository.record(data, actor, logger, defaultLocale);
}

async function sourceJournal(
  fixture: CashBookCompanyFixture,
  sourceType: (typeof JournalSourceType)[keyof typeof JournalSourceType],
  sourceId: string,
  debit: {
    code: string;
    subtype: (typeof AccountSubtype)[keyof typeof AccountSubtype];
  },
  credit: typeof debit,
  amount: number,
): Promise<string | null> {
  return await ledgerDb.transaction((tx) =>
    postJournalEntry(
      {
        companyId: fixture.companyId,
        date: new Date("2026-03-06"),
        description: "Test basis",
        sourceType,
        sourceId,
        logger,
        lines: [
          {
            accountNodeId: fixture.accounts.get(debit.code),
            subtype: debit.subtype,
            type: LineType.DEBIT,
            amount,
            currency: "EUR",
          },
          {
            accountNodeId: fixture.accounts.get(credit.code),
            subtype: credit.subtype,
            type: LineType.CREDIT,
            amount,
            currency: "EUR",
          },
        ],
      },
      tx,
    ),
  );
}

test("definition inputs, all locales and shared widget entry points", async () => {
  expect(
    definition.POST.formSchema.safeParse({
      ...opening(crypto.randomUUID()),
      amount: "15,50",
      day: "2026-03-10",
    }).success,
  ).toBe(true);
  for (const locale of [de, es, fr, hi, id, it, pl, pt, sk]) {
    expect(Object.keys(locale)).toEqual(Object.keys(en));
    expect(Object.keys(locale.actions)).toEqual(Object.keys(en.actions));
    expect(Object.keys(locale.errors)).toEqual(Object.keys(en.errors));
    expect(locale.title).not.toBe(en.title);
    expect(JSON.stringify(locale)).not.toContain("—");
  }
  const route = await import("./route");
  expect(typeof route.GET).toBe("function");
  expect(typeof route.POST).toBe("function");
  const widget = await import("./widget");
  expect(typeof widget.CashBookWidget).toBe("function");
  expect(typeof (await import("./record-widget")).CashBookRecordWidget).toBe(
    "function",
  );
});

test("suggests the next free number for another cash account", () => {
  const account = (
    code: string,
    cash = false,
  ): { code: string; cash: boolean } => ({ code, cash });
  expect(
    nextAccountCode([account("1000", true), account("1001"), account("1200")]),
  ).toBe("1002");
  expect(nextAccountCode([account("211.09", true)])).toBe("211.10");
  expect(nextAccountCode([account("1200")])).toBeUndefined();
});

test("records accepted carry-in with no duplicate ledger posting and protects the opening basis", async () => {
  const fixture = await company();
  const journal = await sourceJournal(
    fixture,
    JournalSourceType.MANUAL,
    crypto.randomUUID(),
    { code: "211.1", subtype: AccountSubtype.CASH },
    { code: "221", subtype: AccountSubtype.BANK },
    120.5,
  );
  expect(journal).toBeTruthy();
  const { companyId } = fixture;
  expect(
    (await record(opening(companyId, { acceptanceReference: undefined })))
      .success,
  ).toBe(false);
  expect((await record(opening(companyId))).success).toBe(false);
  const input = opening(companyId, { amount: "120.5000" });
  const result = await record(input);
  expect(result).toMatchObject({
    success: true,
    data: {
      desk: {
        openingAmount: "120.5000",
        balance: "120.5000",
        acceptanceReference: "ACC-SIGNED",
      },
      replayed: false,
    },
  });
  expect(await record(input)).toMatchObject({
    success: true,
    data: { replayed: true },
  });
  expect(await record({ ...input, code: "OTHER" })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(
    await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.companyId, companyId)),
  ).toHaveLength(1);
  await expect(
    pg.query(
      "UPDATE journal_entries SET description = 'changed' WHERE id = $1",
      [journal],
    ),
  ).rejects.toThrow("belongs to a cash book");
});

test("serializes replay, debits and sequence allocation without gaps", async () => {
  const { companyId } = await company();
  expect((await record(opening(companyId))).success).toBe(true);
  const input = movement(companyId, "A");
  const duplicate = await Promise.all([record(input), record(input)]);
  expect(
    duplicate
      .map((response) => response.success && response.data.replayed)
      .sort(),
  ).toEqual([false, true]);
  expect(
    duplicate.map(
      (response) => response.success && response.data.voucher?.number,
    ),
  ).toEqual(["HQ/EUR/IN/000001", "HQ/EUR/IN/000001"]);
  expect((await record({ ...input, reason: "Different detail" })).success).toBe(
    false,
  );
  const out = { action: CashAction.OUT, accountCode: "501", amount: "70.0000" };
  const racing = await Promise.all([
    record(movement(companyId, "B", out)),
    record(movement(companyId, "C", out)),
  ]);
  expect(racing.filter(({ success }) => success)).toHaveLength(1);
  expect(
    await record(movement(companyId, "D", { ...out, amount: "20.0000" })),
  ).toMatchObject({
    success: true,
    data: { voucher: { number: "HQ/EUR/OUT/000002", balanceAfter: "10.0000" } },
  });
  const next = await record(
    movement(companyId, "E", { day: new Date("2026-03-11") }),
  );
  expect(next).toMatchObject({
    success: true,
    data: { voucher: { number: "HQ/EUR/IN/000002", balanceAfter: "110.0000" } },
  });
  expect((await record(movement(companyId, "BACKDATE"))).success).toBe(false);
  // The till decides last, and says what is in it.
  expect(
    await record(
      movement(companyId, "TOO-MUCH", {
        ...out,
        day: new Date("2026-03-11"),
        amount: "500.0000",
        relationshipTotalEur: "500.0000",
      }),
    ),
  ).toMatchObject({
    success: false,
    message: expect.stringContaining("110.00"),
  });
  const read = await CashBookRepository.read(
    { companyId },
    userId,
    logger,
    defaultLocale,
  );
  expect(read).toMatchObject({
    success: true,
    data: {
      total: 4,
      desks: [
        { balance: "110.0000", account: expect.stringMatching(/^211\.1 \S/u) },
      ],
    },
  });
  // People and accounts by name, never by id or number alone.
  expect(read.success && read.data.vouchers[0]).toMatchObject({
    postedBy: "Vera Cash",
    counterAccount: expect.stringMatching(/^221 \S/u),
  });
  if (next.success && next.data.voucher) {
    const { journalEntryId, id } = next.data.voucher;
    expect(
      await db
        .select()
        .from(journalEntryLines)
        .where(eq(journalEntryLines.journalEntryId, journalEntryId)),
    ).toHaveLength(2);
    await expect(
      pg.query("UPDATE journal_entries SET status = 'reversed' WHERE id = $1", [
        journalEntryId,
      ]),
    ).rejects.toThrow("belongs to a cash book");
    await expect(
      pg.query("DELETE FROM cash_book_vouchers WHERE id = $1", [id]),
    ).rejects.toThrow("immutable");
    await expect(pg.query("TRUNCATE cash_book_vouchers")).rejects.toThrow(
      "immutable",
    );
  }
  await expect(
    sourceJournal(
      { companyId, periodId: "", accounts: new Map() },
      JournalSourceType.MANUAL,
      crypto.randomUUID(),
      { code: "211.1", subtype: AccountSubtype.CASH },
      { code: "221", subtype: AccountSubtype.BANK },
      2,
    ),
  ).rejects.toThrow();
});

test("checks legal relationship totals across desks and currencies and requires a dated official rate", async () => {
  const { companyId } = await company();
  expect((await record(opening(companyId))).success).toBe(true);
  expect(
    (
      await record(
        opening(companyId, { currency: "CZK", accountCode: "211.2" }),
      )
    ).success,
  ).toBe(true);
  const agreement = {
    relationship: "CONTRACT",
    relationshipTotalEur: "5000.0000",
  };
  expect(
    (
      await record(
        movement(companyId, "ABOVE", { relationshipTotalEur: "5000.0100" }),
      )
    ).success,
  ).toBe(false);
  expect(
    (
      await record(
        movement(companyId, "EUR", { ...agreement, amount: "4900.0000" }),
      )
    ).success,
  ).toBe(true);
  const fx = movement(companyId, "CZK", {
    ...agreement,
    currency: "CZK",
    amount: "2400.0000",
  });
  await db.insert(exchangeRates).values({
    baseCurrency: "EUR",
    quoteCurrency: "CZK",
    rate: 20,
    rateDate: "2026-03-09",
    source: "MANUAL",
    companyId,
  });
  await db.insert(exchangeRates).values({
    baseCurrency: "EUR",
    quoteCurrency: "CZK",
    rate: 16,
    rateDate: "2026-03-10",
    source: "ECB",
  });
  expect((await record(fx)).success).toBe(false);
  await db.insert(exchangeRates).values({
    baseCurrency: "EUR",
    quoteCurrency: "CZK",
    rate: 24,
    rateDate: "2026-03-09",
    source: "ECB",
  });
  const receipt = await record(fx);
  expect(receipt).toMatchObject({
    success: true,
    data: {
      voucher: {
        number: "HQ/CZK/IN/000001",
        statutoryAmountEur: "100.0000",
        statutoryRateDate: "2026-03-09",
        statutoryQuotePerEuro: "24.00000000",
      },
    },
  });
  const journalEntryId = receipt.success
    ? receipt.data.voucher?.journalEntryId
    : undefined;
  const posted = await db
    .select({
      rate: sql<string>`${journalEntryLines.exchangeRate}::text`,
      amount: sql<string>`${journalEntryLines.functionalAmount}::text`,
      currency: journalEntryLines.functionalCurrency,
    })
    .from(journalEntryLines)
    .where(
      eq(
        journalEntryLines.journalEntryId,
        journalEntryId ?? crypto.randomUUID(),
      ),
    );
  expect(posted).toEqual([
    { rate: "0.04166667", amount: "100.0000", currency: "EUR" },
    { rate: "0.04166667", amount: "100.0000", currency: "EUR" },
  ]);
  // Multiplying by the rounded eight-place reciprocal would wrongly yield 5000.0004.
  const atCap = await record(
    movement(companyId, "AT-CAP-CZK", {
      currency: "CZK",
      amount: "120000.0000",
      relationshipTotalEur: "5000.0000",
    }),
  );
  expect(atCap).toMatchObject({
    success: true,
    data: { voucher: { statutoryAmountEur: "5000.0000" } },
  });
  const capEntryId = atCap.success
    ? atCap.data.voucher?.journalEntryId
    : undefined;
  expect(
    await db
      .select({
        amount: sql<string>`${journalEntryLines.functionalAmount}::text`,
      })
      .from(journalEntryLines)
      .where(
        eq(journalEntryLines.journalEntryId, capEntryId ?? crypto.randomUUID()),
      ),
  ).toEqual([{ amount: "5000.0000" }, { amount: "5000.0000" }]);
  expect(
    (await record({ ...fx, evidence: "EXCESS", amount: "0.01" })).success,
  ).toBe(false);
  expect(
    (
      await record(
        movement(companyId, "CHANGED", {
          ...agreement,
          relationshipTotalEur: "4999.0000",
        }),
      )
    ).success,
  ).toBe(false);
});

test("does not grant access through platform roles or allow receipts on unsupported dates and profiles", async () => {
  const { companyId } = await company("DE");
  await pg.query(
    "INSERT INTO company_members (company_id,user_id,role,is_active) VALUES ($1,$2,$3,true)",
    [companyId, otherUser, CompanyMemberRole.MEMBER],
  );
  expect((await record(opening(companyId), otherUser)).success).toBe(false);
  expect(
    (
      await CashBookRepository.read(
        { companyId },
        otherUser,
        logger,
        defaultLocale,
      )
    ).success,
  ).toBe(false);
  expect(
    (
      await CashBookRepository.record(
        opening(companyId),
        userId,
        logger,
        defaultLocale,
        Platform.AI,
      )
    ).success,
  ).toBe(false);
  expect((await record(opening(companyId))).success).toBe(true);
  // A country without a cash limit keeps its cash book like any other.
  expect(await record(movement(companyId, "NO-LIMIT"))).toMatchObject({
    success: true,
  });
  const other = await company();
  const view = await CashBookRepository.read(
    { companyId },
    userId,
    logger,
    defaultLocale,
  );
  if (view.success) {
    expect(
      await CashBookRepository.read(
        {
          companyId: other.companyId,
          deskId: view.data.selectedDeskId ?? undefined,
        },
        userId,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  expect((await record(opening(other.companyId))).success).toBe(true);
  expect(
    (
      await record(
        movement(other.companyId, "FUTURE", { day: new Date("2099-01-01") }),
      )
    ).success,
  ).toBe(false);
  await db
    .update(accountingPeriods)
    .set({ status: PeriodStatus.CLOSED })
    .where(eq(accountingPeriods.id, other.periodId));
  expect((await record(movement(other.companyId, "CLOSED"))).success).toBe(
    false,
  );
});

test("blocks cash writes in a finalized year while preserving replay and later open dates", async () => {
  const { companyId } = await company();
  const originalOpening = opening(companyId);
  const originalVoucher = movement(companyId, "FINAL-PRIOR");
  expect((await record(originalOpening)).success).toBe(true);
  expect((await record(originalVoucher)).success).toBe(true);
  await pg.query(
    "INSERT INTO accounting_year_closings (id, company_id, year_end, postings) VALUES ($1, $2, $3, '[]')",
    [crypto.randomUUID(), companyId, "2026-03-10"],
  );
  const secondDesk = opening(companyId, {
    code: "SECOND",
    accountCode: "211.2",
  });
  const conflict = { success: false, errorType: ErrorResponseTypes.CONFLICT };
  expect(await record(secondDesk)).toMatchObject(conflict);
  expect(await record(movement(companyId, "FINAL-NEW"))).toMatchObject(
    conflict,
  );
  expect(await record(originalOpening)).toMatchObject({
    success: true,
    data: { replayed: true },
  });
  expect(await record(originalVoucher)).toMatchObject({
    success: true,
    data: { replayed: true },
  });
  const read = await CashBookRepository.read(
    { companyId },
    userId,
    logger,
    defaultLocale,
  );
  expect(read).toMatchObject({ success: true, data: { total: 1 } });
  const nextDay = new Date("2026-03-11");
  expect((await record({ ...secondDesk, day: nextDay })).success).toBe(true);
  expect(
    await record(movement(companyId, "NEXT-DAY", { day: nextDay })),
  ).toMatchObject({
    success: true,
    data: { voucher: { number: "HQ/EUR/IN/000002" } },
  });
});

test("closed and locked periods take precedence over overlapping open periods for cash writes", async () => {
  for (const status of [PeriodStatus.CLOSED, PeriodStatus.LOCKED]) {
    const { companyId } = await company();
    const originalOpening = opening(companyId);
    const originalVoucher = movement(companyId, "OVERLAP-PRIOR");
    expect((await record(originalOpening)).success).toBe(true);
    expect((await record(originalVoucher)).success).toBe(true);
    await db.insert(accountingPeriods).values({
      companyId,
      name: "Overlapping period",
      startDate: new Date("2026-03-10T12:00:00Z"),
      endDate: new Date("2026-03-10T18:00:00Z"),
      status,
    });
    const conflict = { success: false, errorType: ErrorResponseTypes.CONFLICT };
    expect(
      await record(
        opening(companyId, { code: "SECOND", accountCode: "211.2" }),
      ),
    ).toMatchObject(conflict);
    expect(await record(movement(companyId, "OVERLAP-NEW"))).toMatchObject(
      conflict,
    );
    expect(await record(originalOpening)).toMatchObject({
      success: true,
      data: { replayed: true },
    });
    expect(await record(originalVoucher)).toMatchObject({
      success: true,
      data: { replayed: true },
    });
  }
});

test("ties invoice installments and supplier settlement to exactly one matching payment journal each", async () => {
  const fixture = await company();
  const { companyId } = fixture;
  expect((await record(opening(companyId))).success).toBe(true);
  const invoiceId = crypto.randomUUID();
  const invoiceJournal = await sourceJournal(
    fixture,
    JournalSourceType.AR_INVOICE,
    invoiceId,
    { code: "311", subtype: AccountSubtype.ACCOUNTS_RECEIVABLE },
    { code: "602", subtype: AccountSubtype.REVENUE_SERVICE },
    100,
  );
  await db.insert(paymentInvoices).values({
    id: invoiceId,
    companyId,
    currency: "EUR",
    amount: "100.00",
    providerInvoiceId: "INV-1",
    invoiceNumber: "INV-1",
    journalEntryId: invoiceJournal,
    status: InvoiceStatus.OPEN,
  });
  const invoice = movement(companyId, "IN-1", {
    accountCode: "311",
    documentNumber: "INV-1",
    amount: "30.0000",
    relationship: "INVOICE",
  });
  expect((await record(invoice)).success).toBe(false);
  const first = await record({ ...invoice, fiscalReceipt: "FISCAL-1" });
  expect(first).toMatchObject({
    success: true,
    data: { voucher: { invoiceId, amount: "30.0000" } },
  });
  const status = async (): Promise<
    Array<Pick<typeof paymentInvoices.$inferSelect, "status">>
  > =>
    await db
      .select({ status: paymentInvoices.status })
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoiceId));
  expect(await status()).toEqual([{ status: InvoiceStatus.OPEN }]);
  const second = {
    ...invoice,
    evidence: "IN-2",
    amount: "70.0000",
    fiscalReceipt: "FISCAL-2",
  };
  expect(
    (await record({ ...second, relationship: "NEW-CONTRACT" })).success,
  ).toBe(false);
  expect((await record({ ...second, fiscalReceipt: "FISCAL-1" })).success).toBe(
    false,
  );
  expect((await record(second)).success).toBe(true);
  expect(await status()).toEqual([{ status: InvoiceStatus.PAID }]);
  expect(
    await db
      .select()
      .from(paymentInvoiceReceipts)
      .where(eq(paymentInvoiceReceipts.invoiceId, invoiceId)),
  ).toHaveLength(2);
  expect(
    await db
      .select()
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.sourceId, invoiceId),
          eq(journalEntries.sourceType, JournalSourceType.AR_PAYMENT),
        ),
      ),
  ).toHaveLength(2);

  const billId = crypto.randomUUID();
  const splitLineId = crypto.randomUUID();
  const billJournal = await sourceJournal(
    fixture,
    JournalSourceType.AP_BILL,
    billId,
    { code: "501", subtype: AccountSubtype.OPEX },
    { code: "321", subtype: AccountSubtype.ACCOUNTS_PAYABLE },
    80,
  );
  await pg.query(
    "INSERT INTO payment_bills (id,company_id,bill_number,currency,status,total,journal_entry_id) VALUES ($1,$2,'BILL-1','EUR',$3,80,$4)",
    [billId, companyId, BillStatus.APPROVED, billJournal],
  );
  const bill = movement(companyId, "BILL-PAY", {
    action: CashAction.OUT,
    accountCode: "321",
    documentNumber: "BILL-1",
    amount: "80.0000",
  });
  // A bank split already paid 30: cash settles exactly the 50 remainder,
  // neither the full total (overpaying AP) nor more or less.
  await pg.query(
    "INSERT INTO bank_statement_lines (id, company_id, currency, booked_date, amount) VALUES ($1,$2,'EUR','2026-03-01',-30)",
    [splitLineId, companyId],
  );
  await pg.query(
    "INSERT INTO bank_statement_line_splits (bank_statement_line_id, company_id, target_type, bill_id, amount, created_journal_entry_id) VALUES ($1,$2,'bill',$3,-30,$4)",
    [splitLineId, companyId, billId, billJournal],
  );
  expect(
    (await record({ ...bill, evidence: "BILL-FULL", amount: "80.0000" }))
      .success,
  ).toBe(false);
  expect(
    (await record({ ...bill, evidence: "BILL-PART", amount: "30.0000" }))
      .success,
  ).toBe(false);
  // Cash cannot pay what a payment run is about to pay.
  const runId = await insertPayingRun(
    pg,
    { companyId, billId, amount: 50 },
    "APPROVED",
    "PAY-CASH",
  );
  expect(await record({ ...bill, amount: "50.0000" })).toMatchObject({
    success: false,
    message: expect.stringContaining("PAY-CASH"),
  });
  // An empty till gives the same reason: filling it would not help.
  const empty = opening(companyId, { code: "EMPTY", accountCode: "211.2" });
  expect((await record(empty)).success).toBe(true);
  expect(
    await record({ ...bill, code: "EMPTY", amount: "50.0000" }),
  ).toMatchObject({
    success: false,
    message: expect.stringContaining("PAY-CASH"),
  });
  await setRunStatus(pg, runId, "CANCELLED");
  expect(await record({ ...bill, amount: "50.0000" })).toMatchObject({
    success: true,
    data: { voucher: { billId, balanceAfter: "50.0000" } },
  });
  expect(await record({ ...bill, amount: "50.0000" })).toMatchObject({
    success: true,
    data: { replayed: true },
  });
  expect(
    (await record({ ...bill, evidence: "BILL-PAY-TWICE", amount: "0.0100" }))
      .success,
  ).toBe(false);
  expect(
    await db
      .select({ status: paymentBills.status })
      .from(paymentBills)
      .where(eq(paymentBills.id, billId)),
  ).toEqual([{ status: BillStatus.PAID }]);
  expect(
    await db
      .select()
      .from(cashBookVouchers)
      .where(eq(cashBookVouchers.companyId, companyId)),
  ).toHaveLength(3);
  const [net] = await db
    .select({
      amount: sql<string>`sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end)::text`,
    })
    .from(journalEntryLines)
    .where(
      eq(
        journalEntryLines.accountId,
        fixture.accounts.get("211.1") ?? crypto.randomUUID(),
      ),
    );
  expect(net?.amount).toBe("50.0000");
});

test("permits confirmed offsetting year-end journals without creating a voucher or changing cash on hand", async () => {
  const { companyId, periodId, accounts } = await company();
  expect((await record(opening(companyId))).success).toBe(true);
  expect((await record(movement(companyId, "SAVINGS"))).success).toBe(true);
  const writePair = async (reopenedAmount: number): Promise<void> => {
    const sourceId = crypto.randomUUID();
    const [closed, reopened] = [crypto.randomUUID(), crypto.randomUUID()];
    await db.transaction(async (tx) => {
      await tx.insert(journalEntries).values([
        {
          id: closed,
          companyId,
          periodId,
          entryNumber: "JE-CLOSE",
          status: "enums.journalEntryStatus.POSTED",
          description: "Year-end balance",
          date: new Date("2026-12-31"),
          sourceType: JournalSourceType.PERIOD_CLOSE,
          sourceId,
        },
        {
          id: reopened,
          companyId,
          periodId,
          entryNumber: "JE-OPEN",
          status: "enums.journalEntryStatus.POSTED",
          description: "Year-end opening",
          date: new Date("2027-01-01"),
          sourceType: JournalSourceType.MANUAL,
          sourceId,
        },
      ]);
      const cashAccount = accounts.get("211.1") ?? "";
      const counterpart = accounts.get("221") ?? "";
      await tx.insert(journalEntryLines).values([
        {
          journalEntryId: closed,
          accountId: cashAccount,
          type: LineType.CREDIT,
          amount: 100,
          currency: "EUR",
          sortOrder: 0,
        },
        {
          journalEntryId: closed,
          accountId: counterpart,
          type: LineType.DEBIT,
          amount: 100,
          currency: "EUR",
          sortOrder: 1,
        },
        {
          journalEntryId: reopened,
          accountId: cashAccount,
          type: LineType.DEBIT,
          amount: reopenedAmount,
          currency: "EUR",
          sortOrder: 0,
        },
        {
          journalEntryId: reopened,
          accountId: counterpart,
          type: LineType.CREDIT,
          amount: reopenedAmount,
          currency: "EUR",
          sortOrder: 1,
        },
      ]);
      const postings = JSON.stringify([
        { stage: "balance", entryId: closed },
        { stage: "opening", entryId: reopened },
      ]);
      await tx.execute(sql`
        insert into accounting_year_closings values (${sourceId}::uuid, ${companyId}::uuid, '2026-12-31', ${postings}::jsonb)
      `);
    });
  };
  await expect(writePair(99)).rejects.toThrow();
  await writePair(100);
  expect(
    await CashBookRepository.read({ companyId }, userId, logger, defaultLocale),
  ).toMatchObject({
    success: true,
    data: { total: 1, desks: [{ balance: "100.0000" }] },
  });
  expect(
    await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.companyId, companyId)),
  ).toHaveLength(3);
});
