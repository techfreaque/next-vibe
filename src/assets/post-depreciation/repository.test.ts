import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import { AssetStatus, BOOK_POLICY } from "../enum";
import { assetDepreciationPostings } from "./db";
import definition, { type DepreciationScope } from "./definition";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));
let AssetDepreciationRepository: typeof import("./repository").AssetDepreciationRepository;
let CoaJournalReverseRepository: typeof import("@/chart-of-accounts/journal/[entryId]/reverse/repository").CoaJournalReverseRepository;
let BalanceSheetRepository: typeof import("@/chart-of-accounts/reports/balance-sheet/repository").BalanceSheetRepository;
let ProfitLossRepository: typeof import("@/chart-of-accounts/reports/profit-loss/repository").ProfitLossRepository;
let StatutoryStatementsRepository: typeof import("@/chart-of-accounts/reports/statutory-statements/repository").StatutoryStatementsRepository;

const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserRole.CUSTOMER],
};
const actor = { userId: user.id, logger, locale: defaultLocale };
const year = "2024";
const january = `${year}-01`;
const february = `${year}-02`;
const conflict = { success: false, errorType: ErrorResponseTypes.CONFLICT };
const forbidden = { success: false, errorType: ErrorResponseTypes.FORBIDDEN };

beforeAll(async () => {
  ({ AssetDepreciationRepository } = await import("./repository"));
  ({ CoaJournalReverseRepository } =
    await import("@/chart-of-accounts/journal/[entryId]/reverse/repository"));
  ({ BalanceSheetRepository } =
    await import("@/chart-of-accounts/reports/balance-sheet/repository"));
  ({ ProfitLossRepository } =
    await import("@/chart-of-accounts/reports/profit-loss/repository"));
  ({ StatutoryStatementsRepository } =
    await import("@/chart-of-accounts/reports/statutory-statements/repository"));
  // Reversing an entry also looks for the loan or provision it booked.
  await pg.exec(`
  CREATE TABLE IF NOT EXISTS treasury_debt_facilities (
    id uuid PRIMARY KEY, status text, updated_at timestamp
  );
  CREATE TABLE IF NOT EXISTS treasury_debt_instalments (
    id uuid PRIMARY KEY, facility_id uuid, company_id uuid, status text,
    journal_entry_id uuid, posted_by_user_id uuid, posted_at timestamp
  );
  CREATE TABLE IF NOT EXISTS journal_accrual_installments (
    id uuid PRIMARY KEY, company_id uuid, status text,
    journal_entry_id uuid, posted_by_user_id uuid, posted_at timestamp
  );
  CREATE TABLE IF NOT EXISTS accounting_provision_events (
    id uuid PRIMARY KEY, provision_id uuid, company_id uuid, event_type text,
    event_date date, amount_cents bigint, counter_account_id uuid,
    journal_entry_id uuid, notes text, idempotency_key text,
    created_by_user_id uuid, created_at timestamp
  );
`);
  await pg.exec(`
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL DEFAULT 'Fixture', country text, currency text,
      is_active boolean NOT NULL DEFAULT true, fiscal_year_start integer DEFAULT 1
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, user_id uuid NOT NULL,
      role text NOT NULL, is_active boolean NOT NULL DEFAULT true, invited_by_user_id uuid,
      joined_at timestamp DEFAULT now(), created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE accounting_periods (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, name text NOT NULL DEFAULT 'Fixture',
      start_date timestamp NOT NULL, end_date timestamp NOT NULL, status text NOT NULL
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, code text NOT NULL, name text NOT NULL,
      type text NOT NULL, subtype text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      is_postable boolean NOT NULL DEFAULT true
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      period_id uuid NOT NULL REFERENCES accounting_periods(id), date timestamp NOT NULL,
      entry_number text NOT NULL, description text NOT NULL, status text NOT NULL,
      source_type text NOT NULL, source_id uuid, reversal_of_id uuid, reversed_by_id uuid,
      posted_at timestamp, posted_by_user_id uuid, memo text, created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id), account_id uuid NOT NULL REFERENCES account_nodes(id),
      type text NOT NULL, amount numeric(14,4) NOT NULL, currency text NOT NULL,
      functional_amount numeric(14,4), functional_currency text, exchange_rate numeric(16,8),
      sort_order int NOT NULL DEFAULT 0, description text, created_at timestamp DEFAULT now()
    );
    CREATE TABLE bank_statement_lines (id uuid, matched_journal_line_id uuid, company_id uuid);
    CREATE TABLE bank_statement_line_splits (id uuid, journal_line_id uuid, company_id uuid);
  `);
  for (const migration of [
    "20261206223246_fixed_asset_register",
    "20261207002500_accounting_year_closings",
    "20261207011500_asset_depreciation_postings",
  ]) {
    const file = new URL(`../../../drizzle/${migration}.sql`, import.meta.url);
    for (const statement of (await Bun.file(file).text()).split(
      "--> statement-breakpoint",
    )) {
      await pg.exec(statement);
    }
  }
});

