import { expect, test } from "bun:test";

import { itemsOnSite, navItems } from "./nav-constants";

test("a menu leaves out what the site lacks, and a group with nothing in it", () => {
  const hrefs = itemsOnSite(navItems, (path) => path === "/story/blog").flatMap(
    ({ href }) => href ?? "group",
  );
  expect(hrefs).toEqual(["/story/blog"]);
  expect(itemsOnSite(navItems)).toEqual(navItems);
});
