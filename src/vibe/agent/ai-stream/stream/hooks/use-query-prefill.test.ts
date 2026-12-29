import { describe, expect, it } from "bun:test";

import { linkStillInUrl } from "./use-query-prefill";

describe("a prefilled chat link", () => {
  const link = "/en-US/threads/incognito/new";
  const chat = "/en-US/threads/incognito/4775bcb2-ffe7-4d8a-adb6-faf993eba55a";

  it("applies while the address bar shows it", () => {
    expect(
      linkStillInUrl(`https://example.com${link}?model=glm-5.3`, link),
    ).toBe(true);
    expect(linkStillInUrl(`https://example.com${link}?q=hi`, link)).toBe(true);
  });

  it("never pulls an open chat back to a new one", () => {
    expect(linkStillInUrl(`https://example.com${chat}`, link)).toBe(false);
    expect(linkStillInUrl(`https://example.com${chat}?model=x`, link)).toBe(
      false,
    );
  });

  it("applies once", () => {
    expect(linkStillInUrl(`https://example.com${link}`, link)).toBe(false);
    expect(linkStillInUrl(`https://example.com${link}?tab=1`, link)).toBe(
      false,
    );
  });

  it("leaves the search of another page alone", () => {
    const cortex = "/en-US/cortex";
    expect(linkStillInUrl(`https://example.com${cortex}?q=Graz`, cortex)).toBe(
      false,
    );
  });

  it("applies where there is no address bar", () => {
    expect(linkStillInUrl("app://native", link)).toBe(true);
  });
});
