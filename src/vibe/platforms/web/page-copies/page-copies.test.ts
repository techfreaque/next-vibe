import { afterAll, expect, it } from "bun:test";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { pagesToFill, readKeptRoutes, sitemapPaths } from "./fill-page-copies";
import { PageCopies } from "./page-copies";

type Page = Parameters<PageCopies["set"]>[1];

const root = mkdtempSync(join(tmpdir(), "page-copies-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

let stores = 0;
function open(limits: { maxBytes?: number; maxRenewals?: number } = {}): {
  dir: string;
  copies: PageCopies;
} {
  const dir = join(root, String(stores++));
  return {
    dir,
    copies: new PageCopies({
      dir,
      maxBytes: limits.maxBytes ?? 1_000_000,
      maxRenewals: limits.maxRenewals ?? 2,
    }),
  };
}

function page(html: string): Page {
  return {
    kind: "APP_PAGE" as Page["kind"],
    html,
    rscData: Buffer.from(`flight ${html}`),
    headers: { "x-next-cache-tags": "a,b", "set-cookie": ["a=1", "b=2"] },
    postponed: undefined,
    status: 200,
    segmentData: new Map([
      ["/_tree", Buffer.from("tree")],
      ["/हिन्दी", Buffer.from([0, 255, 7])],
    ]),
  };
}

it("gives a page back exactly as it was stored", async () => {
  const { copies } = open();
  const stored = page("<p>ü हिन्दी</p>");
  await copies.set("/a", stored, { revalidate: 60, expire: undefined }, 1000);
  expect(await copies.get("/a", 2000)).toEqual({
    value: stored,
    lastModified: 1000,
    cacheControl: { revalidate: 60, expire: undefined },
  });
  expect(await copies.get("/b")).toBeNull();
});

it("keeps a page that has neither data nor segments", async () => {
  const { copies } = open();
  const stored = {
    ...page("<p>404</p>"),
    rscData: undefined,
    segmentData: undefined,
    headers: undefined,
    status: 404,
  };
  await copies.set("/a", stored, undefined, 1000);
  expect((await copies.get("/a", 2000))?.value).toEqual(stored);
});

it("drops the page that was unused longest once the folder is full", async () => {
  const { copies: probe, dir } = open();
  await probe.set("/a", page("a"), undefined);
  const size = Bun.file(join(dir, "0.zst")).size;

  const full = open({ maxBytes: size * 2 + 20 });
  await full.copies.set("/a", page("a"), undefined);
  await full.copies.set("/b", page("b"), undefined);
  await full.copies.get("/a");
  await full.copies.set("/c", page("c"), undefined);
  expect(await full.copies.get("/b")).toBeNull();
  expect(await full.copies.get("/a")).not.toBeNull();
  expect(await full.copies.get("/c")).not.toBeNull();
  expect(readdirSync(full.dir)).toHaveLength(2);
});

it("tells only a few requests at a time that their page is old", async () => {
  const { copies } = open({ maxRenewals: 2 });
  const lifetime = { revalidate: 60, expire: undefined };
  for (const key of ["/a", "/b", "/c"]) {
    await copies.set(key, page(key), lifetime, 0);
  }
  const now = 61_000;
  const age = async (key: string, at = now): Promise<number | undefined> =>
    (await copies.get(key, at))?.lastModified;
  expect(await age("/a")).toBe(0);
  expect(await age("/a")).toBe(now);
  expect(await age("/b")).toBe(0);
  expect(await age("/c")).toBe(now);

  await copies.set("/a", page("new"), lifetime, now);
  expect(await age("/c")).toBe(0);

  // The render of /b never came back.
  expect(await age("/b", now + 31_000)).toBe(0);
});

it("renders a page again when its file is gone or broken", async () => {
  const { copies, dir } = open();
  await copies.set("/a", page("a"), undefined);
  writeFileSync(join(dir, "0.zst"), "broken");
  expect(await copies.get("/a")).toBeNull();
  await copies.set("/a", page("a2"), undefined);
  expect((await copies.get("/a"))?.value).toEqual(page("a2"));
});

it("starts empty and leaves nothing behind when it is cleared", async () => {
  const { copies, dir } = open();
  await copies.set("/a", page("a"), undefined);
  copies.clear();
  expect(await copies.get("/a")).toBeNull();
  writeFileSync(join(dir, "old.zst"), "of the last release");
  const next = new PageCopies({ dir, maxBytes: 1, maxRenewals: 1 });
  expect(await next.get("/a")).toBeNull();
  expect(readdirSync(dir)).toEqual([]);
});

it("fills the busiest kept pages of the sitemap first", async () => {
  const distDir = mkdtempSync(join(root, "dist-"));
  writeFileSync(
    join(distDir, "prerender-manifest.json"),
    JSON.stringify({
      routes: { "/_not-found": {} },
      dynamicRoutes: {
        "/[locale]/models/[modelId]": {
          routeRegex: "^/([^/]+?)/models/([^/]+?)(?:/)?$",
        },
        "/[locale]/story": { routeRegex: "^/([^/]+?)/story(?:/)?$" },
      },
    }),
  );
  const listed = sitemapPaths(
    `<loc>https://example.com/en-GLOBAL/story</loc>
     <loc>https://example.com/en-GLOBAL/skills</loc>
     <loc>https://example.com/de-DE/models/a</loc>`,
  );
  expect(
    pagesToFill(
      listed,
      [{ path: "/de-DE/models/a" }, { path: "/de-DE/models/typo" }],
      await readKeptRoutes(distDir),
    ),
  ).toEqual(["/de-DE/models/a", "/en-GLOBAL/story"]);
});

it("reads the parts of a sitemap index with their query", () => {
  expect(
    sitemapPaths(
      "<sitemap><loc>https://example.com/sitemap.xml?type=blog&amp;locale=de-DE</loc></sitemap>",
    ),
  ).toEqual(["/sitemap.xml?type=blog&locale=de-DE"]);
});
