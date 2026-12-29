import { describe, expect, it } from "bun:test";

import { directPageHasContent } from "./direct-early";
import type { DirectLaneResult } from "./direct-fetch";

function page(html: string, contentType = "text/html"): DirectLaneResult {
  return {
    ok: true,
    html,
    currentUrl: "https://example.test/",
    statusCode: 200,
    evidence: {
      outcome: "recovered",
      contentType,
      deadlineMs: 1,
      elapsedMs: 1,
    } as never,
  };
}

describe("directPageHasContent", () => {
  it("accepts an HTML page with real text", () => {
    const text = "An ordinary article sentence. ".repeat(30);
    expect(directPageHasContent(page(`<html><body><p>${text}</p></body></html>`))).toBe(true);
  });

  it("rejects a script shell with almost no text", () => {
    const shell = `<html><body><div id="root"></div><script>${"x".repeat(5000)}</script></body></html>`;
    expect(directPageHasContent(page(shell))).toBe(false);
  });

  it("rejects a challenge page", () => {
    const challenge = `<html><head><title>Just a moment...</title></head><body>${"text ".repeat(200)}</body></html>`;
    expect(directPageHasContent(page(challenge))).toBe(false);
  });

  it("accepts JSON and refuses a failed lane", () => {
    expect(directPageHasContent(page('{"a":1}', "application/json"))).toBe(true);
    expect(
      directPageHasContent({ ok: false, evidence: { outcome: "http-status", deadlineMs: 1, elapsedMs: 1 } }),
    ).toBe(false);
  });
});
