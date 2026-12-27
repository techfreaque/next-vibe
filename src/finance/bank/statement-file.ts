import { z } from "zod";

import { parseCamt053 } from "./camt053";
import {
  BANK_CSV_FIELDS,
  parseBankStatementCsv,
  readMappedRecord,
} from "./csv";
import { parseMt940 } from "./mt940";
import {
  guessStatementMapping,
  parseStatementCsv,
  statementColumns,
  type StatementMapping,
} from "./statement-csv";
import type {
  bankStatementFormatSchema,
  StatementRows,
} from "./statement-format";
import { BANK_STATEMENT_PDF_LIMIT } from "./statement-format";

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d] as const;

export function hasPdfHeader(bytes: Uint8Array): boolean {
  return (
    bytes.byteLength >= PDF_MAGIC.length &&
    PDF_MAGIC.every((byte, index) => bytes[index] === byte)
  );
}

export function encodePdfBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let offset = 0; offset < bytes.byteLength; offset += chunkSize) {
    const slice = bytes.subarray(offset, offset + chunkSize);
    let binary = "";
    for (const value of slice) {
      binary += String.fromCharCode(value);
    }
    parts.push(binary);
  }
  return btoa(parts.join(""));
}

export function validatePdfUploadBytes(
  bytes: Uint8Array,
): "pdfSize" | "pdfFormat" | undefined {
  if (bytes.byteLength === 0 || !hasPdfHeader(bytes)) {
    return "pdfFormat";
  }
  if (bytes.byteLength > BANK_STATEMENT_PDF_LIMIT) {
    return "pdfSize";
  }
  return undefined;
}

export function detectStatementFormatFromName(
  filename: string,
): "camt053" | "mt940" | "pdf" | undefined {
  if (/\.pdf$/iu.test(filename)) {
    return "pdf";
  }
  if (/\.xml$/iu.test(filename)) {
    return "camt053";
  }
  if (/\.(mt940|sta)$/iu.test(filename)) {
    return "mt940";
  }
  return undefined;
}

export const statementMappingSchema = z.partialRecord(
  z.enum(statementColumns),
  z.number().int().nonnegative().max(99),
);
export const statementFileOptionsSchema = z.object({
  mapping: statementMappingSchema.optional(),
  separator: z.enum([",", ";"]).optional(),
  decimal: z.enum([",", "."]).optional(),
});

export function parseStatementFile(
  raw: string,
  format: z.infer<typeof bankStatementFormatSchema>,
  options?: z.infer<typeof statementFileOptionsSchema>,
  accountCurrency?: string,
): StatementRows | { success: false; error: "duplicate"; row?: number } {
  switch (format) {
    case "normalized":
      return parseBankStatementCsv(raw);
    case "camt053":
      return parseCamt053(raw);
    case "mt940":
      return parseMt940(raw);
    case "pdf":
      return { success: false, error: "pdfFormat" };
    default:
      return parseStatementCsv(raw, {
        preset: format,
        separator: options?.separator ?? (format === "c24" ? ";" : ","),
        decimal: options?.decimal ?? (format === "c24" ? "," : "."),
        mapping: options?.mapping,
        accountCurrency:
          format === "c24" ? (accountCurrency ?? "EUR") : accountCurrency,
      });
  }
}

type StatementCsvFormat = Extract<
  z.infer<typeof bankStatementFormatSchema>,
  "normalized" | "c24" | "revolut" | "revolutBusiness" | "mapped"
>;

/**
 * The CSV layout that reads this file. A layout that would drop who paid and
 * what for does not count: then the columns are assigned, with the known names
 * already filled in.
 */
export function detectStatementCsv(raw: string): {
  format: StatementCsvFormat;
  separator: "," | ";";
  decimal: "," | ".";
  mapping?: StatementMapping;
  /** Every column of the file has its place, so nobody has to be asked. */
  complete?: boolean;
} {
  const header = raw.replace(/^\uFEFF/u, "").split(/\r?\n/u, 1)[0] ?? "";
  const separator =
    header.split(";").length > header.split(",").length ? ";" : ",";
  const layouts = [
    { format: "revolut", decimal: "." },
    { format: "revolutBusiness", decimal: "." },
    { format: "c24", decimal: "," },
  ] as const;
  for (const { format, decimal } of layouts) {
    const parsed = parseStatementFile(raw, format, { separator, decimal });
    if (
      parsed.success &&
      parsed.rows.some((row) => row.description || row.counterparty)
    ) {
      return { format, separator, decimal };
    }
  }
  const decimal = separator === ";" ? "," : ".";
  const columns = readMappedRecord(header, separator) ?? [];
  if (
    columns.length === BANK_CSV_FIELDS.length &&
    BANK_CSV_FIELDS.every((name) => columns.includes(name))
  ) {
    return { format: "normalized", separator, decimal };
  }
  const mapping = guessStatementMapping(columns);
  return {
    format: "mapped",
    separator,
    decimal,
    ...(Object.keys(mapping).length > 0 ? { mapping } : {}),
    ...(Object.keys(mapping).length === columns.length
      ? { complete: true }
      : {}),
  };
}
