import { parentPort } from "node:worker_threads";

import type { PDFParse } from "pdf-parse";

type PdfParseFailure = {
  error: string;
  errorName: string | null;
  sizeBytes: number;
  startsWithPdfHeader: boolean;
  endsWithEofMarker: boolean;
  leadingBytes: string;
  hasCatalog: boolean;
  hasObjectStreams: boolean;
  hasEncrypt: boolean;
  objectCount: number;
};

export type PdfTextReply =
  | { kind: "text"; text: string }
  | { kind: "error"; evidence: PdfParseFailure };

async function extract(bytes: Uint8Array): Promise<PdfTextReply> {
  const buffer = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let parser: PDFParse | undefined;
  try {
    const pdf = await import("pdf-parse");
    // PDF.js can transfer the parse buffer. Keep the receipt bytes available.
    parser = new pdf.PDFParse({ data: new Uint8Array(bytes) });
    const result = await parser.getText();
    return { kind: "text", text: result.text.trim() };
  } catch (error) {
    const head = buffer.subarray(0, 1024).toString("latin1");
    const tail = buffer
      .subarray(Math.max(0, buffer.length - 1024))
      .toString("latin1");
    const raw = buffer.toString("latin1");
    return {
      kind: "error",
      evidence: {
        error: error instanceof Error ? error.message : String(error),
        errorName: error instanceof Error ? error.name : null,
        sizeBytes: buffer.length,
        startsWithPdfHeader: head.includes("%PDF-"),
        endsWithEofMarker: tail.includes("%%EOF"),
        leadingBytes: buffer.subarray(0, 8).toString("hex"),
        hasCatalog: /\/Type\s*\/Catalog/.test(raw),
        hasObjectStreams: /\/Type\s*\/ObjStm/.test(raw),
        hasEncrypt: /\/Encrypt\b/.test(raw),
        objectCount: raw.match(/\d+\s+\d+\s+obj\b/g)?.length ?? 0,
      },
    };
  } finally {
    await parser?.destroy().catch(() => undefined);
  }
}

async function onMessage(bytes: Uint8Array): Promise<void> {
  const reply = await extract(bytes);
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
  parentPort?.postMessage(reply);
}

parentPort?.on("message", (bytes: Uint8Array) => {
  void onMessage(bytes);
});
