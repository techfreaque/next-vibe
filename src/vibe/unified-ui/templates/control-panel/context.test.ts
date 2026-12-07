import { expect, test } from "bun:test";

import { stripPageChrome } from "./context";

test("a widget root inside a tool page keeps layout classes but not page chrome", () => {
  expect(
    stripPageChrome(
      "mx-auto max-w-3xl px-4 @md:px-6 [&>div]:pt-3 min-w-0 gap-6 bg-card sm:max-w-none -mx-2",
    ),
  ).toBe("min-w-0 gap-6 bg-card -mx-2");
  expect(stripPageChrome(undefined)).toBe("");
});
