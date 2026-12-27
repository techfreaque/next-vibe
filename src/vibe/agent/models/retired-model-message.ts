import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";

import { scopedTranslation } from "./i18n";
import type { ModelRetirement } from "./requested-model";

export function retiredModelMessage(
  locale: CountryLanguage,
  retirement: ModelRetirement,
): TranslatedKeyType {
  return scopedTranslation.scopedT(locale).t("retiredModel", { ...retirement });
}
