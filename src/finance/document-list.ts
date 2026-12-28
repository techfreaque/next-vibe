import { type SQL, sql, type SQLWrapper } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseDecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-value";

export function documentPage(
  total: number,
  requestedPage: number,
  pageSize: number,
): { currentPage: number; pageSizeApplied: number; pageCount: number } {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  return {
    currentPage: Math.min(requestedPage, pageCount),
    pageSizeApplied: pageSize,
    pageCount,
  };
}

export function documentSearchPattern(search: string): string {
  return `%${search.replaceAll(/[\\%_]/g, "\\$&")}%`;
}

/** Match a localized number exactly or at the precision shown in the list. */
export function documentAmountMatch(
  column: SQLWrapper,
  search: string | undefined,
  locale: CountryLanguage,
  displayDigits?: number,
): SQL | undefined {
  if (!search) {
    return undefined;
  }
  const amount = parseDecimalInput(search, locale, "money");
  if (!Number.isFinite(amount)) {
    return undefined;
  }
  return displayDigits === undefined
    ? sql`${column} = ${String(amount)}::numeric`
    : sql`(${column} = ${String(amount)}::numeric or round(${column}, ${displayDigits}) = ${String(amount)}::numeric)`;
}
