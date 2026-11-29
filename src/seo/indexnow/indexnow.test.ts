import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { INDEXNOW_KEY, INDEXNOW_KEY_PATH } from "./constants";
import {
  chunk,
  expandPathsToSeoUrls,
  fingerprintUrl,
  fingerprintUrls,
  parseFingerprints,
  pendingUrls,
  prioritizePendingUrls,
  serializeFingerprints,
} from "./diff";
import { checkIndexNowKey } from "./key-check";
import { submitIndexNowUrls } from "./notify";

const urls = [
  { url: "https://unbottled.ai/en-US/story", lastmod: null },
  { url: "https://unbottled.ai/de-DE/story", lastmod: null },
  { url: "https://unbottled.ai/en-US/story/blog/a", lastmod: "2026-11-20" },
];

describe("IndexNow key file", () => {
  it("public/<key>.txt holds exactly the key", () => {
    expect(INDEXNOW_KEY).toMatch(/^[a-f0-9]{32}$/);
    const file = join(process.cwd(), "public", `${INDEXNOW_KEY}.txt`);
    expect(readFileSync(file, "utf8").trim()).toBe(INDEXNOW_KEY);
  });
});

describe("IndexNow diff", () => {
  it("submits everything the first time", () => {
    expect(pendingUrls(urls, new Set(), false)).toHaveLength(3);
  });

  it("skips URLs already submitted and is stable across a round trip", () => {
    const stored = serializeFingerprints(urls.map(fingerprintUrl));
    expect(pendingUrls(urls, parseFingerprints(stored), false)).toHaveLength(
      0,
    );
  });

  it("resubmits a URL whose lastmod changed", () => {
    const stored = new Set(urls.map(fingerprintUrl));
    const changed = urls.map((entry, index) =>
      index === 2 ? { ...entry, lastmod: "2026-11-25" } : entry,
    );
    expect(pendingUrls(changed, stored, false).map(({ url }) => url)).toEqual([
      "https://unbottled.ai/en-US/story/blog/a",
    ]);
  });

  it("force resubmits all", () => {
    expect(
      pendingUrls(urls, new Set(urls.map(fingerprintUrl)), true),
    ).toHaveLength(3);
  });

  it("treats malformed state as empty", () => {
    expect(parseFingerprints("not json").size).toBe(0);
    expect(parseFingerprints('{"a":1}').size).toBe(0);
    expect(parseFingerprints(null).size).toBe(0);
  });

  it("batches at the protocol limit", () => {
    const items = Array.from({ length: 25_001 }, (_, index) => index);
    expect(chunk(items, 10_000).map((batch) => batch.length)).toEqual([
      10_000, 10_000, 5001,
    ]);
  });
});

describe("IndexNow fingerprint slicing", () => {
  const many = Array.from({ length: 1234 }, (_, index) => ({
    url: `https://unbottled.ai/en-US/page-${index}`,
    lastmod: index % 3 === 0 ? "2026-11-25" : null,
  }));

  it("matches the synchronous fingerprints in order", async () => {
    expect(await fingerprintUrls(many, 250)).toEqual(many.map(fingerprintUrl));
  });

  it("yields to the event loop between slices", async () => {
    let ticks = 0;
    const timer = setInterval(() => {
      ticks++;
    }, 0);
    const yielded = await new Promise<boolean>((resolve) => {
      setImmediate(() => {
        ticks = 0;
        void fingerprintUrls(many, 50).then(() => resolve(ticks > 0));
      });
    });
    clearInterval(timer);
    expect(yielded).toBe(true);
  });

  it("reuses precomputed fingerprints in pendingUrls", async () => {
    const fingerprints = await fingerprintUrls(urls, 2);
    const submitted = new Set([fingerprints[0] ?? ""]);
    expect(pendingUrls(urls, submitted, false, fingerprints)).toEqual(
      pendingUrls(urls, submitted, false),
    );
  });
});

