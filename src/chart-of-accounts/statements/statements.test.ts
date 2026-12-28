import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import type { JwtPayloadType, JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import {
  accountingPeriods, accountNodes, coaTemplateNodes, coaTemplates,
  journalEntries, journalEntryLines,
} from "../db";
import {
  AccountSubtype, AccountType, JournalEntryStatus, JournalSourceType, LineType, PeriodStatus,
} from "../enum";
import { accountingYearClosings } from "../year-end/db";
import {
openingBridgeLine, stageCodes,
  type YearEndEvidence, type YearEndPosting, type YearEndSnapshot, } from "../year-end/model";
import { YearEndRepository } from "../year-end/repository";
import definition, { type ExportInput, type ScopeInput, type WorksheetOutput } from "./definition";
import { fiscalRange } from "./ledger";
import { wholeEuros } from "./model";
import { statementForm } from "./profile";
import { StatementsRepository } from "./repository";
import * as route from "./route";
import { validateStatementXml } from "./xml";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("next-vibe/database", () => ({ db }));
let routeUser: JwtPrivatePayloadType | undefined;
void mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: {
    getAuthMinimalUser: (): Promise<JwtPrivatePayloadType | undefined> => Promise.resolve(routeUser),
  },
}));
const logger = createEndpointLogger(false, defaultLocale);
const actor: JwtPrivatePayloadType = {
  id: crypto.randomUUID(), leadId: crypto.randomUUID(), isPublic: false,
  roles: [UserRole.PARTNER_EMPLOYEE],
};
const guest: JwtPayloadType = {
  isPublic: true, leadId: crypto.randomUUID(), roles: [UserRole.PUBLIC],
};

beforeAll(async () => {
  await pg.exec(`
    ${looseTable(installationModuleSettings)}
    CREATE TABLE companies (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL,
      type text NOT NULL, owner_user_id uuid NOT NULL, country text, currency text,
      fiscal_year_start integer, is_active boolean NOT NULL DEFAULT true,
      vat_number text, tax_id text, registration_number text,
      address_line1 text, address_line2 text, city text, postal_code text, region text,
      email text, phone text, website text, logo_url text, created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      user_id uuid NOT NULL, role text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid, joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE coa_templates (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), country text NOT NULL, name text NOT NULL,
      description text, is_default boolean DEFAULT false, version text DEFAULT '1.0',
      created_at timestamp DEFAULT now()
    );
    CREATE TABLE coa_template_nodes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), template_id uuid NOT NULL,
      code text NOT NULL, name text NOT NULL, type text NOT NULL, subtype text NOT NULL,
      is_postable boolean NOT NULL, name_de text, name_pl text, parent_code text,
      sort_order integer DEFAULT 0, created_at timestamp DEFAULT now()
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      template_node_id uuid, code text NOT NULL, name text NOT NULL, type text NOT NULL, subtype text NOT NULL,
      is_postable boolean NOT NULL DEFAULT true, is_system boolean NOT NULL DEFAULT false,
      is_active boolean NOT NULL DEFAULT true, parent_id uuid, description text, sort_order integer DEFAULT 0,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(), UNIQUE (company_id, code)
    );
    CREATE TABLE accounting_periods (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      name text NOT NULL, start_date timestamp NOT NULL, end_date timestamp NOT NULL, status text NOT NULL,
      closed_at timestamp, closed_by_user_id uuid, created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      period_id uuid NOT NULL, date timestamp NOT NULL, entry_number text NOT NULL,
      description text NOT NULL, status text NOT NULL DEFAULT '${JournalEntryStatus.DRAFT}', source_type text DEFAULT '${JournalSourceType.MANUAL}',
      source_id uuid, reversal_of_id uuid, reversed_by_id uuid,
      posted_at timestamp, posted_by_user_id uuid, memo text, created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid NOT NULL,
      account_id uuid NOT NULL, type text NOT NULL, amount numeric(14,4) NOT NULL,
      currency text NOT NULL, functional_amount numeric(14,4), functional_currency text,
      exchange_rate numeric(16,8), sort_order int NOT NULL DEFAULT 0, description text,
      created_at timestamp DEFAULT now()
    );
    CREATE TABLE accounting_year_closings (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, year_start date NOT NULL,
      year_end date NOT NULL, closing_period_id uuid NOT NULL, opening_period_id uuid NOT NULL,
      preview_token text NOT NULL, posted_by uuid NOT NULL, posted_at timestamptz NOT NULL,
      evidence jsonb NOT NULL, snapshot jsonb NOT NULL, postings jsonb NOT NULL
    );
    CREATE TABLE accounting_period_reopenings (id uuid PRIMARY KEY, period_id uuid NOT NULL);
  `);
});
afterAll(() => pg.close());

