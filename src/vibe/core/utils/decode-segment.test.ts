import { expect, it } from "bun:test";

import { decodablePath, decodeSegment } from "./decode-segment";

it("decodes a segment and returns a broken one as written", () => {
  expect(decodeSegment("a%40b.com")).toBe("a@b.com");
  expect(decodeSegment("100%")).toBe("100%");
  expect(decodeSegment("a%C0%A7")).toBe("a%C0%A7");
});

it("escapes only the parts of a path that do not decode", () => {
  expect(decodablePath("/en-US/a%20b/x%C0%A7/'/%22")).toBe(
    "/en-US/a%20b/x%25C0%25A7/'/%22",
  );
  expect(decodablePath("/a/100%")).toBe("/a/100%25");
});
