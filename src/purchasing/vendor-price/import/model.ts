import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { z } from "zod";

/** What one request carries, gzipped. Base64 takes four bytes for three. */
export const MAX_IMPORT_BYTES = Math.floor((MAX_UPLOAD_BYTES * 3) / 4);
/** One delivery: articles, price, discount, group and text files. */
export const MAX_IMPORT_FILES = 10;
export const MAX_IMPORT_ARTICLES = 350_000;
/** The same files unpacked. */
export const MAX_IMPORT_UNPACKED_BYTES = 150 * 1024 * 1024;
/** Articles shown before the import runs; the files may hold more. */
export const SHOWN_ROWS = 100;

export const datanormFileSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  /** Base64 of the file. */
  file: z.base64().max(Math.ceil((MAX_IMPORT_BYTES * 4) / 3) + 4),
});
export type DatanormUpload = z.infer<typeof datanormFileSchema>;

export const importChanges = [
  "changeNew",
  "changePrice",
  "changeSame",
  "changeArchived",
  "changeNumber",
] as const;

export const importRowSchema = z.object({
  number: z.string(),
  /** The number so far, where the files give the article a new one. */
  oldNumber: z.string().nullable(),
  name: z.string(),
  unit: z.string(),
  listPrice: z.number().nullable(),
  price: z.number().nullable(),
  change: z.enum(importChanges),
});
export type ImportRow = z.infer<typeof importRowSchema>;
