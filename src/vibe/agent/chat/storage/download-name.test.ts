import { describe, expect, it } from "bun:test";

import {
  fileDisposition,
  mediaDownloadHref,
  mediaDownloadName,
  sanitizeDownloadName,
  savedFileName,
  storedFilenameFor,
} from "./download-name";

const URL_MP4 =
  "/api/en-GLOBAL/vibe/agent/chat/threads/files/8d467523-3ad0-48c2-91d5-69828d5578a8/84f20ea7-1088-4cae-813c-d9663cc50427.mp4";

describe("media download names", () => {
  it("names a generated video after model and date with the stored extension", () => {
    expect(
      mediaDownloadName({
        url: URL_MP4,
        kind: "video",
        model: "kling-v2-5-turbo-i2v",
        createdAt: "2026-11-26T13:33:19.105Z",
      }),
    ).toBe("unbottled-kling-v2-5-turbo-i2v-2026-11-26.mp4");
  });

  it("falls back to the kind when no model is known", () => {
    expect(
      mediaDownloadName({ url: URL_MP4, kind: "video", createdAt: "2026-01-02T00:00:00Z" }),
    ).toBe("unbottled-video-2026-01-02.mp4");
  });

  it("forces the stored extension and strips unsafe characters", () => {
    expect(sanitizeDownloadName('../evil"name.exe', "abc.mp4")).toBe(
      "evil-name.mp4",
    );
    expect(sanitizeDownloadName("x", "no-extension")).toBeNull();
    expect(sanitizeDownloadName("///", "a.png")).toBeNull();
  });

  it("adds the download query only to own storage files", () => {
    expect(mediaDownloadHref(URL_MP4, "a.mp4")).toBe(`${URL_MP4}?download=a.mp4`);
    expect(mediaDownloadHref("https://cdn.example.com/v.mp4", "a.mp4")).toBe(
      "https://cdn.example.com/v.mp4",
    );
    expect(mediaDownloadHref(URL_MP4, null)).toBe(URL_MP4);
  });

  it("replaces a previous name before the fragment and keeps other query fields", () => {
    const url = `${URL_MP4}?fileExpires=1&fileSig=example&download=old#t=1`;
    expect(mediaDownloadHref(url, "new name.mp4")).toBe(
      `${URL_MP4}?fileExpires=1&fileSig=example&download=new+name.mp4#t=1`,
    );
  });

  it("builds an attachment header", () => {
    expect(fileDisposition("attachment", "a.mp4")).toBe(
      "attachment; filename=\"a.mp4\"; filename*=UTF-8''a.mp4",
    );
  });

  it("keeps headers ASCII and the real name in filename*", () => {
    const header = fileDisposition("inline", 'Über"sicht\n.html');
    expect(header).toBe(
      "inline; filename=\"_ber_sicht_.html\"; filename*=UTF-8''%C3%9Cber%22sicht%0A.html",
    );
    expect(() => new Headers({ "Content-Disposition": header })).not.toThrow();
    expect(() => fileDisposition("inline", "\uD800.txt")).not.toThrow();
  });

  it("names a stored file as it was saved, with its stored extension", () => {
    expect(savedFileName("DangerDucky-0.1.5.ino", "6e6d.ino")).toBe(
      "DangerDucky-0.1.5.ino",
    );
    expect(savedFileName("shot.png", "id.jpg")).toBe("shot.jpg");
    expect(savedFileName("photo", "id.webp")).toBe("photo.webp");
    expect(savedFileName("../up/Makefile", "id.Makefile")).toBe("Makefile");
    expect(savedFileName(undefined, "id.ino")).toBeNull();
  });
});

describe("storedFilenameFor", () => {
  it("names an image after its real type when the picked name disagrees", () => {
    expect(storedFilenameFor("id", "shot.png", "image/jpeg")).toBe("id.jpg");
    expect(storedFilenameFor("id", "photo", "image/webp")).toBe("id.webp");
  });

  it("keeps the uploaded extension otherwise", () => {
    expect(storedFilenameFor("id", "photo.JPEG", "image/jpeg")).toBe("id.JPEG");
    expect(storedFilenameFor("id", "notes.md", "text/plain")).toBe("id.md");
    expect(storedFilenameFor("id", "clip.mov", "video/mp4")).toBe("id.mov");
  });
});
