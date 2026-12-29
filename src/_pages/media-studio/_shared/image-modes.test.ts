import { describe, expect, it } from "bun:test";

import {
  isValidStudioMediaReference,
  resolveReferenceSrc,
} from "./image-modes";

describe("resolveReferenceSrc", () => {
  it("accepts root-relative local paths", () => {
    expect(resolveReferenceSrc("  /images/example.webp  ")).toBe(
      "/images/example.webp",
    );
  });

  it("accepts complete http(s) URLs with valid hosts", () => {
    expect(resolveReferenceSrc("https://example.test/photo.png")).toBe(
      "https://example.test/photo.png",
    );
    expect(resolveReferenceSrc("http://localhost:3000/sample.jpg")).toBe(
      "http://localhost:3000/sample.jpg",
    );
    expect(
      resolveReferenceSrc("https://photos.example.test/share-link"),
    ).toBe("https://photos.example.test/share-link");
  });

  it("skips empty strings, partial keystrokes, protocol-relative paths, and non-web schemes", () => {
    expect(resolveReferenceSrc(undefined)).toBeUndefined();
    expect(resolveReferenceSrc("")).toBeUndefined();
    expect(resolveReferenceSrc("   ")).toBeUndefined();
    expect(resolveReferenceSrc("h")).toBeUndefined();
    expect(resolveReferenceSrc("https://")).toBeUndefined();
    expect(resolveReferenceSrc("https://photos")).toBeUndefined();
    expect(resolveReferenceSrc("https://photos.")).toBeUndefined();
    expect(
      resolveReferenceSrc("https://.example.test/a.png"),
    ).toBeUndefined();
    expect(
      resolveReferenceSrc("https://example..test/a.png"),
    ).toBeUndefined();
    expect(resolveReferenceSrc("//example.test/a.png")).toBeUndefined();
    expect(resolveReferenceSrc("ftp://example.test/a.png")).toBeUndefined();
    expect(resolveReferenceSrc("javascript:alert(1)")).toBeUndefined();
    expect(
      resolveReferenceSrc("data:image/png;base64,iVBORw0KGgo="),
    ).toBeUndefined();
  });

  it("rejects partial or backspaced internal thread-file paths until an image filename is complete", () => {
    const completeRelative =
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee.webp";
    const completeAbsolute = `https://example.test${completeRelative}?v=1`;
    expect(resolveReferenceSrc(completeRelative)).toBe(completeRelative);
    expect(resolveReferenceSrc(completeAbsolute)).toBe(
      `${completeRelative}?v=1`,
    );

    for (const partial of [
      // No thread at all, and a thread id cut by one group (prod -8n7UwZ2hEMr0Vpx).
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/a.png",
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-5555/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee.webp",
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee.web",
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee.w",
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee.",
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/aaaaaaaa",
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/a",
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/",
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/.png",
      "https://example.test/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/aaaaaaaa",
    ]) {
      expect(resolveReferenceSrc(partial)).toBeUndefined();
    }
  });
});

describe("isValidStudioMediaReference", () => {
  it("accepts complete http(s), own storage, and base64 data URIs", () => {
    expect(isValidStudioMediaReference("https://example.test/photo.png")).toBe(
      true,
    );
    expect(
      isValidStudioMediaReference("  https://example.test/photo.webp  "),
    ).toBe(true);
    expect(
      isValidStudioMediaReference(
        "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee.png",
      ),
    ).toBe(true);
    expect(
      isValidStudioMediaReference("data:image/png;base64,iVBORw0KGgo="),
    ).toBe(true);
  });

  it("takes an own sound as a sound, not as a picture", () => {
    const song =
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-2222-4333-8444-555555555555/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee.mp3";
    expect(isValidStudioMediaReference(song, "audio")).toBe(true);
    expect(isValidStudioMediaReference(song)).toBe(false);
  });

  it("rejects bare domains, local paths, non-storage relative paths, and blob URLs", () => {
    for (const bad of [
      undefined,
      "",
      "   ",
      "example.test/photo.png",
      "C:\\Users\\demo\\photo.png",
      "/images/example.webp",
      "blob:https://example.test/1234",
      "file:///tmp/photo.png",
      "https://",
      "https://localhost-invalid",
    ]) {
      expect(isValidStudioMediaReference(bad)).toBe(false);
    }
  });
});
