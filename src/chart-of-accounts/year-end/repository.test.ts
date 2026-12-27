import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { z } from "zod";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import {
  accountingPeriods,
  accountNodes,
  coaTemplateNodes,
  coaTemplates,
  journalEntries,
  journalEntryLines,
} from "../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "../enum";
import { accountingPeriodReopenings } from "../period/[periodId]/reopen/db";
import { validateJournalLines } from "../shared/journal-validation";
import { accountingYearClosings } from "./db";
import definition from "./definition";
import { type FiscalYear, fiscalYear, isoDay } from "./model";
import { YearEndRepository } from "./repository";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));
const logger = createEndpointLogger(false, defaultLocale);
const actor: JwtPrivatePayloadType = {
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: false,
  roles: [UserRole.PARTNER_EMPLOYEE],
};
const evidence = {
  eligibility: "FY/ENTITY",
  reconciliation: "FY/GL",
  fx: "FY/FX",
  depreciation: "FY/FA",
  provisions: "FY/ACC",
  stocktake: "FY/STOCK",
  tax: "FY/TAX",
  assessedTax: "23.0000",
  confirm: true,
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
  `);
  for (const migrationName of [
    "20261206221106_accounting_period_reopenings",
    "20261207002500_accounting_year_closings",
  ]) {
    const file = new URL(
      `../../../drizzle/${migrationName}.sql`,
      import.meta.url,
    );
    for (const statement of (await Bun.file(file).text()).split(
      "--> statement-breakpoint",
    )) {
      await pg.exec(statement);
    }
  }
});
afterAll(async () => {
  await pg.close();
});

interface Fixture {
  companyId: string;
  closingId: string;
  openingId: string;
  dates: FiscalYear;
  currency: string;
  codes: Map<string, string>;
}

async function fixture(
  country = "SK",
  currency = "EUR",
  month = 1,
  active = true,
): Promise<Fixture> {
  const companyId = crypto.randomUUID();
  await db.insert(companies).values({
    id: companyId,
    name: "Fixture",
    type: CompanyType.B2B,
    country,
    currency,
    fiscalYearStart: month,
    isActive: active,
    ownerUserId: actor.id,
  });
  await db.insert(companyMembers).values({
    companyId,
    userId: actor.id,
    role: CompanyMemberRole.ACCOUNTANT,
  });
  const dates = fiscalYear(2025, month);
  const nextDates = fiscalYear(2026, month);
  const closingId = crypto.randomUUID();
  const openingId = crypto.randomUUID();
  await db.insert(accountingPeriods).values([
    {
      id: closingId,
      companyId,
      name: "FY 2025",
      startDate: dates.from,
      endDate: dates.through,
      status: PeriodStatus.OPEN,
    },
    {
      id: openingId,
      companyId,
      name: "FY 2026",
      startDate: dates.next,
      endDate: nextDates.through,
      status: PeriodStatus.OPEN,
    },
  ]);
  const templateId = crypto.randomUUID();
  await db
    .insert(coaTemplates)
    .values({ id: templateId, country: "SK", name: "Fixture SK" });
  const codes = new Map<string, string>();
  for (const { code, type } of [
    { code: "221", type: AccountType.ASSET },
    { code: "411", type: AccountType.EQUITY },
    { code: "341", type: AccountType.LIABILITY },
    { code: "431", type: AccountType.EQUITY },
    { code: "428", type: AccountType.EQUITY },
    { code: "429", type: AccountType.EQUITY },
    { code: "591", type: AccountType.EXPENSE },
    { code: "501", type: AccountType.EXPENSE },
    { code: "602", type: AccountType.REVENUE },
    { code: "701", type: AccountType.EQUITY },
    { code: "702", type: AccountType.EQUITY },
    { code: "710", type: AccountType.EQUITY },
  ]) {
    const isTechnical = code.startsWith("7");
    const accountId = crypto.randomUUID();
    const templateNodeId = isTechnical ? crypto.randomUUID() : null;
    if (templateNodeId) {
      await db.insert(coaTemplateNodes).values({
        id: templateNodeId,
        templateId,
        code,
        name: code,
        type,
        subtype: AccountSubtype.OTHER,
        isPostable: false,
      });
    }
    await db.insert(accountNodes).values({
      id: accountId,
      companyId,
      templateNodeId,
      code,
      name: code,
      type,
      subtype: AccountSubtype.OTHER,
      isPostable: !isTechnical,
      isSystem: isTechnical,
    });
    codes.set(code, accountId);
  }
  return { companyId, closingId, openingId, dates, currency, codes };
}

async function post(
  scope: Fixture,
  debitCode: string,
  creditCode: string,
  amount: number,
  options?: {
    original?: string;
    omitFunctional?: boolean;
    date?: Date;
    periodId?: string;
    draft?: boolean;
  },
): Promise<string> {
  const debit = scope.codes.get(debitCode);
  const credit = scope.codes.get(creditCode);
  if (!debit || !credit) {
    return "";
  }
  const id = crypto.randomUUID();
  const date = options?.date ?? scope.dates.through;
  const currency = options?.original ?? scope.currency;
  await db.insert(journalEntries).values({
    id,
    companyId: scope.companyId,
    date,
    periodId: options?.periodId ?? scope.closingId,
    entryNumber: `FIX-${id}`,
    description: "Fixture",
    status: options?.draft
      ? JournalEntryStatus.DRAFT
      : JournalEntryStatus.POSTED,
  });
  await db.insert(journalEntryLines).values(
    [
      { accountId: debit, type: LineType.DEBIT },
      { accountId: credit, type: LineType.CREDIT },
    ].map((line) => ({
      ...line,
      journalEntryId: id,
      amount,
      currency,
      functionalAmount: options?.omitFunctional ? null : amount,
      functionalCurrency: options?.omitFunctional ? null : scope.currency,
      exchangeRate: options?.omitFunctional ? null : 1,
    })),
  );
  return id;
}

test("reconciles an off-calendar year, binds the preview, posts balanced journals once and preserves the next-year opening", async () => {
  const scope = await fixture("SK", "EUR", 7);
  const { companyId, codes, dates } = scope;
  await post(scope, "221", "411", 10_000.0001);
  await post(scope, "221", "602", 100.5555);
  await post(scope, "501", "221", 10.1);
  await post(scope, "591", "341", 23);
  const request = { companyId, year: 2025 };
  const draft = await YearEndRepository.preview(
    request,
    actor,
    logger,
    defaultLocale,
  );
  expect(draft.success && draft.data.previewToken).toBeString();
  if (!draft.success || !draft.data.previewToken) {
    return;
  }
  expect(draft.data.blockers).toEqual([]);
  expect(draft.data.summary).toMatchObject({
    from: "2025-07-01",
    through: "2026-06-30",
    nextFrom: "2026-07-01",
    debit: "10133.6556",
    credit: "10133.6556",
    difference: "0.0000",
    beforeTax: "90.4555",
    currentTax: "23.0000",
    result: "67.4555",
  });
  expect(draft.data.plan).toContainEqual({
    stage: "result",
    debitCode: "710",
    creditCode: "702",
    amount: "67.4555",
  });
  expect(draft.data.plan).toContainEqual({
    stage: "opening",
    debitCode: "701",
    creditCode: "431",
    amount: "67.4555",
  });

  const intent = {
    ...request,
    ...evidence,
    previewToken: draft.data.previewToken,
  };
  const missingEvidence = await YearEndRepository.confirm(
    { ...intent, stocktake: "" },
    actor,
    logger,
    defaultLocale,
  );
  expect(missingEvidence.success).toBe(false);
  const notConfirmed = await YearEndRepository.confirm(
    { ...intent, confirm: false },
    actor,
    logger,
    defaultLocale,
  );
  expect(notConfirmed.success).toBe(false);
  const taxMismatch = await YearEndRepository.confirm(
    { ...intent, assessedTax: "0" },
    actor,
    logger,
    defaultLocale,
  );
  expect(taxMismatch.success).toBe(false);
  const forged = await YearEndRepository.confirm(
    { ...intent, previewToken: "a".repeat(64) },
    actor,
    logger,
    defaultLocale,
  );
  expect(forged.success).toBe(false);
  expect(
    await db
      .select()
      .from(accountingYearClosings)
      .where(eq(accountingYearClosings.companyId, companyId)),
  ).toHaveLength(0);

  const concurrent = await Promise.all([
    YearEndRepository.confirm(intent, actor, logger, defaultLocale),
    YearEndRepository.confirm(intent, actor, logger, defaultLocale),
  ]);
  const accepted = concurrent.flatMap((result) =>
    result.success ? [result.data] : [],
  );
  expect(accepted.map(({ replayed }) => replayed).toSorted()).toEqual([
    false,
    true,
  ]);
  expect(new Set(accepted.map(({ receipt }) => receipt.id)).size).toBe(1);
  const [booked] = accepted;
  expect(booked?.receipt.postings).toHaveLength(4);
  expect(
    await db
      .select()
      .from(accountingYearClosings)
      .where(eq(accountingYearClosings.companyId, companyId)),
  ).toHaveLength(1);
  expect(
    await db
      .select({ status: accountingPeriods.status })
      .from(accountingPeriods)
      .where(eq(accountingPeriods.id, scope.closingId)),
  ).toEqual([{ status: PeriodStatus.LOCKED }]);
  expect(
    await db
      .select({ status: accountingPeriods.status })
      .from(accountingPeriods)
      .where(eq(accountingPeriods.id, scope.openingId)),
  ).toEqual([{ status: PeriodStatus.OPEN }]);
  for (const journal of booked?.receipt.postings ?? []) {
    const lines = await db
      .select({
        accountId: journalEntryLines.accountId,
        amount: journalEntryLines.amount,
        type: journalEntryLines.type,
        currency: journalEntryLines.currency,
      })
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, journal.entryId));
    expect(validateJournalLines(lines, "EUR")).toBeNull();
    if (journal.stage === "opening") {
      const [header] = await db
        .select({
          date: journalEntries.date,
          periodId: journalEntries.periodId,
        })
        .from(journalEntries)
        .where(eq(journalEntries.id, journal.entryId));
      expect(header && isoDay(header.date)).toBe("2026-07-01");
      expect(header?.periodId).toBe(scope.openingId);
      expect(lines).toContainEqual({
        accountId: codes.get("431") ?? "",
        amount: 67.4555,
        type: LineType.CREDIT,
        currency: "EUR",
      });
      await expect(
        db
          .update(journalEntries)
          .set({ status: JournalEntryStatus.REVERSED })
          .where(eq(journalEntries.id, journal.entryId))
          .execute(),
      ).rejects.toBeDefined();
      await expect(
        db
          .insert(journalEntries)
          .values({
            companyId,
            periodId: scope.openingId,
            date: dates.next,
            entryNumber: "NO-REV",
            description: "Unsafe reversal",
            reversalOfId: journal.entryId,
          })
          .execute(),
      ).rejects.toBeDefined();
      await expect(
        db
          .delete(journalEntryLines)
          .where(eq(journalEntryLines.journalEntryId, journal.entryId))
          .execute(),
      ).rejects.toBeDefined();
    }
  }
  await expect(
    db
      .update(accountingYearClosings)
      .set({ previewToken: "changed" })
      .where(eq(accountingYearClosings.companyId, companyId))
      .execute(),
  ).rejects.toBeDefined();
  await expect(
    pg.exec("TRUNCATE accounting_year_closings"),
  ).rejects.toBeDefined();
  const later = await YearEndRepository.confirm(
    intent,
    actor,
    logger,
    defaultLocale,
  );
  expect(later.success && later.data.replayed).toBe(true);
  const changedEvidence = await YearEndRepository.confirm(
    { ...intent, tax: "OTHER" },
    actor,
    logger,
    defaultLocale,
  );
  expect(changedEvidence.success).toBe(false);

  const archived = await YearEndRepository.preview(
    request,
    actor,
    logger,
    defaultLocale,
  );
  expect(archived.success && archived.data.accounts).toEqual(
    draft.data.accounts,
  );
  expect(archived.success && archived.data.plan).toEqual(draft.data.plan);
  await post(scope, "221", "602", 2.25, {
    periodId: scope.openingId,
    date: new Date("2026-07-02"),
  });
  const next = await YearEndRepository.preview(
    { companyId, year: 2026 },
    actor,
    logger,
    defaultLocale,
  );
  expect(
    next.success && next.data.accounts.find(({ code }) => code === "221"),
  ).toMatchObject({
    opening: "10090.4556",
    debit: "2.2500",
    closing: "10092.7056",
  });
  expect(
    next.success && next.data.accounts.find(({ code }) => code === "431"),
  ).toMatchObject({
    opening: "-67.4555",
    debit: "0.0000",
    credit: "0.0000",
  });
});

test("rejects foreign tenants, inactive companies and non-bookkeeping memberships across the ERP roles", async () => {
  const { companyId } = await fixture();
  const inactive = await fixture("SK", "EUR", 1, false);
  const data = { companyId, year: 2025 };
  const roles = [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ];
  expect([...definition.GET.allowedRoles]).toEqual(roles);
  expect([...definition.POST.allowedRoles]).toEqual([
    ...roles,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ]);
  expect(definition.POST.requiresConfirmation).toBe(true);
  for (const platform of [Platform.AI, Platform.MCP, Platform.CRON]) {
    const agentWrite = await YearEndRepository.confirm(
      { ...evidence, ...data, previewToken: "a".repeat(64) },
      actor,
      logger,
      defaultLocale,
      platform,
    );
    expect(agentWrite.success ? null : agentWrite.errorType).toBe(
      ErrorResponseTypes.FORBIDDEN,
    );
  }
  for (const endpoint of [definition.GET, definition.POST]) {
    expect(
      permissionsRegistry.validateEndpointAccess(
        endpoint,
        { leadId: actor.leadId, isPublic: true, roles: [UserRole.PUBLIC] },
        Platform.NEXT_API,
      ).allowed,
    ).toBe(false);
  }

  for (const role of roles) {
    const user = { ...actor, roles: [role] };
    const allowed = await YearEndRepository.preview(
      data,
      user,
      logger,
      defaultLocale,
    );
    expect(allowed.success).toBe(true);
    const foreign = { ...user, id: crypto.randomUUID() };
    const denied = await YearEndRepository.preview(
      data,
      foreign,
      logger,
      defaultLocale,
    );
    expect(denied.success ? null : denied.errorType).toBe(
      ErrorResponseTypes.FORBIDDEN,
    );
    const deniedWrite = await YearEndRepository.confirm(
      { ...evidence, ...data, previewToken: "a".repeat(64) },
      foreign,
      logger,
      defaultLocale,
    );
    expect(deniedWrite.success ? null : deniedWrite.errorType).toBe(
      ErrorResponseTypes.FORBIDDEN,
    );
  }
  const inactiveResult = await YearEndRepository.preview(
    { ...data, companyId: inactive.companyId },
    actor,
    logger,
    defaultLocale,
  );
  expect(inactiveResult.success ? null : inactiveResult.errorType).toBe(
    ErrorResponseTypes.FORBIDDEN,
  );
  await db
    .update(companyMembers)
    .set({ role: CompanyMemberRole.MEMBER })
    .where(
      and(
        eq(companyMembers.companyId, companyId),
        eq(companyMembers.userId, actor.id),
      ),
    );
  const member = await YearEndRepository.preview(
    data,
    actor,
    logger,
    defaultLocale,
  );
  expect(member.success ? null : member.errorType).toBe(
    ErrorResponseTypes.FORBIDDEN,
  );
});

test("exposes profile, valuation, foreign carryforward, chart, tax and period blockers", async () => {
  const generic = await fixture("CA", "CAD");
  await post(generic, "221", "602", 12.3456);
  const genericView = await YearEndRepository.preview(
    { companyId: generic.companyId, year: 2025 },
    actor,
    logger,
    defaultLocale,
  );
  expect(genericView.success && genericView.data.blockers).toContain("profile");
  expect(genericView.success && genericView.data.previewToken).toBeNull();
  expect(genericView.success && genericView.data.summary).toMatchObject({
    currency: "CAD",
    difference: "0.0000",
  });

  const fx = await fixture();
  await post(fx, "221", "602", 14.005, { original: "USD" });
  const foreign = await YearEndRepository.preview(
    { companyId: fx.companyId, year: 2025 },
    actor,
    logger,
    defaultLocale,
  );
  expect(foreign.success && foreign.data.blockers).toEqual(["foreignOpening"]);
  await post(fx, "221", "602", 3, { original: "USD", omitFunctional: true });
  const unvalued = await YearEndRepository.preview(
    { companyId: fx.companyId, year: 2025 },
    actor,
    logger,
    defaultLocale,
  );
  expect(unvalued.success && unvalued.data.blockers).toContain("valuations");
  expect(unvalued.success && unvalued.data.summary.debit).toBeNull();

  const blocked = await fixture();
  const { companyId, closingId, openingId } = blocked;
  await post(blocked, "591", "221", 8);
  await post(blocked, "221", "602", 1, { draft: true });
  await post(blocked, "221", "602", 1, {
    periodId: openingId,
    date: blocked.dates.next,
  });
  await db
    .update(accountNodes)
    .set({ isActive: false })
    .where(
      and(eq(accountNodes.companyId, companyId), eq(accountNodes.code, "710")),
    );
  await db
    .update(accountingPeriods)
    .set({ status: PeriodStatus.CLOSED })
    .where(eq(accountingPeriods.id, closingId));
  await db.insert(accountingPeriodReopenings).values({
    periodId: closingId,
    closedAt: new Date(),
    closedByUserId: actor.id,
    reopenedByUserId: actor.id,
    reason: "Fixture",
  });
  const report = await YearEndRepository.preview(
    { companyId, year: 2025 },
    actor,
    logger,
    defaultLocale,
  );
  expect(report.success && report.data.blockers).toEqual(
    expect.arrayContaining([
      "drafts",
      "openingActivity",
      "mapping",
      "periods",
      "amended",
      "taxPosting",
    ]),
  );
  const result = await YearEndRepository.confirm(
    { ...evidence, companyId, year: 2025, previewToken: "a".repeat(64) },
    actor,
    logger,
    defaultLocale,
  );
  expect(result.success ? null : result.errorType).toBe(
    ErrorResponseTypes.CONFLICT,
  );
});

test("posts a loss to the debit side of the next-year result account", async () => {
  const scope = await fixture();
  await post(scope, "221", "411", 40);
  await post(scope, "501", "221", 17.45);
  const request = { companyId: scope.companyId, year: 2025 };
  const preview = await YearEndRepository.preview(
    request,
    actor,
    logger,
    defaultLocale,
  );
  expect(preview.success && preview.data.previewToken).toBeString();
  if (!preview.success || !preview.data.previewToken) {
    return;
  }
  expect(preview.data.plan).toContainEqual({
    stage: "result",
    debitCode: "702",
    creditCode: "710",
    amount: "17.4500",
  });
  expect(preview.data.plan).toContainEqual({
    stage: "opening",
    debitCode: "431",
    creditCode: "701",
    amount: "17.4500",
  });
  const posted = await YearEndRepository.confirm(
    {
      ...request,
      ...evidence,
      assessedTax: "0",
      previewToken: preview.data.previewToken,
    },
    actor,
    logger,
    defaultLocale,
  );
  expect(posted.success).toBe(true);
});

test("invalidates a previously valid confirmation after a new source posting", async () => {
  const scope = await fixture();
  await post(scope, "221", "411", 123.0001);
  const request = { companyId: scope.companyId, year: 2025 };
  const draft = await YearEndRepository.preview(
    request,
    actor,
    logger,
    defaultLocale,
  );
  expect(draft.success && draft.data.previewToken).toBeString();
  if (!draft.success || !draft.data.previewToken) {
    return;
  }
  await post(scope, "221", "602", 0.0001);
  const confirmed = await YearEndRepository.confirm(
    {
      ...request,
      ...evidence,
      assessedTax: "0",
      previewToken: draft.data.previewToken,
    },
    actor,
    logger,
    defaultLocale,
  );
  expect(confirmed.success ? null : confirmed.errorType).toBe(
    ErrorResponseTypes.CONFLICT,
  );
  expect(
    await db
      .select()
      .from(accountingYearClosings)
      .where(eq(accountingYearClosings.companyId, scope.companyId)),
  ).toHaveLength(0);
});

test("uses booked functional precision for settled foreign activity and blocks mutable prior periods", async () => {
  const scope = await fixture();
  await post(scope, "221", "602", 14.0052, { original: "USD" });
  await post(scope, "501", "221", 14.0052, { original: "USD" });
  const request = { companyId: scope.companyId, year: 2025 };
  const view = await YearEndRepository.preview(
    request,
    actor,
    logger,
    defaultLocale,
  );
  expect(view.success && view.data.previewToken).toBeString();
  expect(view.success && view.data.summary).toMatchObject({
    currency: "EUR",
    debit: "28.0104",
    credit: "28.0104",
    result: "0.0000",
  });
  const prior = fiscalYear(2024, 1);
  await db.insert(accountingPeriods).values({
    companyId: scope.companyId,
    name: "FY 2024",
    startDate: prior.from,
    endDate: prior.through,
    status: PeriodStatus.CLOSED,
  });
  const changed = await YearEndRepository.preview(
    request,
    actor,
    logger,
    defaultLocale,
  );
  expect(changed.success && changed.data.blockers).toContain("priorPeriods");
});

test("the dated reporting routes preserve invoice and bill evidence through annual close and opening", async () => {
  const { db: ledgerDb } = await import("next-vibe/database");
  const { NextRequest } = await import("next-vibe/ui/lib/request");
  const { postJournalEntry } = await import("../shared/auto-post");
  const admin = { ...actor, roles: [UserRole.ADMIN] };
  mock.module("next-vibe/identity/auth/repository", () => ({
    AuthRepository: {
      getAuthMinimalUser: async (): Promise<JwtPrivatePayloadType> => admin,
    },
  }));
  const [
    { GET: previewRoute, POST: confirmRoute },
    { GET: balanceRoute },
    { GET: trialRoute },
    { GET: statementsRoute },
    { default: balanceDefinition },
    { default: trialDefinition },
    { default: statementDefinition },
  ] = await Promise.all([
    import("./route"),
    import("../reports/balance-sheet/route"),
    import("../reports/trial-balance/route"),
    import("../reports/statutory-statements/route"),
    import("../reports/balance-sheet/definition"),
    import("../reports/trial-balance/definition"),
    import("../reports/statutory-statements/definition"),
  ]);
  const scope = await fixture("SK", "EUR", 7);
  const { companyId, codes, closingId } = scope;
  const priorId = crypto.randomUUID();
  await db.insert(accountingPeriods).values({
    id: priorId,
    companyId,
    name: "Prior fiscal year",
    startDate: new Date("2024-07-01"),
    endDate: new Date("2025-06-30"),
    status: PeriodStatus.LOCKED,
  });
  const receivableId = crypto.randomUUID();
  const payableId = crypto.randomUUID();
  await db.insert(accountNodes).values([
    {
      id: receivableId,
      companyId,
      code: "311",
      name: "Trade receivables",
      type: AccountType.ASSET,
      subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
    },
    {
      id: payableId,
      companyId,
      code: "321",
      name: "Trade payables",
      type: AccountType.LIABILITY,
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
    },
  ]);

  const bankId = codes.get("221");
  const incomeId = codes.get("602");
  const expenseId = codes.get("501");
  expect(bankId && incomeId && expenseId).toBeString();
  if (!bankId || !incomeId || !expenseId) {
    return;
  }
  await post(scope, "221", "411", 5000, {
    periodId: priorId,
    date: new Date("2025-06-30"),
  });

  await pg.exec(`
    CREATE TABLE payment_invoices (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, invoice_number text NOT NULL,
      amount numeric(10,2) NOT NULL, currency text NOT NULL,
      journal_entry_id uuid,
      partner_id uuid,
      payment_terms_id uuid
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, bill_number text NOT NULL,
      bill_date timestamp NOT NULL, total numeric(14,4) NOT NULL, currency text NOT NULL,
      journal_entry_id uuid,
      vendor_id uuid,
      purchase_order_id uuid
    );
  `);
  const invoiceId = crypto.randomUUID();
  const billId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO payment_invoices VALUES ($1, $2, 'INV-FY25', 150.25, 'EUR', null)",
    [invoiceId, companyId],
  );
  await pg.query(
    "INSERT INTO payment_bills VALUES ($1, $2, 'BILL-FY25', '2026-06-28', 50, 'USD', null)",
    [billId, companyId],
  );

  const sale = await ledgerDb.transaction(
    async (tx) =>
      await postJournalEntry(
        {
          companyId,
          date: new Date("2026-06-28"),
          description: "Invoice INV-FY25",
          sourceType: JournalSourceType.AR_INVOICE,
          sourceId: invoiceId,
          logger,
          lines: [
            {
              accountNodeId: receivableId,
              subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
              type: LineType.DEBIT,
              amount: 150.25,
              currency: "EUR",
            },
            {
              accountNodeId: incomeId,
              subtype: AccountSubtype.REVENUE_SERVICE,
              type: LineType.CREDIT,
              amount: 150.25,
              currency: "EUR",
            },
          ],
        },
        tx,
      ),
  );
  const supplierBill = await ledgerDb.transaction(
    async (tx) =>
      await postJournalEntry(
        {
          companyId,
          date: new Date("2026-06-28"),
          description: "Bill BILL-FY25",
          sourceType: JournalSourceType.AP_BILL,
          sourceId: billId,
          logger,
          lines: [
            {
              accountNodeId: expenseId,
              subtype: AccountSubtype.COGS,
              type: LineType.DEBIT,
              amount: 50,
              currency: "USD",
              functionalAmount: 40.1234,
            },
            {
              accountNodeId: payableId,
              subtype: AccountSubtype.ACCOUNTS_PAYABLE,
              type: LineType.CREDIT,
              amount: 50,
              currency: "USD",
              functionalAmount: 40.1234,
            },
          ],
        },
        tx,
      ),
  );
  const payment = await ledgerDb.transaction(
    async (tx) =>
      await postJournalEntry(
        {
          companyId,
          date: new Date("2026-06-29"),
          description: "Payment BILL-FY25",
          sourceType: JournalSourceType.AP_PAYMENT,
          sourceId: billId,
          logger,
          lines: [
            {
              accountNodeId: payableId,
              subtype: AccountSubtype.ACCOUNTS_PAYABLE,
              type: LineType.DEBIT,
              amount: 50,
              currency: "USD",
              functionalAmount: 40.1234,
            },
            {
              accountNodeId: bankId,
              subtype: AccountSubtype.BANK,
              type: LineType.CREDIT,
              amount: 40.1234,
              currency: "EUR",
            },
          ],
        },
        tx,
      ),
  );
  expect(sale).toBeString();
  expect(supplierBill).toBeString();
  expect(payment).toBeString();
  await pg.query(
    "UPDATE payment_invoices SET journal_entry_id = $1 WHERE id = $2",
    [sale, invoiceId],
  );
  await pg.query(
    "UPDATE payment_bills SET journal_entry_id = $1 WHERE id = $2",
    [supplierBill, billId],
  );

  const context = { params: Promise.resolve({ locale: defaultLocale }) };
  const makeRequest = (
    path: string,
    params: Record<string, string>,
  ): InstanceType<typeof NextRequest> => {
    const url = new URL(
      `http://localhost/api/${defaultLocale}/chart-of-accounts/${path}`,
    );
    url.search = new URLSearchParams({ companyId, ...params }).toString();
    return new NextRequest(url.toString());
  };
  const successSchema = <T extends z.ZodType>(
    schema: T,
  ): z.ZodObject<{
    success: z.ZodLiteral<true>;
    data: T;
  }> => z.object({ success: z.literal(true), data: schema });
  const balanceResponse = successSchema(balanceDefinition.GET.responseSchema);
  const trialResponse = successSchema(trialDefinition.GET.responseSchema);
  const statementResponse = successSchema(
    statementDefinition.GET.responseSchema,
  );
  const previewResponse = successSchema(definition.GET.responseSchema);
  const confirmResponse = successSchema(definition.POST.responseSchema);

  const closeDay = "2026-06-30";
  const openingDay = "2026-07-01";
  const snapshot = async (): Promise<{
    balance: typeof balanceDefinition.GET.types.ResponseOutput;
    trial: typeof trialDefinition.GET.types.ResponseOutput;
    periodTrial: typeof trialDefinition.GET.types.ResponseOutput;
    usd: typeof trialDefinition.GET.types.ResponseOutput;
    statements: typeof statementDefinition.GET.types.ResponseOutput;
  }> => ({
    balance: balanceResponse.parse(
      await (
        await balanceRoute(
          makeRequest("reports/balance-sheet", { asOfDate: closeDay }),
          context,
        )
      ).json(),
    ).data,
    trial: trialResponse.parse(
      await (
        await trialRoute(
          makeRequest("reports/trial-balance", { asOfDate: closeDay }),
          context,
        )
      ).json(),
    ).data,
    periodTrial: trialResponse.parse(
      await (
        await trialRoute(
          makeRequest("reports/trial-balance", { periodId: closingId }),
          context,
        )
      ).json(),
    ).data,
    usd: trialResponse.parse(
      await (
        await trialRoute(
          makeRequest("reports/trial-balance", {
            asOfDate: closeDay,
            currency: "USD",
          }),
          context,
        )
      ).json(),
    ).data,
    statements: statementResponse.parse(
      await (
        await statementsRoute(
          makeRequest("reports/statutory-statements", {
            from: "2025-07-01",
            to: closeDay,
          }),
          context,
        )
      ).json(),
    ).data,
  });
  const before = await snapshot();
  expect(before.balance).toMatchObject({
    reportCurrency: "EUR",
    totalAssets: 5110.1266,
    totalEquity: 5110.1266,
    unclosedEarnings: 110.1266,
    isBalanced: true,
  });
  expect(before.trial).toMatchObject({
    totalDebits: 5230.4968,
    totalCredits: 5230.4968,
    journalFindingCount: 0,
  });
  expect(before.usd).toMatchObject({
    reportCurrency: "USD",
    totalDebits: 100,
    totalCredits: 50,
  });
  expect(before.usd.accounts).toContainEqual(
    expect.objectContaining({ code: "501", debitTotal: 50 }),
  );
  expect(before.statements.balanceSheet).toContainEqual(
    expect.objectContaining({
      id: "bs01",
      current: 5110.1266,
      previous: 5000,
    }),
  );

  const preview = previewResponse.parse(
    await (
      await previewRoute(makeRequest("year-end", { year: "2025" }), context)
    ).json(),
  ).data;
  expect(preview.previewToken).toBeString();
  if (!preview.previewToken) {
    return;
  }
  const confirm = async (): Promise<
    typeof definition.POST.types.ResponseOutput
  > =>
    confirmResponse.parse(
      await (
        await confirmRoute(
          new NextRequest(
            `http://localhost/api/${defaultLocale}/chart-of-accounts/year-end`,
            {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                companyId,
                year: 2025,
                previewToken: preview.previewToken,
                ...evidence,
                assessedTax: "0",
              }),
            },
          ),
          context,
        )
      ).json(),
    ).data;

  const posted = await confirm();
  const replay = await confirm();
  expect(posted.replayed).toBe(false);
  expect(replay.replayed).toBe(true);
  expect(replay.receipt).toEqual(posted.receipt);
  expect(await snapshot()).toEqual(before);

  const opened = balanceResponse.parse(
    await (
      await balanceRoute(
        makeRequest("reports/balance-sheet", { asOfDate: openingDay }),
        context,
      )
    ).json(),
  ).data;
  expect(opened).toMatchObject({
    reportCurrency: "EUR",
    totalAssets: 5110.1266,
    totalEquity: 5110.1266,
    unclosedEarnings: 0,
    isBalanced: true,
  });
  expect(opened.equity).toContainEqual(
    expect.objectContaining({ code: "431", balance: 110.1266 }),
  );
  expect(
    opened.equity.some(
      ({ code }) => code === "701" || code === "702" || code === "710",
    ),
  ).toBe(false);
  await post(scope, "221", "602", 26.5, {
    periodId: scope.openingId,
    date: new Date("2026-07-02"),
  });
  const now = trialResponse.parse(
    await (
      await trialRoute(
        makeRequest("reports/trial-balance", { asOfDate: "2026-07-02" }),
        context,
      )
    ).json(),
  ).data;
  expect(now).toMatchObject({
    totalDebits: 5136.6266,
    totalCredits: 5136.6266,
    journalFindingCount: 0,
  });
  expect(now.accounts).toContainEqual(
    expect.objectContaining({ code: "602", creditTotal: 26.5 }),
  );
  const comparative = statementResponse.parse(
    await (
      await statementsRoute(
        makeRequest("reports/statutory-statements", {
          from: openingDay,
          to: "2026-07-02",
        }),
        context,
      )
    ).json(),
  ).data;
  expect(comparative.balanceSheet).toContainEqual(
    expect.objectContaining({
      id: "bs01",
      current: 5136.6266,
      previous: 5110.1266,
    }),
  );
  expect(
    (
      await pg.query(
        "SELECT journal_entry_id FROM payment_invoices WHERE id = $1",
        [invoiceId],
      )
    ).rows,
  ).toEqual([{ journal_entry_id: sale }]);
  expect(
    (
      await pg.query(
        "SELECT journal_entry_id FROM payment_bills WHERE id = $1",
        [billId],
      )
    ).rows,
  ).toEqual([{ journal_entry_id: supplierBill }]);
});
