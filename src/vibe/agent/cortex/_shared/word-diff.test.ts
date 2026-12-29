import { describe, expect, test } from "bun:test";

import { wordParts } from "./word-diff";

const changed = (parts: ReturnType<typeof wordParts>, row: number): string[] =>
  (parts.get(row) ?? [])
    .filter((part) => part.changed)
    .map(({ text }) => text.trim());

describe("the changed words of a line", () => {
  test("are the only thing marked, and nothing of the line is lost", () => {
    const before = "Prices always with tax, no emojis.";
    const after = "Prices never with tax, no emojis.";
    const parts = wordParts([
      { kind: "context", text: "Communication" },
      { kind: "remove", text: before },
      { kind: "add", text: after },
    ]);
    expect(changed(parts, 1)).toEqual(["always"]);
    expect(changed(parts, 2)).toEqual(["never"]);
    const text = (row: number): string =>
      (parts.get(row) ?? []).map((part) => part.text).join("");
    expect(text(1)).toBe(before);
    expect(text(2)).toBe(after);
    expect(parts.has(0)).toBe(false);
  });

  test("are the whole removed line where another sentence stands now", () => {
    const parts = wordParts([
      { kind: "remove", text: "Lives in Vienna." },
      { kind: "add", text: "Two employees: Jonas and Petra" },
      { kind: "add", text: "A line of its own" },
    ]);
    expect(changed(parts, 0)).toEqual(["Lives in Vienna."]);
    expect(parts.has(1)).toBe(false);
    expect(parts.has(2)).toBe(false);
  });

  test("are found below new lines that came before the changed one", () => {
    const parts = wordParts([
      { kind: "remove", text: "☐ Book a van" },
      { kind: "add", text: "Date: 14 March" },
      { kind: "add", text: "☑ Book a van (Tom drives)" },
    ]);
    expect(changed(parts, 0)).toEqual(["☐"]);
    expect(parts.has(1)).toBe(false);
    expect(changed(parts, 2)).toEqual(["☑", "(Tom drives)"]);
  });
});
