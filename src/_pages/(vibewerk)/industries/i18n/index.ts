import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as enTranslations } from "./en";

export const scopedTranslation = createScopedTranslation(
  {
    en: enTranslations,
    de: () => require("./de").translations,
    pl: enTranslations,
    fr: enTranslations,
  },
  "_pages/(vibewerk)/industries",
);

export type IndustriesT = ReturnType<
  (typeof scopedTranslation)["scopedT"]
>["t"];
