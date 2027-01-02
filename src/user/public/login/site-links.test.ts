import { afterAll, describe, expect, test } from "bun:test";
import { appHomePath } from "next-vibe/core/site/app-home";
import { sitePagePatterns } from "next-vibe/core/site/generator";
import { hasPage } from "next-vibe/core/site/has-page";
import { siteIds } from "next-vibe/core/site/site-config";
import { SITE_ENV_KEY } from "next-vibe/env/site";

import { accountStartPath, signedInPath } from "./account-start";

const activeSite = process.env[SITE_ENV_KEY];

afterAll(() => {
  if (activeSite === undefined) {
    delete process.env[SITE_ENV_KEY];
  } else {
    process.env[SITE_ENV_KEY] = activeSite;
  }
});

function pagesOf(site: string): string[] {
  process.env[SITE_ENV_KEY] = site;
  return sitePagePatterns();
}

/** Shared code a visitor of every site with accounts can reach. */
const SHARED = [
  ...new Bun.Glob("src/{_pages,user,notifications,contact}/**/*.tsx").scanSync("."),
].filter(
  (file) =>
    !file.endsWith(".test.tsx") &&
    (!file.startsWith("src/_pages/(") ||
      file.startsWith("src/_pages/(account)/")),
);
const LOCALE_LINK = /(?<!\/api)\/\$\{locale\}(\/[a-z][\w/-]*)/g;

describe.each(siteIds())("%s", (site) => {
  const pages = pagesOf(site);
  const onSite = (path: string): boolean => hasPage(path, pages);

  test("every way on after a step of the account leads to a page", () => {
    for (const path of [
      signedInPath(onSite),
      accountStartPath(onSite),
      appHomePath(onSite),
      "/user/login",
      "/user/reset-password",
    ]) {
      expect([path, onSite(path)]).toEqual([path, true]);
    }
  });

  test("shared screens ask before they link to a page the site lacks", async () => {
    const dead: string[] = [];
    expect(SHARED.length).toBeGreaterThan(50);
    for (const file of SHARED) {
      const source = await Bun.file(file).text();
      const isSignUp = file.includes("/signup/") && !onSite("/user/signup");
      if (isSignUp || /\bhasPage\(/.test(source)) {
        continue;
      }
      for (const [, path = ""] of source.matchAll(LOCALE_LINK)) {
        if (!onSite(path.replace(/\/$/, ""))) {
          dead.push(`${file}: ${path}`);
        }
      }
    }
    expect(dead).toEqual([]);
  });
});

test("a signed-in person never lands on a page only another site has", () => {
  const site = (...pages: string[]) => (path: string) => hasPage(path, pages);
  expect(signedInPath(site("/", "/threads", "/user/settings"))).toBe("");
  expect(signedInPath(site("/", "/start", "/user/settings"))).toBe("/start");
  expect(signedInPath(site("/", "/user/settings"))).toBe("/user/settings");
  expect(signedInPath(site("/"))).toBe("");
});
