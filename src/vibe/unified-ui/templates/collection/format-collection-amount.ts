import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import type { ResourceColumnSum } from "./list-totals";
import type { CollectionAmount } from "./model";

export function formatCollectionAmount(
  { amount, currency }: CollectionAmount,
  locale: CountryLanguage,
  currencyDisplay: "code" | "symbol" = "code",
): string {
  const [whole = "0", rawFraction = ""] = amount.split(".");
  const fraction =
    rawFraction.length > 2
      ? rawFraction.replace(/0+$/u, "").padEnd(2, "0")
      : rawFraction;
  const number = whole === "-0" ? -0 : BigInt(whole);
  const precision = fraction ? 1 : 0;
  const intlLocale = toIntlLocale(locale);
  const digits = new Intl.NumberFormat(intlLocale, { useGrouping: false });
  const localizedFraction = Array.from(fraction, (digit) =>
    digits.format(Number(digit)),
  ).join("");
  const formatter = new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency,
    currencyDisplay,
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
  return formatter
    .formatToParts(number)
    .map((part) => (part.type === "fraction" ? localizedFraction : part.value))
    .join("");
}

/** A footer sum: currency amounts like the list cells, plain numbers grouped. */
export function formatResourceSum(
  { amount, currency }: ResourceColumnSum,
  locale: CountryLanguage,
): string {
  if (currency && /^[A-Z]{3}$/u.test(currency)) {
    // Same look as the money cells; beyond float precision keep the exact
    // decimal in the code format.
    return Math.abs(Number(amount)) < 1e12
      ? new Intl.NumberFormat(toIntlLocale(locale), {
          style: "currency",
          currency,
        }).format(Number(amount))
      : formatCollectionAmount({ amount, currency }, locale);
  }
  const precision = Math.min(amount.split(".")[1]?.length ?? 0, 6);
  return new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  }).format(Number(amount));
}
