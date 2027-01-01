import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { scopedTranslation as launcherTranslation } from "next-vibe/help-tool/shell/i18n";

import { companyOwnerApps } from "@/companies/owner-apps.server";

import { type AppKey, hasAppFacts } from "./app-facts";
import type { SiteApp } from "./site-app";

/**
 * Every app a customer gets, named and sorted as in /tools. The system group
 * holds the settings: part of every installation, but no reason to buy one.
 */
export async function readSiteApps(
  locale: CountryLanguage,
): Promise<SiteApp[]> {
  const { t } = launcherTranslation.scopedT(locale);
  const apps = await companyOwnerApps(locale);
  return apps.flatMap(({ key, label, icon, group, sections }) =>
    group !== "system" && hasAppFacts(key)
      ? [
          {
            key,
            slug: appSlug(key),
            name: label,
            icon,
            group,
            groupName: t(`launcherGroups.${group}`),
            menus: sections.map((section) => section.label),
            pages: pagesOf(label, sections),
          },
        ]
      : [],
  );
}

/** Menus every app may have. Without more than one page they say nothing. */
const GENERAL_MENUS: readonly string[] = ["appMenuOverview", "appMenuSettings"];

/**
 * A menu with a single page is that page: those stand together under the name
 * of the app, so no heading is left with nothing below it.
 */
function pagesOf(
  appName: string,
  sections: Awaited<ReturnType<typeof companyOwnerApps>>[number]["sections"],
): SiteApp["pages"] {
  const menus = sections.map(({ id, label, entries }) => ({
    id,
    label,
    entries: entries.map(({ title }) => title),
  }));
  const isPage = ({ label, entries }: (typeof menus)[number]): boolean =>
    entries.every((entry) => entry === label);
  const single = menus
    .filter((menu) => isPage(menu) && !GENERAL_MENUS.includes(menu.id))
    .map(({ label }) => label);
  return [
    ...(single.length > 0 ? [{ label: appName, entries: single }] : []),
    ...menus
      .filter((menu) => !isPage(menu))
      .map(({ label, entries }) => ({ label, entries })),
  ];
}

function appSlug(key: AppKey): string {
  return key.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`);
}
