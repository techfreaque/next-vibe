// oxlint-disable boilerplate/i18n-pattern -- root config i18n, not an endpoint translation scope
import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as enTranslations } from "./en";

export const configScopedTranslation = createScopedTranslation({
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
export type ConfigTranslationKey =
  (typeof configScopedTranslation)["ScopedTranslationKey"];

export type ConfigT = ReturnType<typeof configScopedTranslation.scopedT>["t"];
