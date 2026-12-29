import {
  and,
  eq,
  gte,
  ilike,
  inArray,
  lt,
  or,
  type SQL,
  sql,
} from "drizzle-orm";

import { documentSearchPattern } from "@/finance/document-list";

import { journalEntries } from "../db";
import { accountingCalendarDay } from "./calendar-date";
import { accountingDay, nextAccountingDay } from "./journal-validation";

function journalSearch(search: string | undefined): SQL | undefined {
  const term = search?.trim();
  if (!term) {
    return undefined;
  }
  const pattern = documentSearchPattern(term);
  return or(
    ilike(journalEntries.entryNumber, pattern),
    ilike(journalEntries.description, pattern),
    ilike(journalEntries.memo, pattern),
    sql`${journalEntries.sourceId}::text ilike ${pattern}`,
  );
}
export function journalSelection(selection: {
  periodId?: string;
  status?: (typeof journalEntries.$inferSelect)["status"];
  sourceType?: (typeof journalEntries.$inferSelect)["sourceType"];
  /** Several kinds at once, for a figure that adds them up. */
  sourceTypes?: (typeof journalEntries.$inferSelect)["sourceType"][];
  dateFrom?: string | Date;
  dateTo?: string | Date;
  search?: string;
}): SQL | undefined {
  const {
    periodId,
    status,
    sourceType,
    sourceTypes,
    dateFrom,
    dateTo,
    search,
  } = selection;
  const start =
    typeof dateFrom === "string" ? accountingCalendarDay(dateFrom) : dateFrom;
  const end =
    typeof dateTo === "string" ? accountingCalendarDay(dateTo) : dateTo;
  return and(
    periodId ? eq(journalEntries.periodId, periodId) : undefined,
    status ? eq(journalEntries.status, status) : undefined,
    sourceType ? eq(journalEntries.sourceType, sourceType) : undefined,
    sourceTypes?.length
      ? inArray(journalEntries.sourceType, sourceTypes)
      : undefined,
    start ? gte(journalEntries.date, accountingDay(start)) : undefined,
    end ? lt(journalEntries.date, nextAccountingDay(end)) : undefined,
    journalSearch(search),
  );
}
