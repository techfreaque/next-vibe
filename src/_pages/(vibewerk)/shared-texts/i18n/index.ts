// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { SiteTexts } from "next-vibe/core/site/site-texts";

import { translations as austrianTranslations } from "./de-at";
import { translations as enTranslations } from "./en";
import { translations as americanTranslations } from "./en-us";

/**
 * The shared texts in the words of this site: "Sie", and nothing about chat or
 * credits. The site generator hands them to every translation. German and
 * English only, like the site. Every other language shows the English ones.
 */
export const siteTexts: SiteTexts = {
  en: enTranslations,
  "en-US": americanTranslations,
  de: () => require("./de").translations,
  "de-AT": austrianTranslations,
};
