import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import {
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "../../enum";
import { CoaJournalPostRepository } from "../[entryId]/post/repository";
import draftContext from "../create/context/definition";
import { JournalDraftContextRepository } from "../create/context/repository";
import journalCreate from "../create/definition";
import { CoaJournalCreateRepository } from "../create/repository";
import detail from "./[templateId]/definition";
import { journalTemplates } from "./db";
import definitions, { type JournalTemplateSaveInput } from "./definition";
import { scopedTranslation } from "./i18n";
import { journalDraftFromTemplate } from "./model";
import { JournalTemplatesRepository } from "./repository";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const inactiveCompanyId = crypto.randomUUID();
const ownerId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const inactiveMemberId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();
const debitId = crypto.randomUUID();
const creditId = crypto.randomUUID();
const unavailableId = crypto.randomUUID();
const parentAccountId = crypto.randomUUID();
const outsideDebitId = crypto.randomUUID();
const outsideCreditId = crypto.randomUUID();
const periodId = crypto.randomUUID();
const otherPeriodId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const forbidden = { success: false, errorType: ErrorResponseTypes.FORBIDDEN };
const conflict = { success: false, errorType: ErrorResponseTypes.CONFLICT };
const validation = {
  success: false,
  errorType: ErrorResponseTypes.VALIDATION_ERROR,
};

const actor: JwtPrivatePayloadType = {
  id: accountantId,
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserRole.PARTNER_EMPLOYEE],
};

