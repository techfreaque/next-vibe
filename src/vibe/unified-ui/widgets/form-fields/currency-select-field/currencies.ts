import { z } from "zod";

import type { CountryLanguage } from "../../../../core/i18n/core/config";
import { toIntlLocale } from "../../../../core/i18n/core/language-utils";

const zodTypeSchema = z.instanceof(z.ZodType);

/** Offered when the field accepts any currency, most used first. */
const COMMON_CURRENCIES =
  "EUR USD GBP CHF PLN CZK DKK SEK NOK HUF RON ISK TRY UAH RSD INR IDR BRL CAD AUD NZD JPY CNY HKD SGD KRW THB MYR PHP VND MXN ARS CLP COP PEN ZAR NGN KES EGP MAD AED SAR ILS".split(
    " ",
  );

/** The currencies a field really accepts; any other choice would be refused. */
function acceptedCurrencies(
  schema: z.ZodType | undefined,
): readonly string[] | undefined {
  let current = schema;
  for (let depth = 0; depth < 6 && current; depth++) {
    if (current instanceof z.ZodEnum) {
      return current.options.map(String);
    }
    const inner = zodTypeSchema.safeParse(
      Reflect.get(current.def, "innerType"),
    );
    current = inner.success ? inner.data : undefined;
  }
  return undefined;
}

export function currencyDisplayNames(
  locale: CountryLanguage,
): Intl.DisplayNames {
  return new Intl.DisplayNames(toIntlLocale(locale), { type: "currency" });
}

export function currencyChoices(
  schema: z.ZodType | undefined,
  saved: string | undefined,
  locale: CountryLanguage,
): { value: string; label: string }[] {
  const names = currencyDisplayNames(locale);
  const codes = new Set(acceptedCurrencies(schema) ?? COMMON_CURRENCIES);
  if (saved && /^[A-Z]{3}$/.test(saved)) {
    codes.add(saved);
  }
  return [...codes].map((value) => ({
    value,
    label: `${names.of(value) ?? value} (${value})`,
  }));
}