describe("IndexNow key preflight", () => {
  function serve(
    handler: (request: Request) => Response,
  ): ReturnType<typeof Bun.serve> {
    return Bun.serve({ port: 0, fetch: handler });
  }

  it("passes when the key file answers 200 with the key", async () => {
    const server = serve((request) =>
      new URL(request.url).pathname === INDEXNOW_KEY_PATH
        ? new Response(`${INDEXNOW_KEY}\n`, {
            headers: { "content-type": "text/plain; charset=utf-8" },
          })
        : new Response("missing", { status: 404 }),
    );
    try {
      const result = await checkIndexNowKey(`${server.url.origin}/`);
      expect(result.ok).toBe(true);
      expect(result.status).toBe(200);
      expect(result.keyUrl).toBe(`${server.url.origin}${INDEXNOW_KEY_PATH}`);
    } finally {
      void server.stop(true);
    }
  });

  it("fails on a locale redirect and reports the location", async () => {
    const server = serve(
      () =>
        new Response(null, {
          status: 307,
          headers: { location: `/en-GLOBAL${INDEXNOW_KEY_PATH}` },
        }),
    );
    try {
      const result = await checkIndexNowKey(server.url.origin);
      expect(result.ok).toBe(false);
      expect(result.status).toBe(307);
      expect(result.location).toBe(`/en-GLOBAL${INDEXNOW_KEY_PATH}`);
    } finally {
      void server.stop(true);
    }
  });

  it("fails on a 200 with the wrong body", async () => {
    const server = serve(
      () =>
        new Response("<html></html>", {
          headers: { "content-type": "text/html" },
        }),
    );
    try {
      const result = await checkIndexNowKey(server.url.origin);
      expect(result.ok).toBe(false);
      expect(result.contentType).toBe("text/html");
    } finally {
      void server.stop(true);
    }
  });

  it("fails without throwing when the host is unreachable", async () => {
    const result = await checkIndexNowKey("http://127.0.0.1:1");
    expect(result.ok).toBe(false);
    expect(result.status).toBeNull();
  });
});

describe("IndexNow streaming mode", () => {
  it("prioritizes dated content before core pages and compare pairs last", () => {
    const input = [
      { url: "https://unbottled.ai/en-GLOBAL/models/compare/a/b", lastmod: null },
      { url: "https://unbottled.ai/en-GLOBAL/story/about-us", lastmod: null },
      {
        url: "https://unbottled.ai/en-GLOBAL/story/blog/older",
        lastmod: "2026-11-10",
      },
      {
        url: "https://unbottled.ai/en-GLOBAL/story/blog/newer",
        lastmod: "2026-11-29",
      },
    ];
    expect(prioritizePendingUrls(input).map(({ url }) => url)).toEqual([
      "https://unbottled.ai/en-GLOBAL/story/blog/newer",
      "https://unbottled.ai/en-GLOBAL/story/blog/older",
      "https://unbottled.ai/en-GLOBAL/story/about-us",
      "https://unbottled.ai/en-GLOBAL/models/compare/a/b",
    ]);
  });

  it("expands locale-less paths across all SEO locales without duplicates", () => {
    const expanded = expandPathsToSeoUrls(
      "https://unbottled.ai/",
      ["/skill/thea", "skill/thea", "/"],
      "2026-11-29",
    );
    expect(expanded.length).toBeGreaterThanOrEqual(8);
    expect(expanded.every((e) => e.lastmod === "2026-11-29")).toBe(true);
    expect(
      expanded.some((e) => e.url === "https://unbottled.ai/en-GLOBAL/skill/thea"),
    ).toBe(true);
    expect(
      expanded.some((e) => e.url === "https://unbottled.ai/de-DE/skill/thea"),
    ).toBe(true);
    expect(new Set(expanded.map((e) => e.url)).size).toBe(expanded.length);
  });

  it("uses single-URL GET for 1 URL and JSON POST for multiple URLs", async () => {
    const seen: { method: string; url: string; body: string }[] = [];
    const server = Bun.serve({
      port: 0,
      async fetch(request) {
        const body = request.method === "POST" ? await request.text() : "";
        seen.push({ method: request.method, url: request.url, body });
        return new Response("ok", { status: 200 });
      },
    });
    try {
      const endpoint = `${server.url.origin}/indexnow`;
      const single = await submitIndexNowUrls(
        "unbottled.ai",
        "https://unbottled.ai",
        [{ url: "https://unbottled.ai/en-GLOBAL/skill/thea", lastmod: null }],
        endpoint,
      );
      expect(single.ok).toBe(true);
      expect(seen[0]?.method).toBe("GET");
      expect(seen[0]?.url).toContain(
        `url=${encodeURIComponent("https://unbottled.ai/en-GLOBAL/skill/thea")}`,
      );
      expect(seen[0]?.url).toContain(`key=${INDEXNOW_KEY}`);

      const multi = await submitIndexNowUrls(
        "unbottled.ai",
        "https://unbottled.ai",
        [
          { url: "https://unbottled.ai/en-GLOBAL/skill/thea", lastmod: null },
          { url: "https://unbottled.ai/de-DE/skill/thea", lastmod: null },
        ],
        endpoint,
      );
      expect(multi.ok).toBe(true);
      expect(seen[1]?.method).toBe("POST");
      expect(JSON.parse(seen[1]?.body ?? "{}")).toMatchObject({
        host: "unbottled.ai",
        key: INDEXNOW_KEY,
        urlList: [
          "https://unbottled.ai/en-GLOBAL/skill/thea",
          "https://unbottled.ai/de-DE/skill/thea",
        ],
      });
    } finally {
      void server.stop(true);
    }
  });
});
