/** Why a bill is still open although its supplier gives a discount. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import type { DiscountMissReason } from "./early-discount";
import { scopedTranslation } from "./i18n";

export function missedDiscountText(
  reason: DiscountMissReason,
  until: string | null | undefined,
  locale: CountryLanguage,
): TranslatedKeyType {
  const { t } = scopedTranslation.scopedT(locale);
  return reason === "late"
    ? t("missedDiscount.late", {
        date: until ? formatDocDate(until, locale) : "",
      })
    : t("missedDiscount.short");
}
