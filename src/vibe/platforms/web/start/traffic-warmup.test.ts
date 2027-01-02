import { expect, it } from "bun:test";

import {
  entryForPath,
  pageEntriesFromManifest,
  servedWarmupPaths,
  trafficWarmupPaths,
} from "./traffic-warmup";

const entries = pageEntriesFromManifest([
  "/[locale]/story/page",
  "/[locale]/story/business/page",
  "/[locale]/story/blog/[slug]/page",
  "/[locale]/story/blog/best-uncensored-llm/page",
  "/[locale]/models/page",
  "/[locale]/models/[modelId]/page",
  "/[locale]/models/compare/page",
  "/[locale]/threads/[...path]/page",
  "/[locale]/(marketing)/pricing/page",
  "/[locale]/docs/[[...slug]]/page",
  "/[locale]/[...notFound]/page",
  "/api/[locale]/vibe/help-tool/route",
  "/_not-found/page",
]);

it("maps localized URLs to the build's page entries, static before dynamic", () => {
  expect(entryForPath("/en-GLOBAL/story", entries)).toBe("/story");
  expect(entryForPath("/de-DE/story/business", entries)).toBe("/story/business");
  expect(entryForPath("/en-GLOBAL/models/compare", entries)).toBe(
    "/models/compare",
  );
  expect(entryForPath("/en-GLOBAL/models/glm-5-3-flash", entries)).toBe(
    "/models/[modelId]",
  );
  expect(
    entryForPath("/en-GLOBAL/story/blog/best-uncensored-llm", entries),
  ).toBe("/story/blog/best-uncensored-llm");
  expect(entryForPath("/en-GLOBAL/threads/private/abc", entries)).toBe(
    "/threads/[...path]",
  );
  expect(entryForPath("/en-GLOBAL/pricing", entries)).toBe(
    "/(marketing)/pricing",
  );
  expect(entryForPath("/en-GLOBAL/docs", entries)).toBe("/docs/[[...slug]]");
  expect(entryForPath("/en-GLOBAL/threads", entries)).toBeNull();
  expect(entryForPath("/story", entries)).toBeNull();
  expect(entryForPath("/en-GLOBAL/nope", entries)).toBeNull();
});

it("picks the busiest URL per entry and skips entries the fixed list warms", () => {
  const rows = [
    { path: "/en-GLOBAL/story" },
    { path: "/en-GLOBAL/threads/incognito/new" },
    { path: "/en-US/models" },
    { path: "/en-GLOBAL/models/glm-5-3-flash" },
    { path: "/en-GLOBAL/threads/private/abc" },
    { path: "/en-GLOBAL/models/kimi" },
    { path: "/de-DE/story/business" },
    { path: "/en-GLOBAL/unknown-page" },
    { path: "/en-GLOBAL/story/blog/free-uncensored-ai" },
  ];
  expect(
    trafficWarmupPaths({
      rows,
      entries,
      alreadyWarmed: ["/en-GLOBAL/story", "/en-GLOBAL/threads/incognito/new"],
      limit: 3,
      locale: "en-GLOBAL",
    }),
  ).toEqual([
    "/en-GLOBAL/models",
    "/en-GLOBAL/models/glm-5-3-flash",
    "/en-GLOBAL/story/business",
  ]);
});

it("fills only the slots real visitors leave with crawler-ranked entries", () => {
  const rows = [{ path: "/en-GLOBAL/models" }, { path: "/en-US/story" }];
  const crawlerRows = [
    { path: "/en-GLOBAL/models/compare" },
    { path: "/de-DE/models" },
    { path: "/en-GLOBAL/story/business" },
    { path: "/en-GLOBAL/pricing" },
  ];
  // A crawler-busy entry never displaces a page a person opened.
  expect(
    trafficWarmupPaths({
      rows,
      crawlerRows,
      entries,
      alreadyWarmed: [],
      limit: 2,
      locale: "en-GLOBAL",
    }),
  ).toEqual(["/en-GLOBAL/models", "/en-GLOBAL/story"]);
  // Free slots go to crawler entries, busiest first, one URL per entry.
  expect(
    trafficWarmupPaths({
      rows,
      crawlerRows,
      entries,
      alreadyWarmed: [],
      limit: 4,
      locale: "en-GLOBAL",
    }),
  ).toEqual([
    "/en-GLOBAL/models",
    "/en-GLOBAL/story",
    "/en-GLOBAL/models/compare",
    "/en-GLOBAL/story/business",
  ]);
});

it("keeps retired paths from taking slots from current page entries", () => {
  expect(
    trafficWarmupPaths({
      rows: [{ path: "/en-GLOBAL/retired" }],
      crawlerRows: [{ path: "/de-DE/docs" }],
      entries,
      alreadyWarmed: [],
      limit: 1,
      locale: "en-GLOBAL",
    }),
  ).toEqual(["/en-GLOBAL/docs"]);
});

it("warms only what the build has, and its public documents", () => {
  // The keys of a side site's build (nextvibe.dev), cut down.
  const manifest = [
    "/[locale]/tools/page",
    "/[locale]/prices/page",
    "/[locale]/[...notFound]/page",
    "/api/[locale]/[...notFound]/route",
    "/api/[locale]/vibe/agent/ai-stream/stream/route",
    "/sitemap.xml/route",
    "/llms.txt/route",
    "/_not-found/page",
  ];
  expect(
    servedWarmupPaths(manifest, [
      "/en-GLOBAL/story",
      "/en-GLOBAL/tools",
      "/api/en-US/leads/events",
      "/api/en-US/vibe/agent/ai-stream/stream",
    ]),
  ).toEqual([
    "/en-GLOBAL/tools",
    "/api/en-US/vibe/agent/ai-stream/stream",
    "/llms.txt",
    "/sitemap.xml",
  ]);
});
