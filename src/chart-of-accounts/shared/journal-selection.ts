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

type JournalTable = Pick<
  typeof journalEntries,
  | "entryNumber"
  | "description"
  | "memo"
  | "sourceId"
  | "periodId"
  | "status"
  | "sourceType"
  | "date"
>;

export function journalSearch(
  search: string | undefined,
  entry: JournalTable = journalEntries,
): SQL | undefined {
  const term = search?.trim();
  if (!term) {
    return undefined;
  }
  const pattern = documentSearchPattern(term);
  return or(
    ilike(entry.entryNumber, pattern),
    ilike(entry.description, pattern),
    ilike(entry.memo, pattern),
    sql`${entry.sourceId}::text ilike ${pattern}`,
  );
}
export function journalSelection(
  selection: {
    periodId?: string;
    status?: (typeof journalEntries.$inferSelect)["status"];
    sourceType?: (typeof journalEntries.$inferSelect)["sourceType"];
    /** Several kinds at once, for a figure that adds them up. */
    sourceTypes?: (typeof journalEntries.$inferSelect)["sourceType"][];
    dateFrom?: string | Date;
    dateTo?: string | Date;
    search?: string;
  },
  entry: JournalTable = journalEntries,
): SQL | undefined {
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
    periodId ? eq(entry.periodId, periodId) : undefined,
    status ? eq(entry.status, status) : undefined,
    sourceType ? eq(entry.sourceType, sourceType) : undefined,
    sourceTypes?.length ? inArray(entry.sourceType, sourceTypes) : undefined,
    start ? gte(entry.date, accountingDay(start)) : undefined,
    end ? lt(entry.date, nextAccountingDay(end)) : undefined,
    journalSearch(search, entry),
  );
}
