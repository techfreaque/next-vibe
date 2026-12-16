import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import type { CollectionAmount } from "./model";

export function formatCollectionAmount(
  { amount, currency }: CollectionAmount,
  locale: CountryLanguage,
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
    currencyDisplay: "code",
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
  return formatter
    .formatToParts(number)
    .map((part) => (part.type === "fraction" ? localizedFraction : part.value))
    .join("");
}
