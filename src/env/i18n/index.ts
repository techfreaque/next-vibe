// oxlint-disable boilerplate/i18n-pattern -- root config i18n, not an endpoint translation scope
import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { SITE } from "@/generated/site/pages";

import { translations as enTranslations } from "./en";

/**
 * Name and address come from the site config, the same in every language. Added
 * in place, because a copy would build the country table of `en` at once.
 */
const english = Object.assign(enTranslations, {
  appName: SITE.name,
  websiteUrl: `https://${SITE.domain}`,
});

export const configScopedTranslation = createScopedTranslation(
  {
    en: english,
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
  "env",
);
export type ConfigTranslationKey =
  (typeof configScopedTranslation)["ScopedTranslationKey"];

export type ConfigT = ReturnType<typeof configScopedTranslation.scopedT>["t"];
