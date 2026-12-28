import { z } from "zod";

const zodTypeSchema = z.custom<z.ZodType>((val) => val instanceof z.ZodType);

/** Two days far apart, so a rule like "not in the past" keeps one of them. */
const DAYS = ["2026-01-05", "2091-01-05"];
const NOT_DAYS = [
  "text",
  "2026",
  "2026-01",
  "20260105",
  "2026-01-05T00:00:00Z",
];

const known = new WeakMap<z.ZodType, boolean>();

/**
 * True when a text field takes a calendar day as "YYYY-MM-DD" and nothing
 * else, however its schema says so: `z.iso.date()`, a pattern, or either one
 * with "or empty" around it. Such fields get the shared date picker instead of
 * a raw text input; the value stays "YYYY-MM-DD".
 */
export function isIsoDateSchema(schema: z.ZodType | undefined): boolean {
  if (!schema) {
    return false;
  }
  const accepts = (value: string): boolean => schema.safeParse(value).success;
  const cached = known.get(schema);
  const result =
    cached ??
    (hasIsoDateType(schema) || (DAYS.some(accepts) && !NOT_DAYS.some(accepts)));
  known.set(schema, result);
  return result;
}

function hasIsoDateType(schema: z.ZodType): boolean {
  let current: z.ZodType | undefined = schema;
  for (let depth = 0; depth < 6 && current; depth++) {
    if (current instanceof z.ZodISODate) {
      return true;
    }
    const parsedInner = zodTypeSchema.safeParse(
      Reflect.get(current.def, "innerType"),
    );
    current = parsedInner.success ? parsedInner.data : undefined;
  }
  return false;
}

const WRITTEN_FORMAT = /\s*\([A-Z]{4}-[A-Z]{2}(?:-[A-Z]{2})?\)/;

/** "Start date (YYYY-MM-DD)" is for typed input; a calendar needs no format. */
export const withoutDateFormat = (label: string): string =>
  label.replace(WRITTEN_FORMAT, "");

/** "2026-12-31" or "YYYY-MM-DD" in a calendar field looks like a chosen day. */
export const isDateFormatExample = (placeholder: string): boolean =>
  /[A-Z\d]{4}-[A-Z\d]{2}-[A-Z\d]{2}/.test(placeholder);

/** A picked day as "YYYY-MM-DD" in the viewer's calendar; empty stays empty. */
export function isoDayFromPickerDate(
  value: Date | undefined,
): string | undefined {
  if (!value || !Number.isFinite(value.getTime())) {
    return undefined;
  }
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${value.getFullYear()}-${month}-${day}`;
}
