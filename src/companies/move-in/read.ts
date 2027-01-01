/**
 * Reads a table from another program: CSV or Excel, with the column names
 * lexoffice (Lexware Office) and sevdesk use, and the usual German and English
 * ones. Pure: bytes in, named values out.
 *
 * Column names as of 2027-01-01:
 * - Lexware Office contact import template, columns A to AF:
 *   help.lexware.de/de-form/articles/548267
 * - sevdesk contact and article templates (contact-template_de_DE,
 *   article-template_de_DE) linked from hilfe.sevdesk.de/de/articles/9382275
 *   and /9382289
 */

import { read, utils } from "xlsx";

import type { MoveInSource } from "./enum";

export const MAX_ROWS = 2000;

export const FIELDS = [
  "number",
  "company",
  "firstName",
  "lastName",
  "salutation",
  "category",
  "street",
  "extra",
  "postalCode",
  "city",
  "country",
  "email",
  "phone",
  "mobile",
  "website",
  "vatNumber",
  "taxId",
  "reference",
  "notes",
  "iban",
  "bic",
  "accountHolder",
  "name",
  "unit",
  "taxRate",
  "price",
  "description",
] as const;
export type Field = (typeof FIELDS)[number];

/** Column name without spaces, dots and case, to the field it fills. */
const COLUMNS: Readonly<Record<Field, readonly string[]>> = {
  number: [
    "kundennummer",
    "lieferantennummer",
    "kundennr",
    "debitorenkreditorennr",
    "artikelnummer",
    "artnr",
    "customernumber",
    "sku",
  ],
  company: ["firmenname", "firma", "organisation", "company", "unternehmen"],
  firstName: ["vorname", "firstname"],
  lastName: ["nachname", "lastname"],
  salutation: ["anrede"],
  category: ["kategorie"],
  street: ["straßerechnungsadresse", "strasse", "straße", "street", "address"],
  extra: ["adresszusatzrechnungsadresse", "adresszusatz", "namenszusatz"],
  postalCode: ["plzrechnungsadresse", "plz", "postleitzahl", "zip", "postcode"],
  city: ["ortrechnungsadresse", "ort", "stadt", "city"],
  country: ["landrechnungsadresse", "land", "country"],
  email: ["geschäftlichemail", "büroemail", "privatemail", "email", "mail"],
  phone: ["geschäftlichrufnummer", "telefon", "phone", "rufnummer"],
  mobile: ["mobilrufnummer", "mobil", "mobile"],
  website: ["website", "webseite"],
  vatNumber: ["umsatzsteuerid", "ustid", "ustidnr", "vatnumber", "vatid"],
  taxId: ["steuernummer", "taxnumber"],
  reference: ["leitwegidleitwegsnummer", "leitwegid"],
  notes: ["notiz", "notes"],
  iban: ["iban"],
  bic: ["bic"],
  accountHolder: ["kontoinhaber"],
  name: ["bezeichnung", "name", "produktname", "artikelname"],
  unit: ["einheit", "unit"],
  taxRate: ["steuerart", "steuersatz", "taxrate", "vatrate"],
  price: [
    "verkaufspreis",
    "verkaufspreisnetto",
    "nettopreis",
    "preis",
    "price",
  ],
  description: ["beschreibung", "description"],
};

function key(header: string): string {
  return header.toLowerCase().replaceAll(/[^\p{L}\p{N}]/gu, "");
}

const LOOKUP = new Map<string, Field>(
  FIELDS.flatMap((field) =>
    COLUMNS[field].map((column): [string, Field] => [column, field]),
  ),
);

