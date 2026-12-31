/**
 * Text that reaches a provider prompt from an attached file.
 *
 * Text attachments used to be decoded as UTF-8 unconditionally. A UTF-16 file
 * (the default "Unicode" export of Windows Notepad and Excel) then turned into
 * text with a NUL byte after every character, and providers reject NUL bytes
 * in message text (prod 2026-12-07, Venice 400 "String must not contain null
 * bytes" on messages[8].content[1].text): the whole turn failed before output.
 */

const UTF8_BOM = [0xef, 0xbb, 0xbf] as const;

/** Share of NUL bytes on one parity that marks BOM-less UTF-16 text. */
const UTF16_NUL_PARITY_SHARE = 0.4;
/** CJK code points like U+4E00 put a few NULs on the other parity too. */
const UTF16_OTHER_PARITY_MAX_SHARE = 0.05;

export type AttachmentTextEncoding =
  | "utf-8"
  | "utf-16le"
  | "utf-16be"
  | "windows-1252";

/**
 * NUL and the C0 controls other than tab, line feed, form feed and carriage
 * return carry no text meaning and break provider request validation.
 */
const PROMPT_UNSAFE_CONTROLS =
  // oxlint-disable-next-line no-control-regex -- the control range is the point
  /[\u0000-\u0008\u000B\u000E-\u001F]/g;

export function stripPromptUnsafeControls(text: string): string {
  return text.replaceAll(PROMPT_UNSAFE_CONTROLS, "");
}

function hasPrefix(bytes: Uint8Array, prefix: readonly number[]): boolean {
  return prefix.every((byte, index) => bytes[index] === byte);
}

/** Without a BOM, UTF-16 text shows NUL bytes on one parity only. */
function sniffUtf16WithoutBom(
  bytes: Uint8Array,
): AttachmentTextEncoding | null {
  const sampleLength = Math.min(bytes.length, 4096) & ~1;
  if (sampleLength < 4) {
    return null;
  }
  let evenNuls = 0;
  let oddNuls = 0;
  for (let index = 0; index < sampleLength; index += 2) {
    if (bytes[index] === 0) {
      evenNuls++;
    }
    if (bytes[index + 1] === 0) {
      oddNuls++;
    }
  }
  const pairs = sampleLength / 2;
  if (
    oddNuls / pairs >= UTF16_NUL_PARITY_SHARE &&
    evenNuls / pairs <= UTF16_OTHER_PARITY_MAX_SHARE
  ) {
    return "utf-16le";
  }
  if (
    evenNuls / pairs >= UTF16_NUL_PARITY_SHARE &&
    oddNuls / pairs <= UTF16_OTHER_PARITY_MAX_SHARE
  ) {
    return "utf-16be";
  }
  return null;
}

/**
 * Older Windows programs save text with one byte per character. Such a file is
 * not valid UTF-8, and its accented letters do not form UTF-8 sequences. A
 * UTF-8 file with a few damaged bytes still has more intact ones, and a NUL
 * byte marks a binary file.
 */
function isSingleByteText(bytes: Uint8Array): boolean {
  if (bytes.includes(0)) {
    return false;
  }
  const decoded = new TextDecoder("utf-8").decode(bytes);
  const damaged = decoded.split("\uFFFD").length - 1;
  if (damaged === 0) {
    return false;
  }
  // oxlint-disable-next-line no-control-regex -- everything outside ASCII counts
  const intact = decoded.replaceAll(/[\u0000-\u007F\uFFFD]/g, "").length;
  return damaged > intact;
}

export function detectAttachmentTextEncoding(
  bytes: Uint8Array,
): AttachmentTextEncoding {
  if (hasPrefix(bytes, [0xff, 0xfe])) {
    return "utf-16le";
  }
  if (hasPrefix(bytes, [0xfe, 0xff])) {
    return "utf-16be";
  }
  if (hasPrefix(bytes, UTF8_BOM)) {
    return "utf-8";
  }
  return (
    sniffUtf16WithoutBom(bytes) ??
    (isSingleByteText(bytes) ? "windows-1252" : "utf-8")
  );
}

function decodeUtf16be(bytes: Uint8Array, fatal: boolean): string {
  const evenLength = bytes.length & ~1;
  const swapped = new Uint8Array(fatal ? bytes.length : evenLength);
  for (let index = 0; index < evenLength; index += 2) {
    swapped[index] = bytes[index + 1] ?? 0;
    swapped[index + 1] = bytes[index] ?? 0;
  }
  return new TextDecoder("utf-16le", { fatal }).decode(swapped);
}

function decodeAttachmentBytes(
  bytes: Uint8Array,
  encoding: AttachmentTextEncoding,
  fatal: boolean,
): string {
  return encoding === "utf-16be"
    ? decodeUtf16be(bytes, fatal)
    : new TextDecoder(encoding, { fatal }).decode(bytes);
}

/**
 * The text of a file for search, or null for binary data under a text name.
 * A few damaged bytes in a text without NUL cost only their own characters.
 */
export function decodeSearchableAttachmentText(bytes: Uint8Array): {
  text: string | null;
  encoding: AttachmentTextEncoding;
} {
  const encoding = detectAttachmentTextEncoding(bytes);
  const damagedTextIsReadable = encoding === "utf-8" && !bytes.includes(0);
  try {
    return {
      text: decodeAttachmentBytes(bytes, encoding, !damagedTextIsReadable),
      encoding,
    };
  } catch {
    return { text: null, encoding };
  }
}

/**
 * Decode an attached text file for the prompt: honour its BOM or byte
 * pattern, drop the BOM, and remove control characters a provider would
 * reject.
 */
export function decodeAttachmentText(bytes: Uint8Array): {
  text: string;
  encoding: AttachmentTextEncoding;
  removedControlChars: number;
} {
  const encoding = detectAttachmentTextEncoding(bytes);
  const decoded = decodeAttachmentBytes(bytes, encoding, false);
  const withoutBom = decoded.startsWith("﻿") ? decoded.slice(1) : decoded;
  const text = stripPromptUnsafeControls(withoutBom);
  return {
    text,
    encoding,
    removedControlChars: withoutBom.length - text.length,
  };
}
