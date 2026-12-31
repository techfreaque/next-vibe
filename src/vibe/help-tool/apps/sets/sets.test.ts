import { describe, expect, test } from "bun:test";

import { CATEGORY_REGISTRY } from "@/generated/categories/registry";

import { resolveEndpoint } from "../../../unified-ui/hooks/resolve-endpoint";
import {
  appSets,
  appsOfSets,
  closestSet,
  findSets,
  parseSetIds,
  usefulSets,
} from "./index";

const everyApp = CATEGORY_REGISTRY.flatMap(({ key, launcher, mergeInto }) =>
  launcher && !mergeInto ? [key] : [],
);

const found = (text: string, locale: "en-US" | "de-DE" | "pl-PL"): string[] =>
  findSets(appSets, text, locale).map(({ id }) => id);

describe("ready sets of apps", () => {
  for (const set of appSets) {
    test(`${set.id} names apps of the start page and a tool that opens`, async () => {
      if (set.apps !== "all") {
        expect(set.apps.filter((app) => !everyApp.includes(app))).toEqual([]);
      }
      if ("firstTool" in set) {
        expect(await resolveEndpoint(set.firstTool)).not.toBeNull();
      }
    });
  }

  test("sets add up, and an app the viewer lacks is left out", () => {
    const available = everyApp.filter((app) => app !== "tax");
    const apps = appsOfSets(["shop", "privateAi"], available);
    expect(apps).toContain("pos");
    expect(apps).toContain("documents");
    expect(apps).not.toContain("tax");
    expect(new Set(apps).size).toBe(apps.length);
  });

  test("somebody who can open few apps sees no set that would be empty", () => {
    expect(usefulSets(["aiChat", "skills", "support"]).map(({ id }) => id)).toEqual(
      ["privateAi", "developer"],
    );
    expect(usefulSets(everyApp)).toHaveLength(appSets.length);
  });

  test("the end offers the first thing of the set that was taken", () => {
    for (const set of appSets) {
      if (set.apps !== "all") {
        expect(closestSet(set.apps)?.id).toBe(set.id);
      }
    }
    expect(closestSet(["projects"])).toBeUndefined();
  });

  test("own words find the set, and an address only names known ones", () => {
    expect(found("I have a bakery with two shops", "en-US")[0]).toBe("shop");
    expect(found("Bäckerei mit zwei Filialen", "de-DE")).toEqual(["shop"]);
    expect(found("wystawiam faktury klientom", "pl-PL")[0]).toBe("freelancer");
    expect(found("Gemeinde", "de-DE")[0]).toBe("townHall");
    expect(found("xyzzy", "en-US")).toEqual([]);
    expect(parseSetIds("club,unknown,shop")).toEqual(["shop", "club"]);
  });
});
