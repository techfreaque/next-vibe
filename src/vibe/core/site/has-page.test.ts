import { expect, test } from "bun:test";

import { hasPage } from "./has-page";

test("a link counts when the site has a page for it", () => {
  const pages = ["/", "/models/[modelId]", "/threads/[...path]"];
  for (const [path, found] of [
    ["", true],
    ["/", true],
    ["/models/some-model?tab=price#top", true],
    ["/models", false],
    ["/models/a/b", false],
    ["/threads/private/new", true],
    ["/threads", false],
    ["/pricing", false],
  ] as const) {
    expect([path, hasPage(path, pages)]).toEqual([path, found]);
  }
});
