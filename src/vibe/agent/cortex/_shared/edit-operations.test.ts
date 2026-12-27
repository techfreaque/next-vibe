import { describe, expect, it } from "bun:test";

import { closestLines, diagnoseFindMiss, findReplace } from "./edit-operations";

describe("findReplace", () => {
  it("changes the only place", () => {
    expect(findReplace("a b c", "b", "x", false)).toEqual({
      kind: "edited",
      content: "a x c",
      replacements: 1,
      tolerant: false,
    });
  });

  it("changes nothing when the text is there twice, and shows the places", () => {
    const file = "Monday\n- call Sam\nTuesday\n- call Sam\nWednesday";
    expect(findReplace(file, "- call Sam", "- call Ida", false)).toEqual({
      kind: "many",
      count: 2,
      places: ["Monday\n- call Sam\nTuesday", "Tuesday\n- call Sam\nWednesday"],
    });
    expect(
      findReplace(file, "Tuesday\n- call Sam", "Tuesday\n- call Ida", false),
    ).toMatchObject({
      content: "Monday\n- call Sam\nTuesday\n- call Ida\nWednesday",
    });
  });

  it("changes every place on request, also inside its own new text", () => {
    expect(findReplace("a b a", "a", "aa", true)).toEqual({
      kind: "edited",
      content: "aa b aa",
      replacements: 2,
      tolerant: false,
    });
  });

  it("accepts a unique match that differs only in whitespace or quotes", () => {
    const file = "# Notes\n\n- likes  tea\r\n  and “jazz”\n";
    const result = findReplace(
      file,
      'likes tea\nand "jazz"',
      "likes coffee",
      false,
    );
    expect(result).toEqual({
      kind: "edited",
      content: "# Notes\n\n- likes coffee\n",
      replacements: 1,
      tolerant: true,
    });
  });

  it("refuses a text that fits two places only roughly", () => {
    expect(findReplace("one  two\none two", "one\ttwo", "x", false).kind).toBe(
      "many",
    );
  });

  it("accepts a unique match that differs only in typographic dashes", () => {
    const file = "# Notes\n\n- status — draft\n";
    const result = findReplace(file, "status - draft", "status - final", false);
    expect(result).toEqual({
      kind: "edited",
      content: "# Notes\n\n- status - final\n",
      replacements: 1,
      tolerant: true,
    });
  });

  it("accepts a unique match that differs only in ellipsis characters", () => {
    const file = "# Notes\n\nWaiting… done.\n";
    const result = findReplace(file, "Waiting... done.", "Finished.", false);
    expect(result).toEqual({
      kind: "edited",
      content: "# Notes\n\nFinished.\n",
      replacements: 1,
      tolerant: true,
    });
  });

  it("accepts double-escaped newline literals when uniquely matching", () => {
    const file = "# Notes\n\nLine one\nLine two\n";
    const result = findReplace(
      file,
      "Line one\\nLine two",
      "Line A\\nLine B",
      false,
    );
    expect(result).toEqual({
      kind: "edited",
      content: "# Notes\n\nLine A\nLine B\n",
      replacements: 1,
      tolerant: true,
    });
  });

  it("strips copied line numbers when uniquely matching", () => {
    const file = [
      "# Profile",
      "Name: Sam",
      "Likes green tea",
      "Lives in Graz",
    ].join("\n");
    const result = findReplace(
      file,
      "2: Name: Sam\n3: Likes green tea",
      "Name: Sam\nLikes black tea",
      false,
    );
    expect(result).toEqual({
      kind: "edited",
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
    expect(diagnoseFindMiss("hello", "1: preview · snippet")).toEqual({
      findChars: 20,
      findLines: 1,
      contentChars: 5,
      contentLines: 1,
      hasPreviewDot: true,
      hasLineNumberPrefix: true,
    });
  });
});

describe("closestLines", () => {
  it("returns the best window as it stands in the file", () => {
    const file = [
      "# Profile",
      "Name: Sam",
      "Likes green tea",
      "Lives in Graz",
    ].join("\n");
    expect(closestLines(file, "Likes black tea")).toEqual({
      text: "Likes green tea",
    });
    expect(closestLines(file, "zz")).toBeNull();
    expect(
      closestLines(`Profile ${"detail ".repeat(50)}`, "Profile"),
    ).toMatchObject({
      truncated: true,
    });
  });
});
