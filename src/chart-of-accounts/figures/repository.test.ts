/** A closed year keeps its result, and tills and bank lines are this company's. */
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { bankStatementLines } from "@/finance/bank/db";
import { cashBookDesks, cashBookVouchers } from "@/finance/cash-book/db";

import { accountNodes, journalEntries, journalEntryLines } from "../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "../enum";

const pg = new PGlite();
const testDb = drizzle({ client: pg });
void mock.module("next-vibe/database", () => ({ db: testDb }));

const USER = crypto.randomUUID();
const COMPANY = crypto.randomUUID();
const INCOME = crypto.randomUUID();
const COSTS = crypto.randomUUID();

/** Income and costs of one entry, negative to undo them. */
async function post(
  date: string,
  income: number,
  costs: number,
  sourceType?: typeof JournalSourceType.PERIOD_CLOSE,
): Promise<void> {
  const id = crypto.randomUUID();
  await testDb.insert(journalEntries).values({
    id,
    companyId: COMPANY,
    periodId: crypto.randomUUID(),
    entryNumber: id,
    date: new Date(date),
    description: "Fixture",
    status: JournalEntryStatus.POSTED,
    sourceType,
  });
  await testDb.insert(journalEntryLines).values([
    {
      journalEntryId: id,
      accountId: INCOME,
      amount: Math.abs(income),
      currency: "EUR",
      type: income > 0 ? LineType.CREDIT : LineType.DEBIT,
    },
    {
      journalEntryId: id,
      accountId: COSTS,
      amount: Math.abs(costs),
      currency: "EUR",
      type: costs > 0 ? LineType.DEBIT : LineType.CREDIT,
    },
  ]);
}

beforeAll(async () => {
  for (const table of [
    companies,
    companyMembers,
    accountNodes,
    journalEntries,
    journalEntryLines,
    bankStatementLines,
    cashBookDesks,
    cashBookVouchers,
  ]) {
    await pg.exec(looseTable(table));
  }
  await testDb.insert(companies).values({
    id: COMPANY,
    name: "Fixture",
    ownerUserId: USER,
    currency: "EUR",
    type: CompanyType.B2B,
    isActive: true,
  });
  await testDb.insert(companyMembers).values({
    companyId: COMPANY,
    userId: USER,
    role: CompanyMemberRole.OWNER,
    isActive: true,
  });
  await testDb.insert(accountNodes).values([
    {
      id: INCOME,
      companyId: COMPANY,
      code: "700",
      name: "Income",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SALES,
    },
    {
      id: COSTS,
      companyId: COMPANY,
      code: "400",
      name: "Costs",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.RENT,
    },
  ]);
  await post("2025-03-10T00:00:00Z", 1000, 300);
  await post("2025-04-10T00:00:00Z", 500, 700);
  await post(
    "2025-12-31T00:00:00Z",
    -1500,
    -1000,
    JournalSourceType.PERIOD_CLOSE,
  );
});
afterAll(async () => {
  await pg.close();
});

it("keeps income, costs and profit of a closed year", async () => {
  const { AccountingFiguresRepository } = await import("./repository");
  const answer = await AccountingFiguresRepository.read(
    {
      id: USER,
      leadId: crypto.randomUUID(),
      isPublic: false,
      roles: [UserPermissionRole.CUSTOMER],
    },
    {
      companyId: COMPANY,
      figures: ["income", "costs", "profit", "resultByMonth", "topCosts"],
      range: { from: new Date("2025-01-01"), to: new Date("2026-01-01") },
    },
    createEndpointLogger(false, "en-US"),
    "en-US",
  );
  if (!answer.success) {
    expect.unreachable(answer.message);
  }
  const { income, costs, profit, resultByMonth, topCosts } = answer.data;
  expect(topCosts?.rows[0]).toMatchObject({
    cells: { costs: 1000, currency: "EUR" },
    link: {
      tool: "coa-ledger",
      urlPathParams: { accountId: COSTS },
      data: {
        dateFrom: "2025-01-01",
        dateTo: "2025-12-31",
        costEvidence: { companyId: COMPANY, currency: "EUR", amount: 1000 },
      },
    },
  });
  expect(
    [income, costs, profit].map((figure) => figure?.current.value),
  ).toEqual([1500, 1000, 500]);
  expect(
    resultByMonth?.lines.map(({ points }) => points.map(({ value }) => value)),
  ).toEqual([
    [1000, 500],
    [300, 700],
    [700, -200],
  ]);
});

it("counts open bank lines and shows what is in each till", async () => {
  const other = crypto.randomUUID();
  const till = crypto.randomUUID();
  const sideTill = crypto.randomUUID();
  await pg.query(
    `INSERT INTO bank_statement_lines (id, company_id, account_id, matched_at)
     VALUES (gen_random_uuid(), $1, $3, NULL), (gen_random_uuid(), $1, $3, now()), (gen_random_uuid(), $2, $3, NULL)`,
    [COMPANY, other, crypto.randomUUID()],
  );
  await pg.query(
    `INSERT INTO cash_book_desks (id, company_id, code, currency, opening_amount)
     VALUES ($1, $2, 'MAIN', 'EUR', 100), ($4, $2, 'SIDE', 'USD', 40), (gen_random_uuid(), $3, 'MAIN', 'EUR', 999)`,
    [till, COMPANY, other, sideTill],
  );
  await pg.query(
    `INSERT INTO cash_book_vouchers (id, company_id, desk_id, position, balance_after)
     VALUES (gen_random_uuid(), $1, $2, 1, 130), (gen_random_uuid(), $1, $2, 2, 85.5)`,
    [COMPANY, till],
  );
  const { AccountingFiguresRepository } = await import("./repository");
  const answer = await AccountingFiguresRepository.read(
    {
      id: USER,
      leadId: crypto.randomUUID(),
      isPublic: false,
      roles: [UserPermissionRole.CUSTOMER],
    },
    {
      companyId: COMPANY,
      cashDeskId: sideTill,
      figures: ["openBankLines", "cashDesks", "cashDeskBalance"],
    },
    createEndpointLogger(false, "en-US"),
    "en-US",
  );
  if (!answer.success) {
    expect.unreachable(answer.message);
  }
  expect(answer.data.openBankLines?.current.value).toBe(1);
  expect(answer.data.cashDeskBalance).toMatchObject({
    unit: { currency: "USD", precision: 4, scale: "decimal" },
    current: { value: "40.0000", state: "ready" },
  });
  // The last voucher counts, and the opening amount while there is none.
  expect(
    answer.data.cashDesks?.rows.map(({ cells }) => [
      cells["name"],
      cells["cash"],
      cells["currency"],
    ]),
  ).toEqual([
    ["MAIN", 85.5, "EUR"],
    ["SIDE", 40, "USD"],
  ]);
});
