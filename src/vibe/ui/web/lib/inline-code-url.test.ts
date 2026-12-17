import { describe, expect, it } from "bun:test";

import { inlineCodeLinkUrl } from "./inline-code-url";

describe("inlineCodeLinkUrl", () => {
  it("accepts a lone http(s) URL", () => {
    const url =
      "https://unbottled.ai/api/en-US/vibe/agent/cortex/read?download=true&path=%2Fdocuments%2Fa.ino";
    expect(inlineCodeLinkUrl(url)).toBe(url);
    expect(inlineCodeLinkUrl(` ${url}\n`)).toBe(url);
  });
  it("rejects code that only contains a URL among other text", () => {
    expect(inlineCodeLinkUrl("curl https://x.io/a")).toBeNull();
    expect(inlineCodeLinkUrl("javascript:alert(1)")).toBeNull();
    expect(inlineCodeLinkUrl("#define X 1")).toBeNull();
    expect(inlineCodeLinkUrl("https://")).toBeNull();
  });
});
