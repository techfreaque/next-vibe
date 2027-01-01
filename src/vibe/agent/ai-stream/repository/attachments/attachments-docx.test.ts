import { describe, expect, it, mock } from "bun:test";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { utils, write } from "xlsx";

import { extractDocumentText, unreadableDocumentNote } from "./attachments";
import { closeOfficeTextWorker } from "./office-text";

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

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

function crc32(data: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Build a minimal uncompressed ZIP archive from name/content entries. */
function makeStoredZip(entries: Array<{ name: string; data: string }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = Buffer.from(entry.name, "utf8");
    const dataBytes = Buffer.from(entry.data, "utf8");
    const checksum = crc32(dataBytes);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(0, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(dataBytes.length, 18);
    localHeader.writeUInt32LE(dataBytes.length, 22);
    localHeader.writeUInt16LE(nameBytes.length, 26);
    localHeader.writeUInt16LE(0, 28);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(dataBytes.length, 20);
    centralHeader.writeUInt32LE(dataBytes.length, 24);
    centralHeader.writeUInt16LE(nameBytes.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    localParts.push(localHeader, nameBytes, dataBytes);
    centralParts.push(centralHeader, nameBytes);
    offset += localHeader.length + nameBytes.length + dataBytes.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDirectory.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDirectory, eocd]);
}

function docxFixture(): Buffer {
  return makeStoredZip([
    {
      name: "word/document.xml",
      data: '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Hello DOCX</w:t></w:r></w:p></w:body></w:document>',
    },
  ]);
}

describe("chat attachment DOCX extraction", () => {
  it("extracts text from a valid DOCX archive", async () => {
    const { logger, info, error } = recordingLogger();

    const result = await extractDocumentText(docxFixture(), DOCX_MIME, logger);

    expect(result).toEqual({ text: "Hello DOCX" });
    expect(error).not.toHaveBeenCalled();
    expect(info).not.toHaveBeenCalled();
  });

  it("keeps overlapping DOCX and spreadsheet replies with their callers", async () => {
    const docx = docxFixture();
    const workbook = utils.book_new();
    utils.book_append_sheet(
      workbook,
      utils.aoa_to_sheet([["Workbook text"]]),
      "Notes",
    );
    const spreadsheetBytes = Buffer.from(
      write(workbook, { type: "buffer", bookType: "xlsx" }),
    );
    const { logger, info, error } = recordingLogger();

    const result = await Promise.all([
      extractDocumentText(docx, DOCX_MIME, logger),
      extractDocumentText(
        spreadsheetBytes,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        logger,
      ),
      extractDocumentText(docx, DOCX_MIME, logger),
    ]);

    expect(result).toEqual([
      { text: "Hello DOCX" },
      { text: "[Sheet: Notes]\nWorkbook text" },
      { text: "Hello DOCX" },
    ]);
    expect(info).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it("reports a stopped worker and starts a fresh worker on the next parse", async () => {
    const { logger, info, error } = recordingLogger();
    const pending = extractDocumentText(
      Buffer.from("invalid"),
      DOCX_MIME,
      logger,
    );
    await closeOfficeTextWorker();

    expect(await pending).toEqual({ text: null, reason: "unreadable" });
    expect(error.mock.calls[0]?.[0]).toBe(
      "[DocumentExtractor] DOCX extraction failed",
    );
    expect(info).not.toHaveBeenCalled();
    expect(await extractDocumentText(docxFixture(), DOCX_MIME, logger)).toEqual({
      text: "Hello DOCX",
    });
  });

  it("records a renamed legacy OLE .doc / encrypted Office upload as a broken upload without logging an error", async () => {
    const oleBuffer = Buffer.concat([
      Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
      Buffer.from("legacy binary doc payload", "latin1"),
    ]);
    const { logger, info, error } = recordingLogger();

    const result = await extractDocumentText(oleBuffer, DOCX_MIME, logger);

    expect(result).toEqual({
      text: null,
      reason: "unreadable",
      cause: "legacy-format",
    });
    expect(error).not.toHaveBeenCalled();
    const outcome = info.mock.calls.find(
      ([message]) => message === OperationalOutcome.DOCX_WITHOUT_ZIP_CONTAINER,
    );
    expect(outcome?.[1]).toMatchObject({
      sizeBytes: oleBuffer.length,
      leadingBytes: "d0cf11e0a1b11ae1",
      startsWithZipHeader: false,
      startsWithOleHeader: true,
      hasEndOfCentralDirectory: false,
    });
  });

  it("records a truncated ZIP upload without an End of Central Directory as a broken upload", async () => {
    const truncatedZip = Buffer.concat([
      Buffer.from([0x50, 0x4b, 0x03, 0x04]),
      Buffer.from("truncated zip payload without eocd", "latin1"),
    ]);
    const { logger, info, error } = recordingLogger();

    const result = await extractDocumentText(truncatedZip, DOCX_MIME, logger);

    expect(result).toEqual({
      text: null,
      reason: "unreadable",
      cause: "damaged",
    });
    expect(error).not.toHaveBeenCalled();
    const outcome = info.mock.calls.find(
      ([message]) => message === OperationalOutcome.DOCX_WITHOUT_ZIP_CONTAINER,
    );
    expect(outcome?.[1]).toMatchObject({
      sizeBytes: truncatedZip.length,
      startsWithZipHeader: true,
      startsWithOleHeader: false,
      hasEndOfCentralDirectory: false,
    });
  });

  it("keeps the error with structural evidence when a real ZIP container fails DOCX parsing", async () => {
    const zipWithoutWordXml = makeStoredZip([
      { name: "notes.txt", data: "not a docx package" },
    ]);
    const { logger, info, error } = recordingLogger();

    const result = await extractDocumentText(
      zipWithoutWordXml,
      DOCX_MIME,
      logger,
    );

    expect(result).toEqual({ text: null, reason: "unreadable" });
    expect(error.mock.calls[0]?.[0]).toBe(
      "[DocumentExtractor] DOCX extraction failed",
    );
    expect(error.mock.calls[0]?.[1]).toMatchObject({
      sizeBytes: zipWithoutWordXml.length,
      startsWithZipHeader: true,
      startsWithOleHeader: false,
      hasEndOfCentralDirectory: true,
    });
    expect(
      info.mock.calls.some(
        ([message]) =>
          message === OperationalOutcome.DOCX_WITHOUT_ZIP_CONTAINER,
      ),
    ).toBe(false);
  });
});

describe("unreadable Office uploads", () => {
  it("says what a Word file without text holds", async () => {
    const { logger, error } = recordingLogger();
    const result = await extractDocumentText(
      makeStoredZip([
        {
          name: "word/document.xml",
          data: '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p/></w:body></w:document>',
        },
        { name: "word/media/image1.png", data: "x" },
        { name: "word/media/image2.png", data: "x" },
      ]),
      DOCX_MIME,
      logger,
    );
    expect(result).toEqual({
      text: null,
      reason: "empty",
      cause: "no-text",
      holds: { pictures: 2, embeddedDocuments: 0, hasComments: false },
    });
    expect(error).not.toHaveBeenCalled();
    expect(unreadableDocumentNote("a.docx", DOCX_MIME, "no-text")).toContain(
      "as pictures",
    );
    await closeOfficeTextWorker();
  });

  const OLE = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);

  it("names why the file cannot be read and what the person should do", async () => {
    const protectedFile = Buffer.concat([
      OLE,
      Buffer.from("EncryptedPackage", "utf16le"),
    ]);
    const legacy = Buffer.concat([OLE, Buffer.from("WordDocument")]);
    const cutOff = Buffer.from("PK\u0003\u0004 cut off before the directory");
    const expected = [
      [protectedFile, "password-protected", "remove the password"],
      [legacy, "legacy-format", "save it as .docx"],
      [cutOff, "damaged", "upload it again"],
    ] as const;
    for (const [bytes, cause, advice] of expected) {
      const { logger, error } = recordingLogger();
      const result = await extractDocumentText(bytes, DOCX_MIME, logger);
      expect(result).toEqual({ text: null, reason: "unreadable", cause });
      expect(error).not.toHaveBeenCalled();
      expect(unreadableDocumentNote("a.docx", DOCX_MIME, cause)).toContain(
        advice,
      );
    }
    await closeOfficeTextWorker();
  });
});