afterAll(async () => pg.close());

type AssetFixture = DepreciationScope & {
  periodId: string;
  openingId: string;
  expense: string;
  accumulated: string;
  approvalId: string;
  viewerId: string;
  approve: (
    id?: string,
    approver?: string,
    credit?: string,
    starting?: string,
  ) => Promise<void>;
};

async function fixture({
  currency = "EUR",
  assetCurrency = currency,
  country = "SK",
  cost = "100.00",
  approved = true,
  life = 2,
  retiredOn = null,
  status = retiredOn ? AssetStatus.RETIRED : AssetStatus.COMMISSIONED,
  firstMonth = january,
  scheduleYear = year,
}: {
  currency?: string;
  assetCurrency?: string;
  country?: string;
  cost?: string;
  approved?: boolean;
  life?: number;
  retiredOn?: string | null;
  status?: (typeof AssetStatus)[keyof typeof AssetStatus];
  firstMonth?: string;
  scheduleYear?: string;
} = {}): Promise<AssetFixture> {
  const companyId = crypto.randomUUID();
  const assetId = crypto.randomUUID();
  const periodId = crypto.randomUUID();
  const openingId = crypto.randomUUID();
  const expense = crypto.randomUUID();
  const accumulated = crypto.randomUUID();
  const approvalId = crypto.randomUUID();
  const viewerId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO companies(id,country,currency) VALUES ($1,$2,$3)",
    [companyId, country, currency],
  );
  await pg.query(
    "INSERT INTO company_members(company_id,user_id,role) VALUES ($1,$2,$3),($1,$4,$5)",
    [
      companyId,
      user.id,
      CompanyMemberRole.ACCOUNTANT,
      viewerId,
      CompanyMemberRole.VIEWER,
    ],
  );
  await pg.query(
    `
    INSERT INTO accounting_periods (id,company_id,start_date,end_date,status)
    VALUES ($1,$2,$3,$4,$5),($6,$2,$7,$8,$5)
  `,
    [
      periodId,
      companyId,
      `${scheduleYear}-01-01`,
      `${scheduleYear}-12-31`,
      PeriodStatus.OPEN,
      openingId,
      `${Number(scheduleYear) + 1}-01-01`,
      `${Number(scheduleYear) + 1}-12-31`,
    ],
  );
  await pg.query(
    `
    INSERT INTO account_nodes (id,company_id,code,name,type,subtype) VALUES
      ($1,$2,'551','Expense',$3,$4),($5,$2,'082','Accumulated',$6,$7)
  `,
    [
      expense,
      companyId,
      AccountType.EXPENSE,
      AccountSubtype.OTHER,
      accumulated,
      AccountType.ASSET,
      AccountSubtype.FIXED_ASSET,
    ],
  );
  const commissioned = status !== AssetStatus.ACQUIRED;
  const start = `${scheduleYear}-01-01`;
  await pg.query(
    `
    INSERT INTO fixed_assets (
      id,company_id,inventory_number,name,acquisition_cost,currency,acquired_on,location,responsible_person,
      status,commissioned_on,depreciation_start_on,useful_life_months,residual_value,fiscal_start_month,book_policy,
      retired_on,retirement_reason
    )
    VALUES ($1,$2,'FA-001','Tool',$3,$4,$5,'Workshop','Accountant',$6,$7,$7,$8,$9,$10,$11,$12,$13)
  `,
    [
      assetId,
      companyId,
      cost,
      assetCurrency,
      start,
      status,
      commissioned ? start : null,
      commissioned ? life : null,
      commissioned ? "0" : null,
      commissioned ? 1 : null,
      commissioned ? BOOK_POLICY : null,
      retiredOn,
      retiredOn ? "Fixture" : null,
    ],
  );

  const approve = async (
    id: string = approvalId,
    approver: string = user.id,
    credit: string = accumulated,
    starting: string = firstMonth,
  ): Promise<void> => {
    await pg.query(
      `
      INSERT INTO asset_depreciation_approvals (
        id, company_id, asset_id, country, currency, first_month, expense_account_id, accumulated_account_id,
        expense_code, accumulated_code, approval_reference, approved_by, approved_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'551','082','FA/RECON',$9,now())
    `,
      [
        id,
        companyId,
        assetId,
        country,
        currency,
        `${starting}-01`,
        expense,
        credit,
        approver,
      ],
    );
  };
  if (approved) {
    await approve();
  }
  return {
    companyId,
    assetId,
    month: `${scheduleYear}-01`,
    periodId,
    openingId,
    expense,
    accumulated,
    approvalId,
    viewerId,
    approve,
  };
}

