import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations } from "./en";

export const scopedTranslation = createScopedTranslation({
  en: translations,
  de: () => require("./de").translations,
  pl: () => require("./pl").translations,
  es: () => require("./es").translations,
  fr: () => require("./fr").translations,
  it: () => require("./it").translations,
  sk: () => require("./sk").translations,
  hi: () => require("./hi").translations,
  pt: () => require("./pt").translations,
  id: () => require("./id").translations,
});
