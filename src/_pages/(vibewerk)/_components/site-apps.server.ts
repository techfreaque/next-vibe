import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import { companyOwnerApps } from "@/companies/owner-apps.server";

import { type AppKey, hasAppFacts } from "./app-facts";
import type { SiteApp } from "./site-app";

/** The receipt of /tools shows a dollar sign, wrong for most visitors. */
const ICONS: Partial<Record<AppKey, IconKey>> = { bills: "inbox" };

/**
 * Every app a customer gets, named and sorted as in /tools. The system group
 * holds the settings: part of every installation, but no reason to buy one.
 */
export async function readSiteApps(
  locale: CountryLanguage,
): Promise<SiteApp[]> {
  const apps = await companyOwnerApps(locale);
  return apps.flatMap(({ key, label, icon, group, sections }) =>
    group !== "system" && hasAppFacts(key)
      ? [
          {
            key,
            slug: appSlug(key),
            name: label,
            icon: ICONS[key] ?? icon,
            menus: sections.map((section) => section.label),
          },
        ]
      : [],
  );
}

function appSlug(key: AppKey): string {
  return key.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`);
}
