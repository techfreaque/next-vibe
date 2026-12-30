import { describe, expect, it } from "bun:test";

import {
  cortexDocumentFilename,
  cortexDocumentMimeType,
  cortexDownloadUrl,
  isCortexDownloadUrl,
} from "./document-download";

describe("Cortex document download", () => {
  it("serves an HTML document as HTML with its own name", () => {
    const path = "/documents/serie-nur-zuschauen.html";
    expect(cortexDocumentMimeType(path)).toBe("text/html; charset=utf-8");
    expect(cortexDocumentFilename(path)).toBe("serie-nur-zuschauen.html");
  });

  it("falls back to plain text and a .md name", () => {
    expect(cortexDocumentMimeType("/documents/notes/README")).toBe(
      "text/plain; charset=utf-8",
    );
    expect(cortexDocumentFilename("/memories/3")).toBe("3.md");
    expect(cortexDocumentMimeType("/documents/a.MD")).toBe(
      "text/markdown; charset=utf-8",
    );
  });

  it("builds one stable, encoded link", () => {
    expect(
      cortexDownloadUrl(
        "https://unbottled.ai/",
        "de-DE",
        "/documents/Übersicht 1.html",
      ),
    ).toBe(
      "https://unbottled.ai/api/de-DE/vibe/agent/cortex/read?download=true&path=%2Fdocuments%2F%C3%9Cbersicht+1.html",
    );
  });

  it("replaces what a file name cannot hold", () => {
    expect(cortexDocumentFilename('/documents/a"b.html')).toBe("a_b.html");
  });

  it("tells a download link from a link to the file's page", () => {
    const link = cortexDownloadUrl("", "en-US", "/documents/a.ino");
    expect(isCortexDownloadUrl(link)).toBe(true);
    expect(isCortexDownloadUrl(link.replace("download=true&", ""))).toBe(false);
    expect(isCortexDownloadUrl("/documents/a.ino")).toBe(false);
  });
});
