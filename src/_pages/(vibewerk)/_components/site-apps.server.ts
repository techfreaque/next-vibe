import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { scopedTranslation as launcherTranslation } from "next-vibe/help-tool/shell/i18n";

import { companyOwnerApps } from "@/companies/owner-apps.server";

import { type AppKey, hasAppFacts } from "./app-facts";
import type { SiteApp } from "./site-app";

/** Every app a customer gets, named and sorted as in /tools. */
export async function readSiteApps(
  locale: CountryLanguage,
): Promise<SiteApp[]> {
  const { t } = launcherTranslation.scopedT(locale);
  const apps = await companyOwnerApps(locale);
  return apps.flatMap(({ key, label, icon, group, sections }) =>
    hasAppFacts(key)
      ? [
          {
            key,
            slug: appSlug(key),
            name: label,
            icon,
            group,
            groupName: t(`launcherGroups.${group}`),
            menus: sections.map((section) => ({
              label: section.label,
              entries: section.entries.map(({ title }) => title),
            })),
          },
        ]
      : [],
  );
}

function appSlug(key: AppKey): string {
  return key.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`);
}
