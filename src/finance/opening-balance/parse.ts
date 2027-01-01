/**
 * Reads the pasted trial balance and open items. Accepts CSV (comma,
 * semicolon or tab separated, first row = header) or a JSON array of objects.
 * Amounts are parsed into integer cents so every total is exact.
 */

import { z } from "zod";

import { MAX_TABLE_ROWS, type OpeningItemType } from "./model";

export interface TableRow {
  row: number;
  values: Map<string, string>;
}

const headerAliases: Record<string, string> = {
  accountcode: "accountCode",
  account: "accountCode",
  code: "accountCode",
  debit: "debit",
  dr: "debit",
  credit: "credit",
  cr: "credit",
  type: "type",
  partnername: "partnerName",
  partner: "partnerName",
  name: "partnerName",
  partnervat: "partnerVat",
  vat: "partnerVat",
  vatnumber: "partnerVat",
  documentnumber: "documentNumber",
  document: "documentNumber",
  number: "documentNumber",
  issuedate: "issueDate",
  date: "issueDate",
  duedate: "dueDate",
  currency: "currency",
  openamount: "openAmount",
  open: "openAmount",
  originalamount: "originalAmount",
  original: "originalAmount",
  exchangerate: "exchangeRate",
  rate: "exchangeRate",
  // German lists, umlauts written out by canonicalHeader.
  konto: "accountCode",
  kontonummer: "accountCode",
  soll: "debit",
  haben: "credit",
  art: "type",
  typ: "type",
  belegart: "type",
  kunde: "partnerName",
  lieferant: "partnerName",
  geschaeftspartner: "partnerName",
  firma: "partnerName",
  ustid: "partnerVat",
  ustidnr: "partnerVat",
  umsatzsteuerid: "partnerVat",
  rechnungsnummer: "documentNumber",
  rechnungsnr: "documentNumber",
  belegnummer: "documentNumber",
  rechnungsdatum: "issueDate",
  belegdatum: "issueDate",
  datum: "issueDate",
  faellig: "dueDate",
  faelligam: "dueDate",
  faelligkeit: "dueDate",
  faelligkeitsdatum: "dueDate",
  waehrung: "currency",
  offen: "openAmount",
  offenerbetrag: "openAmount",
  betrag: "originalAmount",
  rechnungsbetrag: "originalAmount",
  bruttobetrag: "originalAmount",
  kurs: "exchangeRate",
  wechselkurs: "exchangeRate",
};

function canonicalHeader(header: string): string {
  const key = header
    .toLowerCase()
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replace(/[^a-z0-9]/gu, "");
  return headerAliases[key] ?? key;
}

function splitCsvLine(line: string, delimiter: string): string[] | null {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char === '"') {
        if (line[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"' && cell.trim() === "") {
      quoted = true;
      cell = "";
    } else if (char === delimiter) {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += char;
    }
  }
  if (quoted) {
    return null;
  }
  cells.push(cell.trim());
  return cells;
}

const jsonTableSchema = z
  .array(
    z.record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean(), z.null()]),
    ),
  )
  .max(MAX_TABLE_ROWS);

function parseJsonTable(text: string): TableRow[] | null {
  let parsed: ReturnType<typeof jsonTableSchema.safeParse>;
  try {
    parsed = jsonTableSchema.safeParse(JSON.parse(text));
  } catch {
    return null;
  }
  if (!parsed.success) {
    return null;
  }
  return parsed.data.map((entry, index) => ({
    row: index + 1,
    values: new Map(
      Object.entries(entry).map(([key, value]) => [
        canonicalHeader(key),
        value === null ? "" : String(value).trim(),
      ]),
    ),
  }));
}

/** Null when the text is neither a readable CSV table nor a JSON array. */
export function parseTable(text: string): TableRow[] | null {
  const source = text.replace(/^﻿/u, "").trim();
  if (!source) {
    return [];
  }
  if (source.startsWith("[")) {
    return parseJsonTable(source);
  }
  const lines = source.split(/\r?\n/u).filter((line) => line.trim() !== "");
  const [headerLine, ...body] = lines;
  if (!headerLine || body.length > MAX_TABLE_ROWS) {
    return null;
  }
  const delimiter = headerLine.includes(";")
    ? ";"
    : headerLine.includes("\t")
      ? "\t"
      : ",";
  const headers = splitCsvLine(headerLine, delimiter)?.map(canonicalHeader);
  if (!headers || headers.some((header) => header === "")) {
    return null;
  }
  const rows: TableRow[] = [];
  for (const [index, line] of body.entries()) {
    const cells = splitCsvLine(line, delimiter);
    if (!cells || cells.length > headers.length) {
      return null;
    }
    const values = new Map<string, string>();
    for (const [column, header] of headers.entries()) {
      values.set(header, cells[column] ?? "");
    }
    rows.push({ row: index + 1, values });
  }
  return rows;
}

/**
 * Integer cents for a non-negative amount with at most two decimals.
 * Empty means 0. Accepts "1234.56", "1234,56", "1.234,56" and "1,234.56".
 */
export function parseCents(raw: string | undefined): number | null {
  const value = (raw ?? "").replace(/[\s'’ €]|EUR/gu, "");
  if (value === "") {
    return 0;
  }
  const lastDot = value.lastIndexOf(".");
  const lastComma = value.lastIndexOf(",");
  const decimalAt = Math.max(lastDot, lastComma);
  const integerPart =
    decimalAt < 0 ? value : value.slice(0, decimalAt).replace(/[.,]/gu, "");
  const fraction = decimalAt < 0 ? "" : value.slice(decimalAt + 1);
  if (!/^\d+$/u.test(integerPart) || !/^\d{0,2}$/u.test(fraction)) {
    return null;
  }
  const cents =
    Number(integerPart) * 100 + Number(fraction.padEnd(2, "0") || "0");
  return Number.isSafeInteger(cents) && cents < 1_000_000_000_000_00
    ? cents
    : null;
}

/** Positive exchange rate with up to eight decimals. Empty means not given. */
export function parseRate(raw: string | undefined): number | null | "invalid" {
  const value = (raw ?? "").trim().replace(",", ".");
  if (value === "") {
    return null;
  }
  if (!/^\d+(\.\d{1,8})?$/u.test(value)) {
    return "invalid";
  }
  const rate = Number(value);
  return rate > 0 && Number.isFinite(rate) ? rate : "invalid";
}

/** Calendar day (YYYY-MM-DD or DD.MM.YYYY) as a UTC midnight date. */
export function parseIsoDay(raw: string | undefined): Date | null {
  const text = (raw ?? "").trim();
  const [, day, month, year] =
    /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/u.exec(text) ?? [];
  const value =
    day && month && year
      ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
      : text;
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value)) {
    return null;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
    ? date
    : null;
}

export function parseItemType(raw: string | undefined): OpeningItemType | null {
  const value = (raw ?? "").trim().toUpperCase();
  if (["INVOICE", "RECHNUNG", "AUSGANGSRECHNUNG"].includes(value)) {
    return "INVOICE";
  }
  return ["BILL", "EINGANGSRECHNUNG"].includes(value) ? "BILL" : null;
}

export function centsToAmount(cents: number): number {
  return cents / 100;
}

export function normalizeIdentifier(value: string): string {
  return value.replace(/[\s.-]/gu, "").toUpperCase();
}

export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/gu, " ").toUpperCase();
}
