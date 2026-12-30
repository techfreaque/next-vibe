import { describe, expect, it } from "bun:test";

import { publicLink, withLocale, withoutReaderLocale } from "./public-link";

const origin = "https://example.com";

describe("publicLink", () => {
  it("takes the locale out and keeps path, query and hash", () => {
    for (const [given, expected] of [
      ["/en-GLOBAL/threads?q=a%20b&model=x", "/threads?q=a%20b&model=x"],
      ["/de-DE", "/"],
      ["/de-DE/story/blog/x#part", "/story/blog/x#part"],
      ["https://example.com/pl-PL/skill/thea?ref=Ab", "/skill/thea?ref=Ab"],
      ["/user/verify-email/a%2Bb%3D", "/user/verify-email/a%2Bb%3D"],
      ["/api/en-GLOBAL/v1/models", "/api/en-GLOBAL/v1/models"],
      ["/de-design/page", "/de-design/page"],
    ] as const) {
      expect(publicLink(given, { origin })).toBe(`${origin}${expected}`);
    }
  });

  it("leaves other sites alone", () => {
    const other = "https://other.example/en-US/page";
    expect(publicLink(other, { origin })).toBe(other);
  });

  it("names the reader's language before the hash, other values unchanged", () => {
    expect(
      publicLink("/user/signup?confirm=1&t=a%20b#token", {
        origin,
        reader: "de-DE",
      }),
    ).toBe(`${origin}/user/signup?confirm=1&t=a%20b&lang=de-DE#token`);
    expect(withoutReaderLocale("?t=a%20b&lang=de-DE&u=1")).toBe(
      "?t=a%20b&u=1",
    );
    expect(withoutReaderLocale("?lang=de-DE")).toBe("");
  });
});

describe("withLocale", () => {
  it("puts the locale in front of a page and drops the reader's language", () => {
    expect(
      withLocale(`${origin}/threads?q=a%20b&lang=de-DE#x`, "de-DE", origin),
    ).toBe(`${origin}/de-DE/threads?q=a%20b#x`);
    expect(withLocale("/skill/thea", "pl-PL", origin)).toBe(
      "/pl-PL/skill/thea",
    );
    expect(withLocale(`${origin}/`, "pl-PL", origin)).toBe(`${origin}/pl-PL`);
  });

  it("changes nothing that has a locale or is no page", () => {
    for (const address of [
      "/en-US/threads",
      "/r/code",
      "/api/en-US/file",
      "/og-image.jpg",
      "https://other.example/page",
    ]) {
      expect(withLocale(address, "de-DE", origin)).toBe(address);
    }
  });
});