type JournalLine = Pick<typeof journalEntryLines.$inferInsert, "accountId" | "type" | "amount"> &
  Partial<Pick<typeof journalEntryLines.$inferInsert, "currency" | "functionalCurrency" | "functionalAmount" | "exchangeRate" | "description">>;

const accountSpec = [
  ["221", AccountType.ASSET], ["211", AccountType.ASSET],
  ["411", AccountType.EQUITY], ["428", AccountType.EQUITY], ["429", AccountType.EQUITY],
  ["431", AccountType.EQUITY], ["701", AccountType.EQUITY], ["702", AccountType.EQUITY],
  ["710", AccountType.EQUITY], ["602", AccountType.REVENUE], ["518", AccountType.EXPENSE],
  ["311", AccountType.ASSET], ["591", AccountType.EXPENSE], ["341", AccountType.LIABILITY],
] as const;

type Fixture = {
  companyId: string;
  idFor: (code: string) => string;
  periodFor: (year: number) => string;
  post: (
    year: number, date: string, lines: JournalLine[], sourceType?: (typeof journalEntries.$inferInsert)["sourceType"],
    status?: (typeof journalEntries.$inferInsert)["status"], reversalOfId?: string, sourceId?: string,
  ) => Promise<string>;
};

async function fixture(
  country = "SK", month = 1, currency = "EUR",
  type: (typeof companies.$inferInsert)["type"] = CompanyType.B2B,
): Promise<Fixture> {
  const companyId = crypto.randomUUID();
  await db.insert(companies).values({
    id: companyId, name: "Example & Partner s.r.o.", country, type,
    currency, fiscalYearStart: month, ownerUserId: actor.id, taxId: "2021234567",
    registrationNumber: "12345678", postalCode: "811 01", city: "Bratislava",
  });
  await db.insert(companyMembers).values({ companyId, userId: actor.id, role: CompanyMemberRole.ACCOUNTANT });
  const periods = new Map<number, string>();
  for (const year of [2022, 2023, 2024, 2025, 2026]) {
    const id = crypto.randomUUID();
    const range = fiscalRange(year, month);
    periods.set(year, id);
    await db.insert(accountingPeriods).values({
      id, companyId, name: String(year), startDate: new Date(range.from), endDate: new Date(range.through),
      status: PeriodStatus.LOCKED,
    });
  }
  const templateId = crypto.randomUUID();
  await db.insert(coaTemplates).values({ id: templateId, country: "SK", name: "Slovak fixture" });
  const accounts = new Map<string, string>();
  for (const [code, accountType] of accountSpec) {
    const id = crypto.randomUUID();
    const templateNodeId = crypto.randomUUID();
    const system = code.startsWith("7");
    accounts.set(code, id);
    await db.insert(coaTemplateNodes).values({
      id: templateNodeId, templateId, code, name: code, type: accountType,
      subtype: AccountSubtype.OTHER, isPostable: !system,
    });
    await db.insert(accountNodes).values({
      id, companyId, templateNodeId, code, name: code, type: accountType,
      subtype: AccountSubtype.OTHER, isSystem: system, isPostable: !system,
    });
  }
  const idFor = (code: string): string => accounts.get(code) ?? "";
  const periodFor = (year: number): string => periods.get(year) ?? "";
  const post = async (
    year: number,
    date: string,
    lines: JournalLine[],
    sourceType: (typeof journalEntries.$inferInsert)["sourceType"] = JournalSourceType.MANUAL,
    status: (typeof journalEntries.$inferInsert)["status"] = JournalEntryStatus.POSTED,
    reversalOfId?: string,
    sourceId?: string,
  ): Promise<string> => {
    const id = crypto.randomUUID();
    await db.insert(journalEntries).values({
      id, companyId, periodId: periodFor(year), entryNumber: id, date: new Date(date),
      description: "fixture", status, sourceType, reversalOfId, sourceId,
    });
    await db.insert(journalEntryLines).values(lines.map((line) => ({
      currency, ...line, journalEntryId: id,
    })));
    return id;
  };
  return { companyId, idFor, periodFor, post };
}

