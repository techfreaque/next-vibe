import { describe, expect, it } from "vitest";

import { companyOwnerApps } from "@/companies/owner-apps.server";

import { APP_FACTS, hasAppFacts } from "./app-facts";
import { DAY, FIELD_FACTS, FIELDS } from "./fields";
import { groupApps } from "./site-app";
import { readSiteApps } from "./site-apps.server";

describe("the apps on the site", () => {
  it.each(["en-US", "de-DE"] as const)(
    "are the ones of the /tools launcher without the settings, in its order (%s)",
    async (locale) => {
      const launcher = (await companyOwnerApps(locale)).filter(
        ({ group }) => group !== "system",
      );
      const apps = await readSiteApps(locale);
      expect(apps.map(({ name }) => name)).toEqual(
        launcher.map(({ label }) => label),
      );
      expect(
        groupApps(apps).flatMap((group) => group.apps.map(({ key }) => key)),
      ).toEqual(launcher.map(({ key }) => key));
    },
  );

  it("have no group without pages and no name of a group as its only page", async () => {
    const groups = (await readSiteApps("de-DE")).flatMap(({ name, pages }) =>
      pages.map((group) => ({ ...group, app: name })),
    );
    expect(
      groups.filter(
        ({ app, label, entries }) =>
          entries.length === 0 ||
          (label !== app && entries.every((entry) => entry === label)),
      ),
    ).toEqual([]);
  });

  it("name only apps the site has as partners and in a day at work", () => {
    const named = [
      ...Object.values(APP_FACTS).flatMap(({ worksWith }) => worksWith),
      ...FIELDS.flatMap((field) => [
        ...FIELD_FACTS[field].apps,
        ...DAY.map((part) => FIELD_FACTS[field].day[part]),
      ]),
    ];
    expect(named.filter((key) => !hasAppFacts(key))).toEqual([]);
  });
});
