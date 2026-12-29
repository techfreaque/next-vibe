/**
 * Intercompany data access: the viewer's group of companies (one owner,
 * permission-checked per company), account lookups and balances.
 */

import "server-only";

import { and, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { accountNodes, journalEntries, journalEntryLines } from "../db";
import { ledgerEntryStatuses, LineType } from "../enum";
import { nextAccountingDay } from "../shared/journal-validation";
import type { LedgerTransaction } from "../shared/ledger-write";
import {
  annualOpeningBoundary,
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "../year-end/report-ledger";
import { intercompanyLinks } from "./db";

type MemberRole = (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];

const ROLE_ORDER: Record<string, number> = {
  [CompanyMemberRole.OWNER]: 5,
  [CompanyMemberRole.ADMIN]: 4,
  [CompanyMemberRole.ACCOUNTANT]: 3,
  [CompanyMemberRole.MEMBER]: 2,
  [CompanyMemberRole.VIEWER]: 1,
};

export function roleAtLeast(role: string, minimum: MemberRole): boolean {
  return (ROLE_ORDER[role] ?? 0) >= (ROLE_ORDER[minimum] ?? 99);
}

/** Owner, admin and accountant may book; everyone else only reads. */
export function canBook(role: string): boolean {
  return roleAtLeast(role, CompanyMemberRole.ACCOUNTANT);
}

export interface GroupCompany {
  id: string;
  country: string | null;
  name: string;
  currency: string;
  role: string;
}

/**
 * Companies of the same owner as `companyId` that the user is an active
 * member of, plus how many others of that owner the user cannot open.
 */
export async function loadGroup(
  userId: string,
  companyId: string,
): Promise<{ members: GroupCompany[]; hidden: number } | null> {
  const [anchor] = await db
    .select({ ownerUserId: companies.ownerUserId })
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.isActive, true)))
    .limit(1);
  if (!anchor) {
    return null;
  }
  const rows = await db
    .select({
      id: companies.id,
      name: companies.name,
      country: companies.country,
      currency: companies.currency,
      role: companyMembers.role,
      memberActive: companyMembers.isActive,
    })
    .from(companies)
    .leftJoin(
      companyMembers,
      and(
        eq(companyMembers.companyId, companies.id),
        eq(companyMembers.userId, userId),
        activeCompanyOperationsMembership(),
      ),
    )
    .where(
      and(
        eq(companies.ownerUserId, anchor.ownerUserId),
        eq(companies.isActive, true),
      ),
    )
    .orderBy(companies.name);
  const members: GroupCompany[] = [];
  let hidden = 0;
  for (const row of rows) {
    if (row.role && row.memberActive) {
      members.push({
        id: row.id,
        name: row.name,
        country: row.country,
        currency: (row.currency ?? "EUR").toUpperCase(),
        role: row.role,
      });
    } else {
      hidden += 1;
    }
  }
  return { members, hidden };
}

export interface AccountRef {
  id: string;
  code: string;
  name: string;
  type: string;
  companyId: string;
}

export async function loadAccounts(
  ids: readonly string[],
  client: Pick<typeof db, "select"> = db,
): Promise<Map<string, AccountRef>> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) {
    return new Map();
  }
  const rows = await client
    .select({
      id: accountNodes.id,
      code: accountNodes.code,
      name: accountNodes.name,
      type: accountNodes.type,
      companyId: accountNodes.companyId,
      isActive: accountNodes.isActive,
      isPostable: accountNodes.isPostable,
    })
    .from(accountNodes)
    .where(inArray(accountNodes.id, unique));
  return new Map(
    rows
      .filter((row) => row.isActive && row.isPostable)
      .map((row) => [
        row.id,
        {
          id: row.id,
          code: row.code,
          name: row.name,
          type: row.type,
          companyId: row.companyId,
        },
      ]),
  );
}

export async function loadLinks(companyIds: readonly string[]): Promise<
  {
    companyId: string;
    partnerCompanyId: string;
    receivableAccountId: string;
    payableAccountId: string;
  }[]
> {
  if (companyIds.length === 0) {
    return [];
  }
  return await db
    .select({
      companyId: intercompanyLinks.companyId,
      partnerCompanyId: intercompanyLinks.partnerCompanyId,
      receivableAccountId: intercompanyLinks.receivableAccountId,
      payableAccountId: intercompanyLinks.payableAccountId,
    })
    .from(intercompanyLinks)
    .where(inArray(intercompanyLinks.companyId, [...companyIds]));
}

/**
 * Debit-positive balance in cents per account (functional currency) at the
 * end of `asOf`, same ledger rules as the balance sheet.
 */
export async function accountBalancesCents(
  companyId: string,
  accountIds: readonly string[],
  asOf: Date,
): Promise<Map<string, number>> {
  if (accountIds.length === 0) {
    return new Map();
  }
  const signed = sql`case when ${journalEntryLines.type} = ${LineType.DEBIT} then 1 else -1 end * coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`;
  const rows = await db
    .select({
      accountId: journalEntryLines.accountId,
      cents: sql<number>`round(coalesce(sum(${signed}), 0) * 100)`.mapWith(
        Number,
      ),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        inArray(journalEntries.status, ledgerEntryStatuses),
        inArray(journalEntryLines.accountId, [...accountIds]),
        excludeAnnualClosingJournals(),
        excludeAnnualOpeningBridgeLines(),
        annualOpeningBoundary(companyId, asOf),
        lt(journalEntries.date, nextAccountingDay(asOf)),
      ),
    )
    .groupBy(journalEntryLines.accountId);
  return new Map(rows.map((row) => [row.accountId, row.cents]));
}

/**
 * Debit-positive movement in cents per account between two days (both
 * included), for income and expense accounts.
 */
export async function accountMovementsCents(
  companyId: string,
  accountIds: readonly string[],
  from: Date,
  asOf: Date,
  sourceIds: readonly string[],
): Promise<Map<string, number>> {
  if (accountIds.length === 0 || sourceIds.length === 0) {
    return new Map();
  }
  const signed = sql`case when ${journalEntryLines.type} = ${LineType.DEBIT} then 1 else -1 end * coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`;
  const rows = await db
    .select({
      accountId: journalEntryLines.accountId,
      cents: sql<number>`round(coalesce(sum(${signed}), 0) * 100)`.mapWith(
        Number,
      ),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        inArray(journalEntries.status, ledgerEntryStatuses),
        inArray(journalEntryLines.accountId, [...accountIds]),
        inArray(journalEntries.sourceId, [...sourceIds]),
        gte(journalEntries.date, from),
        lt(journalEntries.date, nextAccountingDay(asOf)),
      ),
    )
    .groupBy(journalEntryLines.accountId);
  return new Map(rows.map((row) => [row.accountId, row.cents]));
}

export type { LedgerTransaction };