function pair(book: Fixture, debit: string, credit: string, amount: number): JournalLine[] {
  return [
    { type: LineType.DEBIT, accountId: book.idFor(debit), amount },
    { type: LineType.CREDIT, accountId: book.idFor(credit), amount },
  ];
}

const scope = (companyId: string): ScopeInput => ({ companyId, year: 2025, size: "size.micro" });

async function simpleBooks(type?: (typeof companies.$inferInsert)["type"]): Promise<Fixture> {
  const book = await fixture("SK", 1, "EUR", type);
  await book.post(2024, "2024-06-01", pair(book, "221", "411", 100));
  await book.post(2025, "2025-06-01", pair(book, "221", "602", 24));
  return book;
}

const review = (input: ScopeInput, token: string): ExportInput => ({
  ...input, token, reviewed: true, review: "FY25/REVIEW", notes: "FY25/NOTES",
  largeSchedules: input.size === "size.large" ? "FY25/CASH-EQUITY" : undefined,
  nace: "62.01.0", street: "Hlavná", buildingNumber: "1",
  registrationReference: "OR Bratislava, vložka 123/B", preparedOn: new Date("2026-03-01"),
});
function prepare(input: ScopeInput, user: JwtPayloadType = actor): ReturnType<typeof StatementsRepository.prepare> {
  return StatementsRepository.prepare(input, user, Platform.NEXT_API, logger, defaultLocale);
}

const closingEvidence: YearEndEvidence = {
  eligibility: "FY/ENTITY", reconciliation: "FY/GL", fx: "FY/FX",
  depreciation: "FY/FA", provisions: "FY/ACCRUALS", stocktake: "FY/STOCK",
  tax: "FY/TAX", assessedTax: "0.0000",
};

async function recordHistoricalClose(
  book: Fixture, year: number, cash: number, retained: number, result: number,
): Promise<string> {
  const cashAmount = cash.toFixed(4);
  const retainedAmount = retained.toFixed(4);
  const resultAmount = result.toFixed(4);
  const plan: YearEndSnapshot["plan"] = [
    { stage: "nominal", debitCode: "602", creditCode: "710", amount: resultAmount },
    { stage: "balance", debitCode: "702", creditCode: "221", amount: cashAmount },
    { stage: "balance", debitCode: "411", creditCode: "702", amount: "100.0000" },
    { stage: "result", debitCode: "710", creditCode: "702", amount: resultAmount },
    { stage: "opening", debitCode: "221", creditCode: "701", amount: cashAmount },
    { stage: "opening", debitCode: "701", creditCode: "411", amount: "100.0000" },
    { stage: "opening", debitCode: "701", creditCode: "431", amount: resultAmount },
  ];
  if (retained) {
    plan.push(
      { stage: "balance", debitCode: "428", creditCode: "702", amount: retainedAmount },
      { stage: "opening", debitCode: "701", creditCode: "428", amount: retainedAmount },
    );
  }
  const id = crypto.randomUUID();
  const through = `${year}-12-31`;
  const openingDate = `${year + 1}-01-01`;
  const postings: YearEndPosting[] = [];
  let openingId = "";
  for (const stage of stageCodes) {
    const opening = stage === "opening";
    const lines = plan.filter((item) => item.stage === stage).flatMap(({ debitCode, creditCode, amount }) =>
      pair(book, debitCode, creditCode, Number(amount)).map((line) => ({
        ...line, description: opening && line.accountId === book.idFor("701") ? openingBridgeLine : null,
      })),
    );
    const entryId = await book.post(opening ? year + 1 : year, opening ? openingDate : through, lines,
      opening ? JournalSourceType.MANUAL : JournalSourceType.PERIOD_CLOSE, JournalEntryStatus.POSTED, undefined, id);
    postings.push({ stage, entryId, entryNumber: entryId });
    if (opening) {
      openingId = entryId;
    }
  }
  await db.insert(accountingYearClosings).values({
    id, companyId: book.companyId, yearStart: `${year}-01-01`, yearEnd: through,
    closingPeriodId: book.periodFor(year), openingPeriodId: book.periodFor(year + 1),
    previewToken: "a".repeat(64), postedBy: actor.id, postedAt: new Date(openingDate),
    postings, evidence: closingEvidence,
    snapshot: { plan, accounts: [], summary: {
      from: `${year}-01-01`, through, nextFrom: openingDate, currency: "EUR", profile: "SK",
      debit: null, credit: null, difference: "0.0000", beforeTax: resultAmount,
      currentTax: "0.0000", result: resultAmount, retainedProfit: retainedAmount, retainedLoss: "0.0000",
    } },
  });
  return openingId;
}

