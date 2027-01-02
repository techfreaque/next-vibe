import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as enTranslations } from "./en";

/** German and English first. Every other language shows English until then. */
export const scopedTranslation = createScopedTranslation(
  {
    en: enTranslations,
    de: () => require("./de").translations,
    pl: enTranslations,
    fr: enTranslations,
  },
  "_pages/(vibewerk)",
);

export type SiteT = ReturnType<(typeof scopedTranslation)["scopedT"]>["t"];
