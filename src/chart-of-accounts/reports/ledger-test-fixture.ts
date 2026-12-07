/**
 * Disposable company with a small chart and hand-dated journal entries for
 * report tests on the real database. Every row it or the tested flow creates
 * is removed by `dispose()`.
 */

import { randomUUID } from "node:crypto";

import { eq, inArray, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "../db";
import {
  type AccountSubtypeDB,
  type AccountTypeDB,
  JournalEntryStatus,
  type JournalSourceTypeDB,
  LineType,
} from "../enum";

export interface LedgerFixture {
  companyId: string;
  periodId: string;
  account: (
    code: string,
    name: string,
    type: (typeof AccountTypeDB)[number],
    subtype: (typeof AccountSubtypeDB)[number],
  ) => Promise<string>;
  entry: (params: {
    date: string;
    sourceType: (typeof JournalSourceTypeDB)[number];
    sourceId?: string | null;
    description: string;
    lines: { accountId: string; debit?: number; credit?: number }[];
  }) => Promise<string>;
  dispose: (extra?: () => Promise<void>) => Promise<void>;
}

let entrySeq = 0;

/** Company owned by `ownerUserId` (null = no membership) with one open 2026 period. */
export async function createLedgerFixture(opts: {
  ownerUserId: string;
  name: string;
  member?: boolean;
}): Promise<LedgerFixture> {
  const [company] = await db
    .insert(companies)
    .values({
      name: opts.name,
      type: CompanyType.B2B,
      ownerUserId: opts.ownerUserId,
      currency: "EUR",
      country: "DE",
      email: "ledger-test@example.com",
    })
    .returning({ id: companies.id });
  const companyId = company?.id ?? randomUUID();
  if (opts.member !== false) {
    await db.insert(companyMembers).values({
      companyId,
      userId: opts.ownerUserId,
      role: CompanyMemberRole.OWNER,
      invitedByUserId: opts.ownerUserId,
      isActive: true,
    });
  }
  const [period] = await db
    .insert(accountingPeriods)
    .values({
      companyId,
      name: "Test year",
      startDate: new Date("2025-01-01T00:00:00.000Z"),
      endDate: new Date("2027-12-31T00:00:00.000Z"),
    })
    .returning({ id: accountingPeriods.id });
  const periodId = period?.id ?? randomUUID();

  return {
    companyId,
    periodId,
    account: async (code, name, type, subtype) => {
      const id = randomUUID();
      await db
        .insert(accountNodes)
        .values({ id, companyId, code, name, type, subtype });
      return id;
    },
    entry: async ({ date, sourceType, sourceId, description, lines }) => {
      const id = randomUUID();
      entrySeq += 1;
      await db.insert(journalEntries).values({
        id,
        companyId,
        periodId,
        entryNumber: `T-${Date.now()}-${entrySeq}`,
        date: new Date(`${date}T00:00:00.000Z`),
        description,
        status: JournalEntryStatus.POSTED,
        postedAt: new Date(),
        sourceType,
        sourceId: sourceId ?? null,
      });
      await db.insert(journalEntryLines).values(
        lines.map((line, index) => ({
          journalEntryId: id,
          accountId: line.accountId,
          type: line.debit ? LineType.DEBIT : LineType.CREDIT,
          amount: line.debit ?? line.credit ?? 0,
          currency: "EUR",
          functionalAmount: line.debit ?? line.credit ?? 0,
          functionalCurrency: "EUR",
          exchangeRate: 1,
          sortOrder: index,
        })),
      );
      return id;
    },
    dispose: async (extra) => {
      if (extra) {
        await extra();
      }
      const entryIds = (
        await db
          .select({ id: journalEntries.id })
          .from(journalEntries)
          .where(eq(journalEntries.companyId, companyId))
      ).map((row) => row.id);
      if (entryIds.length) {
        await db
          .delete(journalEntryLines)
          .where(inArray(journalEntryLines.journalEntryId, entryIds));
      }
      await db
        .delete(journalEntries)
        .where(eq(journalEntries.companyId, companyId));
      await db
        .delete(accountNodes)
        .where(eq(accountNodes.companyId, companyId));
      await db
        .delete(accountingPeriods)
        .where(eq(accountingPeriods.companyId, companyId));
      await db.execute(
        sql`delete from company_members where company_id = ${companyId}`,
      );
      await db.delete(companies).where(eq(companies.id, companyId));
    },
  };
}
