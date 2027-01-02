// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { SiteTexts } from "next-vibe/core/site/site-texts";

import { translations as austrianTranslations } from "./de-at";
import { translations as enTranslations } from "./en";
import { translations as americanTranslations } from "./en-us";

/**
 * The shared texts in the words of this site: "Sie", and nothing about chat or
 * credits. The site generator hands them to every translation.
 */
export const siteTexts: SiteTexts = {
  en: enTranslations,
  "en-US": americanTranslations,
  de: () => require("./de").translations,
  "de-AT": austrianTranslations,
  pl: () => require("./pl").translations,
  fr: () => require("./fr").translations,
  it: () => require("./it").translations,
  es: () => require("./es").translations,
  sk: () => require("./sk").translations,
  pt: () => require("./pt").translations,
  hi: () => require("./hi").translations,
  id: () => require("./id").translations,
};
