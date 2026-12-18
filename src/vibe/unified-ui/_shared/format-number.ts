import { stableIntlLocale } from "../../core/i18n/core/language-utils";

/** Localize a JS number without rounding any of its stored significant digits. */
export function exactNumberFormat(
  locale: string,
  options?: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    ...options,
    maximumSignificantDigits: 21,
  });
}
