import { describe, expect, test } from "bun:test";

import {
  ATTACHMENT_DOWNSCALE_MIN_BYTES,
  downscaleLargeAttachment,
} from "./attachment-downscale";

describe("downscaleLargeAttachment", () => {
  test("keeps small images, non-images and files the environment cannot decode", async () => {
    const small = new File([new Uint8Array(1024)], "a.png", {
      type: "image/png",
    });
    expect(await downscaleLargeAttachment(small)).toBeNull();
    const bigPdf = new File(
      [new Uint8Array(ATTACHMENT_DOWNSCALE_MIN_BYTES + 1)],
      "a.pdf",
      { type: "application/pdf" },
    );
    expect(await downscaleLargeAttachment(bigPdf)).toBeNull();
    // No createImageBitmap outside a browser: the original stays.
    const bigPng = new File(
      [new Uint8Array(ATTACHMENT_DOWNSCALE_MIN_BYTES + 1)],
      "b.png",
      { type: "image/png" },
    );
    expect(await downscaleLargeAttachment(bigPng)).toBeNull();
  });
});
