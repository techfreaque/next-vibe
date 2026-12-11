import { afterEach, describe, expect, it } from "bun:test";

import { mediaUrlSchema } from "../agent/chat/storage/storage-url";
import { attachmentTargetTag } from "./attachment-target";

const realParse = URL.parse;
const realCanParse = URL.canParse;

/** Chrome < 126 and Safari < 18 ship neither static method (prod ab318e75 12-11). */
function removeStaticUrlParsers(): void {
  Reflect.deleteProperty(URL, "parse");
  Reflect.deleteProperty(URL, "canParse");
}

afterEach(() => {
  Object.defineProperty(URL, "parse", {
    value: realParse,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(URL, "canParse", {
    value: realCanParse,
    configurable: true,
    writable: true,
  });
});

describe("browser URL helpers without URL.parse / URL.canParse", () => {
  it("tags a same-origin attachment and rejects junk without throwing", async () => {
    removeStaticUrlParsers();
    const origin = "https://example.com";
    const file = "/api/en-GLOBAL/vibe/agent/chat/threads/files/thread/image.webp";
    expect(await attachmentTargetTag(`${origin}${file}`, origin)).toHaveLength(12);
    expect(await attachmentTargetTag(file, "not a url")).toBeNull();
    expect(await attachmentTargetTag("https://other.test/x.png", origin)).toBeNull();
  });

  it("validates media URLs", () => {
    removeStaticUrlParsers();
    expect(mediaUrlSchema.safeParse("https://example.com/a.png").success).toBe(true);
    expect(mediaUrlSchema.safeParse("no url").success).toBe(false);
  });
});
