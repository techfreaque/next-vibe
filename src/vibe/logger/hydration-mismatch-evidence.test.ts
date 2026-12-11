/// <reference path="../unified-ui/hooks/jsdom.d.ts" />

import { describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import {
  compareHydratedText,
  isHydrationTextMismatch,
  readHydrationClientEnvironment,
  textShape,
} from "./hydration-mismatch-evidence";

function page(body: string): Document {
  return new JSDOM(`<!doctype html><body>${body}</body>`).window.document;
}

describe("compareHydratedText", () => {
  it("reports nothing for identical text", () => {
    const html = "<main><p>Hello</p><span>42</span></main>";
    expect(compareHydratedText(page(html), page(html))).toMatchObject({
      differenceCount: 0,
      differences: [],
    });
  });

  it("names the changed node by path with lengths and shapes, never the text", () => {
    const result = compareHydratedText(
      page("<main><div><span>12.5 credits</span></div><p>Same</p></main>"),
      page("<main><div><span>13 credits</span></div><p>Same</p></main>"),
    );
    expect(result.differenceCount).toBe(1);
    expect(result.differences[0]).toEqual({
      path: "main>div>span#0",
      kind: "changed",
      serverLength: 12,
      clientLength: 10,
      serverShape: "currency",
      clientShape: "currency",
    });
    expect(JSON.stringify(result)).not.toContain("credits");
  });

  it("reports nodes present on one side only and ignores scripts", () => {
    const result = compareHydratedText(
      page("<main><p>A</p><script>var x = 1</script></main>"),
      page("<main><p>A</p><p>B</p><script>var x = 2</script></main>"),
    );
    expect(result.differences.map((d) => d.kind)).toEqual(["client-only"]);
  });

  it("reports changed text before layout nodes the recovery render dropped", () => {
    // A phone loses the desktop sidebar once React re-renders on the client:
    // six server-only labels come first in document order, the real
    // mismatch (a date) comes last and must still be reported.
    const sidebar = ["Private", "Incognito", "Shared", "Public", "Background", "Remote"]
      .map((label) => `<button>${label}</button>`)
      .join("");
    const result = compareHydratedText(
      page(`<aside><nav>${sidebar}</nav></aside><main><span>January 7</span></main>`),
      page("<aside></aside><main><span>January 8</span></main>"),
    );
    expect(result.differenceCount).toBe(7);
    expect(result.changedCount).toBe(1);
    expect(result.differences[0]).toMatchObject({
      path: "main>span#0",
      kind: "changed",
    });
    expect(result.differences.slice(1).map((d) => d.kind)).toEqual(
      Array.from({ length: 4 }, () => "server-only"),
    );
  });
});

describe("readHydrationClientEnvironment", () => {
  it("names the language, locale and time zone that default formatting uses", () => {
    const env = readHydrationClientEnvironment();
    expect(typeof env.timeZone).toBe("string");
    expect(typeof env.intlLocale).toBe("string");
    expect(Number.isInteger(env.utcOffsetMinutes)).toBe(true);
  });
});

describe("textShape", () => {
  it("classifies without exposing content", () => {
    expect(textShape("  ")).toBe("empty");
    expect(textShape("1,204.5")).toBe("number");
    expect(textShape("5 minutes ago")).toBe("date-or-time");
    expect(textShape("Hello")).toBe("short-word");
    expect(textShape("A longer sentence about nothing")).toBe("text");
  });
});

describe("isHydrationTextMismatch", () => {
  it("matches the text-mismatch React errors only", () => {
    expect(isHydrationTextMismatch("Minified React error #418; visit")).toBe(
      true,
    );
    expect(isHydrationTextMismatch("Minified React error #419; visit")).toBe(
      false,
    );
  });
});
