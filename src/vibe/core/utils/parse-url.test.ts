import { afterEach, describe, expect, it } from "bun:test";

import { parseUrl } from "./parse-url";

const nativeParse = Object.getOwnPropertyDescriptor(URL, "parse");

describe("parseUrl", () => {
  afterEach(() => {
    if (nativeParse) {
      Object.defineProperty(URL, "parse", nativeParse);
    }
  });

  it("parses without the static URL.parse (Safari before 18)", () => {
    Reflect.deleteProperty(URL, "parse");
    expect(parseUrl("https://example.com/a?b=1")?.hostname).toBe(
      "example.com",
    );
    expect(parseUrl("/x", "https://example.com")?.href).toBe(
      "https://example.com/x",
    );
  });

  it("returns null where URL.parse would", () => {
    expect(parseUrl("not a url")).toBeNull();
    expect(parseUrl("")).toBeNull();
  });
});
