import { describe, expect, it } from "bun:test";

import { resolvePreviewImageSrc } from "./image-modes";

describe("resolvePreviewImageSrc", () => {
  it("accepts root-relative local and storage paths", () => {
    expect(
      resolvePreviewImageSrc("/api/en-US/vibe/agent/chat/threads/files/a.png"),
    ).toBe("/api/en-US/vibe/agent/chat/threads/files/a.png");
    expect(resolvePreviewImageSrc("  /images/example.webp  ")).toBe(
      "/images/example.webp",
    );
  });

  it("accepts complete http(s) URLs with valid hosts", () => {
    expect(resolvePreviewImageSrc("https://example.test/photo.png")).toBe(
      "https://example.test/photo.png",
    );
    expect(resolvePreviewImageSrc("http://localhost:3000/sample.jpg")).toBe(
      "http://localhost:3000/sample.jpg",
    );
    expect(
      resolvePreviewImageSrc("https://photos.example.test/share-link"),
    ).toBe("https://photos.example.test/share-link");
  });

  it("skips empty strings, partial keystrokes, protocol-relative paths, and non-web schemes", () => {
    expect(resolvePreviewImageSrc(undefined)).toBeUndefined();
    expect(resolvePreviewImageSrc("")).toBeUndefined();
    expect(resolvePreviewImageSrc("   ")).toBeUndefined();
    expect(resolvePreviewImageSrc("h")).toBeUndefined();
    expect(resolvePreviewImageSrc("https://")).toBeUndefined();
    expect(resolvePreviewImageSrc("https://photos")).toBeUndefined();
    expect(resolvePreviewImageSrc("https://photos.")).toBeUndefined();
    expect(resolvePreviewImageSrc("https://.example.test/a.png")).toBeUndefined();
    expect(resolvePreviewImageSrc("https://example..test/a.png")).toBeUndefined();
    expect(resolvePreviewImageSrc("//example.test/a.png")).toBeUndefined();
    expect(resolvePreviewImageSrc("ftp://example.test/a.png")).toBeUndefined();
    expect(resolvePreviewImageSrc("javascript:alert(1)")).toBeUndefined();
    expect(
      resolvePreviewImageSrc("data:image/png;base64,iVBORw0KGgo="),
    ).toBeUndefined();
  });
});
