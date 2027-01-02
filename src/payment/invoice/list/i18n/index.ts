import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as enTranslations } from "./en";

export const scopedTranslation = createScopedTranslation(
  {
    en: enTranslations,
    de: () => require("./de").translations,
    pl: () => require("./pl").translations,
    fr: () => require("./fr").translations,
    it: () => require("./it").translations,
    sk: () => require("./sk").translations,
    hi: () => require("./hi").translations,
    pt: () => require("./pt").translations,
    id: () => require("./id").translations,
    es: () => require("./es").translations,
  },
  "payment/invoice/list",
);

export type InvoiceListTranslationKey =
  (typeof scopedTranslation)["ScopedTranslationKey"];

export type InvoiceListT = ReturnType<typeof scopedTranslation.scopedT>["t"];
