import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { drizzle } from "drizzle-orm/pglite";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { NextRequest } from "next-vibe/ui/lib/request";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { CompanyMemberRole } from "@/companies/enum";

import { AccountType, JournalEntryStatus, LineType } from "../../enum";
import { scopedTranslation } from "../../i18n";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({
  db: drizzle(pg),
  runOnLongRunningPool: <T>(fn: () => Promise<T>): Promise<T> => fn(),
}));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const accountId = crypto.randomUUID();
const outsideAccountId = crypto.randomUUID();
const periodId = crypto.randomUUID();
const reversalPeriodId = crypto.randomUUID();
const fxPeriodId = crypto.randomUUID();
const emptyPeriodId = crypto.randomUUID();
const mixedPeriodId = crypto.randomUUID();
const invalidTypePeriodId = crypto.randomUUID();
const singleCurrencyPeriodId = crypto.randomUUID();
const user: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.ADMIN],
  isPublic: false,
};
let requestUser = user;
mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: {
    getAuthMinimalUser: (): Promise<JwtPrivatePayloadType> =>
      Promise.resolve(requestUser),
  },
}));

async function addJournal({
  ref,
  period = periodId,
  date = "2026-03-31 23:59:59",
  status = JournalEntryStatus.POSTED,
  company = companyId,
  account = accountId,
  reversalOfId = null,
  debit = "10.0000",
  credit = "10.0000",
  debitCurrency = "EUR",
  debitType = LineType.DEBIT,
  debitInBase = null,
}: {
  ref: string;
  period?: string;
  date?: string;
  status?: string;
  company?: string;
  account?: string;
  reversalOfId?: string | null;
  debit?: string;
  credit?: string;
  debitCurrency?: string;
  debitType?: string;
  debitInBase?: string | null;
}): Promise<string> {
  const entryId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO journal_entries (id, company_id, period_id, entry_number, date, status, reversal_of_id) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [entryId, company, period, ref, date, status, reversalOfId],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount, functional_currency) VALUES
      ($1, $2, $3, $4, $5, $6, $7),
      ($1, $2, $8, $9, 'EUR', null, null)`,
    [
      entryId,
      account,
      debitType,
      debit,
      debitCurrency,
      debitInBase,
      debitInBase === null ? null : "EUR",
      LineType.CREDIT,
      credit,
    ],
  );
  return entryId;
}

beforeAll(async () => {
  await pg.exec(`
    ${looseTable(installationModuleSettings)}
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text, currency text, country text, is_active boolean
    );
    CREATE TABLE company_members (
      id uuid DEFAULT gen_random_uuid(), company_id uuid, user_id uuid, role text,
      is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    CREATE TABLE account_nodes (id uuid PRIMARY KEY, company_id uuid, code text, name text, type text);
    ${CHART_TEST_DDL}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY, company_id uuid, period_id uuid, entry_number text,
      date timestamp, status text, reversal_of_id uuid, source_type text DEFAULT 'enums.journalSourceType.MANUAL',
      source_id uuid
    );
    CREATE TABLE journal_entry_lines (
      journal_entry_id uuid, account_id uuid, type text, amount numeric(14,4), currency text,
      functional_amount numeric(14,4), functional_currency text, description text
    );
    CREATE TABLE accounting_year_closings (
      id uuid PRIMARY KEY, company_id uuid, year_end date, postings jsonb
    );
  `);
  await pg.query(
    "INSERT INTO companies (id, name, currency, is_active) VALUES ($1, 'Our Company', 'EUR', true), ($2, 'Other Company', 'EUR', true)",
    [companyId, otherCompanyId],
  );
  await pg.query(
    "INSERT INTO company_members (company_id, user_id, role, is_active) VALUES ($1, $2, $3, true)",
    [companyId, user.id, CompanyMemberRole.ACCOUNTANT],
  );
  await pg.query(
    "INSERT INTO account_nodes VALUES ($1, $2, '1000', 'Cash', $5), ($3, $4, '1000', 'Outside cash', $5)",
    [accountId, companyId, outsideAccountId, otherCompanyId, AccountType.ASSET],
  );
  await addJournal({ ref: "DEBIT-EXCESS", debit: "10.0001" });
  await addJournal({ ref: "CREDIT-EXCESS", credit: "10.0001" });
  await addJournal({ ref: "OUTSIDE-CUTOFF", date: "2026-04-01", debit: "30" });
  await addJournal({
    ref: "DRAFT",
    status: JournalEntryStatus.DRAFT,
    debit: "50",
  });
  await addJournal({
    ref: "OTHER-COMPANY",
    company: otherCompanyId,
    account: outsideAccountId,
    debit: "25",
  });
  const reversalOriginalId = await addJournal({
    ref: "ORIGINAL",
    period: reversalPeriodId,
    date: "2026-01-30",
    status: JournalEntryStatus.REVERSED,
    debit: "10.0003",
  });
  await addJournal({
    ref: "REVERSAL",
    period: reversalPeriodId,
    date: "2026-01-31 23:59:59",
    credit: "10.0003",
    reversalOfId: reversalOriginalId,
  });
  await addJournal({
    ref: "FX-BALANCED",
    period: fxPeriodId,
    debit: "11.0000",
    debitCurrency: "USD",
    debitInBase: "10.0000",
  });
  await addJournal({
    ref: "FX-EXCESS",
    period: fxPeriodId,
    debit: "11.0000",
    debitCurrency: "USD",
    debitInBase: "10.0001",
  });
  await addJournal({
    ref: "MIXED-UNVALUED",
    period: mixedPeriodId,
    debitCurrency: "USD",
    debit: "11.0000",
  });
  await addJournal({
    ref: "LEGACY-TYPE",
    period: invalidTypePeriodId,
    debitType: "DEBIT",
  });
  const unknownLineEntry = await addJournal({
    ref: "UNKNOWN-TYPE",
    period: invalidTypePeriodId,
  });
  await pg.query(
    "INSERT INTO journal_entry_lines VALUES ($1, $2, 'invalid-type', 22, 'EUR', null, null)",
    [unknownLineEntry, accountId],
  );
  await addJournal({
    ref: "ORIGINAL-BASIS",
    period: singleCurrencyPeriodId,
    debitInBase: "11.0000",
  });
});

afterAll(() => pg.close());

async function report(query: Record<string, string>): Promise<Response> {
  const { GET } = await import("./route");
  const url = new URL(
    `https://example.test/api/${defaultLocale}/chart-of-accounts/reports/trial-balance`,
  );
  url.search = new URLSearchParams(query).toString();
  return await GET(new NextRequest(url.toString()), {
    params: Promise.resolve({ locale: defaultLocale }),
  });
}

