import { describe, expect, it } from "bun:test";

import { isOwnInstanceUrl } from "./own-instance-url";

describe("isOwnInstanceUrl", () => {
  const app = "https://unbottled.ai";
  it("matches the app origin, its www alias and relative paths", () => {
    expect(isOwnInstanceUrl("https://unbottled.ai/api/en-US/x", app)).toBe(true);
    expect(isOwnInstanceUrl("https://www.unbottled.ai/api/x", app)).toBe(true);
    expect(isOwnInstanceUrl("/api/en-US/x", app)).toBe(true);
  });
  it("leaves other hosts alone", () => {
    expect(isOwnInstanceUrl("https://example.com/api/x", app)).toBe(false);
    expect(isOwnInstanceUrl("https://unbottled.ai.evil.io/a", app)).toBe(false);
    expect(isOwnInstanceUrl("javascript:alert(1)", app)).toBe(false);
  });
});
