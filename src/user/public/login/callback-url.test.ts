import { describe, expect, it } from "bun:test";

import {
  authPageHref,
  CALLBACK_URL_MAX_LENGTH,
  safeCallbackPath,
} from "./callback-url";

describe("safeCallbackPath", () => {
  it("keeps same-site absolute paths", () => {
    expect(safeCallbackPath("/en-US/user/referral")).toBe(
      "/en-US/user/referral",
    );
    expect(safeCallbackPath("/en-US/threads?x=1")).toBe("/en-US/threads?x=1");
  });

  it("rejects anything that could leave the site", () => {
    expect(safeCallbackPath(undefined)).toBeNull();
    expect(safeCallbackPath(null)).toBeNull();
    expect(safeCallbackPath("")).toBeNull();
    expect(safeCallbackPath("https://evil.example")).toBeNull();
    expect(safeCallbackPath("//evil.example/x")).toBeNull();
    expect(safeCallbackPath("/\\evil.example")).toBeNull();
    expect(safeCallbackPath("javascript:alert(1)")).toBeNull();
    expect(safeCallbackPath("/redirect?to=https://evil.example")).toBeNull();
  });
});

describe("safeCallbackPath pages", () => {
  it("drops a page this site does not have", () => {
    expect(safeCallbackPath("/en-US/no-such-page?x=1")).toBeNull();
    expect(safeCallbackPath("/en-US")).toBe("/en-US");
    expect(safeCallbackPath("/en-US?x=1#top")).toBe("/en-US?x=1#top");
  });

  it("keeps an address without a locale: it is no page", () => {
    expect(safeCallbackPath("/api/en-US/user/me")).toBe("/api/en-US/user/me");
  });
});

describe("safeCallbackPath length", () => {
  it("drops a path the signup field would refuse", () => {
    const fits = `/${"a".repeat(CALLBACK_URL_MAX_LENGTH - 1)}`;
    expect(safeCallbackPath(fits)).toBe(fits);
    expect(safeCallbackPath(`${fits}a`)).toBeNull();
  });
});

describe("authPageHref", () => {
  it("prefixes the locale and keeps a safe return path", () => {
    expect(authPageHref("en-US", "login", "/en-US/user/referral")).toBe(
      "/en-US/user/login?callbackUrl=%2Fen-US%2Fuser%2Freferral",
    );
    expect(authPageHref("de-DE", "signup", "/de-DE/user/referral")).toBe(
      "/de-DE/user/signup?callbackUrl=%2Fde-DE%2Fuser%2Freferral",
    );
  });

  it("drops a missing or unsafe return path", () => {
    expect(authPageHref("en-US", "login", null)).toBe("/en-US/user/login");
    expect(authPageHref("pl-PL", "signup", "https://evil.example")).toBe(
      "/pl-PL/user/signup",
    );
    expect(authPageHref("en-US", "reset-password", null)).toBe(
      "/en-US/user/reset-password",
    );
  });
});
