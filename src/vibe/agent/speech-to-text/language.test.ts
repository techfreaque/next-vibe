import { describe, expect, it } from "bun:test";

import { STT_AUTO_LANGUAGE } from "../shared/speech-language";
import { resolveSttLanguage } from "./language";

describe("resolveSttLanguage", () => {
  it("defaults to the interface language and allows automatic detection", () => {
    expect(resolveSttLanguage(undefined, "de-DE")).toBe("de");
    expect(resolveSttLanguage("locale", "pl-PL")).toBe("pl");
    expect(resolveSttLanguage(STT_AUTO_LANGUAGE, "de-DE")).toBeUndefined();
  });

  it("passes an explicit language through as the provider hint", () => {
    expect(resolveSttLanguage("pt", "en-US")).toBe("pt");
    expect(resolveSttLanguage("PT", "en-US")).toBe("pt");
  });
});
