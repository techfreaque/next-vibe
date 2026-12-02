/**
 * Credit history CSV builder. Pure: no DB, no i18n lookups (labels come in
 * already translated), so it is unit-tested on its own.
 *
 * RFC 4180: CRLF line endings, fields quoted when they hold a comma, quote or
 * line break, quotes doubled. A UTF-8 BOM leads the file so Excel reads
 * non-Latin labels (hi, pl, sk) correctly.
 * Spreadsheet formula injection: TEXT cells starting with = + - @ (or a tab /
 * carriage return) get a leading apostrophe. Number cells are never touched,
 * so negative amounts stay numbers.
 */

/** Hard cap of rows per export file. */
export const CREDIT_EXPORT_MAX_ROWS = 10_000;

/** Rows fetched from the ledger per page while collecting an export. */
export const CREDIT_EXPORT_PAGE_SIZE = 500;

export const CSV_BOM = "\uFEFF";
export const CSV_MIME_TYPE = "text/csv;charset=utf-8";
const CRLF = "\r\n";
const FORMULA_TRIGGER = /^[=+\-@\t\r]/;
const NEEDS_QUOTES = /[",\r\n]/;

export interface CreditCsvHeader {
  date: string;
  type: string;
  detail: string;
  amount: string;
  balanceAfter: string;
  messageId: string;
}

export interface CreditCsvRow {
  createdAt: Date;
  /** Type label, already translated in the caller's locale */
  type: string;
  /** Model or feature, already translated */
  detail: string | null;
  amount: number;
  balanceAfter: number;
  messageId: string | null;
}

function quote(value: string): string {
  return NEEDS_QUOTES.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

/** A text cell: formula-guarded, then quoted when needed. */
export function csvTextCell(value: string | null): string {
  if (value === null || value === "") {
    return "";
  }
  return quote(FORMULA_TRIGGER.test(value) ? `'${value}` : value);
}

/** A number cell: plain machine-readable decimal, never guarded. */
export function csvNumberCell(value: number): string {
  if (!Number.isFinite(value)) {
    return "";
  }
  // Ledger amounts carry up to 6 decimals; drop float noise past that.
  return String(Math.round(value * 1_000_000) / 1_000_000);
}

export function buildCreditHistoryCsv(
  header: CreditCsvHeader,
  rows: readonly CreditCsvRow[],
): string {
  const lines = [
    [
      header.date,
      header.type,
      header.detail,
      header.amount,
      header.balanceAfter,
      header.messageId,
    ]
      .map(csvTextCell)
      .join(","),
    ...rows.map((row) =>
      [
        csvTextCell(row.createdAt.toISOString()),
        csvTextCell(row.type),
        csvTextCell(row.detail),
        csvNumberCell(row.amount),
        csvNumberCell(row.balanceAfter),
        csvTextCell(row.messageId),
      ].join(","),
    ),
  ];
  return `${CSV_BOM}${lines.join(CRLF)}${CRLF}`;
}

/** UTC day (YYYY-MM-DD) of a timestamp. */
export function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** True when the timestamp's UTC day lies inside the inclusive range. */
export function inDayRange(
  date: Date,
  from: string | undefined,
  to: string | undefined,
): boolean {
  const day = utcDay(date);
  return (from === undefined || day >= from) && (to === undefined || day <= to);
}

/** "credit-history-2026-12-02.csv", or with the range when one is set. */
export function creditExportFileName(
  today: Date,
  from: string | undefined,
  to: string | undefined,
): string {
  if (from || to) {
    return `credit-history-${from ?? "start"}-to-${to ?? utcDay(today)}.csv`;
  }
  return `credit-history-${utcDay(today)}.csv`;
}
