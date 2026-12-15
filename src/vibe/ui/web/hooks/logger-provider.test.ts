import { describe, expect, it } from "bun:test";

import { isTranslatorDetachedOnly } from "./translator-detached";

const untranslated = {
  translatedClass: false,
  fontWrapperCount: 0,
  extensionMarkers: "",
  htmlLang: "en",
};

describe("isTranslatorDetachedOnly", () => {
  const detached = {
    uncertainCount: 1,
    uncertainDetachedCount: 1,
    path: "/en-GLOBAL/threads/incognito/new",
  };

  it("counts an already detached node on a page a browser translator rewrote", () => {
    // Prod 12-05..12-11: YaBrowser ru, Edge zh-CN/zh-TW, Chrome pl.
    expect(
      isTranslatorDetachedOnly(
        detached,
        { ...untranslated, htmlLang: "ru" },
        false,
      ),
    ).toBe(true);
    expect(
      isTranslatorDetachedOnly(
        detached,
        { ...untranslated, extensionMarkers: "msTranslator" },
        false,
      ),
    ).toBe(true);
    expect(
      isTranslatorDetachedOnly(
        detached,
        { ...untranslated, translatedClass: true, fontWrapperCount: 490 },
        false,
      ),
    ).toBe(true);
    // "Show original" restored <html lang>; the translator ran on this page.
    expect(isTranslatorDetachedOnly(detached, untranslated, true)).toBe(true);
  });

  it("keeps the warning without a translator or with other unverified repairs", () => {
    expect(isTranslatorDetachedOnly(detached, untranslated, false)).toBe(false);
    expect(
      isTranslatorDetachedOnly(
        { ...detached, uncertainCount: 2 },
        { ...untranslated, htmlLang: "ru" },
        true,
      ),
    ).toBe(false);
    expect(
      isTranslatorDetachedOnly(
        { ...detached, uncertainCount: 0, uncertainDetachedCount: 0 },
        { ...untranslated, htmlLang: "ru" },
        true,
      ),
    ).toBe(false);
  });
});
