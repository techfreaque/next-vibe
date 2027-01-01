import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "../../i18n";
import type { missingInDrive } from "./book";

/** What a drive does not say yet, as the names of its fields. */
export function missingText(
  missing: ReturnType<typeof missingInDrive>,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  return missing
    .map((field) =>
      t(field === "occasion" ? "fields.occasion" : "fields.driverEmployeeId"),
    )
    .join(", ");
}
