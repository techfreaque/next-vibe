import { describe, expect, it } from "vitest";

import { formatBytes, formatBytesCli } from "./format-bytes";
import {
  DOCUMENTS_PREFIX,
  getLocaleRootsSync,
  MEMORIES_PREFIX,
  shownPath,
} from "./roots";

const LOCALES = [
  "de-DE",
  "en-US",
  "es-ES",
  "fr-FR",
  "hi-IN",
  "id-ID",
  "it-IT",
  "pl-PL",
  "pt-BR",
  "sk-SK",
] as const;

describe("one spelling for a path", () => {
  it.each(LOCALES)("%s", (locale) => {
    const { documents, memories } = getLocaleRootsSync(locale);
    expect(shownPath(`${documents}/a/b.md`)).toBe(`${DOCUMENTS_PREFIX}/a/b.md`);
    expect(shownPath(memories)).toBe(MEMORIES_PREFIX);
  });
  it("leaves every other path alone", () => {
    for (const path of ["/", "", "/skills/x.md", "/documents/dokumente/a.md"]) {
      expect(shownPath(path)).toBe(path);
    }
  });
});

describe("a size", () => {
  it("is never NaN", () => {
    for (const bytes of [undefined, null, Number.NaN]) {
      expect(formatBytes(bytes)).toBe("-");
      expect(formatBytesCli(bytes)).not.toContain("NaN");
    }
    expect(formatBytes(2048)).toBe("2.0 KB");
  });
});
