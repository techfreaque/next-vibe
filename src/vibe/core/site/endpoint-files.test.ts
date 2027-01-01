import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, expect, test } from "bun:test";

import { SITE_ENV_KEY } from "../../env/site";
import { findFilesRecursively } from "../generators/shared/utils";
import {
  endpointModuleProblem,
  findSiteFiles,
  isOnSite,
} from "./endpoint-files";
import { siteConfigProblem, siteIds } from "./site-config";

const root = process.cwd();
const activeSite = process.env[SITE_ENV_KEY];
afterEach(() => {
  if (activeSite === undefined) {
    delete process.env[SITE_ENV_KEY];
  } else {
    process.env[SITE_ENV_KEY] = activeSite;
  }
});

test("a site builds the endpoints of the core and of the modules it lists", () => {
  const assets = join(root, "src/assets/[assetId]/commission/definition.ts");
  const login = join(root, "src/user/public/login/definition.ts");
  const browser = join(root, "src/vibe/agent/tools/browser/click/route.ts");
  process.env[SITE_ENV_KEY] = "unbottled";
  expect([assets, login, browser].map(isOnSite)).toEqual([true, true, true]);
  process.env[SITE_ENV_KEY] = "vibewerk";
  expect([assets, login, browser].map(isOnSite)).toEqual([false, true, false]);
});

test("every endpoint belongs to a module or the core", () => {
  process.env[SITE_ENV_KEY] = "unbottled";
  expect(endpointModuleProblem(findSiteFiles("definition.ts"))).toBeUndefined();
  expect(
    endpointModuleProblem([join(root, "src/unknown-area/list/definition.ts")]),
  ).toContain("src/unknown-area/list/definition.ts");
});

test("every site of this checkout can be built", () => {
  for (const id of siteIds()) {
    process.env[SITE_ENV_KEY] = id;
    expect([id, siteConfigProblem()]).toEqual([id, undefined]);
  }
});

test("only the generators and checks read a site config, running code uses what they wrote", () => {
  // The pages of a site may name their own site, never another one.
  const ownSite = new Set(
    siteIds().map((id) => join(root, `src/_pages/(${id})/site.ts`)),
  );
  const readers = findFilesRecursively(join(root, "src"), (name) =>
    /\.tsx?$/.test(name),
  )
    .filter((file) => !ownSite.has(file))
    .filter((file) =>
      /from\s+["'](?:@\/env\/sites\/|[./]+env\/sites\/)/.test(
        readFileSync(file, "utf8"),
      ),
    )
    .map((file) => file.slice(root.length + 1));
  expect(readers).toEqual([]);
  expect(readdirSync(join(root, "src/env/sites")).length).toBe(
    siteIds().length,
  );
});
