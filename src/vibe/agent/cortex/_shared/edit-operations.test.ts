import { describe, expect, it } from "bun:test";

import { applyTolerantFindReplace, closestLines } from "./edit-operations";

describe("applyTolerantFindReplace", () => {
  it("keeps exact replace-all", () => {
    expect(applyTolerantFindReplace("a b a", "a", "x")).toEqual({
      content: "x b x",
      replacements: 2,
      tolerant: false,
    });
  });

  it("accepts a unique match that differs only in whitespace or quotes", () => {
    const file = "# Notes\n\n- likes  tea\r\n  and “jazz”\n";
    const result = applyTolerantFindReplace(
      file,
      'likes tea\nand "jazz"',
      "likes coffee",
    );
    expect(result).toEqual({
      content: "# Notes\n\n- likes coffee\n",
      replacements: 1,
      tolerant: true,
    });
  });

  it("refuses an ambiguous tolerant match", () => {
    expect(
      applyTolerantFindReplace("one  two\none two", "one\ttwo", "x")
        .replacements,
    ).toBe(0);
  });
});

describe("closestLines", () => {
  it("returns the best window with line numbers", () => {
    const file = ["# Profile", "Name: Sam", "Likes green tea", "Lives in Graz"].join("\n");
    expect(closestLines(file, "Likes black tea")).toEqual({
      startLine: 3,
      endLine: 3,
      text: "3: Likes green tea",
    });
    expect(closestLines(file, "zz")).toBeNull();
  });
});
