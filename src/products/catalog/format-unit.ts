import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "../i18n";

/** Translate the catalogue's built-in units and keep custom units as entered. */
export function catalogUnitLabel(
  unit: string,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  switch (unit) {
    case "piece":
    case "box":
    case "hour":
    case "pack":
    case "license":
    case "month":
      return t(`catalogUnits.${unit}`);
    default:
      return unit;
  }
}
