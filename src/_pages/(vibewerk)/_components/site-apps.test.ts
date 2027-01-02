import { getEndpointModule } from "next-vibe/core/installation-modules/catalog";
import { describe, expect, it } from "vitest";

import { companyOwnerApps } from "@/companies/owner-apps.server";
import { site } from "@/env/sites/vibewerk";
import { pathToAliasMap } from "@/generated/endpoints/alias-map";

import { APP_FACTS, hasAppFacts, SCREENS } from "./app-facts";
import { FIELD_FACTS, FIELDS } from "./fields";
import { groupApps } from "./site-app";
import { readSiteApps } from "./site-apps.server";

const paths = Object.entries(pathToAliasMap);

/**
 * Tests run with the files of the main site, whose launcher holds more apps.
 * The chat opens a page and belongs to no module.
 */
function isShown(route: string): boolean {
  const path = paths.find(
    ([key, alias]) => alias === route && key.endsWith("_GET"),
  )?.[0];
  const id = path && getEndpointModule(path.split("_"));
  return !id || id === "core" || (site.shows?.some((shown) => shown === id) ?? false);
}

describe("the apps on the site", () => {
  it.each(["en-US", "de-DE", "pl-PL", "fr-FR", "it-IT", "es-ES", "sk-SK", "pt-BR", "hi-IN", "id-ID"] as const)(
    "are the ones of the /tools launcher without the settings, each in one group (%s)",
    async (locale) => {
      const launcher = (await companyOwnerApps(locale)).filter(
        ({ group, defaultRoute }) =>
          group !== "system" && isShown(defaultRoute),
      );
      const apps = await readSiteApps(locale);
      expect(apps.map(({ name }) => name)).toEqual(
        launcher.map(({ label }) => label),
      );
      expect(
        groupApps(apps)
          .flatMap((group) => group.apps.map(({ key }): string => key))
          .toSorted(),
      ).toEqual(launcher.map(({ key }) => key).toSorted());
    },
  );

  it("name only apps the site has as partners, in a trade and behind a screen", () => {
    const named = [
      ...Object.values(APP_FACTS).flatMap(({ worksWith }) => worksWith),
      ...FIELDS.flatMap((field) => FIELD_FACTS[field].apps),
      ...Object.values(SCREENS),
    ];
    expect(named.filter((key) => !hasAppFacts(key))).toEqual([]);
  });
});