async function parseResponse<TSchema extends z.ZodType>(
  response: Response, schema: TSchema,
): Promise<z.output<TSchema>> {
  expect(response.status).toBe(200);
  const { data } = z
    .object({ success: z.literal(true), data: z.json() })
    .parse(await response.json());
  return schema.parse(data);
}

function statementRow(report: WorksheetOutput, side: "balance" | "income", row: number): WorksheetOutput["rows"][number] | undefined {
  return report.rows.find((item) => item.side === side && item.row === row);
}

test("only eligible company members can read the report and exports are operator-only", async () => {
  const book = await simpleBooks();
  const foreignActor = { ...actor, id: crypto.randomUUID(), roles: [UserRole.ADMIN] };
  const viewer = { ...actor, id: crypto.randomUUID(), roles: [UserRole.CUSTOMER] };
  await db.insert(companyMembers).values({ companyId: book.companyId, userId: viewer.id, role: CompanyMemberRole.VIEWER });
  expect(permissionsRegistry.validateEndpointAccess(definition.GET, actor, Platform.NEXT_API).allowed).toBe(true);
  expect(permissionsRegistry.validateEndpointAccess(definition.GET, guest, Platform.NEXT_API).allowed).toBe(false);
  expect((await prepare(scope(book.companyId), guest)).success).toBe(false);
  expect((await prepare(scope(book.companyId), foreignActor)).success).toBe(false);
  expect((await prepare(scope(book.companyId), viewer)).success).toBe(false);
  expect((await prepare(scope(book.companyId))).success).toBe(true);
  expect((await StatementsRepository.export(review(scope(book.companyId), "a".repeat(64)), actor, Platform.AI, logger, defaultLocale)).success).toBe(false);
});

