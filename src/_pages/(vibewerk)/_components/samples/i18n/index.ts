import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as enTranslations } from "./en";

export const scopedTranslation = createScopedTranslation(
  {
    en: enTranslations,
    de: () => require("./de").translations,
    pl: enTranslations,
    fr: enTranslations,
  },
  "_pages/(vibewerk)/_components/samples",
);

export type SamplesT = ReturnType<(typeof scopedTranslation)["scopedT"]>["t"];
