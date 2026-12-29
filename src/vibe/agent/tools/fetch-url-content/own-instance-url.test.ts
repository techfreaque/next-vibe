import { describe, expect, it } from "bun:test";

import {
  isOwnInstanceUrl,
  isOwnPublicPage,
  ownInstancePathCategory,
} from "./own-instance-url";

describe("isOwnInstanceUrl", () => {
  const app = "https://unbottled.ai";
  it("matches the app origin, its www alias and relative paths", () => {
    expect(isOwnInstanceUrl("https://unbottled.ai/api/en-US/x", app)).toBe(
      true,
    );
    expect(isOwnInstanceUrl("https://www.unbottled.ai/api/x", app)).toBe(true);
    expect(isOwnInstanceUrl("/api/en-US/x", app)).toBe(true);
  });
  it("leaves other hosts alone", () => {
    expect(isOwnInstanceUrl("https://example.com/api/x", app)).toBe(false);
    expect(isOwnInstanceUrl("https://unbottled.ai.evil.io/a", app)).toBe(false);
    expect(isOwnInstanceUrl("javascript:alert(1)", app)).toBe(false);
  });
});

describe("ownInstancePathCategory", () => {
  const app = "https://unbottled.ai";
  it("classifies structural app route families without exposing IDs or slugs", () => {
    expect(ownInstancePathCategory("https://unbottled.ai/", app)).toBe("root");
    expect(ownInstancePathCategory("https://unbottled.ai/en-GLOBAL", app)).toBe(
      "root",
    );
    expect(
      ownInstancePathCategory("https://unbottled.ai/api/en-US/vibe/x", app),
    ).toBe("api");
    expect(
      ownInstancePathCategory("https://unbottled.ai/en-US/threads/abc", app),
    ).toBe("threads");
    expect(
      ownInstancePathCategory("https://unbottled.ai/de-DE/models/foo", app),
    ).toBe("models");
    expect(
      ownInstancePathCategory("https://unbottled.ai/en-GLOBAL/story/bar", app),
    ).toBe("story");
    expect(
      ownInstancePathCategory("/en-US/skills/custom-id?secret=1", app),
    ).toBe("skills");
    expect(ownInstancePathCategory("/files/1234", app)).toBe("files");
    expect(
      ownInstancePathCategory("https://unbottled.ai/de-DE/pricing", app),
    ).toBe("pricing");
    expect(
      ownInstancePathCategory(
        "https://unbottled.ai/en-US/media-studio/image",
        app,
      ),
    ).toBe("media-studio");
    expect(ownInstancePathCategory("/uploads/abc.png", app)).toBe("uploads");
    expect(
      ownInstancePathCategory("https://unbottled.ai/en-US/unknown/id", app),
    ).toBe("other");
  });
});

describe("isOwnPublicPage", () => {
  const app = "https://app.example.com";
  it("lets Fetch URL read pages that need no account (prod A2YDko13)", () => {
    for (const path of [
      "/",
      "/en-GLOBAL/help",
      "/en-US/docs/api",
      "/de-DE/pricing",
      "/pl-PL/story/blog/some-post",
      "/en-US/models/guide",
      "/en-US/subscription",
      "/en-GLOBAL/subscription/overview",
      "/subscription/buy/",
      "/en-US/media-studio/image",
    ]) {
      expect(isOwnPublicPage(`${app}${path}`, app), path).toBe(true);
    }
  });
  it("keeps account pages, API routes, query strings and other sites out", () => {
    for (const url of [
      `${app}/en-US/user/api-keys`,
      `${app}/en-US/threads/private/x`,
      `${app}/en-US/subscription/history`,
      `${app}/en-US/subscription/overview?payment=success`,
      `${app}/en-US/tools/x`,
      `${app}/api/en-US/vibe/agent/user/me`,
      `${app}/en-US/help?token=1`,
      "/en-US/help",
      "https://example.org/en-US/help",
    ]) {
      expect(isOwnPublicPage(url, app), url).toBe(false);
    }
  });
});