test("projects both columns across three historical receipts and a real year-end confirmation", async () => {
  const book = await fixture();
  await book.post(2022, "2022-02-01", pair(book, "221", "411", 100));
  await book.post(2022, "2022-07-01", pair(book, "221", "602", 10));
  const oldestOpening = await recordHistoricalClose(book, 2022, 110, 0, 10);
  await book.post(2023, "2023-02-01", pair(book, "431", "428", 10));
  await book.post(2023, "2023-07-01", pair(book, "221", "602", 20));
  await recordHistoricalClose(book, 2023, 130, 10, 20);
  await book.post(2024, "2024-02-01", pair(book, "431", "428", 20));
  await book.post(2024, "2024-07-01", pair(book, "221", "602", 25));
  await recordHistoricalClose(book, 2024, 155, 30, 25);
  await book.post(2025, "2025-02-01", pair(book, "431", "428", 25));
  await book.post(2025, "2025-07-01", pair(book, "221", "602", 40));
  await book.post(2025, "2025-07-11", pair(book, "518", "221", 10));
  const input = scope(book.companyId);
  const before = await prepare(input);
  for (const year of [2025, 2026]) {
    await db.update(accountingPeriods).set({ status: PeriodStatus.OPEN }).where(eq(accountingPeriods.id, book.periodFor(year)));
  }
  const preview = await YearEndRepository.preview({ companyId: book.companyId, year: 2025 }, actor, logger, defaultLocale);
  expect(preview.success && preview.data.blockers).toEqual([]);
  const previewToken = preview.success ? preview.data.previewToken : null;
  expect(previewToken).toBeString();
  if (!previewToken) {
    return;
  }
  const closed = await YearEndRepository.confirm(
    { companyId: book.companyId, year: 2025, previewToken, ...closingEvidence, confirm: true },
    actor, logger, defaultLocale, Platform.NEXT_API,
  );
  expect(closed.success).toBe(true);
  for (const size of ["size.micro", "size.small"] as const) {
    const selected = { ...input, size };
    const after = await prepare(selected);
    expect(after.success && after.data.blockers).toEqual([]);
    expect(after.success && after.data.reviewToken).toBeString();
    if (!after.success || !after.data.reviewToken) {
      continue;
    }
    const micro = size === "size.micro";
    expect(statementRow(after.data, "balance", 1)).toMatchObject({ current: "185.0000", previous: "155.0000" });
    expect(statementRow(after.data, "income", micro ? 38 : 61)).toMatchObject({ current: "30.0000", previous: "25.0000" });
    expect(after.data.accounts.find(({ code }) => code === "221")).toMatchObject({
      current: "185.0000", previous: "155.0000", currentDebit: "40.0000", currentCredit: "10.0000",
      previousDebit: "25.0000", previousCredit: "0.0000",
    });
    expect(after.data.worksheet.content).toContain(oldestOpening);
    expect(after.data.checks).toEqual((["trial", "balance", "result"] as const).map((code) => ({
      code, current: "0.0000", previous: "0.0000",
    })));
    if (micro && before.success) {
      expect(after.data.rows).toEqual(before.data.rows);
      expect(after.data.reviewToken).not.toBe(before.data.reviewToken);
    }
    const xml = await StatementsRepository.export(review(selected, after.data.reviewToken), actor, Platform.NEXT_API, logger, defaultLocale);
    const authority = statementForm("SK", micro ? "micro" : "small", "2025-12-31");
    expect(xml.success && xml.data.blockers).toEqual([]);
    expect(authority && xml.success && xml.data.xml && await validateStatementXml(xml.data.xml.content, authority)).toBe(true);
    expect(xml.success && xml.data.xml?.content).toContain(micro
      ? "<r01><s1>185</s1><s2>155</s2></r01>"
      : "<r001><s1>185</s1><s2></s2><s3>185</s3><s4>155</s4></r001>");
  }
  await db.update(journalEntries).set({ date: new Date("2023-01-02") }).where(eq(journalEntries.id, oldestOpening));
  const tampered = await prepare(input);
  expect(tampered.success && tampered.data.blockers).toContainEqual({ code: "allocation", reference: oldestOpening });
  expect(tampered.success && tampered.data.reviewToken).toBeNull();
});

test("uses actual shifted fiscal periods and withholds an uncovered prior column", async () => {
  const book = await fixture("DE", 4, "USD");
  await book.post(2024, "2024-04-04", pair(book, "221", "411", 300));
  await book.post(2025, "2026-01-04", pair(book, "221", "602", 20));
  const generic = await prepare(scope(book.companyId));
  expect(generic.success).toBe(true);
  if (!generic.success) {
    return;
  }
  expect(generic.data.current).toEqual({ from: "2025-04-01", through: "2026-03-31" });
  expect(generic.data.previous).toEqual({ from: "2024-04-01", through: "2025-03-31" });
  expect(generic.data.currency).toBe("USD");
  expect(generic.data.form).toBeNull();
  expect(generic.data.rows).toEqual([]);
  expect(generic.data.reviewToken).toBeNull();
  await db.update(accountingPeriods).set({ endDate: new Date("2025-03-30") }).where(eq(accountingPeriods.id, book.periodFor(2024)));
  const gap = await prepare(scope(book.companyId));
  expect(gap.success && gap.data.blockers.some(({ code }) => code === "comparative")).toBe(true);
  expect(gap.success && gap.data.accounts.every(({ previous }) => previous === null)).toBe(true);
});

