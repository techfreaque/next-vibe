import { describe, expect, it } from "bun:test";

import { diagnoseFindMiss, findReplace, textToCopy } from "./edit-operations";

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

describe("textToCopy", () => {
  it("shows a short file whole, also when no word matches", () => {
    const file = "# Profile\nName: Sam\nLikes green tea";
    expect(textToCopy(file, "zz")).toEqual({ text: file, whole: true });
    expect(textToCopy("", "Sam")).toBeNull();
  });

  it("shows the place in a long file with whole lines around it", () => {
    const lines = Array.from({ length: 200 }, (_, i) => `Row ${i} of the plan`);
    lines[120] = "Row 120: Marta likes green tea and lives in Graz";
    const shown = textToCopy(lines.join("\n"), "Marta likes black tea, Graz");
    expect(shown?.whole).toBe(false);
    const got = shown?.text.split("\n") ?? [];
    expect(got).toContain(lines[120]);
    expect(lines.join("\n")).toContain(shown?.text ?? "-");
    expect(got.filter((line) => !lines.includes(line) && line !== "")).toEqual(
      [],
    );
    expect(textToCopy(lines.join("\n"), "zzz")).toBeNull();
  });

  it("gives text that can be copied out of one very long line", () => {
    const line = `${"filler ".repeat(500)}Marta likes green tea ${"more ".repeat(500)}`;
    const shown = textToCopy(line, "Marta likes black tea");
    expect(shown?.text).toContain("Marta likes green tea");
    expect(line).toContain(shown?.text ?? "-");
    expect(shown?.text.length).toBeLessThanOrEqual(1_500);
    expect(
      findReplace(line, "Marta likes green tea", "Marta left", false).kind,
    ).toBe("edited");
  });
});
