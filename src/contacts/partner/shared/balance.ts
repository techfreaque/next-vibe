import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { z } from "zod";

export const partnerCurrencyAmounts = z.array(
  z.object({ currency: z.string(), amount: z.number() }),
);

export function formatPartnerCurrencyAmounts(
  rows: z.infer<typeof partnerCurrencyAmounts>,
  locale: CountryLanguage,
): string {
  return rows
    .map(({ amount, currency }) => formatMoney(amount, currency, locale))
    .join(" · ");
}
