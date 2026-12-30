import type { CountryLanguage } from "../../core/i18n/core/config";
import { stableIntlLocale } from "../../core/i18n/core/language-utils";

/** Use the document currency. A legacy response can have an amount without a denomination. */
export function formatMoney(
  amount: number | string,
  currency: string | null | undefined,
  locale: string,
  precision = 2,
): string {
  const value = Number(amount);
  if (
    !Number.isFinite(value) ||
    (typeof amount === "string" && !amount.trim())
  ) {
    return "-";
  }
  const code = currency?.trim().toUpperCase();
  if (!code || !/^[A-Z]{3}$/u.test(code)) {
    const formatted = formatMoneyAmount(value, locale);
    return code ? `${formatted} ${code}` : formatted;
  }
  return moneyNumberFormat(code, locale, precision).format(value);
}

export function moneyNumberFormat(
  currency: string,
  locale: string,
  precision = 2,
): Intl.NumberFormat {
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency,
    minimumFractionDigits: Math.min(precision, 2),
    maximumFractionDigits: precision,
  });
}

export function moneyCurrencyUnit(
  currency: string | null | undefined,
  locale: string,
): string | undefined {
  return currency && /^[a-z]{3}$/iu.test(currency)
    ? moneyNumberFormat(currency, locale)
        .formatToParts(0)
        .find(({ type }) => type === "currency")?.value
    : (currency ?? undefined);
}

export function formatMoneyAmount(amount: number, locale: string): string {
  return Number.isFinite(amount)
    ? new Intl.NumberFormat(stableIntlLocale(locale), {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount)
    : "-";
}

export function formatQuantity(
  amount: number,
  locale: CountryLanguage,
  maximumFractionDigits = 4,
): string {
  return Number.isFinite(amount)
    ? new Intl.NumberFormat(stableIntlLocale(locale), {
        maximumFractionDigits,
      }).format(amount)
    : "-";
}

export function formatPercent(
  rate: number,
  locale: CountryLanguage,
  maximumFractionDigits = 2,
): string {
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "percent",
    maximumFractionDigits,
  }).format(rate);
}

export function documentDateFormatter(
  locale: string,
  options?: { timeZone?: string; includeTime?: boolean },
): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: options?.timeZone,
    ...(options?.includeTime && { hour: "2-digit", minute: "2-digit" }),
  });
}

export function formatDocDate(
  date: Date | string | number,
  locale: CountryLanguage,
): string {
  return documentDateFormatter(locale, { timeZone: "UTC" }).format(
    new Date(date),
  );
}

/** "2026-12" as "December 2026"; anything else stays as it is. */
export function formatDocMonth(month: string, locale: CountryLanguage): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  return match
    ? new Intl.DateTimeFormat(stableIntlLocale(locale), {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1))
    : month;
}
