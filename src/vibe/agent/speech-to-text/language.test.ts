import { describe, expect, it } from "bun:test";

import { STT_AUTO_LANGUAGE } from "./constants";
import { resolveSttLanguage } from "./language";

describe("resolveSttLanguage", () => {
  it("auto-detects when no language or auto is given", () => {
    expect(resolveSttLanguage(undefined)).toBeUndefined();
    expect(resolveSttLanguage("")).toBeUndefined();
    expect(resolveSttLanguage(STT_AUTO_LANGUAGE)).toBeUndefined();
  });

  it("passes an explicit language through as the provider hint", () => {
    expect(resolveSttLanguage("pt")).toBe("pt");
    expect(resolveSttLanguage("PT")).toBe("pt");
  });
});
