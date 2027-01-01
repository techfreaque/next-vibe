import "server-only";

import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  lt,
  sql,
  TransactionRollbackError,
} from "drizzle-orm";
import type {
  ErrorResponseType,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";

import { companies } from "@/companies/db";

import { accountingPeriods, accountNodes, journalEntries } from "../db";
import { PeriodStatus } from "../enum";
import type { ChartOfAccountsTranslationKey } from "../i18n";
import { bookingDay } from "./booking-day";
import { accountingDay, nextAccountingDay } from "./journal-validation";
import { periodsToOpen } from "./period-succession";

export type LedgerTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

export const journalValidationMessages = {
  empty: "journalCreate.errorEmptyLines",
  line: "journalCreate.errorInvalidLine",
  currency: "journalCreate.errorCurrency",
  balance: "journalCreate.errorNotBalanced",
} satisfies Record<string, ChartOfAccountsTranslationKey>;

/**
 * Run a ledger write in one transaction where a failed result rolls back
 * every write made before it (stock revaluation, journal lines, tags,
 * status) and is returned as is. Returning `fail()` from a plain
 * `db.transaction` commits the earlier writes; this does not.
 */
export async function ledgerTransaction<T>(
  run: (tx: LedgerTransaction) => Promise<ResponseType<T>>,
): Promise<ResponseType<T>> {
  const outcome: { failure: ErrorResponseType | null } = { failure: null };
  return await db
    .transaction(async (tx) => {
      const result = await run(tx);
      if (!result.success) {
        outcome.failure = result;
        tx.rollback();
      }
      return result;
    })
    .catch((error: Error) =>
      outcome.failure && error instanceof TransactionRollbackError
        ? outcome.failure
        : Promise.reject(error),
    );
}

/** All journal mutations and period transitions must acquire this lock first. */
export async function lockLedgerCompany(
  tx: LedgerTransaction,
  companyId: string,
): Promise<{ currency: string | null; country: string | null } | undefined> {
  const [company] = await tx
    .select({ currency: companies.currency, country: companies.country })
    .from(companies)
    .where(eq(companies.id, companyId))
    .for("update");
  return company;
}

/** `bookingDay` of a moment in the company's country; without one, today. */
export async function companyBookingDay(
  tx: Pick<LedgerTransaction, "select">,
  companyId: string,
  at: Date = new Date(),
): Promise<Date> {
  if (bookingDay(at, null) === at) {
    return at;
  }
  const [company] = await tx
    .select({ country: companies.country })
    .from(companies)
    .where(eq(companies.id, companyId));
  return bookingDay(at, company?.country ?? null);
}

type OpenPeriod = Pick<
  typeof accountingPeriods.$inferSelect,
  "id" | "name" | "startDate" | "endDate"
>;

/**
 * The open period of a date. The first look past the end of the books opens the
 * following period, so a new fiscal year needs nobody to remember it.
 */
export async function findOpenPeriod(
  tx: Pick<LedgerTransaction, "select" | "transaction">,
  companyId: string,
  at: Date,
): Promise<OpenPeriod | undefined> {
  const date = await companyBookingDay(tx, companyId, at);
  const period = await selectOpenPeriod(tx, companyId, date);
  if (period || !(await openFollowingPeriods(tx, companyId, date))) {
    return period;
  }
  return selectOpenPeriod(tx, companyId, date);
}

async function selectOpenPeriod(
  tx: Pick<LedgerTransaction, "select">,
  companyId: string,
  date: Date,
): Promise<OpenPeriod | undefined> {
  const [period] = await tx
    .select({
      id: accountingPeriods.id,
      name: accountingPeriods.name,
      startDate: accountingPeriods.startDate,
      endDate: accountingPeriods.endDate,
    })
    .from(accountingPeriods)
    .where(
      and(
        eq(accountingPeriods.companyId, companyId),
        eq(accountingPeriods.status, PeriodStatus.OPEN),
        lt(accountingPeriods.startDate, nextAccountingDay(date)),
        gte(accountingPeriods.endDate, accountingDay(date)),
      ),
    )
    .orderBy(asc(accountingPeriods.startDate), asc(accountingPeriods.id))
    .limit(1);
  return period;
}

/** True when the books were extended so that they cover the date. */
async function openFollowingPeriods(
  tx: Pick<LedgerTransaction, "transaction">,
  companyId: string,
  date: Date,
): Promise<boolean> {
  // A transaction of its own, or a savepoint inside the caller's.
  return tx.transaction(async (inner) => {
    await lockLedgerCompany(inner, companyId);
    const [latest, previous] = await inner
      .select({
        name: accountingPeriods.name,
        startDate: accountingPeriods.startDate,
        endDate: accountingPeriods.endDate,
      })
      .from(accountingPeriods)
      .where(eq(accountingPeriods.companyId, companyId))
      .orderBy(desc(accountingPeriods.endDate))
      .limit(2);
    const due = latest ? periodsToOpen(latest, previous, date, new Date()) : [];
    if (due.length === 0) {
      return false;
    }
    await inner
      .insert(accountingPeriods)
      .values(due.map((period) => ({ companyId, ...period })));
    return true;
  });
}

/**
 * "open" when an open period covers the date, "closed" when only a closed or
 * locked period does, "missing" when the company keeps periods but none
 * covers the date, "none" when the company has no period at all.
 */
export async function ledgerPeriodState(
  tx: Pick<LedgerTransaction, "select" | "transaction">,
  companyId: string,
  at: Date,
): Promise<"open" | "closed" | "missing" | "none"> {
  const date = await companyBookingDay(tx, companyId, at);
  if (await findOpenPeriod(tx, companyId, date)) {
    return "open";
  }
  const [period] = await tx
    .select({ id: accountingPeriods.id })
    .from(accountingPeriods)
    .where(
      and(
        eq(accountingPeriods.companyId, companyId),
        lt(accountingPeriods.startDate, nextAccountingDay(date)),
        gte(accountingPeriods.endDate, accountingDay(date)),
      ),
    )
    .limit(1);
  if (period) {
    return "closed";
  }
  const [anyPeriod] = await tx
    .select({ id: accountingPeriods.id })
    .from(accountingPeriods)
    .where(eq(accountingPeriods.companyId, companyId))
    .limit(1);
  return anyPeriod ? "missing" : "none";
}

export async function haveCompanyAccounts(
  tx: LedgerTransaction,
  companyId: string,
  accountIds: string[],
  options?: { historical: boolean },
): Promise<boolean> {
  const uniqueIds = [...new Set(accountIds)];
  const accounts = await tx
    .select({ id: accountNodes.id })
    .from(accountNodes)
    .where(
      and(
        eq(accountNodes.companyId, companyId),
        options?.historical ? undefined : eq(accountNodes.isActive, true),
        options?.historical ? undefined : eq(accountNodes.isPostable, true),
        inArray(accountNodes.id, uniqueIds),
      ),
    )
    .orderBy(asc(accountNodes.id))
    .for("share");

  return accounts.length === uniqueIds.length;
}

/** Allocate the next company-wide annual number while holding the company lock. */
export async function nextJournalEntryNumber(
  tx: LedgerTransaction,
  companyId: string,
  date: Date,
): Promise<string> {
  const prefix = `JE-${date.getUTCFullYear()}-`;
  const [result] = await tx
    .select({
      sequence: sql<string>`coalesce(max(substring(${journalEntries.entryNumber} from '[0-9]+$')::bigint), 0)`,
    })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        sql`${journalEntries.entryNumber} ~ ${`^${prefix}[0-9]{1,15}$`}`,
      ),
    );

  return `${prefix}${(BigInt(result?.sequence ?? "0") + BigInt(1)).toString().padStart(4, "0")}`;
}