test("reconciles booked FX without crossing companies and blocks missing FX and unmapped accounts", async () => {
  const book = await simpleBooks();
  const unrelated = await simpleBooks();
  await unrelated.post(2025, "2025-06-03", pair(unrelated, "221", "602", 900));
  await book.post(2025, "2025-06-02", pair(book, "221", "602", 10).map((line) => ({
    ...line, currency: "USD", functionalCurrency: "EUR", functionalAmount: 8, exchangeRate: 0.8,
  })));
  const valued = await prepare(scope(book.companyId));
  expect(valued.success).toBe(true);
  if (!valued.success) {
    return;
  }
  expect(valued.data.checks.find(({ code }) => code === "trial")?.current).toBe("0.0000");
  expect(valued.data.rows.find(({ side, row }) => side === "income" && row === 38)?.current).toBe("32.0000");
  expect(valued.data.worksheet.content).not.toContain(unrelated.idFor("602"));
  await book.post(2025, "2025-06-03", pair(book, "311", "602", 3));
  const mapping = await prepare(scope(book.companyId));
  expect(mapping.success && mapping.data.blockers).toContainEqual({ code: "maturity", reference: "311" });
  expect(mapping.success && mapping.data.reviewToken).toBeNull();
  await book.post(2025, "2025-06-04", pair(book, "221", "602", 2).map((line) => ({ ...line, currency: "JPY" })));
  const unvalued = await prepare(scope(book.companyId));
  expect(unvalued.success && unvalued.data.blockers.some(({ code }) => code === "valuation")).toBe(true);
  expect(unvalued.success && unvalued.data.checks.every(({ current }) => current === null)).toBe(true);
  await book.post(2025, "2025-06-05", [
    ...pair(book, "221", "602", 1).slice(0, 1),
    ...pair(unrelated, "221", "602", 1).slice(1),
  ]);
  const corrupt = await prepare(scope(book.companyId));
  expect(corrupt.success && corrupt.data.blockers.some(({ code }) => code === "journal")).toBe(true);
  expect(corrupt.success && corrupt.data.worksheet.content).not.toContain(unrelated.idFor("602"));
});

test("keeps signed losses and blocks whole-euro disagreement without plugging a line", async () => {
  expect(wholeEuros(BigInt(-15000))).toBe(BigInt(-2));
  expect(wholeEuros(BigInt(-14999))).toBe(BigInt(-1));
  const book = await fixture();
  await book.post(2024, "2024-06-02", pair(book, "221", "411", 100));
  await book.post(2025, "2025-06-02", pair(book, "221", "602", 0.5));
  await book.post(2025, "2025-06-02", pair(book, "518", "221", 1.5));
  const report = await prepare(scope(book.companyId));
  expect(report.success).toBe(true);
  if (!report.success) {
    return;
  }
  expect(report.data.rows.find(({ side, row }) => side === "income" && row === 38)?.current).toBe("-1.0000");
  expect(report.data.blockers).toEqual([]);
  await book.post(2025, "2025-06-03", pair(book, "221", "602", 0.51));
  const discrepancy = await prepare(scope(book.companyId));
  expect(discrepancy.success && discrepancy.data.blockers.some(({ code }) => code === "rounding")).toBe(true);
});

