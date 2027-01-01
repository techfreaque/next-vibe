import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import {
  accountingPeriods,
  accountNodes,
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
import { accountingYearClosings } from "../year-end/db";
import { openingBridgeLine } from "../year-end/model";
import { buildDimensionReportCsv } from "./model";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const logger = createEndpointLogger(false, defaultLocale);
const accountantUserId = crypto.randomUUID();
const viewerUserId = crypto.randomUUID();
const outsiderUserId = crypto.randomUUID();

let DimensionsManageRepository: (typeof import("./manage/repository"))["DimensionsManageRepository"];
let DimensionsAllocateRepository: (typeof import("./allocate/repository"))["DimensionsAllocateRepository"];
let DimensionReportRepository: (typeof import("./report/repository"))["DimensionReportRepository"];

beforeAll(async () => {
  ({ DimensionsManageRepository } = await import("./manage/repository"));
  ({ DimensionsAllocateRepository } = await import("./allocate/repository"));
  ({ DimensionReportRepository } = await import("./report/repository"));

  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL
    );
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      type text NOT NULL,
      owner_user_id uuid NOT NULL,
      country text,
      currency text,
      fiscal_year_start integer,
      is_active boolean NOT NULL DEFAULT true,
      vat_number text,
      tax_id text,
      registration_number text,
      address_line1 text,
      address_line2 text,
      city text,
      postal_code text,
      region text,
      email text,
      phone text,
      website text,
      logo_url text,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      user_id uuid NOT NULL,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS account_nodes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      template_node_id uuid,
      code text NOT NULL,
      name text NOT NULL,
      type text NOT NULL,
      subtype text NOT NULL,
      parent_id uuid,
      is_postable boolean NOT NULL DEFAULT true,
      is_active boolean NOT NULL DEFAULT true,
      is_system boolean NOT NULL DEFAULT false,
      description text,
      sort_order integer DEFAULT 0,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now(),
      UNIQUE (company_id, code)
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE IF NOT EXISTS journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid NOT NULL,
      entry_number text NOT NULL,
      date timestamp NOT NULL,
      description text NOT NULL,
      memo text,
      status text NOT NULL DEFAULT '${JournalEntryStatus.POSTED}',
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      source_type text NOT NULL DEFAULT '${JournalSourceType.MANUAL}',
      source_id uuid,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL,
      account_id uuid NOT NULL,
      type text NOT NULL,
      amount numeric(14, 4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14, 4),
      functional_currency text,
      exchange_rate numeric(16, 8),
      description text,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS accounting_year_closings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      year_start date NOT NULL,
      year_end date NOT NULL,
      closing_period_id uuid NOT NULL,
      opening_period_id uuid NOT NULL,
      preview_token text NOT NULL,
      posted_by uuid NOT NULL,
      posted_at timestamp NOT NULL DEFAULT now(),
      evidence jsonb NOT NULL,
      snapshot jsonb NOT NULL,
      postings jsonb NOT NULL
    );
    CREATE TABLE IF NOT EXISTS accounting_dimensions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      dimension_type text NOT NULL,
      code text NOT NULL,
      name text NOT NULL,
      description text,
      is_active boolean NOT NULL DEFAULT true,
      created_by_user_id uuid NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (company_id, dimension_type, code)
    );
    CREATE TABLE IF NOT EXISTS accounting_dimension_rules (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      dimension_id uuid NOT NULL REFERENCES accounting_dimensions(id) ON DELETE CASCADE,
      account_id uuid REFERENCES account_nodes(id) ON DELETE CASCADE,
      keyword_pattern text,
      priority integer NOT NULL DEFAULT 100,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS journal_line_dimensions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      journal_entry_line_id uuid NOT NULL REFERENCES journal_entry_lines(id) ON DELETE CASCADE,
      dimension_id uuid NOT NULL REFERENCES accounting_dimensions(id) ON DELETE RESTRICT,
      amount numeric(14, 4) NOT NULL,
      percentage numeric(7, 4) NOT NULL,
      assigned_by text NOT NULL DEFAULT 'MANUAL',
      assigned_by_user_id uuid,
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (journal_entry_line_id, dimension_id)
    );
  `);
});

afterAll(async () => {
  await pg.close();
});

interface TestCompany {
  companyId: string;
  periodId: string;
  bankId: string;
  revenueId: string;
  cloudExpId: string;
  marketingExpId: string;
  closing710Id: string;
}

async function seedCompany(
  name: string,
  ownerId = accountantUserId,
  includeViewer = true,
): Promise<TestCompany> {
  const companyId = crypto.randomUUID();
  const periodId = crypto.randomUUID();
  const bankId = crypto.randomUUID();
  const revenueId = crypto.randomUUID();
  const cloudExpId = crypto.randomUUID();
  const marketingExpId = crypto.randomUUID();
  const closing710Id = crypto.randomUUID();

  await db.insert(companies).values({
    id: companyId,
    name,
    type: CompanyType.B2B,
    country: "SK",
    currency: "EUR",
    fiscalYearStart: 1,
    isActive: true,
    ownerUserId: ownerId,
  });

  const members: Array<{
    companyId: string;
    userId: string;
    role: (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];
  }> = [{ companyId, userId: ownerId, role: CompanyMemberRole.ACCOUNTANT }];
  if (includeViewer) {
    members.push({
      companyId,
      userId: viewerUserId,
      role: CompanyMemberRole.VIEWER,
    });
  }
  await db.insert(companyMembers).values(members);

  await db.insert(accountingPeriods).values({
    id: periodId,
    companyId,
    name: "FY 2026",
    startDate: new Date("2026-01-01T00:00:00.000Z"),
    endDate: new Date("2026-12-31T00:00:00.000Z"),
    status: PeriodStatus.OPEN,
  });

  await db.insert(accountNodes).values([
    {
      id: bankId,
      companyId,
      code: "221",
      name: "Bank EUR",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      id: revenueId,
      companyId,
      code: "602",
      name: "Consulting Revenue",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SERVICE,
    },
    {
      id: cloudExpId,
      companyId,
      code: "518",
      name: "Cloud Infrastructure",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OPEX,
    },
    {
      id: marketingExpId,
      companyId,
      code: "519",
      name: "Marketing Expense",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OPEX,
    },
    {
      id: closing710Id,
      companyId,
      code: "710",
      name: "Profit & Loss Closing Account",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.OTHER,
    },
  ]);

  return {
    companyId,
    periodId,
    bankId,
    revenueId,
    cloudExpId,
    marketingExpId,
    closing710Id,
  };
}

async function postJournal(
  ctx: TestCompany,
  params: {
    entryNumber: string;
    date: string;
    description: string;
    status?: (typeof JournalEntryStatus)[keyof typeof JournalEntryStatus];
    sourceType?: (typeof JournalSourceType)[keyof typeof JournalSourceType];
    sourceId?: string | null;
    lines: ReadonlyArray<{
      accountId: string;
      type: (typeof LineType)[keyof typeof LineType];
      amount: number;
      description?: string;
    }>;
  },
): Promise<{ entryId: string; lineIds: string[] }> {
  const entryId = crypto.randomUUID();
  await db.insert(journalEntries).values({
    id: entryId,
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: params.entryNumber,
    date: new Date(`${params.date}T00:00:00.000Z`),
    description: params.description,
    status: params.status ?? JournalEntryStatus.POSTED,
    sourceType: params.sourceType ?? JournalSourceType.MANUAL,
    sourceId: params.sourceId ?? null,
  });

  const lineIds: string[] = [];
  await db.insert(journalEntryLines).values(
    params.lines.map((line, sortOrder) => {
      const id = crypto.randomUUID();
      lineIds.push(id);
      return {
        id,
        journalEntryId: entryId,
        accountId: line.accountId,
        type: line.type,
        amount: line.amount,
        currency: "EUR",
        description: line.description ?? params.description,
        sortOrder,
      };
    }),
  );

  return { entryId, lineIds };
}

test("dimension CRUD, duplicate code conflict, deactivation, and rule management", async () => {
  const ctx = await seedCompany("Dimensions CRUD Co");

  const createEng = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "COST_CENTRE",
      code: "CC-ENG",
      name: "Engineering",
      description: "Core R&D team",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(createEng.success).toBe(true);
  if (!createEng.success || !createEng.data.dimension) {
    return;
  }
  const engId = createEng.data.dimension.id;

  // Duplicate (companyId, dimensionType, code) -> 409 CONFLICT
  const dup = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "COST_CENTRE",
      code: "CC-ENG",
      name: "Engineering Duplicate",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(dup.success).toBe(false);
  if (!dup.success) {
    expect(dup.errorType).toBe(ErrorResponseTypes.CONFLICT);
  }

  // Same code in a DIFFERENT dimensionType is allowed
  const createProj = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "PROJECT",
      code: "CC-ENG",
      name: "Project Engineering",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(createProj.success).toBe(true);

  // Rule without accountId or keywordPattern -> 400 VALIDATION_ERROR
  const badRule = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_RULE",
      dimensionId: engId,
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(badRule.success).toBe(false);
  if (!badRule.success) {
    expect(badRule.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
  }

  // Valid rule creation
  const goodRule = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_RULE",
      dimensionId: engId,
      accountId: ctx.cloudExpId,
      keywordPattern: "AWS",
      priority: 10,
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(goodRule.success).toBe(true);
  if (!goodRule.success || !goodRule.data.rule) {
    return;
  }

  // List returns both dimensions and the rule
  const listed = await DimensionsManageRepository.list(
    { companyId: ctx.companyId },
    viewerUserId,
    logger,
    defaultLocale,
  );
  expect(listed.success).toBe(true);
  if (listed.success) {
    expect(listed.data.canWrite).toBe(false);
    expect(listed.data.dimensions).toHaveLength(2);
    expect(listed.data.rules).toHaveLength(1);
  }

  // Deactivate dimension
  const deactivated = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "DEACTIVATE_DIMENSION",
      dimensionId: engId,
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(deactivated.success).toBe(true);
  if (deactivated.success) {
    expect(deactivated.data.dimension?.isActive).toBe(false);
  }

  // Delete rule
  const deletedRule = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "DELETE_RULE",
      ruleId: goodRule.data.rule.id,
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(deletedRule.success).toBe(true);
});

test("split allocation conservation (50/50 & 33.33/66.67 exact match; mismatch rejected 400; inactive rejected 409)", async () => {
  const ctx = await seedCompany("Allocation Conservation Co");

  const d1 = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "COST_CENTRE",
      code: "CC-01",
      name: "Alpha",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  const d2 = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "COST_CENTRE",
      code: "CC-02",
      name: "Beta",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  const dInactive = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "COST_CENTRE",
      code: "CC-OLD",
      name: "Retired",
      isActive: false,
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(d1.success && d2.success && dInactive.success).toBe(true);
  if (
    !d1.success ||
    !d1.data.dimension ||
    !d2.success ||
    !d2.data.dimension ||
    !dInactive.success ||
    !dInactive.data.dimension
  ) {
    return;
  }
  const dim1Id = d1.data.dimension.id;
  const dim2Id = d2.data.dimension.id;
  const dimInactiveId = dInactive.data.dimension.id;

  const je50 = await postJournal(ctx, {
    entryNumber: "JE-DIM-001",
    date: "2026-02-10",
    description: "Shared hosting bill",
    lines: [
      { accountId: ctx.cloudExpId, type: LineType.DEBIT, amount: 1000 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 1000 },
    ],
  });
  const line50Id = je50.lineIds[0];
  if (!line50Id) {
    return;
  }

  // Exact 50/50 split succeeds
  const split50 = await DimensionsAllocateRepository.allocate(
    {
      companyId: ctx.companyId,
      mode: "ALLOCATE",
      journalEntryLineId: line50Id,
      allocations: [
        { dimensionId: dim1Id, amount: 500, percentage: 50 },
        { dimensionId: dim2Id, amount: 500, percentage: 50 },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(split50.success).toBe(true);
  if (split50.success) {
    expect(split50.data.allocatedCount).toBe(2);
  }

  // Exact 33.33 / 66.67 split on 100.00 succeeds
  const jeThird = await postJournal(ctx, {
    entryNumber: "JE-DIM-002",
    date: "2026-02-15",
    description: "Thirds allocation",
    lines: [
      { accountId: ctx.marketingExpId, type: LineType.DEBIT, amount: 100 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 100 },
    ],
  });
  const lineThirdId = jeThird.lineIds[0];
  if (!lineThirdId) {
    return;
  }
  const splitThird = await DimensionsAllocateRepository.allocate(
    {
      companyId: ctx.companyId,
      mode: "ALLOCATE",
      journalEntryLineId: lineThirdId,
      allocations: [
        { dimensionId: dim1Id, amount: 33.33, percentage: 33.33 },
        { dimensionId: dim2Id, amount: 66.67, percentage: 66.67 },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(splitThird.success).toBe(true);

  // Amount mismatch (33.33 + 66.66 = 99.99 !== 100.00) -> 400 VALIDATION_ERROR
  const mismatchAmt = await DimensionsAllocateRepository.allocate(
    {
      companyId: ctx.companyId,
      mode: "ALLOCATE",
      journalEntryLineId: lineThirdId,
      allocations: [
        { dimensionId: dim1Id, amount: 33.33, percentage: 33.33 },
        { dimensionId: dim2Id, amount: 66.66, percentage: 66.67 },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(mismatchAmt.success).toBe(false);
  if (!mismatchAmt.success) {
    expect(mismatchAmt.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
  }

  // Percentage mismatch (40 + 50 = 90 !== 100) -> 400 VALIDATION_ERROR
  const mismatchPct = await DimensionsAllocateRepository.allocate(
    {
      companyId: ctx.companyId,
      mode: "ALLOCATE",
      journalEntryLineId: lineThirdId,
      allocations: [
        { dimensionId: dim1Id, percentage: 40 },
        { dimensionId: dim2Id, percentage: 50 },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(mismatchPct.success).toBe(false);
  if (!mismatchPct.success) {
    expect(mismatchPct.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
  }

  // Percentage-only 33.33 / 66.67 derivation conserves exact line amount (100.00 -> 33.33 + 66.67)
  const pctOnly = await DimensionsAllocateRepository.allocate(
    {
      companyId: ctx.companyId,
      mode: "ALLOCATE",
      journalEntryLineId: lineThirdId,
      allocations: [
        { dimensionId: dim1Id, percentage: 33.33 },
        { dimensionId: dim2Id, percentage: 66.67 },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(pctOnly.success).toBe(true);
  if (pctOnly.success) {
    const sumAmt = pctOnly.data.savedAllocations.reduce(
      (s, row) => s + row.amount,
      0,
    );
    expect(Math.round(sumAmt * 100)).toBe(10_000);
  }

  // Amount-only derivation produces exact 100% sum
  const amtOnly = await DimensionsAllocateRepository.allocate(
    {
      companyId: ctx.companyId,
      mode: "ALLOCATE",
      journalEntryLineId: lineThirdId,
      allocations: [
        { dimensionId: dim1Id, amount: 25 },
        { dimensionId: dim2Id, amount: 75 },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(amtOnly.success).toBe(true);
  if (amtOnly.success) {
    const sumPct = amtOnly.data.savedAllocations.reduce(
      (s, row) => s + row.percentage,
      0,
    );
    expect(sumPct).toBe(100);
  }

  // Draft journal line can also be manually allocated
  const jeDraft = await postJournal(ctx, {
    entryNumber: "JE-DIM-DRAFT",
    date: "2026-02-20",
    description: "Draft allocation test",
    status: JournalEntryStatus.DRAFT,
    lines: [
      { accountId: ctx.cloudExpId, type: LineType.DEBIT, amount: 50 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 50 },
    ],
  });
  const draftLineId = jeDraft.lineIds[0];
  if (draftLineId) {
    const draftAlloc = await DimensionsAllocateRepository.allocate(
      {
        companyId: ctx.companyId,
        mode: "ALLOCATE",
        journalEntryLineId: draftLineId,
        allocations: [{ dimensionId: dim1Id, amount: 50, percentage: 100 }],
      },
      accountantUserId,
      logger,
      defaultLocale,
    );
    expect(draftAlloc.success).toBe(true);
  }

  // Inactive dimension rejected with 409 CONFLICT
  const inactiveAttempt = await DimensionsAllocateRepository.allocate(
    {
      companyId: ctx.companyId,
      mode: "ALLOCATE",
      journalEntryLineId: lineThirdId,
      allocations: [{ dimensionId: dimInactiveId, amount: 100, percentage: 100 }],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(inactiveAttempt.success).toBe(false);
  if (!inactiveAttempt.success) {
    expect(inactiveAttempt.errorType).toBe(ErrorResponseTypes.CONFLICT);
  }
});

test("rule-based auto-assignment and Cost Centre P&L + Unallocated bucket exact tie-out (excluding drafts & 710/701 bridges)", async () => {
  const ctx = await seedCompany("Cost Centre PnL Co");

  const dEng = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "COST_CENTRE",
      code: "CC-ENG",
      name: "Engineering",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  const dSales = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "COST_CENTRE",
      code: "CC-SALES",
      name: "Sales",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  if (
    !dEng.success ||
    !dEng.data.dimension ||
    !dSales.success ||
    !dSales.data.dimension
  ) {
    expect(false).toBe(true);
    return;
  }
  const engId = dEng.data.dimension.id;
  const salesId = dSales.data.dimension.id;

  // Auto-assignment rules: cloud account + "AWS" -> CC-ENG (priority 10); keyword "Campaign" -> CC-SALES (priority 20)
  await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_RULE",
      dimensionId: engId,
      accountId: ctx.cloudExpId,
      keywordPattern: "AWS",
      priority: 10,
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_RULE",
      dimensionId: salesId,
      keywordPattern: "Campaign",
      priority: 20,
    },
    accountantUserId,
    logger,
    defaultLocale,
  );

  // 1. Revenue 5,000 -> manually split 60/40 across Engineering (3,000) & Sales (2,000)
  const jeRev = await postJournal(ctx, {
    entryNumber: "JE-PNL-001",
    date: "2026-03-01",
    description: "Enterprise consulting fee",
    lines: [
      { accountId: ctx.bankId, type: LineType.DEBIT, amount: 5000 },
      { accountId: ctx.revenueId, type: LineType.CREDIT, amount: 5000 },
    ],
  });
  const revLineId = jeRev.lineIds[1];
  if (!revLineId) {
    return;
  }
  await DimensionsAllocateRepository.allocate(
    {
      companyId: ctx.companyId,
      mode: "ALLOCATE",
      journalEntryLineId: revLineId,
      allocations: [
        { dimensionId: engId, amount: 3000, percentage: 60 },
        { dimensionId: salesId, amount: 2000, percentage: 40 },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );

  // 2. Cloud AWS expense 1,200 -> auto-assigned to Engineering
  await postJournal(ctx, {
    entryNumber: "JE-PNL-002",
    date: "2026-03-10",
    description: "AWS monthly invoice",
    lines: [
      { accountId: ctx.cloudExpId, type: LineType.DEBIT, amount: 1200 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 1200 },
    ],
  });

  // 3. Marketing Campaign expense 800 -> auto-assigned to Sales
  await postJournal(ctx, {
    entryNumber: "JE-PNL-003",
    date: "2026-03-15",
    description: "Q1 Campaign spend",
    lines: [
      { accountId: ctx.marketingExpId, type: LineType.DEBIT, amount: 800 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 800 },
    ],
  });

  // 4. Unallocated overhead expense 450.75 (no matching rule -> Unallocated bucket)
  await postJournal(ctx, {
    entryNumber: "JE-PNL-004",
    date: "2026-03-20",
    description: "General office supplies",
    lines: [
      { accountId: ctx.marketingExpId, type: LineType.DEBIT, amount: 450.75 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 450.75 },
    ],
  });

  // 5. Draft entry MUST be excluded from P&L report
  await postJournal(ctx, {
    entryNumber: "JE-PNL-DRAFT",
    date: "2026-03-25",
    description: "AWS draft estimate",
    status: JournalEntryStatus.DRAFT,
    lines: [
      { accountId: ctx.cloudExpId, type: LineType.DEBIT, amount: 99_999 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 99_999 },
    ],
  });

  // 6. Year-end closing entry (710) MUST be excluded
  const closingId = crypto.randomUUID();
  const closingJe = await postJournal(ctx, {
    entryNumber: "JE-PNL-CLOSE-710",
    date: "2026-12-31",
    description: "year-end.nominal",
    sourceType: JournalSourceType.PERIOD_CLOSE,
    sourceId: closingId,
    lines: [
      { accountId: ctx.revenueId, type: LineType.DEBIT, amount: 5000 },
      {
        accountId: ctx.closing710Id,
        type: LineType.CREDIT,
        amount: 5000,
        description: openingBridgeLine,
      },
    ],
  });
  await db.insert(accountingYearClosings).values({
    id: closingId,
    companyId: ctx.companyId,
    yearStart: "2026-01-01",
    yearEnd: "2026-12-31",
    closingPeriodId: ctx.periodId,
    openingPeriodId: ctx.periodId,
    previewToken: "test-token",
    postedBy: accountantUserId,
    postedAt: new Date("2026-12-31T12:00:00Z"),
    evidence: {
      eligibility: "test",
      reconciliation: "test",
      fx: "test",
      depreciation: "test",
      provisions: "test",
      stocktake: "test",
      tax: "test",
      assessedTax: "0",
    },
    snapshot: {
      summary: {
        from: "2026-01-01",
        through: "2026-12-31",
        nextFrom: "2027-01-01",
        currency: "PLN",
        profile: null,
        debit: "5000.0000",
        credit: "5000.0000",
        difference: "0.0000",
        beforeTax: "5000.0000",
        currentTax: "0.0000",
        result: "5000.0000",
        retainedProfit: null,
        retainedLoss: null,
      },
      accounts: [],
      plan: [],
    },
    postings: [
      {
        entryId: closingJe.entryId,
        entryNumber: "JE-PNL-CLOSE-710",
        stage: "nominal",
      },
    ],
  });

  // Run AUTO_ASSIGN
  const autoResult = await DimensionsAllocateRepository.allocate(
    {
      companyId: ctx.companyId,
      mode: "AUTO_ASSIGN",
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-06-30T00:00:00.000Z"),
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(autoResult.success).toBe(true);
  if (autoResult.success) {
    // Matches: AWS cloud line (CC-ENG) + Campaign debit & credit lines (2 lines for Campaign -> CC-SALES)
    expect(autoResult.data.allocatedCount).toBeGreaterThanOrEqual(2);
    expect(
      autoResult.data.savedAllocations.every((a) => a.assignedBy === "RULE"),
    ).toBe(true);
  }

  // Compute Cost Centre P&L Report
  const reportRes = await DimensionReportRepository.getReport(
    {
      companyId: ctx.companyId,
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    viewerUserId,
    logger,
    defaultLocale,
  );
  expect(reportRes.success).toBe(true);
  if (!reportRes.success) {
    return;
  }

  const r = reportRes.data;
  expect(r.reconciles).toBe(true);
  expect(r.totalRevenue).toBe(5000);
  expect(r.totalExpenses).toBe(2450.75);
  expect(r.netProfit).toBe(2549.25);

  const engBucket = r.dimensions.find((d) => d.code === "CC-ENG");
  const salesBucket = r.dimensions.find((d) => d.code === "CC-SALES");
  expect(engBucket).toBeDefined();
  expect(salesBucket).toBeDefined();
  expect(engBucket?.revenue).toBe(3000);
  expect(engBucket?.expenses).toBe(1200);
  expect(engBucket?.netResult).toBe(1800);
  expect(salesBucket?.revenue).toBe(2000);
  expect(salesBucket?.expenses).toBe(800);
  expect(salesBucket?.netResult).toBe(1200);

  // Explicit Unallocated bucket carries the remaining 450.75 expense
  expect(r.unallocated.revenue).toBe(0);
  expect(r.unallocated.expenses).toBe(450.75);
  expect(r.unallocated.netResult).toBe(-450.75);

  // Exact tie-out: allocated + unallocated === company P&L
  const sumRev =
    r.dimensions.reduce((s, d) => s + d.revenue, 0) + r.unallocated.revenue;
  const sumExp =
    r.dimensions.reduce((s, d) => s + d.expenses, 0) + r.unallocated.expenses;
  expect(sumRev).toBe(r.totalRevenue);
  expect(sumExp).toBe(r.totalExpenses);

  // Filtering by PROJECT (none allocated) puts 100% into Unallocated and still reconciles!
  const projReport = await DimensionReportRepository.getReport(
    {
      companyId: ctx.companyId,
      dimensionType: "PROJECT",
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    viewerUserId,
    logger,
    defaultLocale,
  );
  expect(projReport.success).toBe(true);
  if (projReport.success) {
    expect(projReport.data.reconciles).toBe(true);
    expect(projReport.data.dimensions).toHaveLength(0);
    expect(projReport.data.unallocated.revenue).toBe(5000);
    expect(projReport.data.unallocated.expenses).toBe(2450.75);
  }

  // CSV export helper check
  const csv = buildDimensionReportCsv({
    companyName: "=FormulaCo",
    fromDate: "2026-01-01",
    toDate: "2026-12-31",
    currency: "EUR",
    headers: {
      company: "Company",
      from: "From",
      to: "To",
      currency: "Currency",
      dimensionType: "Type",
      code: "Code",
      name: "Name",
      revenue: "Revenue",
      expenses: "Expenses",
      netResult: "Net",
    },
    unallocatedLabel: "Unallocated",
    totalLabel: "Total",
    report: r,
  });
  expect(csv).not.toBeNull();
  expect(csv?.content).toContain("'=FormulaCo");
  expect(csv?.content).toContain("2450.75");
});

test("tenant isolation & RBAC: VIEWER cannot write (403); outsider and cross-company allocations rejected (403)", async () => {
  const coA = await seedCompany("Tenant A Dim Co", accountantUserId, true);
  const coB = await seedCompany("Tenant B Dim Co", outsiderUserId, false);

  // Viewer cannot create dimensions -> 403 FORBIDDEN
  const viewerCreate = await DimensionsManageRepository.save(
    {
      companyId: coA.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "DEPARTMENT",
      code: "DEP-HR",
      name: "HR",
    },
    viewerUserId,
    logger,
    defaultLocale,
  );
  expect(viewerCreate.success).toBe(false);
  if (!viewerCreate.success) {
    expect(viewerCreate.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }

  // Outsider cannot read CoA manage or report -> 403 FORBIDDEN
  const outsiderList = await DimensionsManageRepository.list(
    { companyId: coA.companyId },
    outsiderUserId,
    logger,
    defaultLocale,
  );
  expect(outsiderList.success).toBe(false);
  if (!outsiderList.success) {
    expect(outsiderList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }

  const outsiderReport = await DimensionReportRepository.getReport(
    { companyId: coA.companyId },
    outsiderUserId,
    logger,
    defaultLocale,
  );
  expect(outsiderReport.success).toBe(false);
  if (!outsiderReport.success) {
    expect(outsiderReport.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }

  // Cross-company allocation (CoA dimension applied to CoB journal line) -> 403 FORBIDDEN
  const dimA = await DimensionsManageRepository.save(
    {
      companyId: coA.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "COST_CENTRE",
      code: "CC-A",
      name: "CoA CC",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  const jeB = await postJournal(coB, {
    entryNumber: "JE-COB-001",
    date: "2026-04-01",
    description: "CoB spend",
    lines: [
      { accountId: coB.cloudExpId, type: LineType.DEBIT, amount: 200 },
      { accountId: coB.bankId, type: LineType.CREDIT, amount: 200 },
    ],
  });
  const lineBId = jeB.lineIds[0];
  if (!dimA.success || !dimA.data.dimension || !lineBId) {
    expect(false).toBe(true);
    return;
  }

  const crossLine = await DimensionsAllocateRepository.allocate(
    {
      companyId: coA.companyId,
      mode: "ALLOCATE",
      journalEntryLineId: lineBId,
      allocations: [
        { dimensionId: dimA.data.dimension.id, amount: 200, percentage: 100 },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(crossLine.success).toBe(false);
  if (!crossLine.success) {
    expect(crossLine.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }

  // Viewer cannot allocate -> 403 FORBIDDEN
  const viewerAlloc = await DimensionsAllocateRepository.allocate(
    {
      companyId: coA.companyId,
      mode: "AUTO_ASSIGN",
    },
    viewerUserId,
    logger,
    defaultLocale,
  );
  expect(viewerAlloc.success).toBe(false);
  if (!viewerAlloc.success) {
    expect(viewerAlloc.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }
  expect(UserRole.CUSTOMER).toBeDefined();
});
