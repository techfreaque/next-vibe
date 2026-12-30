import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as digitalEn } from "../digital-stock/i18n/en";
import { translations as inventoryEn } from "./i18n/en";

function withDigitalStock(
  inventory: typeof inventoryEn,
  digitalStock: typeof digitalEn,
): typeof inventoryEn & { digitalStock: typeof digitalEn } {
  return { ...inventory, digitalStock };
}

export const scopedTranslation = createScopedTranslation({
  en: withDigitalStock(inventoryEn, digitalEn),
  de: () =>
    withDigitalStock(
      require("./i18n/de").translations,
      require("../digital-stock/i18n/de").translations,
    ),
  es: () =>
    withDigitalStock(
      require("./i18n/es").translations,
      require("../digital-stock/i18n/es").translations,
    ),
  fr: () =>
    withDigitalStock(
      require("./i18n/fr").translations,
      require("../digital-stock/i18n/fr").translations,
    ),
  hi: () =>
    withDigitalStock(
      require("./i18n/hi").translations,
      require("../digital-stock/i18n/hi").translations,
    ),
  id: () =>
    withDigitalStock(
      require("./i18n/id").translations,
      require("../digital-stock/i18n/id").translations,
    ),
  it: () =>
    withDigitalStock(
      require("./i18n/it").translations,
      require("../digital-stock/i18n/it").translations,
    ),
  pl: () =>
    withDigitalStock(
      require("./i18n/pl").translations,
      require("../digital-stock/i18n/pl").translations,
    ),
  pt: () =>
    withDigitalStock(
      require("./i18n/pt").translations,
      require("../digital-stock/i18n/pt").translations,
    ),
  sk: () =>
    withDigitalStock(
      require("./i18n/sk").translations,
      require("../digital-stock/i18n/sk").translations,
    ),
});