test("reports opposite per-journal imbalances even when period totals match", async () => {
  const result = await report({ companyId, periodId, asOfDate: "2026-03-31" });
  expect(result.status).toBe(200);
  expect(await result.json()).toMatchObject({
    success: true,
    data: {
      reportPeriodId: periodId,
      totalDebits: 20.0001,
      totalCredits: 20.0001,
      isBalanced: true,
      journalFindingCount: 2,
      affectedJournalCount: 2,
      journalFindings: expect.arrayContaining([
        expect.objectContaining({
          entryId: expect.any(String),
          entryNumber: "DEBIT-EXCESS",
          date: "2026-03-31",
          currency: "EUR",
          difference: "0.0001",
        }),
        expect.objectContaining({
          entryId: expect.any(String),
          entryNumber: "CREDIT-EXCESS",
          date: "2026-03-31",
          currency: "EUR",
          difference: "-0.0001",
        }),
      ]),
    },
  });
});

test("checks reversed originals and posted reversals on their own dates", async () => {
  const original = await report({
    companyId,
    periodId: reversalPeriodId,
    asOfDate: "2026-01-30",
  });
  expect(await original.json()).toMatchObject({
    success: true,
    data: {
      isBalanced: false,
      journalFindingCount: 1,
      affectedJournalCount: 1,
      journalFindings: [{ entryNumber: "ORIGINAL", difference: "0.0003" }],
    },
  });
  const both = await report({
    companyId,
    periodId: reversalPeriodId,
    asOfDate: "2026-01-31",
  });
  expect(await both.json()).toMatchObject({
    success: true,
    data: {
      isBalanced: true,
      journalFindingCount: 2,
      affectedJournalCount: 2,
      journalFindings: [
        { entryNumber: "REVERSAL", difference: "-0.0003" },
        { entryNumber: "ORIGINAL", difference: "0.0003" },
      ],
    },
  });
});

test("audits whole journals in base currency even if account totals filter original currency", async () => {
  const scope = { companyId, periodId: fxPeriodId, asOfDate: "2026-03-31" };
  const expected = {
    journalFindingCount: 1,
    affectedJournalCount: 1,
    journalFindings: [
      { entryNumber: "FX-EXCESS", currency: "EUR", difference: "0.0001" },
    ],
  };
  const base = await report(scope);
  expect(await base.json()).toMatchObject({
    success: true,
    data: {
      reportCurrency: "EUR",
      totalDebits: 20.0001,
      totalCredits: 20,
      ...expected,
    },
  });
  const original = await report({ ...scope, currency: "USD" });
  expect(await original.json()).toMatchObject({
    success: true,
    data: {
      reportCurrency: "USD",
      totalDebits: 22,
      totalCredits: 0,
      ...expected,
    },
  });
});

test("returns no findings for an empty period and refuses a company the user cannot access", async () => {
  const empty = await report({
    periodId: emptyPeriodId,
    asOfDate: "2026-03-31",
  });
  expect(await empty.json()).toMatchObject({
    success: true,
    data: {
      reportCompanyId: companyId,
      reportPeriodId: emptyPeriodId,
      isBalanced: true,
      accounts: [],
      journalFindingCount: 0,
      affectedJournalCount: 0,
      journalFindings: [],
    },
  });
  const forbidden = await report({
    companyId: otherCompanyId,
    asOfDate: "2026-03-31",
  });
  expect(forbidden.status).toBe(403);
  expect(await forbidden.json()).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
});

