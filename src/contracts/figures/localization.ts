import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as contractTranslations } from "../i18n/en";
import { translations as enTranslations } from "./i18n/en";

export const scopedTranslation = createScopedTranslation({
  en: { ...contractTranslations, ...enTranslations },
  de: () => ({
    ...require("../i18n/de").translations,
    ...require("./i18n/de").translations,
  }),
  pl: () => ({
    ...require("../i18n/pl").translations,
    ...require("./i18n/pl").translations,
  }),
  fr: () => ({
    ...require("../i18n/fr").translations,
    ...require("./i18n/fr").translations,
  }),
  it: () => ({
    ...require("../i18n/it").translations,
    ...require("./i18n/it").translations,
  }),
  es: () => ({
    ...require("../i18n/es").translations,
    ...require("./i18n/es").translations,
  }),
  sk: () => ({
    ...require("../i18n/sk").translations,
    ...require("./i18n/sk").translations,
  }),
  hi: () => ({
    ...require("../i18n/hi").translations,
    ...require("./i18n/hi").translations,
  }),
  pt: () => ({
    ...require("../i18n/pt").translations,
    ...require("./i18n/pt").translations,
  }),
  id: () => ({
    ...require("../i18n/id").translations,
    ...require("./i18n/id").translations,
  }),
});
