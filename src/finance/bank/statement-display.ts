import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import type { StatementBalances } from "./statement-format";

export function formatStatementMoney(
  amount: string | number,
  currency: string,
  locale: CountryLanguage,
): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency,
    maximumFractionDigits: 4,
  }).format(Number(amount));
}

export function formatStatementPeriod(
  { startDate, endDate }: Pick<StatementBalances, "startDate" | "endDate">,
  locale: CountryLanguage,
): string {
  return `${formatDocDate(startDate, locale)} – ${formatDocDate(endDate, locale)}`;
}
