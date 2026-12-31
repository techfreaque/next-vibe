import { expect, test } from "bun:test";
import { envAvailability } from "next-vibe/agent/availability/env-availability";
import { hasPage } from "next-vibe/core/site/has-page";

import { collectSitemapEntries } from "./build-sitemap";

test("no sitemap entry is a page this site lacks", () => {
  const paths = collectSitemapEntries(envAvailability, [], () => true).map(({ path }) => path);
  expect(paths.length).toBeGreaterThan(100);
  expect(paths.filter((path) => !hasPage(path))).toEqual([]);
});
