import { describe, expect, it } from "bun:test";

import { resolveImageMediaType } from "./image-media-type";
import {
  attachInlineMedia,
  InlineMedia,
  inlineMediaOf,
} from "./inline-media";

const JPEG = Buffer.concat([
  Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
  Buffer.alloc(1001, 7),
]);

describe("InlineMedia", () => {
  it("answers the same from bytes and from base64", () => {
    const base64 = JPEG.toString("base64");
    for (const media of [
      InlineMedia.fromBytes(JPEG),
      InlineMedia.fromBase64(base64),
    ]) {
      expect(media.byteLength).toBe(JPEG.byteLength);
      expect(resolveImageMediaType(media.head, "image/png")).toBe("image/jpeg");
      expect(media.base64).toBe(base64);
      expect(media.bytes.equals(JPEG)).toBe(true);
    }
  });

  it("makes the other form once and hands out the one it was given", () => {
    const fromBytes = InlineMedia.fromBytes(JPEG);
    expect(fromBytes.bytes).toBe(JPEG);
    const fromBase64 = InlineMedia.fromBase64(JPEG.toString("base64"));
    expect(fromBase64.bytes).toBe(fromBase64.bytes);
  });
});

describe("attachInlineMedia", () => {
  const upload: { id: string; data?: string } = { id: "a" };

  it("hands the same bytes to the converter and base64 to everyone else", () => {
    const attachment = attachInlineMedia({ ...upload }, JPEG);
    expect(inlineMediaOf(attachment)?.bytes).toBe(JPEG);
    expect(attachment.data).toBe(JPEG.toString("base64"));
    expect(JSON.parse(JSON.stringify(attachment))).toEqual({
      id: "a",
      data: JPEG.toString("base64"),
    });
  });

  it("keeps the file in a copy of the attachment", () => {
    const copy = { ...attachInlineMedia({ ...upload }, JPEG) };
    expect(inlineMediaOf(copy)?.bytes.equals(JPEG)).toBe(true);
  });

  it("answers null for a linked file", () => {
    expect(inlineMediaOf(upload)).toBeNull();
  });
});