test("validates micro, small and large XML with the exact authority schema and blocks missing or stale input", async () => {
  const book = await simpleBooks();
  for (const size of ["size.micro", "size.small", "size.large"] as const) {
    const input = { ...scope(book.companyId), size };
    const report = await prepare(input);
    expect(report.success).toBe(true);
    if (!report.success) {
      continue;
    }
    const form = statementForm("SK", size === "size.micro" ? "micro" : size === "size.small" ? "small" : "large", "2025-12-31");
    const wrong = statementForm("SK", size === "size.micro" ? "small" : "micro", "2025-12-31");
    const token = report.data.reviewToken;
    expect(report.data.form?.code).toBe(form?.code);
    expect(token).not.toBeNull();
    if (!form || !wrong || !token) {
      continue;
    }
    const filing = await StatementsRepository.export(review(input, token), actor, Platform.NEXT_API, logger, defaultLocale);
    expect(filing.success && filing.data.blockers).toEqual([]);
    const xml = filing.success ? filing.data.xml?.content : undefined;
    expect(xml).toContain("<dokument>");
    if (!xml) {
      continue;
    }
    expect(await validateStatementXml(xml, form)).toBe(true);
    expect(await validateStatementXml(xml, wrong)).toBe(false);
    expect(await validateStatementXml(xml.replace("<poznamky>1", "<poznamky>2"), form)).toBe(false);
    expect(xml).toContain("Example &amp; Partner");
    expect(xml).toContain(size === "size.large" ? "<velka>1" : size === "size.small" ? "<mala>1" : "<ucMuj1Suvaha>");
    expect(xml).toContain(size === "size.micro"
      ? "<r38><s1>24</s1><s2>0</s2></r38>"
      : "<r61><s1>24</s1><s2>0</s2></r61>");
    const noNotes = await StatementsRepository.export({
      ...review(input, token), notes: undefined,
    }, actor, Platform.NEXT_API, logger, defaultLocale);
    if (size === "size.large") {
      const noSchedules = await StatementsRepository.export({
        ...review(input, token), largeSchedules: undefined,
      }, actor, Platform.NEXT_API, logger, defaultLocale);
      expect(noSchedules.success && noSchedules.data.xml).toBeNull();
      expect(noSchedules.success && noSchedules.data.blockers).toContainEqual({ code: "largeSchedules", reference: "" });
    }
    expect(noNotes.success && noNotes.data.xml).toBeNull();
    expect(noNotes.success && noNotes.data.blockers).toContainEqual({ code: "notes", reference: "" });
  }
  const before = await prepare(scope(book.companyId));
  await book.post(2025, "2025-10-04", pair(book, "221", "602", 2));
  const stale = await StatementsRepository.export(
    review(scope(book.companyId), before.success ? before.data.reviewToken ?? "" : ""),
    actor, Platform.NEXT_API, logger, defaultLocale,
  );
  expect(stale.success && stale.data.blockers).toContainEqual({ code: "changed", reference: "" });
  expect(statementForm("SK", "micro", "2014-12-30")).toBeNull();
});

test("rejects an unlinked, misdated 701 opening without a prior close", async () => {
  const book = await simpleBooks();
  const opening = await book.post(2025, "2025-01-02", [
    ...pair(book, "221", "701", 100), ...pair(book, "701", "411", 100),
  ]);
  const input = scope(book.companyId);
  const report = await prepare(input);
  expect(report.success && report.data.blockers).toContainEqual({ code: "allocation", reference: opening });
  expect(report.success && report.data.reviewToken).toBeNull();
  const xml = await StatementsRepository.export(review(input, "a".repeat(64)), actor, Platform.NEXT_API, logger, defaultLocale);
  expect(xml.success && xml.data.xml).toBeNull();
});

