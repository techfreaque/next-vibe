import { describe, expect, test } from "bun:test";

import {
  inlineAttachmentMimeType,
  withoutAttachmentBytes,
} from "./attachment-safety";

describe("inlineAttachmentMimeType", () => {
  test("keeps raster images, audio and video", () => {
    expect(inlineAttachmentMimeType("image/png")).toBe("image/png");
    expect(inlineAttachmentMimeType("IMAGE/JPEG")).toBe("image/jpeg");
    expect(inlineAttachmentMimeType("audio/webm;codecs=opus")).toBe(
      "audio/webm",
    );
    expect(inlineAttachmentMimeType("video/mp4")).toBe("video/mp4");
  });

  test("downgrades types that run script from a same-origin blob", () => {
    for (const type of [
      "image/svg+xml",
      "image/svg+xml; charset=utf-8",
      "text/html",
      "application/xhtml+xml",
      "text/xml",
      "text/xsl",
      "application/pdf",
      "",
      "image/png\ntext/html",
    ]) {
      expect(inlineAttachmentMimeType(type)).toBe("application/octet-stream");
    }
  });
});

describe("withoutAttachmentBytes", () => {
  test("drops inline bytes and unknown keys from posted attachments", () => {
    const stored = withoutAttachmentBytes({
      isQueued: true,
      attachments: [
        {
          id: "a1",
          url: "",
          filename: "x.svg",
          mimeType: "image/svg+xml",
          size: 10,
          data: "PHN2Zz48L3N2Zz4=",
        },
      ],
    });
    expect(stored).toEqual({
      isQueued: true,
      attachments: [
        {
          id: "a1",
          url: "",
          filename: "x.svg",
          mimeType: "image/svg+xml",
          size: 10,
        },
      ],
    });
  });

  test("leaves metadata without attachments untouched", () => {
    expect(withoutAttachmentBytes(undefined)).toEqual({});
    expect(withoutAttachmentBytes({ isQueued: true })).toEqual({
      isQueued: true,
    });
  });
});
