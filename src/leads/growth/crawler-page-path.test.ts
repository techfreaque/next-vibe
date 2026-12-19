import { expect, it } from "bun:test";

import { crawlerPagePath, truncateToUtcDay } from "./crawler-visits";

it("keeps only localized page paths for per-path crawler counts", () => {
  expect(crawlerPagePath("/en-GLOBAL/story/business")).toBe(
    "/en-GLOBAL/story/business",
  );
  expect(crawlerPagePath("/de-DE/models/")).toBe("/de-DE/models");
  expect(crawlerPagePath("/en-US")).toBe("/en-US");
  expect(crawlerPagePath("/")).toBeNull();
  expect(crawlerPagePath("/api/en-US/leads/tracking")).toBeNull();
  expect(crawlerPagePath("/robots.txt")).toBeNull();
  expect(crawlerPagePath(`/en-GLOBAL/${"a".repeat(220)}`)).toBeNull();
});

it("buckets crawler page views by UTC day", () => {
  expect(
    truncateToUtcDay(new Date("2026-12-19T23:59:59.999Z")).toISOString(),
  ).toBe("2026-12-19T00:00:00.000Z");
});