const defaults = {
  companyId,
  name: " Monthly expense ",
  description: "Monthly office expense",
  memo: "Check the bill before posting.",
  lines: [
    {
      accountId: debitId,
      amount: 25.1251,
      type: "DEBIT",
      description: "Office rent",
    },
    {
      accountId: creditId,
      amount: 25.1251,
      type: LineType.CREDIT,
      description: "Cash account",
    },
  ],
} satisfies Omit<JournalTemplateSaveInput, "lines"> & {
  lines: [
    JournalTemplateSaveInput["lines"][number],
    JournalTemplateSaveInput["lines"][number],
  ];
};

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL DEFAULT 'Fixture company',
      currency text, country text, is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      user_id uuid NOT NULL, role text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid, joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, code text NOT NULL, name text NOT NULL,
      sort_order integer NOT NULL DEFAULT 0, is_active boolean NOT NULL DEFAULT true,
      is_postable boolean NOT NULL DEFAULT true
    );
    CREATE TABLE accounting_periods (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, name text NOT NULL,
      start_date timestamp NOT NULL, end_date timestamp NOT NULL, status text NOT NULL,
      closed_at timestamp, closed_by_user_id uuid,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      period_id uuid NOT NULL REFERENCES accounting_periods(id), entry_number text NOT NULL,
      date timestamp NOT NULL, description text NOT NULL, memo text,
      status text NOT NULL DEFAULT '${JournalEntryStatus.DRAFT}', reversal_of_id uuid,
      reversed_by_id uuid, posted_at timestamp, posted_by_user_id uuid,
      source_type text NOT NULL DEFAULT '${JournalSourceType.MANUAL}', source_id uuid,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id),
      account_id uuid NOT NULL REFERENCES account_nodes(id), type text NOT NULL,
      amount numeric(14,4) NOT NULL, currency text NOT NULL, functional_amount numeric(14,4),
      functional_currency text, exchange_rate numeric(16,8), description text,
      sort_order integer NOT NULL, created_at timestamp DEFAULT now()
    );
    INSERT INTO companies (id, currency, country, is_active) VALUES
      ('${companyId}', 'EUR', 'SK', true),
      ('${otherCompanyId}', 'PLN', 'PL', true),
      ('${inactiveCompanyId}', 'EUR', 'SK', false);
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${ownerId}', '${CompanyMemberRole.OWNER}', true),
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}', true),
      ('${companyId}', '${inactiveMemberId}', '${CompanyMemberRole.ACCOUNTANT}', false),
      ('${otherCompanyId}', '${outsiderId}', '${CompanyMemberRole.ADMIN}', true),
      ('${otherCompanyId}', '${ownerId}', '${CompanyMemberRole.OWNER}', true),
      ('${inactiveCompanyId}', '${ownerId}', '${CompanyMemberRole.OWNER}', true);
    INSERT INTO account_nodes (id, company_id, code, name, is_active, is_postable) VALUES
      ('${debitId}', '${companyId}', '518', 'Ostatné služby', true, true),
      ('${creditId}', '${companyId}', '211', 'Pokladnica', true, true),
      ('${parentAccountId}', '${companyId}', '51', 'Services', true, false),
      ('${unavailableId}', '${companyId}', '599', 'Old expenses', false, true),
      ('${outsideDebitId}', '${otherCompanyId}', '501', 'Office costs', true, true),
      ('${outsideCreditId}', '${otherCompanyId}', '211', 'Local cash', true, true);
    INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ('${periodId}', '${companyId}', 'January 2026', '2026-01-01', '2026-01-31', '${PeriodStatus.OPEN}'),
      ('${otherPeriodId}', '${otherCompanyId}', 'January 2026', '2026-01-01', '2026-01-31', '${PeriodStatus.OPEN}');
  `);
  const migration = new URL(
    "../../../../drizzle/20261206223337_journal_templates.sql",
    import.meta.url,
  );
  for (const statement of (await Bun.file(migration).text()).split(
    "--> statement-breakpoint",
  )) {
    await pg.exec(statement);
  }
});

afterAll(async () => pg.close());

test("uses required company scope and leaves membership authoritative for every authenticated role", () => {
  for (const endpoint of [
    definitions.GET,
    definitions.POST,
    detail.GET,
    draftContext.GET,
    journalCreate.POST,
  ]) {
    expect(endpoint.allowedRoles).toContain(UserRole.ADMIN);
    expect(endpoint.allowedRoles).toContain(UserRole.CUSTOMER);
    expect(endpoint.allowedRoles).toContain(UserRole.PARTNER_ADMIN);
    expect(endpoint.allowedRoles).toContain(UserRole.PARTNER_EMPLOYEE);
    expect(endpoint.allowedRoles).not.toContain(UserRole.PUBLIC);
    expect(endpoint.requestSchema.safeParse({}).success).toBe(false);
  }
});

test("binds the company and selected row to the registered read action", () => {
  expect(definitions.GET.ui?.view?.open).toMatchObject({
    method: detail.GET.method,
    path: detail.GET.path,
    bind: {
      data: { companyId: "companyId" },
      urlPathParams: { templateId: "id" },
    },
  });
});

test("scopes list, detail, ordered defaults and write permissions to the selected company", async () => {
  const saved = await JournalTemplatesRepository.save(
    defaults,
    accountantId,
    logger,
    defaultLocale,
  );
  expect(saved).toMatchObject({
    success: true,
    data: { savedName: "Monthly expense" },
  });
  if (!saved.success) {
    return;
  }
  const id = saved.data.id;
  const companyList = await JournalTemplatesRepository.list(
    { companyId },
    viewerId,
    logger,
    defaultLocale,
  );
  expect(companyList).toMatchObject({
    success: true,
    data: {
      scopeCompanyId: companyId,
      templates: [{ id, companyId, name: "Monthly expense" }],
      total: 1,
    },
  });
  const foundByName = await JournalTemplatesRepository.list(
    { companyId, search: "MONTHLY" },
    viewerId,
    logger,
    defaultLocale,
  );
  expect(foundByName).toEqual(companyList);
  const unrelatedSearch = await JournalTemplatesRepository.list(
    { companyId, search: "%" },
    viewerId,
    logger,
    defaultLocale,
  );
  expect(unrelatedSearch).toMatchObject({
    success: true,
    data: { total: 0, templates: [] },
  });
  const result = await JournalTemplatesRepository.get(
    companyId,
    id,
    viewerId,
    logger,
    "sk-SK",
  );
  expect(result).toMatchObject({
    success: true,
    data: {
      canApply: false,
      scopeCompanyId: companyId,
      memo: defaults.memo,
      description: defaults.description,
      currency: "EUR",
      lines: [
        {
          accountId: debitId,
          type: LineType.DEBIT,
          amount: 25.1251,
          description: "Office rent",
          position: 0,
        },
        {
          accountId: creditId,
          type: LineType.CREDIT,
          amount: 25.1251,
          description: "Cash account",
          position: 1,
        },
      ],
    },
  });
  expect(
    await JournalTemplatesRepository.save(
      { ...defaults, name: "From viewer" },
      viewerId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject(forbidden);
  expect(
    await JournalTemplatesRepository.list(
      { companyId },
      outsiderId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject(forbidden);
  expect(
    await JournalTemplatesRepository.list(
      { companyId },
      inactiveMemberId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject(forbidden);
  expect(
    await JournalTemplatesRepository.list(
      { companyId: inactiveCompanyId },
      ownerId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject(forbidden);
  expect(
    await JournalTemplatesRepository.get(
      otherCompanyId,
      id,
      ownerId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  const otherSave = await JournalTemplatesRepository.save(
    {
      ...defaults,
      companyId: otherCompanyId,
      lines: defaults.lines.map((line, index) => ({
        ...line,
        accountId: index === 0 ? outsideDebitId : outsideCreditId,
      })),
    },
    outsiderId,
    logger,
    defaultLocale,
  );
  expect(otherSave.success).toBe(true);
  if (!otherSave.success) {
    return;
  }
  expect(
    await JournalTemplatesRepository.get(
      otherCompanyId,
      otherSave.data.id,
      outsiderId,
      logger,
      "pl-PL",
    ),
  ).toMatchObject({
    success: true,
    data: { currency: "PLN", canApply: true, scopeCompanyId: otherCompanyId },
  });
  expect(
    await JournalTemplatesRepository.list(
      { companyId: otherCompanyId },
      outsiderId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({
    success: true,
    data: { total: 1, templates: [{ companyId: otherCompanyId }] },
  });
});

test("rejects foreign, inactive, non-postable and missing accounts and invalid defaults", async () => {
  for (const accountId of [
    outsideDebitId,
    unavailableId,
    parentAccountId,
    crypto.randomUUID(),
  ]) {
    expect(
      await JournalTemplatesRepository.save(
        {
          ...defaults,
          name: "Invalid account",
          lines: [{ ...defaults.lines[0], accountId }, defaults.lines[1]],
        },
        ownerId,
        logger,
        defaultLocale,
      ),
    ).toMatchObject(validation);
  }
  for (const changedLine of [
    { ...defaults.lines[0], type: "invalid" },
    { ...defaults.lines[0], amount: 1 },
    { ...defaults.lines[0], amount: 25.12511 },
    { ...defaults.lines[0], currency: "PLN" },
  ]) {
    expect(
      await JournalTemplatesRepository.save(
        {
          ...defaults,
          name: "Invalid defaults",
          lines: [changedLine, defaults.lines[1]],
        },
        ownerId,
        logger,
        defaultLocale,
      ),
    ).toMatchObject(validation);
  }
  const context = await JournalDraftContextRepository.get(
    companyId,
    accountantId,
    logger,
    "en-US",
  );
  expect(context).toMatchObject({
    success: true,
    data: {
      canWrite: true,
      periods: [{ id: periodId }],
      accounts: [{ id: creditId }, { id: debitId }],
    },
  });
});

test("rechecks the chart and accounting jurisdiction on every template read", async () => {
  const saved = await JournalTemplatesRepository.save(
    { ...defaults, name: "Check stale template" },
    ownerId,
    logger,
    defaultLocale,
  );
  expect(saved.success).toBe(true);
  if (!saved.success) {
    return;
  }
  const get = (): ReturnType<typeof JournalTemplatesRepository.get> =>
    JournalTemplatesRepository.get(
      companyId,
      saved.data.id,
      ownerId,
      logger,
      defaultLocale,
    );
  await db
    .update(accountNodes)
    .set({ isActive: false })
    .where(eq(accountNodes.id, debitId));
  try {
    expect(await get()).toMatchObject(conflict);
  } finally {
    await db
      .update(accountNodes)
      .set({ isActive: true })
      .where(eq(accountNodes.id, debitId));
  }
  await db
    .update(companies)
    .set({ country: "AT", currency: "GBP" })
    .where(eq(companies.id, companyId));
  try {
    expect(await get()).toMatchObject(conflict);
  } finally {
    await db
      .update(companies)
      .set({ country: "SK", currency: "EUR" })
      .where(eq(companies.id, companyId));
  }
  expect((await get()).success).toBe(true);
});

test("rejects stored defaults whose lines no longer balance", async () => {
  const saved = await JournalTemplatesRepository.save(
    { ...defaults, name: "Check stored defaults" },
    ownerId,
    logger,
    defaultLocale,
  );
  expect(saved.success).toBe(true);
  if (!saved.success) {
    return;
  }
  await db
    .update(journalTemplates)
    .set({
      lines: [
        { accountId: debitId, type: LineType.DEBIT, amount: 25.1251 },
        { accountId: creditId, type: LineType.CREDIT, amount: 26 },
      ],
    })
    .where(eq(journalTemplates.id, saved.data.id));
  expect(
    await JournalTemplatesRepository.get(
      companyId,
      saved.data.id,
      accountantId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject(conflict);
});

test("concurrent saves with the same company and normalized name yield one whole template", async () => {
  const responses = await Promise.all([
    JournalTemplatesRepository.save(
      { ...defaults, name: " Parallel template " },
      ownerId,
      logger,
      defaultLocale,
    ),
    JournalTemplatesRepository.save(
      { ...defaults, name: "parallel template" },
      accountantId,
      logger,
      defaultLocale,
    ),
  ]);
  expect(responses.filter((response) => response.success)).toHaveLength(1);
  expect(responses.filter((response) => !response.success)).toMatchObject([
    conflict,
  ]);
  const stored = await db
    .select()
    .from(journalTemplates)
    .where(eq(journalTemplates.companyId, companyId));
  const matching = stored.filter(
    (template) => template.name.toLowerCase() === "parallel template",
  );
  expect(matching).toHaveLength(1);
  expect(matching[0]?.lines.map((line) => line.accountId)).toEqual([
    debitId,
    creditId,
  ]);
});

test("reapplies independent editable defaults and creates or posts only by explicit journal actions", async () => {
  const saved = await JournalTemplatesRepository.save(
    { ...defaults, name: "Reusable draft" },
    ownerId,
    logger,
    defaultLocale,
  );
  expect(saved.success).toBe(true);
  if (!saved.success) {
    return;
  }
  const result = await JournalTemplatesRepository.get(
    companyId,
    saved.data.id,
    accountantId,
    logger,
    "de-DE",
  );
  expect(result).toMatchObject({ success: true, data: { canApply: true } });
  if (!result.success) {
    return;
  }
  const template = { ...result.data, companyId: result.data.scopeCompanyId };
  const draft = journalDraftFromTemplate(template);
  const anotherDraft = journalDraftFromTemplate(template);
  const debit = draft.lines[0];
  const credit = draft.lines[1];
  if (!debit || !credit) {
    return;
  }
  debit.amount = 40;
  debit.description = "Edited debit";
  credit.amount = 40;
  expect(anotherDraft.lines.map(({ amount }) => amount)).toEqual([
    25.1251, 25.1251,
  ]);
  expect(template.lines[0]?.description).toBe("Office rent");
  expect(await db.select().from(journalEntries)).toHaveLength(0);

  const request = journalCreate.POST.requestSchema.safeParse({
    ...draft,
    periodId,
    date: "2026-01-05",
    description: "Edited expense",
  });
  expect(request.success).toBe(true);
  if (!request.success) {
    return;
  }
  const created = await CoaJournalCreateRepository.createEntry(
    request.data,
    actor,
    logger,
    defaultLocale,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }

  const entryId = created.data.id;
  expect(
    await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, entryId)),
  ).toMatchObject([
    {
      status: JournalEntryStatus.DRAFT,
      description: "Edited expense",
      postedAt: null,
    },
  ]);
  expect(
    await db
      .select()
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, entryId))
      .orderBy(asc(journalEntryLines.sortOrder)),
  ).toMatchObject([
    { accountId: debitId, amount: 40, description: "Edited debit" },
    { accountId: creditId, amount: 40 },
  ]);
  expect(
    await CoaJournalPostRepository.postEntry(
      entryId,
      { ...actor, id: ownerId, roles: [UserRole.ADMIN] },
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: true, data: { posted: true } });
  expect(
    await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, entryId)),
  ).toMatchObject([
    { status: JournalEntryStatus.POSTED, description: "Edited expense" },
  ]);
  expect(
    await JournalTemplatesRepository.get(
      companyId,
      saved.data.id,
      accountantId,
      logger,
      "en-US",
    ),
  ).toMatchObject({
    success: true,
    data: { lines: [{ amount: 25.1251 }, { amount: 25.1251 }] },
  });
});

test("ships native copy with the same keys in all ten locales", async () => {
  const locales: CountryLanguage[] = [
    "en-US",
    "de-DE",
    "pl-PL",
    "es-ES",
    "fr-FR",
    "it-IT",
    "sk-SK",
    "hi-IN",
    "pt-BR",
    "id-ID",
  ];
  const labels = locales.map((locale) =>
    scopedTranslation.scopedT(locale).t("useInDraft"),
  );
  expect(new Set(labels).size).toBe(10);
  const { translations: english } = await import("./i18n/en");
  const dictionaries = await Promise.all([
    import("./i18n/de"),
    import("./i18n/pl"),
    import("./i18n/es"),
    import("./i18n/fr"),
    import("./i18n/it"),
    import("./i18n/sk"),
    import("./i18n/hi"),
    import("./i18n/pt"),
    import("./i18n/id"),
  ]);
  for (const { translations } of dictionaries) {
    expect(Object.keys(translations).toSorted()).toEqual(
      Object.keys(english).toSorted(),
    );
    expect(Object.keys(translations.errors).toSorted()).toEqual(
      Object.keys(english.errors).toSorted(),
    );
    expect(JSON.stringify(translations)).not.toContain("—");
  }
});
