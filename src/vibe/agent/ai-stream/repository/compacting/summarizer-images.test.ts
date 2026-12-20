import { describe, expect, it } from "bun:test";

import { SUMMARIZER_IMAGE_MARKER, summarizerUserContent } from "./core";

describe("summarizer input images", () => {
  it("reads images as text markers and keeps their labels (prod VmZxv6CK)", () => {
    const label = { type: "text" as const, text: "[Attached image fileUrl: /uploads/a.png]" };
    expect(
      summarizerUserContent([
        label,
        { type: "image", image: "data:image/png;base64,AAAA" },
        { type: "file", data: "https://cdn.example.com/b.jpg", mediaType: "image/jpeg" },
        { type: "file", data: "data:application/pdf;base64,AAAA", mediaType: "application/pdf" },
      ]),
    ).toEqual([
      label,
      { type: "text", text: SUMMARIZER_IMAGE_MARKER },
      { type: "text", text: SUMMARIZER_IMAGE_MARKER },
      { type: "file", data: "data:application/pdf;base64,AAAA", mediaType: "application/pdf" },
    ]);
  });
});
