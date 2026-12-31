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
  siteFolderProblem,
  siteRouteFiles,
  unusedSharedPages,
} from "./route-files";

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

beforeEach(() => {
  project = mkdtempSync(join(tmpdir(), "vibe-site-"));
  process.chdir(project);
  process.env[SITE_ENV_KEY] = "one";
  write("src/_pages/help/page.tsx", "export default function Help() { return null; }\n");
  write("src/_pages/new/page.tsx", "export default function New() { return null; }\n");
  write("src/_pages/(one)/page.tsx", "export default function Home() { return null; }\n");
  write("src/_pages/(one)/help/page.tsx", passOn("@/_pages/help/page"));
  write("src/_pages/(two)/page.tsx", passOn("../(one)/page"));
  write("src/_pages/(one)/site.ts", "");
  write("src/_pages/(two)/site.ts", "");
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
    ["help", "@/_pages/help/page"],
    [".", "@/_pages/(one)/page"],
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

test("an unknown site names the ones that exist", () => {
  expect(siteFolderProblem()).toBeUndefined();
  process.env[SITE_ENV_KEY] = "three";
  expect(siteFolderProblem()).toContain("one of: one, two");
  // A group without a site.ts holds shared pages.
  write("src/_pages/(three)/page.tsx", "export default function Shared() { return null; }\n");
  expect(siteFolderProblem()).toContain("(three) has no site.ts");
});

test("other sites and unused pages are outside, helpers and parents of used pages are not", () => {
  write("src/_pages/_components/logo.tsx", "export {};\n");
  write("src/_pages/(shop)/plans/page.tsx", "export default function Plans() { return null; }\n");
  write("src/_pages/(shop)/plans/[id]/page.tsx", "export default function Plan() { return null; }\n");
  write("src/_pages/(shop)/cart/page.tsx", "export default function Cart() { return null; }\n");
  expect(pathsOutsideSite()).toEqual(["src/_pages/(shop)", "src/_pages/(two)", "src/_pages/new"]);
  write("src/_pages/(one)/plans/[id]/page.tsx", passOn("@/_pages/(shop)/plans/[id]/page"));
  expect(pathsOutsideSite()).toEqual([
    "src/_pages/(shop)/cart",
    "src/_pages/(shop)/plans/page.tsx",
    "src/_pages/(two)",
    "src/_pages/new",
  ]);
  const isOutside = outsideSiteTest();
  expect(isOutside("src/_pages/new/page.test.ts")).toBe(true);
  expect(isOutside("src/_pages/newer/page.tsx")).toBe(false);
});
