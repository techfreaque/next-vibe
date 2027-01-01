/**
 * Tables for the tax office's audit program: one text file each and an
 * index.xml that names every column ("Beschreibungsstandard für die
 * Datenträgerüberlassung").
 */

import { GDPDU_DTD, GDPDU_DTD_NAME } from "./gdpdu-dtd";

export type AuditValue = string | number | null;

export interface AuditColumn {
  name: string;
  description?: string;
  kind: "text" | "date" | "amount" | "count" | "rate";
  key?: true;
}

export interface AuditTable {
  /** Also the file name, ASCII without spaces. */
  name: string;
  description: string;
  columns: readonly AuditColumn[];
  rows: readonly (readonly AuditValue[])[];
  /** Columns that point to the key of another table. */
  references?: readonly { columns: readonly string[]; table: string }[];
}

const DECIMALS = { amount: 2, count: 0, rate: 6 } as const;

const xml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

/** Dates come as YYYY-MM-DD and leave as DD.MM.YYYY, amounts with a comma. */
function cell(value: AuditValue, { kind }: AuditColumn): string {
  if (value === null || value === "") {
    return kind === "text" ? '""' : "";
  }
  if (kind === "text") {
    const line = String(value)
      .replaceAll(/[\p{Cc}\s]+/gu, " ")
      .trim();
    return `"${line.replaceAll('"', '""')}"`;
  }
  if (kind === "date") {
    const [year, month, day] = String(value).slice(0, 10).split("-");
    return `${day}.${month}.${year}`;
  }
  return Number(value).toFixed(DECIMALS[kind]).replace(".", ",");
}

const columnXml = (column: AuditColumn): string => {
  const tag = column.key ? "VariablePrimaryKey" : "VariableColumn";
  const type =
    column.kind === "text"
      ? "<AlphaNumeric/>"
      : column.kind === "date"
        ? "<Date><Format>DD.MM.YYYY</Format></Date>"
        : `<Numeric><Accuracy>${DECIMALS[column.kind]}</Accuracy></Numeric>`;
  const description = column.description
    ? `<Description>${xml(column.description)}</Description>`
    : "";
  return `          <${tag}><Name>${xml(column.name)}</Name>${description}${type}</${tag}>`;
};

const day = (iso: string): string => iso.split("-").toReversed().join(".");

const tableXml = (
  table: AuditTable,
  period: { from: string; to: string },
): string =>
  [
    "      <Table>",
    `        <URL>${table.name}.csv</URL>`,
    `        <Name>${xml(table.name)}</Name>`,
    `        <Description>${xml(table.description)}</Description>`,
    `        <Validity><Range><From>${day(period.from)}</From><To>${day(period.to)}</To></Range><Format>DD.MM.YYYY</Format></Validity>`,
    "        <UTF8/>",
    "        <DecimalSymbol>,</DecimalSymbol>",
    "        <DigitGroupingSymbol>.</DigitGroupingSymbol>",
    // The first line of each file holds the headings.
    "        <Range><From>2</From></Range>",
    "        <VariableLength>",
    "          <ColumnDelimiter>;</ColumnDelimiter>",
    "          <RecordDelimiter>&#13;&#10;</RecordDelimiter>",
    "          <TextEncapsulator>&quot;</TextEncapsulator>",
    // The structure wants the key before the other columns.
    ...sorted(table).map(({ column }) => columnXml(column)),
    ...(table.references ?? []).map(
      ({ columns, table: target }) =>
        `          <ForeignKey>${columns.map((name) => `<Name>${xml(name)}</Name>`).join("")}<References>${xml(target)}</References></ForeignKey>`,
    ),
    "        </VariableLength>",
    "      </Table>",
  ].join("\n");

const sorted = (
  table: AuditTable,
): readonly { column: AuditColumn; index: number }[] =>
  table.columns
    .map((column, index) => ({ column, index }))
    .toSorted(
      (left, right) =>
        Number(right.column.key ?? false) - Number(left.column.key ?? false),
    );

const tableFile = (table: AuditTable): Buffer => {
  const columns = sorted(table);
  return Buffer.from(
    [
      columns.map(({ column }) => `"${column.name}"`).join(";"),
      ...table.rows.map((row) =>
        columns
          .map(({ column, index }) => cell(row[index] ?? null, column))
          .join(";"),
      ),
      "",
    ].join("\r\n"),
    "utf8",
  );
};

/** Files of the data medium; tables without rows stay in, so nothing seems hidden. */
export function auditFiles(
  supplier: { name: string; location: string; comment: string },
  period: { from: string; to: string },
  tables: readonly AuditTable[],
): { path: string; bytes: Buffer }[] {
  const index = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<!DOCTYPE DataSet SYSTEM "${GDPDU_DTD_NAME}">`,
    "<DataSet>",
    "  <Version>1.0</Version>",
    "  <DataSupplier>",
    `    <Name>${xml(supplier.name)}</Name>`,
    `    <Location>${xml(supplier.location)}</Location>`,
    `    <Comment>${xml(supplier.comment)}</Comment>`,
    "  </DataSupplier>",
    "  <Media>",
    `    <Name>${xml(`${supplier.name} ${day(period.from)}-${day(period.to)}`)}</Name>`,
    ...tables.map((table) => tableXml(table, period)),
    "  </Media>",
    "</DataSet>",
    "",
  ].join("\n");
  return [
    { path: "index.xml", bytes: Buffer.from(index, "utf8") },
    { path: GDPDU_DTD_NAME, bytes: Buffer.from(GDPDU_DTD, "utf8") },
    ...tables.map((table) => ({
      path: `${table.name}.csv`,
      bytes: tableFile(table),
    })),
  ];
}
