import type { CountryLanguage } from "../../../../core/i18n/core/config";
import { toIntlLocale } from "../../../../core/i18n/core/language-utils";
import { exactNumberFormat } from "../../../_shared/format-number";

/** `percent` stores a fraction and `percent-points` stores the percent shown. */
export type DecimalPresentation =
  | "quantity"
  | "money"
  | "percent"
  | "percent-points"
  | "cents"
  | "minutes"
  /** A calendar year: 2026, never 2,026. */
  | "year";

export function isPercentPresentation(
  presentation: DecimalPresentation | undefined,
): presentation is "percent" | "percent-points" {
  return presentation === "percent" || presentation === "percent-points";
}

export function percentInputChoices(
  text: string,
  locale: CountryLanguage,
  presentation: DecimalPresentation,
): { points: number; fraction: number } | undefined {
  if (!isPercentPresentation(presentation) || text.trimEnd().endsWith("%")) {
    return undefined;
  }
  const number = parseDecimalInput(text, locale, "quantity");
  if (!(Math.abs(number) > 0 && Math.abs(number) <= 1)) {
    return undefined;
  }
  return presentation === "percent"
    ? {
        points: parseDecimalInput(text, locale, presentation),
        fraction: number,
      }
    : { points: number, fraction: parseLocalizedDecimal(text, locale, "e2") };
}

export function decimalInputText(
  value: number | string | null | undefined,
  locale: CountryLanguage,
  presentation: DecimalPresentation,
  editing: boolean,
  currency?: string | null,
): string {
  if (typeof value === "string") {
    // Amounts from the database are strings. More digits than a number keeps
    // stay as they are.
    return /^-?\d+(?:\.\d+)?$/u.test(value) &&
      value.replaceAll(/\D/gu, "").length <= 15
      ? decimalInputText(Number(value), locale, presentation, editing, currency)
      : value;
  }
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "";
  }
  if (presentation === "minutes") {
    return decimalInputText(
      Number((value * 60).toFixed(8)),
      locale,
      "quantity",
      editing,
    );
  }
  if (presentation === "cents") {
    return decimalInputText(value / 100, locale, "money", editing, currency);
  }
  if (presentation === "money" && !editing) {
    // Keep the existing two-place display for older callers without a currency.
    // The edit view always exposes the full stored number.
    const digits =
      currency && /^[a-z]{3}$/i.test(currency)
        ? new Intl.NumberFormat(toIntlLocale(locale), {
            style: "currency",
            currency,
          }).resolvedOptions().maximumFractionDigits
        : 2;
    return new Intl.NumberFormat(toIntlLocale(locale), {
      useGrouping: false,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  }
  const formatter = exactNumberFormat(locale, {
    useGrouping: false,
    style: presentation === "percent" ? "percent" : "decimal",
  });
  return formatter
    .formatToParts(value)
    .filter(({ type }) => type !== "percentSign" && type !== "literal")
    .map(({ value: part }) => part)
    .join("");
}

export function parseDecimalInput(
  text: string,
  locale: CountryLanguage,
  presentation: DecimalPresentation,
): number {
  const input = isPercentPresentation(presentation)
    ? text.trim().replace(/\s*%$/u, "")
    : text;
  const shift =
    presentation === "percent" ? "e-2" : presentation === "cents" ? "e2" : "";
  const parsed = parseLocalizedDecimal(input, locale, shift);
  return presentation === "minutes" ? parsed / 60 : parsed;
}

function parseLocalizedDecimal(
  text: string,
  locale: CountryLanguage,
  shift: "" | "e-2" | "e2",
): number {
  const formatter = new Intl.NumberFormat(toIntlLocale(locale));
  const parts = formatter.formatToParts(-1_234_567.5);
  const separator = parts.find(({ type }) => type === "decimal")?.value ?? ".";
  const group = parts.find(({ type }) => type === "group")?.value;
  const minus = parts.find(({ type }) => type === "minusSign")?.value ?? "-";
  const digits = new Map(
    "0123456789"
      .split("")
      .map((digit) => [formatter.format(Number(digit)), digit]),
  );
  const normalizeDigits = (part: string): string =>
    part.replace(/\p{Decimal_Number}/gu, (digit) => digits.get(digit) ?? digit);
  const input = text.trim().replace(/[\u061c\u200e\u200f]/gu, "");
  const negative = input.startsWith(minus) || input.startsWith("-");
  const unsigned = negative
    ? input.slice(input.startsWith(minus) ? minus.length : 1)
    : input;
  const [whole = "", fraction, ...extra] = unsigned.split(separator);
  const integer = normalizeDigits(group ? whole.split(group).join("") : whole);
  const decimals = normalizeDigits(fraction ?? "");
  if (
    extra.length > 0 ||
    !/^\d*$/u.test(integer) ||
    !/^\d*$/u.test(decimals) ||
    !(integer || decimals)
  ) {
    return Number.NaN;
  }
  if (
    group &&
    whole.includes(group) &&
    (!integer ||
      normalizeDigits(formatter.format(BigInt(integer))) !==
        normalizeDigits(whole))
  ) {
    return Number.NaN;
  }
  const decimal = `${negative ? "-" : ""}${integer || "0"}.${decimals}`;
  const value = Number(`${decimal}${shift}`);
  return Number.isFinite(value) ? value : Number.NaN;
}
