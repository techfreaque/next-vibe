import { describe, expect, it } from "bun:test";

import {
  normalizeAcceptLanguageTag,
  parseAcceptLanguage,
  primaryAcceptLanguage,
  topAcceptLanguages,
} from "./accept-language";

describe("normalizeAcceptLanguageTag", () => {
  it("normalizes canonical BCP-47 casing and underscores", () => {
    expect(normalizeAcceptLanguageTag("hi-in")).toBe("hi-IN");
    expect(normalizeAcceptLanguageTag("EN_us")).toBe("en-US");
    expect(normalizeAcceptLanguageTag("FIL-ph")).toBe("fil-PH");
    expect(normalizeAcceptLanguageTag("zh-hans-cn")).toBe("zh-Hans-CN");
    expect(normalizeAcceptLanguageTag("zh_HANT_tw")).toBe("zh-Hant-TW");
    expect(normalizeAcceptLanguageTag("es-419")).toBe("es-419");
    expect(normalizeAcceptLanguageTag("de")).toBe("de");
  });

  it("drops private/extension subtags and rejects malformed or wildcard tags", () => {
    expect(normalizeAcceptLanguageTag("en-US-x-private")).toBe("en-US");
    expect(normalizeAcceptLanguageTag("*")).toBeNull();
    expect(normalizeAcceptLanguageTag("")).toBeNull();
    expect(normalizeAcceptLanguageTag(null)).toBeNull();
    expect(normalizeAcceptLanguageTag("x1")).toBeNull();
    expect(normalizeAcceptLanguageTag("<script>")).toBeNull();
    expect(normalizeAcceptLanguageTag("en-US<script>")).toBeNull();
  });
});

describe("parseAcceptLanguage", () => {
  it("returns primary language subtag and q-ordered top 3 normalized tags", () => {
    expect(
      parseAcceptLanguage("hi-IN,hi;q=0.9,en-US;q=0.8,en;q=0.7"),
    ).toEqual({
      primary: "hi",
      top: "hi-IN,hi,en-US",
    });
    expect(
      parseAcceptLanguage("en;q=0.5, de-AT;q=0.9, hi-IN;q=0.8, fr-FR;q=0.7"),
    ).toEqual({
      primary: "de",
      top: "de-AT,hi-IN,fr-FR",
    });
    expect(
      parseAcceptLanguage(
        "FIL-ph, pt_br;q=0.8, zh-hans-cn;q=0.7, es-419;q=0.6",
      ),
    ).toEqual({
      primary: "fil",
      top: "fil-PH,pt-BR,zh-Hans-CN",
    });
  });

  it("preserves header order on equal weights and deduplicates normalized tags", () => {
    expect(parseAcceptLanguage("sk, cs, pl, de")).toEqual({
      primary: "sk",
      top: "sk,cs,pl",
    });
    expect(
      parseAcceptLanguage("en-US, en-us;q=0.9, EN_US;q=0.8, hi-in;q=0.7"),
    ).toEqual({
      primary: "en",
      top: "en-US,hi-IN",
    });
  });

  it("handles uppercase Q params, ignores wildcards, invalid weights, and junk", () => {
    expect(parseAcceptLanguage("en-US;Q=0.6, hi-IN; Q=0.9")).toEqual({
      primary: "hi",
      top: "hi-IN,en-US",
    });
    expect(
      parseAcceptLanguage(
        "*;q=1, hi;q=0, de;q=1.5, pl;q=-0.2, it;q=abc, sk;q=, en-US<script>, fr;q=0.2",
      ),
    ).toEqual({
      primary: "fr",
      top: "fr",
    });
    expect(parseAcceptLanguage(null)).toEqual({ primary: null, top: null });
    expect(parseAcceptLanguage("")).toEqual({ primary: null, top: null });
    expect(parseAcceptLanguage("*")).toEqual({ primary: null, top: null });
    expect(parseAcceptLanguage("<script>,x1")).toEqual({
      primary: null,
      top: null,
    });
  });

  it("bounds header processing length defensively", () => {
    const longHeader = `hi-IN,${"a".repeat(600)},fr-FR`;
    expect(parseAcceptLanguage(longHeader)).toEqual({
      primary: "hi",
      top: "hi-IN",
    });
  });
});

describe("primaryAcceptLanguage & topAcceptLanguages", () => {
  it("returns the primary subtag of the most preferred language", () => {
    expect(primaryAcceptLanguage("hi-IN,hi;q=0.9,en-US;q=0.8,en;q=0.7")).toBe(
      "hi",
    );
    expect(primaryAcceptLanguage("en-US,en;q=0.9")).toBe("en");
    expect(primaryAcceptLanguage("en;q=0.5, de-AT;q=0.9")).toBe("de");
    expect(primaryAcceptLanguage("FIL-ph")).toBe("fil");
    expect(primaryAcceptLanguage("pt_BR")).toBe("pt");
  });

  it("keeps browser order on equal weights", () => {
    expect(primaryAcceptLanguage("sk, cs")).toBe("sk");
    expect(topAcceptLanguages("sk, cs, pl, de")).toBe("sk,cs,pl");
  });

  it("ignores wildcards, zero weights and junk", () => {
    expect(primaryAcceptLanguage(null)).toBeNull();
    expect(primaryAcceptLanguage("")).toBeNull();
    expect(primaryAcceptLanguage("*")).toBeNull();
    expect(primaryAcceptLanguage("*;q=1, fr;q=0.2")).toBe("fr");
    expect(primaryAcceptLanguage("hi;q=0, en;q=0.1")).toBe("en");
    expect(primaryAcceptLanguage("<script>,x1")).toBeNull();
    expect(topAcceptLanguages(null)).toBeNull();
    expect(topAcceptLanguages("*")).toBeNull();
  });
});
