import "server-only";

import { gte, lt, type SQL, sql } from "drizzle-orm";

import { journalEntries, journalEntryLines } from "../db";
import { JournalSourceType } from "../enum";
import { nextAccountingDay } from "../shared/journal-validation";
import { accountingYearClosings } from "./db";
import { isoDay, openingBridgeLine } from "./model";

function linkedClosingHistory(stage: "opening" | null): SQL {
  return sql`exists (
    select 1
    from ${accountingYearClosings}
    where ${accountingYearClosings.id} = ${journalEntries.sourceId}
      and ${accountingYearClosings.companyId} = ${journalEntries.companyId}
      and ${accountingYearClosings.postings} @> jsonb_build_array(
        jsonb_build_object('entryId', ${journalEntries.id})
        ${stage ? sql` || jsonb_build_object('stage', ${stage}::text)` : sql``}
      )
  )`;
}

/** The entry that carries a closed year's balances into the next one. */
export function isAnnualOpeningJournal(): SQL {
  return linkedClosingHistory("opening");
}

/** What a period starts with: everything booked before its first day, plus the
 * opening entry on that day. */
export function carriedIntoPeriod(from: Date): SQL {
  return sql`(${lt(journalEntries.date, from)} or (
    ${gte(journalEntries.date, from)}
    and ${lt(journalEntries.date, nextAccountingDay(from))}
    and ${isAnnualOpeningJournal()}
  ))`;
}

/** Keep other period transfers and every ordinary posting on its booked day. */
export function excludeAnnualClosingJournals(): SQL {
  return sql`not (
    ${journalEntries.sourceType} = ${JournalSourceType.PERIOD_CLOSE}
    and ${linkedClosingHistory(null)}
  )`;
}

/** Present the actual opening legs of assets, liabilities and equity once. */
export function excludeAnnualOpeningBridgeLines(): SQL {
  return sql`(
    ${journalEntryLines.description} is distinct from ${openingBridgeLine}
    or not ${linkedClosingHistory("opening")}
  )`;
}

/**
 * A finalized year keeps its financial balances through its final day. The
 * next day starts from the actual booked opening, including a zero opening.
 * Resolve independently for every dated balance column. The date comes from
 * the immutable close record rather than today's company fiscal settings.
 */
export function annualOpeningBoundary(companyId: string, asOf: Date): SQL {
  return sql`${journalEntries.date} >= coalesce(
    (select (max(${accountingYearClosings.yearEnd}) + 1)::timestamp
      from ${accountingYearClosings}
      where ${accountingYearClosings.companyId} = ${companyId}
        and ${accountingYearClosings.yearEnd} < ${isoDay(asOf)}::date),
    '-infinity'::timestamp
  )`;
}
