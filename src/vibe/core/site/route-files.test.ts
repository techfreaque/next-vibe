import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, expect, test } from "bun:test";

import { SITE_ENV_KEY } from "../../env/site";
import type { SiteImages } from "./define-site";
import { siteIdentity } from "./generator";
import { appImportPath, siteRouteFiles } from "./route-files";
import { siteConfigProblem } from "./site-config";

const cwd = process.cwd();
const activeSite = process.env[SITE_ENV_KEY];
let project = "";

const images = {
  share: "/mark.svg",
  mark: "/mark.svg",
  icon: "/mark.svg",
  iconFallback: "/mark.svg",
  touchIcon: "/mark.svg",
  app192: "/mark.svg",
  app512: "/mark.svg",
  maskable192: "/mark.svg",
  maskable512: "/mark.svg",
} satisfies SiteImages;
const look = { images, color: "#123456" } as const;

function write(path: string, source: string): void {
  const file = join(project, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, source);
}

function configure(
  id: string,
  pages: string[],
  api: string[] = [],
  mail: string | undefined = `hi@${id}.dev`,
): void {
  write(
    `src/env/sites/${id}.ts`,
    `export const site = ${JSON.stringify({ name: id, domain: id, mail, ...look, pages, api })};\n`,
  );
}

function page(path: string): void {
  write(
    `src/_pages/${path}/page.tsx`,
    "export default function Page() { return null; }\n",
  );
}

beforeEach(() => {
  project = mkdtempSync(join(tmpdir(), "vibe-site-"));
  process.chdir(project);
  process.env[SITE_ENV_KEY] = "one";
  write("public/mark.svg", "<svg/>");
  page("(one)");
  page("(one)/help");
  page("(two)");
  page("[...notFound]");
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
  return siteRouteFiles("page.tsx").files.map(({ dir, file }) => [
    dir,
    appImportPath(file),
  ]);
}

test("a site has its own files and the shell, nothing of another site", () => {
  expect(routes()).toEqual([
    [".", "@/_pages/(one)/page"],
    ["[...notFound]", "@/_pages/[...notFound]/page"],
    ["help", "@/_pages/(one)/help/page"],
  ]);
  process.env[SITE_ENV_KEY] = "two";
  expect(routes()).toEqual([
    [".", "@/_pages/(two)/page"],
    ["[...notFound]", "@/_pages/[...notFound]/page"],
  ]);
  page("(two)/[...notFound]");
  expect(siteRouteFiles("page.tsx").errors).toEqual([]);
  expect(routes()).toContainEqual([
    "[...notFound]",
    "@/_pages/(two)/[...notFound]/page",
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
  page("(three)");
  configure("three", ["(three)", "(gone)"]);
  expect(siteConfigProblem()).toContain("do not exist: (gone)");
});

test("a config without an address people can write to is refused", () => {
  for (const mail of ["", "me", "me@site.test", "hi@example.com"]) {
    configure("one", ["(one)"], [], mail);
    expect(siteConfigProblem()).toContain("needs `mail`");
  }
  write(
    "src/env/sites/one.ts",
    'export const site = { name: "one", domain: "one", pages: ["(one)"], api: [] };\n',
  );
  expect(siteConfigProblem()).toContain("Found: nothing");
});

test("a site shows its own pictures and languages, never those of another", () => {
  write(
    "src/env/sites/one.ts",
    'export const site = { name: "one", domain: "one", mail: "hi@one.dev", pages: ["(one)"], api: [] };\n',
  );
  expect(siteConfigProblem()).toContain("needs `images` and `color`");
  write(
    "src/env/sites/one.ts",
    `export const site = ${JSON.stringify({ name: "one", domain: "one", mail: "hi@one.dev", color: look.color, images: { ...images, share: "/gone.jpg" }, languages: ["de"], pages: ["(one)"], api: [] })};\n`,
  );
  expect(siteConfigProblem()).toContain("public/gone.jpg");
  expect(siteIdentity()?.languages).toEqual(["de"]);
});

test("a site has the pages of the folders it lists, and its own one wins", () => {
  page("(shop)/plans");
  page("(shop)/user/(account)/orders");
  page("(docs)/manual");
  expect(routes().map(([dir]) => dir)).toEqual([".", "[...notFound]", "help"]);
  configure("one", ["(shop)", "(one)"]);
  expect(routes().map(([dir]) => dir)).toEqual([
    ".",
    "[...notFound]",
    "help",
    "plans",
    "user/(account)/orders",
  ]);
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

test("a logo must exist, and its files feed the generator", () => {
  write(
    "src/env/sites/one.ts",
    `export const site = ${JSON.stringify({ name: "One", domain: "one", mail: "hi@one.dev", ...look, logo: { light: "/a.svg", dark: "/b.svg" }, pages: ["(one)"], api: [] })};\n`,
  );
  write("public/a.svg", "<svg/>");
  expect(siteConfigProblem()).toContain("public/b.svg");
  write("public/b.svg", "<svg/>");
  expect(siteConfigProblem()).toBeUndefined();
  expect(siteIdentity()).toEqual({
    id: "one",
    name: "One",
    domain: "one",
    mail: "hi@one.dev",
    ...look,
    logo: {
      light: { src: "/a.svg", inline: "data:image/svg+xml;base64,PHN2Zy8+" },
      dark: { src: "/b.svg", inline: "data:image/svg+xml;base64,PHN2Zy8+" },
    },
  });
  process.env[SITE_ENV_KEY] = "two";
  expect(siteIdentity()).toEqual({ id: "two", name: "two", domain: "two", mail: "hi@two.dev", ...look });
});

test("a site can send from another address than it is written to", () => {
  const config = (sender: string): void =>
    write(
      "src/env/sites/one.ts",
      `export const site = ${JSON.stringify({ name: "One", domain: "one", mail: "hi@one.dev", sender, ...look, pages: ["(one)"], api: [] })};\n`,
    );
  page("(one)");
  config("nobody");
  expect(siteConfigProblem()).toContain("nobody");
  config("hi@old.dev");
  expect(siteIdentity()).toMatchObject({
    mail: "hi@one.dev",
    sender: "hi@old.dev",
  });
});

test("only the site that sells it offers our cloud", async () => {
  process.chdir(cwd);
  const { site } = await import("../../../env/sites/unbottled");
  expect(site.api).not.toContain("vibewerkCloud");
});
