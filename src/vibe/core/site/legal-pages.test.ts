import { expect, test } from "bun:test";

import { legalPagePath } from "./legal-pages";

test("a legal link leads to the page this site has, or is left out", () => {
  expect(legalPagePath("imprint", (path) => path === "story/imprint")).toBe(
    "story/imprint",
  );
  expect(legalPagePath("imprint", (path) => path === "imprint")).toBe(
    "imprint",
  );
  expect(legalPagePath("terms", () => false)).toBeUndefined();
});
