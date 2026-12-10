import { z } from "zod";

/**
 * True when a text field's schema is a calendar day (`z.iso.date()`), also
 * inside optional, nullable and default wrappers. Such fields get the shared
 * date picker instead of a raw text input; the value stays "YYYY-MM-DD".
 */
export function isIsoDateSchema(schema: z.ZodType | undefined): boolean {
  let current = schema;
  for (let depth = 0; depth < 6 && current; depth++) {
    if (current instanceof z.ZodISODate) {
      return true;
    }
    const inner = Reflect.get(current.def, "innerType");
    current = inner instanceof z.ZodType ? inner : undefined;
  }
  return false;
}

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
