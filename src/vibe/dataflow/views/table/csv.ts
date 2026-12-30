import type { SenseCell, SenseTableRow } from "./schema";

const METADATA_PREFIX = "# sense-table-metadata ";
const CRLF = "\r\n";
const FORMULA_START =
  /^[\s\p{Default_Ignorable_Code_Point}\p{Cc}]*[=+\-@＝＋－＠]/u;
const SIGNED_DECIMAL = /^-\d+(?:\.\d+)?$/;
const CONTROL_START = /^[\p{Zs}\p{Default_Ignorable_Code_Point}]*[\t\r\n]/u;

/** One CSV cell, letter by letter: quoted when it has to be, never altered. */
export function quoteCsv(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

function csvCell(value: SenseCell): string {
  if (value === null) {
    return "";
  }
  if (typeof value === "number") {
    return Number.isFinite(value)
      ? Object.is(value, -0)
        ? "-0"
        : String(value)
      : "";
  }
  if (typeof value === "boolean") {
    return String(value);
  }
  const needsFormulaGuard =
    (FORMULA_START.test(value) && !SIGNED_DECIMAL.test(value)) ||
    CONTROL_START.test(value);
  return quoteCsv(needsFormulaGuard ? `'${value}` : value);
}

/**
 * Serializes every supplied row in source order. The first record after the UTF-8
 * BOM is a single CSV cell containing `# sense-table-metadata ` and a JSON map
 * (for example currency, time zone and scope). The next record is the header.
 * CSV importers can skip the first record or parse the JSON after the prefix.
 */
export function senseTableCsv(
  columns: readonly string[],
  rows: readonly SenseTableRow[],
  metadata: Record<string, string>,
): string {
  const sortedMetadata = Object.fromEntries(
    Object.keys(metadata)
      .toSorted()
      .map((key) => [key, metadata[key]]),
  );
  const preamble = `${METADATA_PREFIX}${JSON.stringify(sortedMetadata)}`;
  const lines = [
    `"${preamble.replaceAll('"', '""')}"`,
    columns.map(csvCell).join(","),
  ];
  for (const row of rows) {
    lines.push(
      columns
        .map((column) =>
          csvCell(
            Object.hasOwn(row.cells, column)
              ? (row.cells[column] ?? null)
              : null,
          ),
        )
        .join(","),
    );
  }
  return `\uFEFF${lines.join(CRLF)}${CRLF}`;
}
