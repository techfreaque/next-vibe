/** The result of a year stays visible after the year is closed. */
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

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
      figures: ["income", "costs", "profit", "resultByMonth"],
      range: { from: new Date("2025-01-01"), to: new Date("2026-01-01") },
    },
    createEndpointLogger(false, "en-US"),
    "en-US",
  );
  if (!answer.success) {
    expect.unreachable(answer.message);
  }
  const { income, costs, profit, resultByMonth } = answer.data;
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
