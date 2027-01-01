import { describe, expect, it } from "vitest";

import { freeName } from "./free-name";
import {
  noteHeader,
  readableText,
  stripFrontmatter,
  textExcerpt,
} from "./text-utils";

describe("excerpt of a file", () => {
  it("is its text without header, title and signs", () => {
    expect(
      textExcerpt(
        "---\npinned: true\n---\n# Rules\n\n- **Short** answers\n- See [the plan](/documents/plan.md).\n- No emojis",
      ),
    ).toBe("Short answers · See the plan. No emojis");
  });

  it("ends in words where it was cut after a sign", () => {
    expect(readableText("- Date: 14 March\n\n##...")).toBe(
      "Date: 14 March...",
    );
  });

  it("names a file as a person does", () => {
    expect(textExcerpt("According to /documents/inbox/new-lease.md, May")).toBe(
      "According to New lease, May",
    );
  });

  it("is empty when the header was cut off", () => {
    expect(textExcerpt("---\ntitle: a very long")).toBe("");
  });
});

describe("the header of a note", () => {
  it("is found however a model fences it", () => {
    for (const text of [
      "---\npinned: true\n---\nRule.",
      "----\npinned: true\n----\nRule.",
      "-----\npinned: true\ntags:\n  - a\n---\nRule.",
      "---\r\npinned: true\r\n---\r\nRule.",
      "\uFEFF--- \npinned: true\n--- \nRule.",
    ]) {
      const found = noteHeader(text);
      expect(found?.fields[0], text).toBe("pinned: true");
      expect(found?.body, text).toBe("Rule.");
      expect((found?.header ?? "") + (found?.body ?? ""), text).toBe(text);
    }
  });

  it("is not a text between two lines", () => {
    for (const text of [
      "----\nA paragraph: with a colon.\n----\nMore.",
      "----\n# Title\n----\nMore.",
      "--\npinned: true\n--\nRule.",
      "Rule.\n---\npinned: true\n---\n",
      "----\npinned: true\nRule.",
    ]) {
      expect(noteHeader(text), text).toBeNull();
      expect(stripFrontmatter(text), text).toBe(text);
    }
  });
});

describe("a free name", () => {
  it("counts up before the ending, whatever the case", () => {
    expect(freeName("plan.pdf", [])).toBe("plan.pdf");
    expect(freeName("plan.pdf", ["Plan.pdf", "plan (2).pdf"])).toBe(
      "plan (3).pdf",
    );
    expect(freeName(".env", [".env"])).toBe(".env (2)");
  });
});
