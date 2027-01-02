import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatLanguageDisplayName } from "next-vibe/core/i18n/core/display-names";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { SEO_LOCALES } from "next-vibe/core/i18n/core/seo-locales";
import type { SiteLlms } from "next-vibe/core/site/llms";

import { configScopedTranslation } from "@/env/i18n";
import { defaultLlmsLocale, resolveLlmsLocale } from "@/seo/llms/locale";

import { readAiMonth } from "./_components/ai-month.server";
import { FIELD_FACTS, FIELDS } from "./_components/fields";
import { readSiteApps } from "./_components/site-apps.server";
import { appTexts } from "./apps/app-texts";
import { scopedTranslation } from "./i18n";
import { scopedTranslation as industriesTranslation } from "./industries/i18n";
import {
  APPS_PATH,
  formatPrice,
  INDUSTRIES_PATH,
  prices,
  PRICES_PATH,
  TECHNOLOGY_PATH,
} from "./offer";
import { site } from "./site";

function link(label: string, url: string, text?: string): string {
  return text === undefined
    ? `- [${label}](${url})`
    : `- [${label}](${url}): ${text}`;
}

/** The home page once per language, each under its own name. */
function languageLinks(base: string): string[] {
  const languages = new Set(SEO_LOCALES.map(getLanguageFromLocale));
  return [...languages].map((language) => {
    const locale = resolveLlmsLocale(language);
    return link(
      formatLanguageDisplayName(language, locale),
      `${base}/${locale}`,
      `${base}/llms.txt?locale=${locale}`,
    );
  });
}

/** Every word and number comes from where the public pages take theirs. */
export async function buildVibewerkLlms(
  locale: CountryLanguage,
  full: boolean,
): Promise<string> {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const base = configT("websiteUrl").replace(/\/+$/, "");
  const page = (path: string): string =>
    `${base}/${locale}${path ? `/${path}` : ""}`;
  const apps = await readSiteApps(locale);
  const query = locale === defaultLlmsLocale() ? "" : `?locale=${locale}`;

  const offers = (
    [
      ["cloud", prices.ourServerMonthly],
      ["server", prices.yourServerMonthly],
    ] as const
  ).map(
    ([key, monthly]) =>
      `- ${t(`prices.${key}.name`)}: ${formatPrice(locale, monthly)} ${t("prices.perMonthNet")}. ${t("prices.setup")}: ${formatPrice(locale, prices.setup)}. ${t(`prices.${key}.text`)}`,
  );

  const appLines = apps.flatMap((app) => {
    const { question, answer, things } = appTexts(locale, app.key);
    return [
      link(app.name, page(`${APPS_PATH}/${app.slug}`), `${question} ${answer}`),
      ...(full ? things.map(({ title, text }) => `  - ${title}: ${text}`) : []),
    ];
  });

  const fields = FIELDS.map((field) =>
    link(
      industriesT(`items.${field}.name`),
      page(`${INDUSTRIES_PATH}/${FIELD_FACTS[field].slug}`),
      industriesT(`items.${field}.text`),
    ),
  );

  return `${[
    `# ${site.name}`,
    `> ${t("meta.description", { count: apps.length })}`,
    t("hero.text", { count: apps.length }),
    `${t("hero.price")}. ${t("cost.term")}. ${site.mail}`,
    `## ${t("nav.prices")}`,
    [
      ...offers,
      `- ${t("cost.term")}. ${t("prices.details.usage.text", readAiMonth(locale))}`,
    ].join("\n"),
    `## ${t("nav.apps")}`,
    appLines.join("\n"),
    `## ${t("nav.industries")}`,
    fields.join("\n"),
    `## ${site.name}`,
    [
      link(t("nav.home"), page("")),
      link(t("nav.prices"), page(PRICES_PATH)),
      link(t("footer.technology"), page(TECHNOLOGY_PATH)),
      link(t("footer.imprint"), page("imprint")),
      link(t("footer.privacy"), page("privacy")),
      ...(full ? [] : [link("llms-full.txt", `${base}/llms-full.txt${query}`)]),
      link("sitemap.xml", `${base}/sitemap.xml`),
    ].join("\n"),
    languageLinks(base).join("\n"),
  ].join("\n\n")}\n`;
}

export const llmsDocument: SiteLlms = (requestedLocale, variant) =>
  buildVibewerkLlms(resolveLlmsLocale(requestedLocale), variant === "full");
