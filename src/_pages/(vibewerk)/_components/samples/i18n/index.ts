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
    pt: () => require("./pt").translations,
    hi: () => require("./hi").translations,
    id: () => require("./id").translations,
  },
  "_pages/(vibewerk)/_components/samples",
);

export type SamplesT = ReturnType<(typeof scopedTranslation)["scopedT"]>["t"];
