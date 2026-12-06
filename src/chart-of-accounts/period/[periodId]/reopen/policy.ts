import "server-only";

import { and, eq, gte, inArray, lt } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { companies } from "@/companies/db";

import { accountingPeriods, journalEntries } from "../../../db";
import {
  JournalSourceType,
  ledgerEntryStatuses,
  PeriodStatus,
} from "../../../enum";
import { accountingPeriodReopenings } from "./db";

interface PeriodLock {
  id: string;
  companyId: string;
  startDate: Date;
  endDate: Date;
  status: string;
  closedAt: Date | null;
  closedByUserId: string | null;
}

function fiscalYearStart(date: Date, month: number): Date {
  const year = date.getUTCFullYear() - (date.getUTCMonth() < month ? 1 : 0);
  return new Date(Date.UTC(year, month, 1));
}

export async function getReopenableLock(
  reader: Pick<typeof db, "select">,
  period: PeriodLock,
): Promise<{ closedAt: Date; closedByUserId: string } | null> {
  const { closedAt, closedByUserId } = period;
  if (period.status !== PeriodStatus.CLOSED || !closedAt || !closedByUserId) {
    return null;
  }

  const [company] = await reader
    .select({ fiscalYearStart: companies.fiscalYearStart })
    .from(companies)
    .where(eq(companies.id, period.companyId));

  const month = company?.fiscalYearStart ?? 1;
  if (!company || month < 1 || month > 12) {
    return null;
  }

  // Dates scope the search for persisted finality evidence. They do not determine finality.
  const from = fiscalYearStart(period.startDate, month - 1);
  const lastYear = fiscalYearStart(period.endDate, month - 1);
  const until = new Date(Date.UTC(lastYear.getUTCFullYear() + 1, month - 1, 1));

  const [locked] = await reader
    .select({ id: accountingPeriods.id })
    .from(accountingPeriods)
    .where(
      and(
        eq(accountingPeriods.companyId, period.companyId),
        eq(accountingPeriods.status, PeriodStatus.LOCKED),
        lt(accountingPeriods.startDate, until),
        gte(accountingPeriods.endDate, from),
      ),
    )
    .limit(1);
  if (locked) {
    return null;
  }

  const [closing] = await reader
    .select({ id: journalEntries.id })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.companyId, period.companyId),
        eq(journalEntries.sourceType, JournalSourceType.PERIOD_CLOSE),
        inArray(journalEntries.status, ledgerEntryStatuses),
        gte(journalEntries.date, from),
        lt(journalEntries.date, until),
      ),
    )
    .limit(1);
  if (closing) {
    return null;
  }

  const [reopened] = await reader
    .select({ id: accountingPeriodReopenings.id })
    .from(accountingPeriodReopenings)
    .where(
      and(
        eq(accountingPeriodReopenings.periodId, period.id),
        eq(accountingPeriodReopenings.closedAt, closedAt),
      ),
    )
    .limit(1);

  return reopened ? null : { closedAt, closedByUserId };
}