test("clearing the period filter retrieves a new unfiltered report", async () => {
  const scope = { companyId, asOfDate: "2026-01-31" };
  const restricted = await report({ ...scope, periodId: emptyPeriodId });
  expect(await restricted.json()).toMatchObject({
    success: true,
    data: { reportPeriodId: emptyPeriodId, journalFindingCount: 0 },
  });
  const cleared = await report({ ...scope, periodId: "" });
  expect(await cleared.json()).toMatchObject({
    success: true,
    data: { reportPeriodId: null, journalFindingCount: 2 },
  });
});

test("reports separate currency findings without inventing a mixed-currency total", async () => {
  const scope = { companyId, periodId: mixedPeriodId, asOfDate: "2026-03-31" };
  const evidence = {
    journalFindingCount: 2,
    affectedJournalCount: 1,
    journalFindings: [
      {
        entryNumber: "MIXED-UNVALUED",
        currency: "EUR",
        difference: "-10.0000",
      },
      { entryNumber: "MIXED-UNVALUED", currency: "USD", difference: "11.0000" },
    ],
  };
  const diagnostic = await report(scope);
  const result = await diagnostic.json();
  expect(result).toMatchObject({
    success: true,
    data: { reportCurrency: "", accounts: [], ...evidence },
  });
  expect(result).not.toHaveProperty("data.totalDebits");
  expect(result).not.toHaveProperty("data.totalCredits");
  expect(result).not.toHaveProperty("data.isBalanced");
  const usd = await report({ ...scope, currency: "USD" });
  expect(await usd.json()).toMatchObject({
    success: true,
    data: {
      reportCurrency: "USD",
      totalDebits: 11,
      totalCredits: 0,
      ...evidence,
    },
  });
});

test("flags unsupported line directions without reporting misleading amounts", async () => {
  const response = await report({
    companyId,
    periodId: invalidTypePeriodId,
    asOfDate: "2026-03-31",
  });
  expect(await response.json()).toMatchObject({
    success: true,
    data: {
      totalDebits: 10,
      totalCredits: 20,
      journalFindingCount: 2,
      affectedJournalCount: 2,
      journalFindings: expect.arrayContaining([
        expect.objectContaining({
          entryNumber: "LEGACY-TYPE",
          invalidLineCount: 1,
          difference: null,
        }),
        expect.objectContaining({
          entryNumber: "UNKNOWN-TYPE",
          invalidLineCount: 1,
          difference: null,
        }),
      ]),
    },
  });
});

test("uses original amounts for a single-currency original-basis report", async () => {
  const response = await report({
    companyId,
    periodId: singleCurrencyPeriodId,
    asOfDate: "2026-03-31",
  });
  expect(await response.json()).toMatchObject({
    success: true,
    data: {
      reportCurrency: "EUR",
      totalDebits: 10,
      totalCredits: 10,
      isBalanced: true,
      journalFindingCount: 0,
    },
  });
});

const translatedCounts: [CountryLanguage, string][] = [
  ["en-US", "Showing 2 of 8 findings · Affected journal entries 5"],
  ["de-DE", "2 von 8 Auffälligkeiten angezeigt · Betroffene Buchungen 5"],
  ["pl-PL", "Wyświetlono 2 z 8 nieprawidłowości · Zapisy do sprawdzenia 5"],
  ["es-ES", "Se muestran 2 de 8 incidencias · Asientos afectados 5"],
  ["fr-FR", "2 anomalies affichées sur 8 · Écritures concernées 5"],
  ["it-IT", "Mostrate 2 anomalie su 8 · Scritture interessate 5"],
  ["sk-SK", "Zobrazených 2 z 8 nezrovnalostí · Dotknuté zápisy 5"],
  ["hi-IN", "कुल 8 में से 2 गड़बड़ियाँ दिख रही हैं · प्रभावित प्रविष्टियाँ 5"],
  ["pt-BR", "Exibindo 2 de 8 irregularidades · Lançamentos afetados 5"],
  ["id-ID", "Menampilkan 2 dari 8 temuan · Entri jurnal terdampak 5"],
];

for (const [locale, expected] of translatedCounts) {
  test(`interpolates the distinct counts in ${locale}`, () => {
    const { t } = scopedTranslation.scopedT(locale);
    expect<string>(
      t("trialBalance.integrity.shown", { shown: 2, total: 8, journals: 5 }),
    ).toBe(expected);
  });
}

test("each authenticated platform role can only read its own company ledger", async () => {
  try {
    for (const role of [
      UserRole.ADMIN,
      UserRole.CUSTOMER,
      UserRole.PARTNER_ADMIN,
      UserRole.PARTNER_EMPLOYEE,
    ]) {
      requestUser = { ...user, roles: [role] };
      const allowed = await report({ companyId, asOfDate: "2026-03-31" });
      expect(allowed.status).toBe(200);
      const denied = await report({ companyId: otherCompanyId, asOfDate: "2026-03-31" });
      expect(denied.status).toBe(403);
    }
  } finally {
    requestUser = user;
  }
});
