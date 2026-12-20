import { describe, expect, it } from "bun:test";

import {
  STORY_IMPORT_BATCH_SIZE,
  STORY_IMPORT_ESTIMATED_CREDITS,
  STORY_IMPORT_MAX_BYTES,
} from "./constants";
import {
  decodeStoryBytes,
  nextStoryPassages,
  parseStory,
  validStoryFilename,
} from "./parser";

describe("story import", () => {
  it("round-trips an original UTF-8 BOM, CRLF, and multibyte text", () => {
    const bytes = Buffer.from("\uFEFF# Kapitel 1\r\n\r\nÜber Iona 🌊\r\n");
    expect(Buffer.from(decodeStoryBytes(bytes) ?? "")).toEqual(bytes);
    expect(decodeStoryBytes(Buffer.from([0xc3, 0x28]))).toBeNull();
    expect(decodeStoryBytes(Buffer.from([0, 0x41]))).toBeNull();
    expect(decodeStoryBytes(Buffer.from(" \r\n"))).toBeNull();
    expect(
      decodeStoryBytes(Buffer.alloc(STORY_IMPORT_MAX_BYTES + 1, 0x41)),
    ).toBeNull();
  });

  it("keeps Markdown and plaintext locators stable and excludes fenced annotations", () => {
    const markdown = parseStory(
      [
        "\uFEFF# Chapter 1",
        "Character: Iona: Keeps the lighthouse",
        "```",
        "# Fenced example",
        "Timeline: Example: Never happened",
        "```",
        "## Crossing",
        "- Timeline: Ferry: Left at dawn",
      ].join("\r\n"),
      true,
    );
    expect(
      markdown.passages.map(({ section, startLine, endLine }) => ({
        section,
        startLine,
        endLine,
      })),
    ).toEqual([
      { section: "Chapter 1", startLine: 1, endLine: 6 },
      { section: "Crossing", startLine: 7, endLine: 8 },
    ]);
    expect(
      markdown.annotations.map(({ kind, key, line }) => ({ kind, key, line })),
    ).toEqual([
      { kind: "character", key: "Iona", line: 2 },
      { kind: "timeline", key: "Ferry", line: 8 },
    ]);

    const plain = parseStory(
      "Prologue\rThe bell rang.\r***\rThe lantern went out.\rScene 2\rIt lit again.",
      false,
    );
    expect(
      plain.passages.map(({ startLine, section }) => ({ startLine, section })),
    ).toEqual([
      { startLine: 1, section: "Prologue" },
      { startLine: 3, section: "Prologue" },
      { startLine: 5, section: "Scene 2" },
    ]);
  });

  it("retains every character in a long line and caps each passage", () => {
    const line = "🌊".repeat(3001);
    const { passages } = parseStory(line, false);
    expect(passages.map(({ text }) => text).join("")).toBe(line);
    expect(
      passages.every(
        ({ text, startLine, endLine }) =>
          text.length <= 2400 &&
          text.isWellFormed() &&
          startLine === 1 &&
          endLine === 1,
      ),
    ).toBe(true);
  });

  it("resumes from the persisted ordinal and treats replay as no extra work", () => {
    const text = Array.from(
      { length: 35 },
      (_, ordinal) => `Scene ${ordinal + 1}\nA lighthouse\n`,
    ).join("");
    const { passages } = parseStory(text, false);
    const first = nextStoryPassages(passages, 0, 0, STORY_IMPORT_BATCH_SIZE);
    expect(first.map(({ ordinal }) => ordinal)).toEqual(
      Array.from({ length: 16 }, (_, index) => index),
    );
    expect(nextStoryPassages(passages, 16, 0, STORY_IMPORT_BATCH_SIZE)).toEqual(
      [],
    );
    const second = nextStoryPassages(passages, 16, 16, STORY_IMPORT_BATCH_SIZE);
    const last = nextStoryPassages(passages, 32, 32, STORY_IMPORT_BATCH_SIZE);
    expect([...first, ...second, ...last]).toEqual(passages);
    expect(STORY_IMPORT_ESTIMATED_CREDITS).toBe(0);
  });

  it("accepts only safe Markdown and plaintext file names", () => {
    expect(
      ["Iona.MD", "a.txt", "a.markdown", "The Storm 2.txt"].every(
        validStoryFilename,
      ),
    ).toBe(true);
    for (const name of [
      "a.pdf",
      "../a.md",
      "sub/file.txt",
      "sub\\file.md",
      ".hidden.md",
      "a\0.md",
      "a\n.md",
      "a\t.md",
      `a${String.fromCharCode(31)}.md`,
      `a${String.fromCharCode(127)}.md`,
    ]) {
      expect(validStoryFilename(name)).toBe(false);
    }
  });
});
