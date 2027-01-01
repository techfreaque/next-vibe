/**
 * Our CSV exports as an Excel file. Excel reads a comma CSV with decimal points
 * into one column on a German or French computer; an .xlsx opens the same way
 * everywhere, with real numbers and dates.
 */

import { utils, type WorkSheet, write } from "xlsx";
import { z } from "zod";

interface Cell {
  value: string;
  /** Written without quotes by our encoder: a number or nothing. */
  numeric: boolean;
}

/** Rows and cells of a CSV as `encodeJournalCsv` writes it. */
export function readCsv(content: string): Cell[][] {
  const rows: Cell[][] = [];
  let row: Cell[] = [];
  for (const [, quoted, bare, end] of content
    .replace(/^\uFEFF/u, "")
    .matchAll(/(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/gu)) {
    if (quoted === undefined && !bare && !end && row.length === 0) {
      break;
    }
    row.push(
      quoted === undefined
        ? { value: bare ?? "", numeric: true }
        : {
            // The quote that stops a formula is not part of the text: a text
            // cell is never one.
            value: quoted
              .replaceAll('""', '"')
              .replace(/^'(?=\s*[=+\-@\t\r\n])/u, ""),
            numeric: false,
          },
    );
    if (end !== ",") {
      rows.push(row);
      row = [];
    }
  }
  return rows;
}

const DAY_MS = 86_400_000;
const NARROWEST = 8;
const WIDEST = 48;
/** Rows with fewer cells are a heading above the table; they set no width. */
const TABLE_CELLS = 3;

export function csvToXlsx(content: string): Uint8Array<ArrayBuffer> {
  const rows = readCsv(content);
  const sheet: WorkSheet = {};
  const widths: number[] = [];
  let columns = 1;
  for (const [r, row] of rows.entries()) {
    columns = Math.max(columns, row.length);
    for (const [c, { value, numeric }] of row.entries()) {
      if (value === "") {
        continue;
      }
      const address = utils.encode_cell({ r, c });
      const day = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(value);
      if (day) {
        sheet[address] = {
          t: "n",
          v:
            (Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3])) -
              Date.UTC(1899, 11, 30)) /
            DAY_MS,
          // Excel's own short date, shown the way the computer writes dates.
          z: "m/d/yy",
        };
      } else if (numeric) {
        sheet[address] = {
          t: "n",
          v: Number(value),
          z: value.includes(".") ? "#,##0.00" : "#,##0",
        };
      } else {
        sheet[address] = { t: "s", v: value };
      }
      if (row.length >= TABLE_CELLS) {
        widths[c] = Math.max(widths[c] ?? 0, value.length + 2);
      }
    }
  }
  sheet["!ref"] = utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: Math.max(rows.length - 1, 0), c: columns - 1 },
  });
  sheet["!cols"] = Array.from(Array.from({ length: columns }).keys(), (c) => ({
    wch: Math.min(WIDEST, Math.max(NARROWEST, widths[c] ?? 0)),
  }));
  const book = utils.book_new();
  utils.book_append_sheet(book, sheet);
  return new Uint8Array(
    // `type: "array"` gives an ArrayBuffer.
    z
      .instanceof(ArrayBuffer)
      .parse(
        write(book, { type: "array", bookType: "xlsx", compression: true }),
      ),
  );
}
