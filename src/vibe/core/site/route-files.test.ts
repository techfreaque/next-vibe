import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { SITE_ENV_KEY } from "../../env/site";

import {
  appImportPath,
  followReexport,
  outsideSiteTest,
  pathsOutsideSite,
  siteRouteFiles,
  unusedSharedPages,
} from "./route-files";
import { siteConfigProblem } from "./site-config";

const cwd = process.cwd();
const activeSite = process.env[SITE_ENV_KEY];
let project = "";

function write(path: string, source: string): string {
  const file = join(project, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, source);
  return file;
}

function passOn(target: string): string {
  return `export { default } from "${target}";\nexport * from "${target}";\n`;
}

function configure(id: string, pages: string[], api: string[] = []): void {
  write(`src/env/sites/${id}.ts`, `export const site = ${JSON.stringify({ name: id, domain: id, pages, api })};\n`);
}

function page(path: string): void {
  write(`src/_pages/${path}/page.tsx`, "export default function Page() { return null; }\n");
}

beforeEach(() => {
  project = mkdtempSync(join(tmpdir(), "vibe-site-"));
  process.chdir(project);
  process.env[SITE_ENV_KEY] = "one";
  write("src/_pages/help/page.tsx", "export default function Help() { return null; }\n");
  write("src/_pages/new/page.tsx", "export default function New() { return null; }\n");
  write("src/_pages/(one)/page.tsx", "export default function Home() { return null; }\n");
  write("src/_pages/(one)/help/page.tsx", passOn("@/_pages/help/page"));
  write("src/_pages/(two)/page.tsx", passOn("../(one)/page"));
  configure("one", ["(one)"]);
  configure("two", ["(two)"]);
});

afterEach(() => {
  process.chdir(cwd);
  if (activeSite === undefined) {
    delete process.env[SITE_ENV_KEY];
  } else {
    process.env[SITE_ENV_KEY] = activeSite;
  }
  rmSync(project, { recursive: true, force: true });
});

function routes(): string[][] {
  return siteRouteFiles("page.tsx").files.map(({ dir, file }) => [dir, appImportPath(file)]);
}

test("a site has its own files and the shared pages it passes on, nothing else", () => {
  expect(routes()).toEqual([
    [".", "@/_pages/(one)/page"],
    ["help", "@/_pages/help/page"],
  ]);
  expect(unusedSharedPages()).toEqual(["new"]);
  process.env[SITE_ENV_KEY] = "two";
  expect(routes()).toEqual([[".", "@/_pages/(one)/page"]]);
});

test("a file with anything of its own is not followed", () => {
  const own = write(
    "src/_pages/(one)/own/page.tsx",
    `${passOn("@/_pages/help/page")}export const dynamic = "force-static";\n`,
  );
  expect(followReexport(own)).toBe(own);
  const commented = write("src/_pages/(one)/c/page.tsx", `// Why it is here.\n${passOn("@/_pages/help/page")}`);
  expect(followReexport(commented)).toBe(join(process.cwd(), "src/_pages/help/page.tsx"));
});

test("a page that is gone is an error and no missing route", () => {
  write("src/_pages/(one)/old/page.tsx", passOn("@/_pages/old/page"));
  expect(siteRouteFiles("page.tsx").errors).toEqual([
    "src/_pages/(one)/old/page.tsx: the page it passes on does not exist",
  ]);
});

test("a config that cannot be built says what is missing", () => {
  expect(siteConfigProblem()).toBeUndefined();
  configure("one", ["(one)"], ["pointOfSale"]);
  expect(siteConfigProblem()).toContain("pointOfSale needs the module stock");
  configure("one", ["(one)", "(shop)"], ["creditSales"]);
  expect(siteConfigProblem()).toContain("(shop) needs the module marketing");
  configure("one", ["(shop)"]);
  expect(siteConfigProblem()).toContain("its own page folder (one)");
  process.env[SITE_ENV_KEY] = "three";
  expect(siteConfigProblem()).toContain("one of: one, two");
  configure("three", ["(three)"]);
  expect(siteConfigProblem()).toContain("no start page");
});

test("a site has the pages of the folders it lists, and its own one wins", () => {
  page("(shop)/plans");
  page("(shop)/user/(account)/orders");
  page("(docs)/manual");
  expect(routes().map(([dir]) => dir)).toEqual([".", "help"]);
  configure("one", ["(shop)", "(one)"]);
  expect(routes().map(([dir]) => dir)).toEqual([".", "help", "plans", "user/(account)/orders"]);
  page("(one)/plans");
  page("(one)/user/orders");
  expect(siteRouteFiles("page.tsx").errors).toEqual([]);
  expect(routes()).toContainEqual(["plans", "@/_pages/(one)/plans/page"]);
  expect(routes().map(([dir]) => dir)).toContain("user/orders");
  expect(routes().map(([dir]) => dir)).not.toContain("user/(account)/orders");
});

test("one address in two module folders names both files", () => {
  page("(shop)/plans");
  page("(docs)/(guides)/plans");
  configure("one", ["(one)", "(shop)", "(docs)"]);
  expect(siteRouteFiles("page.tsx").errors).toEqual([
    "/plans is both in src/_pages/(shop)/plans/page.tsx and in src/_pages/(docs)/(guides)/plans/page.tsx",
  ]);
});

test("folders a site leaves out are outside, helpers and parents of used pages are not", () => {
  write("src/_pages/_components/logo.tsx", "export {};\n");
  page("(shop)/plans");
  page("(shop)/cart");
  expect(pathsOutsideSite()).toEqual(["src/_pages/(shop)", "src/_pages/(two)", "src/_pages/new"]);
  configure("one", ["(one)", "(shop)"], ["creditSales", "marketing"]);
  page("(one)/plans");
  expect(pathsOutsideSite()).toEqual(["src/_pages/(shop)/plans", "src/_pages/(two)", "src/_pages/new"]);
  const isOutside = outsideSiteTest();
  expect(isOutside("src/_pages/new/page.test.ts")).toBe(true);
  expect(isOutside("src/_pages/newer/page.tsx")).toBe(false);
});
