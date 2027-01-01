import { afterAll, expect, it } from "bun:test";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { pagesToFill, readKeptRoutes, sitemapPaths } from "./fill-page-copies";
import { PageCopies } from "./page-copies";

type Page = Parameters<PageCopies["set"]>[1];

const root = mkdtempSync(join(tmpdir(), "page-copies-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

let stores = 0;
function open(limits: { maxBytes?: number; maxRenewals?: number } = {}): {
  home: string;
  dir: string;
  copies: PageCopies;
  failures: string[];
} {
  const home = join(root, String(stores++));
  const failures: string[] = [];
  return {
    home,
    dir: join(home, String(process.pid)),
    failures,
    copies: new PageCopies({
      root: home,
      maxBytes: limits.maxBytes ?? 1_000_000,
      maxRenewals: limits.maxRenewals ?? 2,
      onWriteFailed: (error) => failures.push(error.message),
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

it("never shows a page from a file with one wrong byte or a missing end", async () => {
  const long = page(Array.from({ length: 4000 }, (_, i) => i * 7919).join(" "));
  const shownFrom = async (
    damage: (good: Buffer) => Buffer,
  ): Promise<Page | undefined> => {
    const { copies, dir } = open();
    await copies.set("/a", long, undefined);
    const file = join(dir, "0.zst");
    writeFileSync(file, damage(readFileSync(file)));
    const shown = (await copies.get("/a"))?.value;
    return shown?.kind === long.kind ? shown : undefined;
  };
  expect(await shownFrom((good) => good)).toEqual(long);
  for (const part of [0, 0.01, 0.2, 0.5, 0.8, 0.999]) {
    const broken = await shownFrom((good) => {
      const at = Math.floor(good.length * part);
      good.writeUInt8(good.readUInt8(at) ^ 1, at);
      return good;
    });
    expect(broken).toBeUndefined();
    const cut = await shownFrom((good) =>
      good.subarray(0, Math.floor(good.length * part)),
    );
    expect(cut).toBeUndefined();
  }
});

it("keeps the old page and reports once when no file can be written", async () => {
  const { copies, dir, failures } = open();
  await copies.set("/a", page("old"), undefined, 0);
  const old = readFileSync(join(dir, "0.zst"));
  rmSync(dir, { recursive: true });
  await copies.set("/a", page("new"), undefined, 1000);
  await copies.set("/b", page("b"), undefined, 2000);
  expect(failures).toHaveLength(1);
  expect(failures[0]).toContain("ENOENT");
  mkdirSync(dir);
  writeFileSync(join(dir, "0.zst"), old);
  expect((await copies.get("/a"))?.value).toEqual(page("old"));
  expect(await copies.get("/b")).toBeNull();
  await copies.set("/b", page("b"), undefined, 3000);
  expect((await copies.get("/b"))?.value).toEqual(page("b"));
});

it("leaves no files when it is cleared, nor those of a process that ended", async () => {
  const { copies, dir, home } = open();
  await copies.set("/a", page("a"), undefined);
  copies.clear();
  expect(await copies.get("/a")).toBeNull();

  const ended = Bun.spawnSync(["true"]).pid;
  const running = String(process.ppid);
  for (const owner of [String(ended), running, String(process.pid)]) {
    mkdirSync(join(home, owner), { recursive: true });
    writeFileSync(join(home, owner, "0.zst"), "of another renderer");
  }
  const next = new PageCopies({
    root: home,
    maxBytes: 1,
    maxRenewals: 1,
    onWriteFailed: () => undefined,
  });
  expect(await next.get("/a")).toBeNull();
  expect(readdirSync(dir)).toEqual([]);
  expect(readdirSync(home).toSorted()).toEqual(
    [running, String(process.pid)].toSorted(),
  );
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
