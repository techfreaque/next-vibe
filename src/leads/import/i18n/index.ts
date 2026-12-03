import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as enTranslations } from "./en";

export const scopedTranslation = createScopedTranslation({
  en: enTranslations,
  de: () => require("./de").translations,
  pl: () => require("./pl").translations,
  fr: () => require("./fr").translations,
  it: () => require("./it").translations,
  es: () => require("./es").translations,
  sk: () => require("./sk").translations,
  hi: () => require("./hi").translations,
  pt: () => require("./pt").translations,
  id: () => require("./id").translations,
});

export type LeadsImportTranslationKey =
  (typeof scopedTranslation)["ScopedTranslationKey"];

export type LeadsImportT = ReturnType<typeof scopedTranslation.scopedT>["t"];

// Aliases for backward-compatibility with import/ module consumers
export type ImportTranslationKey = LeadsImportTranslationKey;
export type ImportT = LeadsImportT;
