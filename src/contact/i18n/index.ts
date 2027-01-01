import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as enTranslations } from "./en";

export const scopedTranslation = createScopedTranslation(
  {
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
  },
  "contact",
);

export type ContactTranslationKey =
  (typeof scopedTranslation)["ScopedTranslationKey"];

export type ContactT = ReturnType<typeof scopedTranslation.scopedT>["t"];
