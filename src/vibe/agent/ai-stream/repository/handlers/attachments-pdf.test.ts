import { describe, expect, it, mock } from "bun:test";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { extractDocumentText } from "./attachments";

const PDF_MIME = "application/pdf";

function recordingLogger(): {
  logger: EndpointLogger;
  info: ReturnType<typeof mock<EndpointLogger["info"]>>;
  error: ReturnType<typeof mock<EndpointLogger["error"]>>;
} {
  const info = mock<EndpointLogger["info"]>(() => undefined);
  const error = mock<EndpointLogger["error"]>(() => undefined);
  return {
    info,
    error,
    logger: {
      isDebugEnabled: false,
      error,
      debug: () => undefined,
      info,
      warn: () => undefined,
      vibe: () => undefined,
    },
  };
}

describe("chat attachment PDF extraction", () => {
  it("records a PDF without any document catalog as a broken upload", async () => {
    // Header, objects and %%EOF, but no /Catalog anywhere: pdf.js's
    // recovery pass finds no root (prod 12-18 zyfb-DMIxZ5m6xBd).
    const buffer = Buffer.from(
      "%PDF-1.7\n1 0 obj\n<< /Length 5 >>\nstream\nhello\nendstream\nendobj\n2 0 obj\n<< /Foo /Bar >>\nendobj\ntrailer\n<< /Size 3 >>\n%%EOF\n",
      "latin1",
    );
    const { logger, info, error } = recordingLogger();

    const result = await extractDocumentText(buffer, PDF_MIME, logger);

    expect(result).toEqual({ text: null, reason: "unreadable" });
    expect(error).not.toHaveBeenCalled();
    const outcome = info.mock.calls.find(
      ([message]) => message === OperationalOutcome.PDF_WITHOUT_DOCUMENT_ROOT,
    );
    expect(outcome?.[1]).toMatchObject({
      errorName: "InvalidPDFException",
      startsWithPdfHeader: true,
      endsWithEofMarker: true,
      hasCatalog: false,
      hasObjectStreams: false,
      objectCount: 2,
    });
  });

  it("keeps the error when the file names a catalog the parser could not read", async () => {
    const buffer = Buffer.from(
      "%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 9 0 R >>\nendobj\ntrailer\n<< /Size 2 /Root 1 0 R >>\n%%EOF\n",
      "latin1",
    );
    const { logger, info, error } = recordingLogger();

    const result = await extractDocumentText(buffer, PDF_MIME, logger);

    expect(result).toEqual({ text: null, reason: "unreadable" });
    expect(error.mock.calls[0]?.[0]).toBe(
      "[DocumentExtractor] PDF extraction failed",
    );
    expect(
      info.mock.calls.some(
        ([message]) =>
          message === OperationalOutcome.PDF_WITHOUT_DOCUMENT_ROOT,
      ),
    ).toBe(false);
  });
});
