import { describe, expect, test } from "bun:test";

import {
  ATTACHMENT_DOWNSCALE_MIN_BYTES,
  downscaleAttachmentsForUpload,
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

describe("downscaleAttachmentsForUpload", () => {
  test("keeps order and the files it cannot shrink", async () => {
    const text = new File(["a"], "a.txt", { type: "text/plain" });
    const photo = new File(
      [new Uint8Array(ATTACHMENT_DOWNSCALE_MIN_BYTES)],
      "b.jpg",
      { type: "image/jpeg" },
    );
    const files = await downscaleAttachmentsForUpload([text, photo]);
    expect(files?.[0]).toBe(text);
    expect(files?.[1]).toBe(photo);
    expect(await downscaleAttachmentsForUpload(undefined)).toBeUndefined();
  });

  test("encodes a picked file once for the composer and the send", () => {
    const photo = new File(
      [new Uint8Array(ATTACHMENT_DOWNSCALE_MIN_BYTES)],
      "b.png",
      { type: "image/png" },
    );
    expect(downscaleLargeAttachment(photo)).toBe(
      downscaleLargeAttachment(photo),
    );
  });
});
