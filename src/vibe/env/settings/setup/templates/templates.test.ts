import { describe, expect, test } from "bun:test";
import { resolveEndpoint } from "next-vibe/unified-ui/hooks/resolve-endpoint";

import {
  enableModuleRequirements,
  getEndpointModule,
  installationModuleIds,
} from "../../../../core/installation-modules/catalog";
import {
  closestTemplate,
  findTemplates,
  setupTemplates,
  templateModules,
  toggleTemplate,
} from "./index";

const names = (text: string, locale: "en-US" | "de-DE" | "pl-PL"): string[] =>
  findTemplates(text, locale).templates.map(({ id }) => id);

describe("setup templates", () => {
  for (const template of setupTemplates) {
    test(`${template.id} ticks a complete choice and its first tool is part of it`, async () => {
      const modules = templateModules([template], installationModuleIds);
      expect(enableModuleRequirements(modules)).toEqual(modules);
      if (template.firstTool) {
        const endpoint = await resolveEndpoint(template.firstTool);
        const owner = endpoint && getEndpointModule(endpoint.path);
        expect(["core", ...modules]).toContain(owner ?? "missing");
      }
    });
  }

  test("two templates add up, and a module the site lacks is left out", () => {
    const [privateAi, , shop] = setupTemplates;
    expect(
      templateModules(
        [privateAi, shop],
        installationModuleIds.filter((id) => id !== "accounting"),
      ),
    ).toEqual([
      "purchasing",
      "bank",
      "stock",
      "pointOfSale",
      "documents",
      "ai",
    ]);
  });

  test("no template ticks admin tools or what we sell ourselves", () => {
    const ticked = templateModules(setupTemplates, installationModuleIds);
    for (const id of [
      "browser",
      "desktop",
      "creditSales",
      "vibewerkCloud",
    ] as const) {
      expect(ticked).not.toContain(id);
    }
    expect(ticked).toHaveLength(installationModuleIds.length - 4);
  });

  test("templates add up, but empty stands alone", () => {
    expect(toggleTemplate(["shop"], "privateAi")).toEqual([
      "shop",
      "privateAi",
    ]);
    expect(toggleTemplate(["shop", "privateAi"], "empty")).toEqual(["empty"]);
    expect(toggleTemplate(["empty"], "shop")).toEqual(["shop"]);
    expect(toggleTemplate(["shop"], "shop")).toEqual([]);
  });

  test("the end offers the first thing of what is switched on", () => {
    for (const template of setupTemplates) {
      if (template.modules !== "all") {
        expect(
          closestTemplate(templateModules([template], installationModuleIds)),
        ).toEqual(template);
      }
    }
    expect(closestTemplate(["projects"]).id).toBe("empty");
  });

  test("own words find the closest template", () => {
    expect(names("I have a bakery with two shops", "en-US")[0]).toBe("shop");
    expect(names("Ich habe eine Bäckerei mit zwei Filialen", "de-DE")).toEqual([
      "shop",
    ]);
    expect(names("wystawiam faktury klientom", "pl-PL")[0]).toBe("freelancer");
  });

  test("no match and an empty field show every template", () => {
    for (const text of ["", "xyzzy"]) {
      expect(findTemplates(text, "en-US")).toEqual({
        templates: setupTemplates,
        matched: false,
      });
    }
  });
});
