import { describe, expect, it } from "bun:test";

import {
  applyLineReplace,
  applyTolerantFindReplace,
  closestLines,
  diagnoseFindMiss,
} from "./edit-operations";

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

  it("accepts a unique match that differs only in typographic dashes", () => {
    const file = "# Notes\n\n- status — draft\n";
    const result = applyTolerantFindReplace(
      file,
      "status - draft",
      "status - final",
    );
    expect(result).toEqual({
      content: "# Notes\n\n- status - final\n",
      replacements: 1,
      tolerant: true,
    });
  });

  it("accepts a unique match that differs only in ellipsis characters", () => {
    const file = "# Notes\n\nWaiting… done.\n";
    const result = applyTolerantFindReplace(
      file,
      "Waiting... done.",
      "Finished.",
    );
    expect(result).toEqual({
      content: "# Notes\n\nFinished.\n",
      replacements: 1,
      tolerant: true,
    });
  });

  it("accepts double-escaped newline literals when uniquely matching", () => {
    const file = "# Notes\n\nLine one\nLine two\n";
    const result = applyTolerantFindReplace(
      file,
      "Line one\\nLine two",
      "Line A\\nLine B",
    );
    expect(result).toEqual({
      content: "# Notes\n\nLine A\nLine B\n",
      replacements: 1,
      tolerant: true,
    });
  });

  it("strips copied line-number prefixes from closestLines when uniquely matching", () => {
    const file = [
      "# Profile",
      "Name: Sam",
      "Likes green tea",
      "Lives in Graz",
    ].join("\n");
    const result = applyTolerantFindReplace(
      file,
      "2: Name: Sam\n3: Likes green tea",
      "Name: Sam\nLikes black tea",
    );
    expect(result).toEqual({
      content: [
        "# Profile",
        "Name: Sam",
        "Likes black tea",
        "Lives in Graz",
      ].join("\n"),
      replacements: 1,
      tolerant: true,
    });
  });

  it("diagnoses find misses structurally without exposing text", () => {
    expect(diagnoseFindMiss("one  two\none two", "one\ttwo")).toEqual({
      findChars: 7,
      findLines: 1,
      contentChars: 16,
      contentLines: 2,
      tolerantMatches: 2,
      hasPreviewDot: false,
      hasLineNumberPrefix: false,
    });
    expect(diagnoseFindMiss("hello", "1: preview · snippet")).toEqual({
      findChars: 20,
      findLines: 1,
      contentChars: 5,
      contentLines: 1,
      tolerantMatches: 0,
      hasPreviewDot: true,
      hasLineNumberPrefix: true,
    });
  });
});

describe("closestLines", () => {
  it("returns the best window with line numbers", () => {
    const file = [
      "# Profile",
      "Name: Sam",
      "Likes green tea",
      "Lives in Graz",
    ].join("\n");
    expect(closestLines(file, "Likes black tea")).toEqual({
      startLine: 3,
      endLine: 3,
      text: "3: Likes green tea",
    });
    expect(closestLines(file, "zz")).toBeNull();
    expect(closestLines(`Profile ${"detail ".repeat(50)}`, "Profile")).toMatchObject({
      startLine: 1,
      endLine: 1,
      truncated: true,
    });
  });
});

describe("applyLineReplace", () => {
  it("replaces through EOF when endLine is clamped to lineCount and appends at lineCount + 1", () => {
    const file = "line1\nline2\nline3";
    expect(applyLineReplace(file, 2, 3, "updated")).toBe("line1\nupdated");
    expect(applyLineReplace(file, 4, 3, "line4")).toBe(
      "line1\nline2\nline3\nline4",
    );
  });
});
