/**
 * The DATEV format ("EXTF"): one header line, one line of headings, then the
 * records. Semicolons, CRLF, quotation marks around text, decimal comma.
 * https://developer.datev.de/de/file-format/details/datev-format
 */

import type { ExtfFormat } from "./columns";

/** Characters Windows-1252 has between 0x80 and 0x9F. */
const WINDOWS_1252 = new Map(
  [
    ["€", 0x80],
    ["‚", 0x82],
    ["ƒ", 0x83],
    ["„", 0x84],
    ["…", 0x85],
    ["†", 0x86],
    ["‡", 0x87],
    ["ˆ", 0x88],
    ["‰", 0x89],
    ["Š", 0x8a],
    ["‹", 0x8b],
    ["Œ", 0x8c],
    ["Ž", 0x8e],
    ["‘", 0x91],
    ["’", 0x92],
    ["“", 0x93],
    ["”", 0x94],
    ["•", 0x95],
    ["–", 0x96],
    ["—", 0x97],
    ["˜", 0x98],
    ["™", 0x99],
    ["š", 0x9a],
    ["›", 0x9b],
    ["œ", 0x9c],
    ["ž", 0x9e],
    ["Ÿ", 0x9f],
  ].map(([char, code]) => [String(char), Number(code)] as const),
);
const LETTERS = new Map([
  ["ł", "l"],
  ["Ł", "L"],
  ["đ", "d"],
  ["Đ", "D"],
  ["ı", "i"],
]);

/** Bytes in Windows-1252, which every DATEV program reads. Other letters lose their accent. */
export function windows1252(text: string): Uint8Array<ArrayBuffer> {
  const bytes: number[] = [];
  for (const char of text.normalize("NFC")) {
    const code = char.codePointAt(0) ?? 0;
    const special = WINDOWS_1252.get(char);
    if (code < 0x80 || (code >= 0xa0 && code <= 0xff)) {
      bytes.push(code);
    } else if (special === undefined) {
      const plain = LETTERS.get(char) ?? char.normalize("NFD").slice(0, 1);
      const byte = plain.charCodeAt(0);
      bytes.push(byte < 0x80 ? byte : 0x3f);
    } else {
      bytes.push(special);
    }
  }
  return Uint8Array.from(bytes);
}

/** Text as the format allows it: one line, cut to the length of the field. */
export function extfText(value: string, maxLength: number): string {
  return value
    .replaceAll(/[\p{Cc}\s]+/gu, " ")
    .slice(0, maxLength)
    .trim();
}

/** Document number: letters, digits and $ & % * + - / only, no spaces. */
export function extfDocumentNumber(value: string): string {
  return value
    .normalize("NFD")
    .replaceAll(/\p{M}/gu, "")
    .trim()
    .replaceAll(/[^\w$&%*+\-/]+/gu, "-")
    .slice(0, 36);
}

/** 123456 cents = "1234,56". */
export function extfAmount(cents: number): string {
  const digits = String(Math.abs(cents)).padStart(3, "0");
  return `${digits.slice(0, -2)},${digits.slice(-2)}`;
}

const quoted = (value: string): string => `"${value.replaceAll('"', '""')}"`;
const compact = (day: string): string => day.replaceAll("-", "");

export interface ExtfHeader {
  consultantNumber: number;
  clientNumber: number;
  /** First day of the business year, YYYY-MM-DD. */
  yearStart: string;
  accountLength: number;
  /** "03" or "04". */
  chart: string;
  createdAt: Date;
  /** Booking batches only: days and the name the adviser sees. */
  batch?: { from: string; to: string; name: string };
}

function headerLine(format: ExtfFormat, header: ExtfHeader): string {
  const { batch } = header;
  const stamp = header.createdAt.toISOString().replaceAll(/\D/gu, "");
  return [
    quoted("EXTF"),
    700,
    format.category,
    quoted(format.name),
    format.version,
    stamp.slice(0, 17),
    "",
    quoted("RE"),
    quoted(""),
    quoted(""),
    header.consultantNumber,
    header.clientNumber,
    compact(header.yearStart),
    header.accountLength,
    batch ? compact(batch.from) : "",
    batch ? compact(batch.to) : "",
    quoted(batch ? extfText(batch.name, 30) : ""),
    quoted(""),
    // Financial accounting, no set purpose, the adviser may still change it.
    batch ? 1 : "",
    batch ? 0 : "",
    batch ? 0 : "",
    quoted(batch ? "EUR" : ""),
    "",
    quoted(""),
    "",
    "",
    quoted(header.chart),
    "",
    "",
    quoted(""),
    quoted(""),
  ].join(";");
}

/** One record by column number; columns that are left out stay empty. */
export type ExtfRecord = ReadonlyMap<number, string>;

export function writeExtf(
  format: ExtfFormat,
  header: ExtfHeader,
  records: readonly ExtfRecord[],
): Uint8Array<ArrayBuffer> {
  const lines = records.map((record) =>
    format.columns
      .map((heading, index) => {
        const column = index + 1;
        const value = heading && (record.get(column) ?? "");
        return format.plain.has(column) ? value : quoted(value);
      })
      .join(";"),
  );
  return windows1252(
    [headerLine(format, header), format.columns.join(";"), ...lines, ""].join(
      "\r\n",
    ),
  );
}

export interface ExtfFile {
  category: number;
  version: number;
  /** Header fields, first = 1. */
  header: readonly string[];
  columns: readonly string[];
  rows: readonly { line: number; fields: readonly string[] }[];
}

const utf8 = new TextDecoder("utf-8", { fatal: true });
const latin = new TextDecoder("windows-1252");

/** UTF-8 when the bytes are valid UTF-8, else Windows-1252. */
export function extfString(bytes: Uint8Array): string {
  try {
    return utf8.decode(bytes);
  } catch {
    return latin.decode(bytes);
  }
}

/** Splits at semicolons outside quotation marks; a text may hold line breaks. */
function splitRecords(text: string): { line: number; fields: string[] }[] {
  const rows: { line: number; fields: string[] }[] = [];
  let fields: string[] = [];
  let field = "";
  let inText = false;
  let line = 1;
  let first = 1;
  const endRow = (): void => {
    fields.push(field);
    if (fields.length > 1 || fields[0] !== "") {
      rows.push({ line: first, fields });
    }
    fields = [];
    field = "";
  };
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === "\n") {
      line += 1;
    }
    if (inText) {
      if (char !== '"') {
        field += char;
      } else if (text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        inText = false;
      }
    } else if (char === '"') {
      inText = true;
    } else if (char === ";") {
      fields.push(field);
      field = "";
    } else if (char === "\n") {
      endRow();
      first = line;
    } else if (char !== "\r") {
      field += char;
    }
  }
  endRow();
  return rows;
}

/** Null when the bytes are not a file in the DATEV format. */
export function readExtf(bytes: Uint8Array): ExtfFile | null {
  const [header, headings, ...rows] = splitRecords(extfString(bytes));
  const [mark, , category, , version] = header?.fields ?? [];
  if (!header || !headings || (mark !== "EXTF" && mark !== "DTVF")) {
    return null;
  }
  return {
    category: Number(category),
    version: Number(version),
    header: header.fields,
    columns: headings.fields,
    rows,
  };
}
