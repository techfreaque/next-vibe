import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";

import type { JournalEntry } from "../../../db";
import { JournalEntryStatus, JournalSourceType } from "../../../enum";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE journal_entries (id uuid PRIMARY KEY, company_id uuid, source_id uuid, source_type text);
    CREATE TABLE journal_entry_lines (id uuid PRIMARY KEY, journal_entry_id uuid);
    CREATE TABLE bank_statement_lines (id uuid PRIMARY KEY, company_id uuid, matched_journal_line_id uuid);
    CREATE TABLE bank_statement_line_splits (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, journal_line_id uuid);
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});

afterAll(async () => {
  await pg.close();
});

function entry(
  sourceType: JournalEntry["sourceType"],
  sourceId: string | null,
): JournalEntry {
  const now = new Date("2026-01-31T00:00:00Z");
  return {
    id: crypto.randomUUID(),
    companyId: crypto.randomUUID(),
    periodId: crypto.randomUUID(),
    entryNumber: "JE-1",
    date: now,
    description: "Fixture",
    memo: null,
    status: JournalEntryStatus.POSTED,
    reversalOfId: null,
    reversedById: null,
    postedAt: now,
    postedByUserId: null,
    sourceType,
    sourceId,
    createdAt: now,
    updatedAt: now,
  };
}

test("entries owned by another module's subledger are never reversed from the general journal", async () => {
  const { hasManagedJournalDocument } = await import("./managed-document");
  const owned = [
    JournalSourceType.OPENING_BALANCE,
    JournalSourceType.AP_CREDIT_NOTE,
    JournalSourceType.AP_CREDIT_REFUND,
    JournalSourceType.EXPENSE_REPORT,
    JournalSourceType.EXPENSE_REIMBURSEMENT,
    JournalSourceType.SALES_DELIVERY,
    JournalSourceType.STOCK_MOVEMENT,
    JournalSourceType.POS_CASH_DIFFERENCE,
  ];
  // The module's own (mocked) client, typed as the app database.
  const { db: appDb } = await import("next-vibe/database");
  await appDb.transaction(async (tx) => {
    for (const sourceType of owned) {
      expect(
        await hasManagedJournalDocument(tx, entry(sourceType, crypto.randomUUID())),
        sourceType,
      ).toBe(true);
    }
    expect(
      await hasManagedJournalDocument(tx, entry(JournalSourceType.MANUAL, null)),
    ).toBe(false);
  });
});