async function assertBlocker(
  scope: Parameters<typeof AssetDepreciationRepository.review>[0],
  blocker: string,
): Promise<void> {
  const result = await AssetDepreciationRepository.review(scope, actor);
  expect(result).toMatchObject({
    success: true,
    data: { blocker, previewToken: null },
  });
  expect(
    await AssetDepreciationRepository.confirm(
      {
        ...scope,
        previewToken: "a".repeat(64),
        confirm: true,
      },
      actor,
    ),
  ).toMatchObject(conflict);
  expect(
    await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.companyId, scope.companyId)),
  ).toEqual([]);
}

test("post real functional-currency lines once, report movements and trace standard reversals", async () => {
  const scope = await fixture();
  const reviewed = await AssetDepreciationRepository.review(scope, actor);
  expect(reviewed).toMatchObject({
    success: true,
    data: {
      bookingDate: "2024-01-31",
      charge: {
        amount: "51.6700",
        currency: "EUR",
        debit: "551 Expense",
        credit: "082 Accumulated",
      },
    },
  });
  if (!reviewed.success || !reviewed.data.previewToken) {
    return;
  }
  expect(definition.GET.responseSchema.safeParse(reviewed.data).success).toBe(
    true,
  );
  expect(
    await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.companyId, scope.companyId)),
  ).toEqual([]);
  const request = {
    ...scope,
    confirm: true,
    previewToken: reviewed.data.previewToken,
  };
  const [booked, retry] = await Promise.all([
    AssetDepreciationRepository.confirm(request, actor),
    AssetDepreciationRepository.confirm(request, actor),
  ]);
  expect(booked.success).toBe(true);
  expect(retry).toEqual(booked);
  if (!booked.success) {
    return;
  }
  expect(definition.POST.responseSchema.safeParse(booked.data).success).toBe(
    true,
  );
  const original = booked.data.entries[0];
  expect(original?.entryNumber).toBe("JE-2024-0001");
  if (!original) {
    return;
  }
  const [link] = await db
    .select()
    .from(assetDepreciationPostings)
    .where(eq(assetDepreciationPostings.companyId, scope.companyId));
  expect(link).toMatchObject({
    assetId: scope.assetId,
    journalEntryId: original.entryId,
    approvalId: scope.approvalId,
    bookMonth: "2024-01-01",
  });
  expect(
    await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.companyId, scope.companyId)),
  ).toMatchObject([
    {
      id: original.entryId,
      sourceId: link?.id,
      postedByUserId: user.id,
      status: JournalEntryStatus.POSTED,
    },
  ]);
  const lines = (
    id: string,
  ): Promise<(typeof journalEntryLines.$inferSelect)[]> =>
    db
      .select()
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, id))
      .orderBy(journalEntryLines.sortOrder);
  expect(await lines(original.entryId)).toMatchObject([
    {
      accountId: scope.expense,
      type: LineType.DEBIT,
      amount: 51.67,
      currency: "EUR",
      functionalAmount: 51.67,
      functionalCurrency: "EUR",
      exchangeRate: 1,
    },
    {
      accountId: scope.accumulated,
      type: LineType.CREDIT,
      amount: 51.67,
      currency: "EUR",
      functionalAmount: 51.67,
      functionalCurrency: "EUR",
      exchangeRate: 1,
    },
  ]);

  const report = {
    companyId: scope.companyId,
    from: new Date("2024-01-01"),
    to: new Date("2024-01-31"),
  };
  const profit = (): ReturnType<typeof ProfitLossRepository.getProfitLoss> =>
    ProfitLossRepository.getProfitLoss(report, logger, user, defaultLocale);
  const balance = (): ReturnType<
    typeof BalanceSheetRepository.getBalanceSheet
  > =>
    BalanceSheetRepository.getBalanceSheet(
      { companyId: scope.companyId, asOfDate: report.to },
      logger,
      user,
      defaultLocale,
    );
  expect(await profit()).toMatchObject({
    success: true,
    data: { totalExpenses: 51.67, netProfit: -51.67 },
  });
  expect(await balance()).toMatchObject({
    success: true,
    data: { assets: [{ code: "082", balance: -51.67 }] },
  });
  const statutory = await StatutoryStatementsRepository.getStatements(
    report,
    logger,
    user,
    defaultLocale,
  );
  expect(statutory).toMatchObject({
    success: true,
    data: {
      profitLoss: expect.arrayContaining([
        expect.objectContaining({ id: "pl14", current: 51.67 }),
      ]),
    },
  });
  await expect(
    pg.query(
      "UPDATE asset_depreciation_postings SET amount=1 WHERE company_id=$1",
      [scope.companyId],
    ),
  ).rejects.toThrow("immutable");
  await expect(
    pg.query("DELETE FROM asset_depreciation_postings WHERE company_id=$1", [
      scope.companyId,
    ]),
  ).rejects.toThrow("immutable");

  const reversed = await CoaJournalReverseRepository.reverseEntry(
    { entryId: original.entryId, reversalDate: report.to },
    user,
    logger,
    defaultLocale,
  );
  expect(reversed.success).toBe(true);
  if (!reversed.success) {
    return;
  }
  expect(await lines(reversed.data.reversalEntryId)).toMatchObject([
    {
      accountId: scope.expense,
      type: LineType.CREDIT,
      amount: 51.67,
      functionalAmount: 51.67,
    },
    {
      accountId: scope.accumulated,
      type: LineType.DEBIT,
      amount: 51.67,
      functionalAmount: 51.67,
    },
  ]);
  expect(await profit()).toMatchObject({
    success: true,
    data: { totalExpenses: 0, netProfit: 0 },
  });
  expect(await balance()).toMatchObject({
    success: true,
    data: { totalAssets: 0 },
  });

  const history = await AssetDepreciationRepository.review(scope, actor);
  expect(history).toMatchObject({
    success: true,
    data: {
      previewToken: null,
      receipt: {
        reversed: true,
        entries: [
          original,
          { entryId: reversed.data.reversalEntryId, date: "2024-01-31" },
        ],
      },
    },
  });
  expect(
    await AssetDepreciationRepository.confirm(request, actor),
  ).toMatchObject({
    success: true,
    data: { reversed: true },
  });
  expect(
    await AssetDepreciationRepository.confirm(
      { ...request, previewToken: "a".repeat(64) },
      actor,
    ),
  ).toMatchObject(conflict);
  const restored = await CoaJournalReverseRepository.reverseEntry(
    {
      entryId: reversed.data.reversalEntryId,
      reversalDate: new Date("2024-02-01"),
    },
    user,
    logger,
    defaultLocale,
  );
  expect(restored.success).toBe(true);
  expect(await AssetDepreciationRepository.review(scope, actor)).toMatchObject({
    success: true,
    data: {
      previewToken: null,
      receipt: {
        reversed: false,
        entries: [original, expect.anything(), { date: "2024-02-01" }],
      },
    },
  });
  expect(
    await db
      .select()
      .from(assetDepreciationPostings)
      .where(eq(assetDepreciationPostings.companyId, scope.companyId)),
  ).toHaveLength(1);
});