test("rejects lost or duplicated registered openings and does not count an opening-only year as operating", async () => {
  const book = await fixture();
  await book.post(2024, "2024-02-01", pair(book, "221", "411", 100));
  await book.post(2024, "2024-07-01", pair(book, "221", "602", 10));
  const opening = await recordHistoricalClose(book, 2024, 110, 0, 10);
  const dormant = await prepare(scope(book.companyId));
  expect(dormant.success && dormant.data.blockers).toContainEqual({ code: "empty", reference: "2025-12-31" });
  await book.post(2025, "2025-07-01", pair(book, "431", "428", 10));
  const active = await prepare(scope(book.companyId));
  expect(active.success && active.data.blockers).toEqual([]);
  const duplicate = await book.post(2025, "2025-01-01", [
    ...pair(book, "221", "701", 110), ...pair(book, "701", "411", 100), ...pair(book, "701", "431", 10),
  ]);
  await db.delete(journalEntryLines).where(eq(journalEntryLines.journalEntryId, opening));
  await db.delete(journalEntries).where(eq(journalEntries.id, opening));
  const broken = await prepare(scope(book.companyId));
  expect(broken.success && broken.data.blockers).toContainEqual({ code: "allocation", reference: opening });
  expect(broken.success && broken.data.blockers).toContainEqual({ code: "allocation", reference: duplicate });
  expect(broken.success && broken.data.reviewToken).toBeNull();
});

test("detects entries and drafts assigned to the fiscal period but dated outside it", async () => {
  const book = await simpleBooks();
  const misdated = await book.post(2025, "2026-01-02", pair(book, "221", "602", 5));
  const pending = await book.post(
    2025, "2026-01-03", pair(book, "221", "602", 5), JournalSourceType.MANUAL, JournalEntryStatus.DRAFT,
  );
  const report = await prepare(scope(book.companyId));
  expect(report.success && report.data.blockers).toContainEqual({ code: "journal", reference: misdated });
  expect(report.success && report.data.blockers).toContainEqual({ code: "draft", reference: pending });
  expect(report.success && report.data.checks.find(({ code }) => code === "trial")).toMatchObject({
    current: null, previous: "0.0000",
  });
  expect(report.success && report.data.reviewToken).toBeNull();
});


test("worksheet and export share the registered HTTP path and enforce the actor", async () => {
  const book = await simpleBooks();
  const registeredPath = ["chart-of-accounts", "statements"];
  expect(definition.GET.path).toEqual(registeredPath);
  expect(definition.POST.path).toEqual(registeredPath);
  const base = `https://example.test/api/${defaultLocale}/${registeredPath.join("/")}`;
  const params = { params: Promise.resolve({ locale: defaultLocale }) };
  const headers = { authorization: "Bearer fixture", "content-type": "application/json" };
  const query = `${base}?companyId=${book.companyId}&year=2025&size=size.micro`;
  routeUser = actor;
  const report = await parseResponse(await route.GET(new NextRequest(query, { headers }), params), definition.GET.responseSchema);
  expect(report.reviewToken).toBeString();
  if (!report.reviewToken) {
    return;
  }
  const reviewed = review(scope(book.companyId), report.reviewToken);
  const exported = await parseResponse(await route.POST(
    new NextRequest(base, { method: "POST", headers, body: JSON.stringify(reviewed) }), params,
  ), definition.POST.responseSchema);
  expect(exported.xml?.name).toBe("UZMUJv14_2025-12-31.xml");
  routeUser = undefined;
  const forbidden = await route.POST(new NextRequest(base, { method: "POST", headers, body: JSON.stringify(reviewed) }), params);
  expect(forbidden.status).toBe(403);
  expect(await forbidden.json()).toMatchObject({ success: false });
});

test("sole traders receive the evidence worksheet but cannot export either corporate form", async () => {
  const book = await simpleBooks(CompanyType.INDIVIDUAL);
  for (const size of ["size.micro", "size.small"] as const) {
    const input = { ...scope(book.companyId), size };
    const report = await prepare(input);
    expect(report.success && report.data.form).toBeNull();
    expect(report.success && report.data.rows).toEqual([]);
    expect(report.success && report.data.accounts.find(({ code }) => code === "221")?.current).toBe("124.0000");
    expect(report.success && report.data.blockers).toContainEqual({ code: "entity", reference: "" });
    const output = await StatementsRepository.export(review(input, "a".repeat(64)), actor, Platform.NEXT_API, logger, defaultLocale);
    expect(output.success && output.data.xml).toBeNull();
  }
});
