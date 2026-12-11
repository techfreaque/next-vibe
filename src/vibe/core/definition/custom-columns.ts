/**
 * Wire contract of company-defined extra fields ("custom fields") on listed
 * records and of bulk edit results. The storage lives in the app (one
 * company-scoped table of definitions and values); collection views only
 * read these shapes from a list response (`view.custom`, `view.bulkEdit`).
 */

import { z } from "zod";

/** How a custom field's value is entered, shown and filtered. */
export const CUSTOM_COLUMN_KINDS = [
  "text",
  "number",
  "date",
  "boolean",
  "choice",
] as const;
export type CustomColumnKind = (typeof CUSTOM_COLUMN_KINDS)[number];

/** Stable key of a custom field: lower-case letters, digits, underscores. */
export const customColumnKeySchema = z
  .string()
  .regex(/^[a-z][a-z0-9_]{0,47}$/u);

/** One custom field definition, as a list response carries it. */
export const customColumnSchema = z.object({
  key: customColumnKeySchema,
  /** The company's own label, shown as typed (never a translation key). */
  label: z.string().min(1).max(80),
  kind: z.enum(CUSTOM_COLUMN_KINDS),
  /** Choices of a `choice` field, in the company's own words. */
  options: z.array(z.string().min(1).max(80)).max(50),
  /** Shown as a list column (the definition's own setting). */
  column: z.boolean(),
});
export type CustomColumn = z.infer<typeof customColumnSchema>;

/** A stored custom field value: dates as YYYY-MM-DD strings. */
export const customColumnValueSchema = z.union([
  z.string().max(2000),
  z.number(),
  z.boolean(),
  z.null(),
]);
export type CustomColumnValue = z.infer<typeof customColumnValueSchema>;

/** A record's custom field values by key. */
export const customColumnValuesSchema = z.record(
  customColumnKeySchema,
  customColumnValueSchema,
);
export type CustomColumnValues = z.infer<typeof customColumnValuesSchema>;

/** "key=value" filters on custom fields, as a list request carries them. */
export const customColumnFilterSchema = z
  .array(z.string().regex(/^[a-z][a-z0-9_]{0,47}=[\s\S]{1,200}$/u))
  .max(10);

export function parseCustomColumnFilter(
  filter: string,
): { key: string; value: string } | undefined {
  const index = filter.indexOf("=");
  if (index < 1) {
    return undefined;
  }
  const key = filter.slice(0, index);
  const value = filter.slice(index + 1);
  return customColumnKeySchema.safeParse(key).success && value
    ? { key, value }
    : undefined;
}

export function formatCustomColumnFilter(key: string, value: string): string {
  return `${key}=${value}`;
}

/** One selected record's outcome of a bulk edit. */
export const bulkEditResultSchema = z.object({
  id: z.string(),
  ok: z.boolean(),
  /** Why the record was not changed, in the requester's language. */
  message: z.string().nullable(),
});
export type BulkEditResult = z.infer<typeof bulkEditResultSchema>;

/** Records one bulk edit request may change. */
export const BULK_EDIT_MAX_RECORDS = 200;

/**
 * Applies one change to each record in turn (never in parallel, so a failure
 * is attributed to its record), collecting one result per id. Duplicates run
 * once.
 */
export async function runBulkEdit(
  ids: readonly string[],
  apply: (
    id: string,
  ) => Promise<{ success: true } | { success: false; message: string }>,
): Promise<BulkEditResult[]> {
  const results: BulkEditResult[] = [];
  for (const id of new Set(ids)) {
    const outcome = await apply(id);
    results.push(
      outcome.success
        ? { id, ok: true, message: null }
        : { id, ok: false, message: outcome.message },
    );
  }
  return results;
}
