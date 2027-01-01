import "server-only";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { SitemapPages } from "next-vibe/core/site/sitemap-pages";

import { FIELD_FACTS, FIELDS } from "./_components/fields";
import { readSiteApps } from "./_components/site-apps.server";
import {
  APPS_PATH,
  INDUSTRIES_PATH,
  PRICES_PATH,
  TECHNOLOGY_PATH,
} from "./offer";

/** The public pages. Order, sign-in and account are for customers only. */
export const sitemapPages: SitemapPages = async () => {
  const apps = await readSiteApps(defaultLocale);
  return [
    "",
    `/${APPS_PATH}`,
    ...apps.map(({ slug }) => `/${APPS_PATH}/${slug}`),
    `/${INDUSTRIES_PATH}`,
    ...FIELDS.map((field) => `/${INDUSTRIES_PATH}/${FIELD_FACTS[field].slug}`),
    `/${PRICES_PATH}`,
    `/${TECHNOLOGY_PATH}`,
    "/imprint",
    "/privacy",
  ];
};
