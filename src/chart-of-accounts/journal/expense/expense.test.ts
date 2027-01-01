/** A simple expense books both sides, and a correction replaces it in one step. */
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { bankStatementLines, bankStatementLineSplits } from "@/finance/bank/db";
import { cashBookDesks } from "@/finance/cash-book/db";

import {
  accountingPeriods,
  accountNodes,
  coaTemplateNodes,
  coaTemplates,
  journalEntries,
  journalEntryLines,
} from "../../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "../../enum";
import { REVERSAL_SOURCE_TEST_DDL } from "../../tests/reversal-source-ddl";
import type { ExpenseRecordRequestOutput } from "./definition";
import { expenseFromLines, splitGross } from "./expense-lines";

const pg = new PGlite();
const db = drizzle({ client: pg });
void mock.module("next-vibe/database", () => ({ db }));

const logger = createEndpointLogger(false, "en-US");
const user: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};
const COMPANY = crypto.randomUUID();
const CASH = crypto.randomUUID();
const VAT = crypto.randomUUID();
const GENERAL = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(REVERSAL_SOURCE_TEST_DDL);
  for (const table of [
    companies,
    companyMembers,
    accountingPeriods,
    accountNodes,
    coaTemplateNodes,
    coaTemplates,
    journalEntries,
    journalEntryLines,
    cashBookDesks,
    bankStatementLines,
    bankStatementLineSplits,
  ]) {
    await pg.exec(looseTable(table));
  }
  await db.insert(companies).values({
    id: COMPANY,
    name: "Fixture",
    ownerUserId: user.id,
    currency: "EUR",
    type: CompanyType.B2B,
    isActive: true,
  });
  await db.insert(companyMembers).values({
    companyId: COMPANY,
    userId: user.id,
    role: CompanyMemberRole.OWNER,
    isActive: true,
  });
  await db.insert(accountingPeriods).values([
    {
      companyId: COMPANY,
      name: "February",
      startDate: new Date("2026-02-01"),
      endDate: new Date("2026-02-28"),
      status: PeriodStatus.OPEN,
    },
    {
      companyId: COMPANY,
      name: "January",
      startDate: new Date("2026-01-01"),
      endDate: new Date("2026-01-31"),
      status: PeriodStatus.CLOSED,
    },
  ]);
  await db.insert(accountNodes).values(
    [
      [CASH, "1110", AccountType.ASSET, AccountSubtype.CASH] as const,
      [VAT, "1160", AccountType.ASSET, AccountSubtype.VAT_RECEIVABLE] as const,
      [GENERAL, "5500", AccountType.EXPENSE, AccountSubtype.OPEX] as const,
    ].map(([id, code, type, subtype]) => ({
      id,
      code,
      type,
      subtype,
      name: code,
      companyId: COMPANY,
      isActive: true,
      isPostable: true,
    })),
  );
});
afterAll(() => pg.close());

async function record(
  data: Partial<ExpenseRecordRequestOutput>,
): Promise<
  Awaited<
    ReturnType<
      typeof import("./repository").ExpenseRecordRepository.record
    >
  >
> {
  const { ExpenseRecordRepository } = await import("./repository");
  return ExpenseRecordRepository.record(
    {
      companyId: COMPANY,
      amount: 12,
      purpose: "Parking",
      date: new Date("2026-02-10"),
      ...data,
    },
    user,
    logger,
    "en-US",
  );
}
const linesOf = (id: string) =>
  db
    .select({
      account: journalEntryLines.accountId,
      type: journalEntryLines.type,
      amount: journalEntryLines.amount,
    })
    .from(journalEntryLines)
    .where(eq(journalEntryLines.journalEntryId, id));
const entry = async (id: string) =>
  (await db.select().from(journalEntries).where(eq(journalEntries.id, id)))[0];

