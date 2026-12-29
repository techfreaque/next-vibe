import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as landingEn } from "../landing-pages/i18n/en";
import { translations as figuresEn } from "./i18n/en";

function withLandingPages(
  figures: typeof figuresEn,
  landing: typeof landingEn,
): typeof figuresEn & { landing: typeof landingEn.widget } {
  return { ...figures, landing: landing.widget };
}

export const scopedTranslation = createScopedTranslation({
  en: withLandingPages(figuresEn, landingEn),
  de: () =>
    withLandingPages(
      require("./i18n/de").translations,
      require("../landing-pages/i18n/de").translations,
    ),
  es: () =>
    withLandingPages(
      require("./i18n/es").translations,
      require("../landing-pages/i18n/es").translations,
    ),
  fr: () =>
    withLandingPages(
      require("./i18n/fr").translations,
      require("../landing-pages/i18n/fr").translations,
    ),
  hi: () =>
    withLandingPages(
      require("./i18n/hi").translations,
      require("../landing-pages/i18n/hi").translations,
    ),
  id: () =>
    withLandingPages(
      require("./i18n/id").translations,
      require("../landing-pages/i18n/id").translations,
    ),
  it: () =>
    withLandingPages(
      require("./i18n/it").translations,
      require("../landing-pages/i18n/it").translations,
    ),
  pl: () =>
    withLandingPages(
      require("./i18n/pl").translations,
      require("../landing-pages/i18n/pl").translations,
    ),
  pt: () =>
    withLandingPages(
      require("./i18n/pt").translations,
      require("../landing-pages/i18n/pt").translations,
    ),
  sk: () =>
    withLandingPages(
      require("./i18n/sk").translations,
      require("../landing-pages/i18n/sk").translations,
    ),
});