/** Cells of a delimited text; quotes may hold delimiters and line breaks. */
export function splitDelimited(text: string): string[][] {
  const body = text.replace(/^\uFEFF/u, "");
  const first = body.slice(0, body.search(/\r?\n|$/u));
  const delimiter = [";", "\t", ","]
    .map((sign) => ({ sign, count: first.split(sign).length }))
    .toSorted((a, b) => b.count - a.count)[0]?.sign;
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < body.length; i++) {
    const char = body[i];
    if (quoted) {
      if (char === '"' && body[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cell === "") {
      quoted = true;
    } else if (char === delimiter) {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") {
      cell += char;
    }
  }
  if (cell !== "" || row.length > 0) {
    rows.push([...row, cell]);
  }
  return rows;
}

/** Excel writes UTF-8 or the old Windows code page; both read as they were. */
function decode(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function cells(bytes: Uint8Array): string[][] {
  // .xlsx is a zip ("PK"), old .xls an OLE file.
  const excel =
    (bytes[0] === 0x50 && bytes[1] === 0x4b) ||
    (bytes[0] === 0xd0 && bytes[1] === 0xcf);
  if (!excel) {
    return splitDelimited(decode(bytes));
  }
  const book = read(bytes, { type: "array" });
  const sheet = book.Sheets[book.SheetNames[0] ?? ""];
  return sheet
    ? utils.sheet_to_json<string[]>(sheet, {
        header: 1,
        raw: false,
        defval: "",
      })
    : [];
}

export interface TableRow {
  /** Line in the file, counting the heading as 1. */
  line: number;
  values: Partial<Record<Field, string>>;
}

export interface Table {
  source: MoveInSource;
  rows: TableRow[];
  /** Columns with content that nothing here takes over. */
  ignored: string[];
  /** Whether the file itself says these are suppliers. */
  suppliers: boolean;
}

export function readMoveInTable(bytes: Uint8Array): Table | null {
  let all: string[][];
  try {
    all = cells(bytes);
  } catch {
    return null;
  }
  const [header = [], ...body] = all;
  const names = header.map((name) => key(name));
  if (!names.some((name) => LOOKUP.has(name))) {
    return null;
  }
  const source: MoveInSource = names.includes("straßerechnungsadresse")
    ? "lexoffice"
    : names.includes("debitorenkreditorennr") ||
        names.includes("artnr") ||
        names.includes("leitwegidleitwegsnummer")
      ? "sevdesk"
      : "other";
  const used = new Set<number>();
  const rows: TableRow[] = [];
  for (const [index, row] of body.entries()) {
    const values: Partial<Record<Field, string>> = {};
    for (const [column, name] of names.entries()) {
      const value = (row[column] ?? "").trim();
      const field = LOOKUP.get(name);
      if (value && field) {
        used.add(column);
        // The first column that names a field wins.
        values[field] ??= value;
      }
    }
    if (Object.keys(values).length > 0) {
      rows.push({ line: index + 2, values });
    }
  }
  return {
    source,
    rows,
    ignored: header.filter(
      (heading, column) =>
        Boolean(heading) &&
        !used.has(column) &&
        body.some((row) => (row[column] ?? "").trim()),
    ),
    suppliers: names.includes("lieferantennummer"),
  };
}

/** "1.234,50 €", "1234.50" and "12,5" as a number; null if it is none. */
export function readAmount(value: string): number | null {
  const plain = value.replaceAll(/[\s€$£]|EUR|CHF/gu, "");
  const german = /,\d{1,4}$/u.test(plain);
  const normalized = german
    ? plain.replaceAll(".", "").replace(",", ".")
    : plain.replaceAll(",", "");
  return /^-?\d+(?:\.\d+)?$/u.test(normalized) ? Number(normalized) : null;
}

/** "USt 19%", "19", "7,0 %" or "0.19" as a fraction. */
export function readTaxRate(value: string): number | null {
  const match = /(\d+(?:[.,]\d+)?)\s*%?\s*$/u.exec(value.trim());
  if (!match?.[1]) {
    return null;
  }
  const number = Number(match[1].replace(",", "."));
  const rate = number < 1 ? number : number / 100;
  return rate <= 1 ? Math.round(rate * 10_000) / 10_000 : null;
}