test("splits VAT to the cent and reads the entry back", () => {
  expect(splitGross(12, 0.19)).toEqual({ net: 10.08, tax: 1.92 });
  const line = (
    accountId: string,
    accountType: string,
    subtype: string,
    lineType: string,
    amount: number,
  ) => ({ accountId, accountType, subtype, lineType, amount, currency: "EUR" });
  expect(
    expenseFromLines(
      [
        line(GENERAL, AccountType.EXPENSE, AccountSubtype.OPEX, LineType.DEBIT, 10.08),
        line(VAT, AccountType.ASSET, AccountSubtype.VAT_RECEIVABLE, LineType.DEBIT, 1.92),
        line(CASH, AccountType.ASSET, AccountSubtype.CASH, LineType.CREDIT, 12),
      ],
      "EUR",
    ),
  ).toEqual({ amount: 12, accountId: GENERAL, paidFromAccountId: CASH, taxRate: 0.19 });
});

test("words, amount and nothing else make a booked entry", async () => {
  const booked = await record({ taxRate: 0.19 });
  if (!booked.success) {
    expect.unreachable(booked.message);
  }
  expect(await entry(booked.data.entryId)).toMatchObject({
    status: JournalEntryStatus.POSTED,
    sourceType: JournalSourceType.MANUAL,
    sourceId: null,
  });
  expect(await linesOf(booked.data.entryId)).toEqual([
    { account: GENERAL, type: LineType.DEBIT, amount: 10.08 },
    { account: VAT, type: LineType.DEBIT, amount: 1.92 },
    { account: CASH, type: LineType.CREDIT, amount: 12 },
  ]);
});

test("a correction reverses the wrong entry and links all three", async () => {
  const wrong = await record({ amount: 21 });
  if (!wrong.success) {
    expect.unreachable(wrong.message);
  }
  const right = await record({ correctsEntryId: wrong.data.entryId });
  if (!right.success) {
    expect.unreachable(right.message);
  }
  expect(right.data.correctedNumber).toBe(wrong.data.entryNumber);
  const old = await entry(wrong.data.entryId);
  expect(old?.status).toBe(JournalEntryStatus.REVERSED);
  expect(old?.reversedById).toBeTruthy();
  expect((await entry(right.data.entryId))?.sourceId).toBe(wrong.data.entryId);
  expect(await linesOf(old?.reversedById ?? "")).toEqual([
    { account: GENERAL, type: LineType.CREDIT, amount: 21 },
    { account: CASH, type: LineType.DEBIT, amount: 21 },
  ]);

  const { CoaJournalEntryGetRepository } = await import("../[entryId]/get/repository");
  const detail = await CoaJournalEntryGetRepository.getEntry(
    right.data.entryId,
    user.id,
    logger,
    "de-DE",
  );
  expect(detail.success && detail.data.result.expense).toMatchObject({
    amount: right.data.bookedAmount,
    previousAmount: 21,
  });

  const again = await record({ correctsEntryId: wrong.data.entryId });
  expect(again.success).toBe(false);
  expect(again.success ? "" : again.message).toContain(right.data.entryNumber);
});

test("a refused correction leaves the wrong entry booked", async () => {
  const wrong = await record({});
  if (!wrong.success) {
    expect.unreachable(wrong.message);
  }
  const refused = await record({
    correctsEntryId: wrong.data.entryId,
    date: new Date("2026-01-10"),
  });
  expect(refused.success).toBe(false);
  expect((await entry(wrong.data.entryId))?.status).toBe(
    JournalEntryStatus.POSTED,
  );
});

test("an entry of another module is changed there", async () => {
  const wrong = await record({});
  if (!wrong.success) {
    expect.unreachable(wrong.message);
  }
  await db
    .update(journalEntries)
    .set({ sourceType: JournalSourceType.AP_BILL, sourceId: crypto.randomUUID() })
    .where(eq(journalEntries.id, wrong.data.entryId));
  expect(
    (await record({ correctsEntryId: wrong.data.entryId })).success,
  ).toBe(false);
  expect((await entry(wrong.data.entryId))?.status).toBe(
    JournalEntryStatus.POSTED,
  );
});
