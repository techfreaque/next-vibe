/**
 * Attached text files reach the prompt without NUL bytes: a UTF-16 file used
 * to be decoded as UTF-8 and the provider refused the whole request.
 */

import { describe, expect, it } from "bun:test";

import {
  decodeAttachmentText,
  decodeSearchableAttachmentText,
  detectAttachmentTextEncoding,
  stripPromptUnsafeControls,
} from "./attachment-text";

const SAMPLE = "Name;Wert\r\nÄpfel;3\r\n";

function utf16le(text: string, bom: boolean): Uint8Array {
  const body = Buffer.from(text, "utf16le");
  return bom ? Buffer.concat([Buffer.from([0xff, 0xfe]), body]) : body;
}

function utf16be(text: string, bom: boolean): Uint8Array {
  const le = Buffer.from(text, "utf16le");
  const be = Buffer.alloc(le.length);
  for (let index = 0; index < le.length; index += 2) {
    be[index] = le[index + 1] ?? 0;
    be[index + 1] = le[index] ?? 0;
  }
  return bom ? Buffer.concat([Buffer.from([0xfe, 0xff]), be]) : be;
}

describe("decodeAttachmentText", () => {
  it("decodes UTF-16 files with and without a BOM", () => {
    for (const bytes of [
      utf16le(SAMPLE, true),
      utf16le(SAMPLE, false),
      utf16be(SAMPLE, true),
      utf16be(SAMPLE, false),
    ]) {
      const result = decodeAttachmentText(bytes);
      expect(result.text).toBe(SAMPLE);
      expect(result.text.includes("\u0000")).toBe(false);
      expect(result.encoding).not.toBe("utf-8");
    }
  });

  it("keeps UTF-8 text, drops its BOM and keeps tabs and newlines", () => {
    const text = "a\tb\nc\r\nd ünd 日本";
    const withBom = Buffer.concat([
      Buffer.from([0xef, 0xbb, 0xbf]),
      Buffer.from(text, "utf8"),
    ]);
    expect(decodeAttachmentText(withBom)).toEqual({
      text,
      encoding: "utf-8",
      removedControlChars: 0,
    });
    expect(detectAttachmentTextEncoding(Buffer.from(text, "utf8"))).toBe(
      "utf-8",
    );
  });

  it("reads the letters of a file saved by an older Windows program", () => {
    // "Äpfel – 3 €" with one byte per character.
    const bytes = Buffer.from([
      0xc4, 0x70, 0x66, 0x65, 0x6c, 0x20, 0x96, 0x20, 0x33, 0x20, 0x80,
    ]);
    const expected = { text: "Äpfel – 3 €", encoding: "windows-1252" };
    expect(decodeAttachmentText(bytes)).toMatchObject(expected);
    expect(decodeSearchableAttachmentText(bytes)).toEqual({
      text: expected.text,
      encoding: "windows-1252",
    });
  });

  it("keeps UTF-8 for a file with one damaged byte and for binary data", () => {
    const damaged = Buffer.concat([
      Buffer.from("Äpfel, Öl, Übung "),
      Buffer.from([0xff]),
    ]);
    expect(decodeAttachmentText(damaged)).toMatchObject({
      text: "Äpfel, Öl, Übung \uFFFD",
      encoding: "utf-8",
    });
    expect(decodeSearchableAttachmentText(damaged)).toEqual({
      text: "Äpfel, Öl, Übung \uFFFD",
      encoding: "utf-8",
    });
    expect(
      decodeSearchableAttachmentText(
        Buffer.from([0x41, 0x42, 0x43, 0x44, 0x00, 0xff, 0xfe, 0x45]),
      ),
    ).toEqual({ text: null, encoding: "utf-8" });
  });

  it("removes stray NUL and control bytes from UTF-8 text", () => {
    const result = decodeAttachmentText(
      Buffer.from("log\u0000line\u0007 ok\n", "utf8"),
    );
    expect(result.text).toBe("logline ok\n");
    expect(result.removedControlChars).toBe(2);
  });
});

it("strips NUL bytes from client-supplied message text", () => {
  expect(stripPromptUnsafeControls("hi\u0000 there\u001b")).toBe("hi there");
});