test("bind review to owner, asset, company, approved accounts, period and final-year state", async () => {
  const scope = await fixture();
  const foreign = await fixture();
  const viewer = { ...actor, userId: scope.viewerId };
  expect(await AssetDepreciationRepository.review(scope, viewer)).toMatchObject(
    forbidden,
  );
  expect(
    await AssetDepreciationRepository.confirm(
      { ...scope, previewToken: "a".repeat(64), confirm: true },
      viewer,
    ),
  ).toMatchObject(forbidden);
  expect(
    await AssetDepreciationRepository.review(
      { ...scope, assetId: foreign.assetId },
      actor,
    ),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  const reviewed = await AssetDepreciationRepository.review(scope, actor);
  expect(reviewed.success && reviewed.data.previewToken).toMatch(
    /^[a-f0-9]{64}$/u,
  );
  if (!reviewed.success || !reviewed.data.previewToken) {
    return;
  }
  const request = {
    ...scope,
    confirm: true,
    previewToken: reviewed.data.previewToken,
  };
  expect(
    await AssetDepreciationRepository.confirm(
      { ...request, month: february },
      actor,
    ),
  ).toMatchObject(conflict);
  await pg.query("UPDATE fixed_assets SET revision=revision+1 WHERE id=$1", [
    scope.assetId,
  ]);
  expect(
    await AssetDepreciationRepository.confirm(request, actor),
  ).toMatchObject(conflict);
  await pg.query("UPDATE accounting_periods SET status=$2 WHERE id=$1", [
    scope.periodId,
    PeriodStatus.LOCKED,
  ]);
  await assertBlocker(scope, "period");
  await pg.query("UPDATE accounting_periods SET status=$2 WHERE id=$1", [
    scope.periodId,
    PeriodStatus.OPEN,
  ]);
  await pg.query(
    `
    INSERT INTO accounting_year_closings
      (id,company_id,year_start,year_end,closing_period_id,opening_period_id,preview_token,posted_by,posted_at,evidence,snapshot,postings)
    VALUES (gen_random_uuid(),$1,'2024-01-01','2024-12-31',$2,$3,'close',$4,now(),'{}','{}','[]')
  `,
    [scope.companyId, scope.periodId, scope.openingId, user.id],
  );
  await assertBlocker(scope, "year");
});

test("require a current approved mapping and reject conflicting country, account and transaction state", async () => {
  const scope = await fixture({ approved: false });
  await assertBlocker(scope, "approval");
  const foreign = await fixture();
  await expect(
    scope.approve(scope.approvalId, user.id, foreign.accumulated),
  ).rejects.toThrow("Invalid fixed asset depreciation approval");
  await expect(scope.approve(scope.approvalId, scope.viewerId)).rejects.toThrow(
    "Invalid fixed asset depreciation approval",
  );
  await scope.approve();
  const reviewed = await AssetDepreciationRepository.review(scope, actor);
  expect(reviewed.success && reviewed.data.previewToken).toMatch(
    /^[a-f0-9]{64}$/u,
  );
  await pg.query("UPDATE companies SET country='DE' WHERE id=$1", [
    scope.companyId,
  ]);
  await assertBlocker(scope, "approval");
  await pg.query("UPDATE companies SET country='SK' WHERE id=$1", [
    scope.companyId,
  ]);
  await pg.query("UPDATE account_nodes SET code='022' WHERE id=$1", [
    scope.accumulated,
  ]);
  await assertBlocker(scope, "accounts");
  await pg.query("UPDATE account_nodes SET code='082' WHERE id=$1", [
    scope.accumulated,
  ]);
  const renewed = crypto.randomUUID();
  await scope.approve(renewed, user.id, scope.accumulated, february);
  await pg.query(
    "UPDATE asset_depreciation_approvals SET revoked_at=now() WHERE id=$1",
    [renewed],
  );
  await assertBlocker({ ...scope, month: february }, "approval");
  await pg.query(
    "UPDATE asset_depreciation_approvals SET revoked_at=now() WHERE id=$1",
    [scope.approvalId],
  );
  if (reviewed.success && reviewed.data.previewToken) {
    expect(
      await AssetDepreciationRepository.confirm(
        { ...scope, confirm: true, previewToken: reviewed.data.previewToken },
        actor,
      ),
    ).toMatchObject(conflict);
  }
  await assertBlocker(
    await fixture({ currency: "EUR", assetCurrency: "USD", approved: false }),
    "currency",
  );
  await assertBlocker(await fixture({ cost: "100.0001" }), "precision");
  await assertBlocker(
    await fixture({ status: AssetStatus.ACQUIRED }),
    "unsupported",
  );
  await assertBlocker(
    await fixture({ scheduleYear: "9800", firstMonth: "9800-01" }),
    "future",
  );
});

test("round exact cumulative charges at 0, 2 and 3 currency decimals", async () => {
  // 0.60 EUR across 121 days accrued for one day is below half a cent.
  await assertBlocker(
    await fixture({ cost: "0.60", life: 4, retiredOn: "2024-01-02" }),
    "zero",
  );
  for (const [currency, expected] of [
    ["JPY", [52, 48]],
    ["KWD", [51.667, 48.333]],
  ] as const) {
    const scope = await fixture({ currency, country: "DE" });
    for (const [index, month] of [january, february].entries()) {
      const input = { ...scope, month };
      const review = await AssetDepreciationRepository.review(input, actor);
      expect(review.success && review.data.previewToken).toMatch(
        /^[a-f0-9]{64}$/u,
      );
      if (!review.success || !review.data.previewToken) {
        continue;
      }
      const result = await AssetDepreciationRepository.confirm(
        { ...input, previewToken: review.data.previewToken, confirm: true },
        actor,
      );
      expect({ currency, month, result }).toMatchObject({
        result: { success: true },
      });
      if (result.success && result.data.entries[0]) {
        const [debit] = await db
          .select()
          .from(journalEntryLines)
          .where(
            eq(
              journalEntryLines.journalEntryId,
              result.data.entries[0].entryId,
            ),
          )
          .orderBy(journalEntryLines.sortOrder);
        expect(debit).toMatchObject({
          functionalAmount: expected[index],
          amount: expected[index],
          currency,
          functionalCurrency: currency,
        });
      }
    }
  }
});

test("roll back journal writes if the immutable link cannot be inserted", async () => {
  const scope = await fixture();
  const review = await AssetDepreciationRepository.review(scope, actor);
  expect(review.success && review.data.previewToken).toMatch(/^[a-f0-9]{64}$/u);
  if (!review.success || !review.data.previewToken) {
    return;
  }
  await pg.exec(`
    CREATE FUNCTION fail_test_asset_posting() RETURNS trigger LANGUAGE plpgsql
    AS $$ BEGIN RAISE EXCEPTION 'fixture link failure'; END; $$;
    CREATE TRIGGER fail_test_asset_posting BEFORE INSERT ON asset_depreciation_postings
    FOR EACH ROW EXECUTE FUNCTION fail_test_asset_posting();
  `);
  try {
    expect(
      await AssetDepreciationRepository.confirm(
        { ...scope, previewToken: review.data.previewToken, confirm: true },
        actor,
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
    expect(
      await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.companyId, scope.companyId)),
    ).toEqual([]);
    expect(
      await db
        .select()
        .from(assetDepreciationPostings)
        .where(eq(assetDepreciationPostings.companyId, scope.companyId)),
    ).toEqual([]);
  } finally {
    await pg.exec(
      "DROP TRIGGER fail_test_asset_posting ON asset_depreciation_postings; DROP FUNCTION fail_test_asset_posting();",
    );
  }
});

test("confirmation is available to signed-in operators but excluded from AI and MCP", () => {
  expect(
    permissionsRegistry.validateEndpointAccess(
      definition.POST,
      user,
      Platform.NEXT_API,
    ).allowed,
  ).toBe(true);
  expect(
    permissionsRegistry.validateEndpointAccess(
      definition.POST,
      user,
      Platform.AI,
    ).allowed,
  ).toBe(false);
  expect(
    permissionsRegistry.validateEndpointAccess(
      definition.POST,
      user,
      Platform.MCP,
    ).allowed,
  ).toBe(false);
});
