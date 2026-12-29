import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { countryName } from "next-vibe/core/i18n/core/language-utils";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";

import { scopedTranslation } from "../i18n";
import type { DirectDebitProfile } from "./profile";

/** Why a company cannot collect by direct debit, for screens and answers. */
export function notAvailableReason(
  profile: Pick<DirectDebitProfile, "country">,
  locale: CountryLanguage,
): TranslatedKeyType {
  const { t } = scopedTranslation.scopedT(locale);
  return profile.country
    ? t("errors.notAvailable", {
        country: countryName(profile.country, locale),
      })
    : t("errors.noCountry");
}
