import type { z } from "zod";

const MONTHS = ["2026-01", "2031-12"];
const NOT_MONTHS = ["text", "2026", "202601", "2026-13", "2026-01-05"];

const known = new WeakMap<z.ZodType, boolean>();

/** True when a text field takes a month as "YYYY-MM" and nothing else. */
export function isIsoMonthSchema(schema: z.ZodType | undefined): boolean {
  if (!schema) {
    return false;
  }
  const accepts = (value: string): boolean => schema.safeParse(value).success;
  const cached = known.get(schema);
  const result = cached ?? (MONTHS.every(accepts) && !NOT_MONTHS.some(accepts));
  known.set(schema, result);
  return result;
}

export function isoMonthParts(value: string | null | undefined): {
  year: string;
  month: string;
} {
  const match = /^(\d{4})-(\d{2})$/.exec(value ?? "");
  return { year: match?.[1] ?? "", month: match?.[2] ?? "" };
}

/** Ten years back to five ahead, plus the saved year when it lies outside. */
export function monthYears(currentYear: number, saved: string): string[] {
  const years: string[] = [];
  for (let year = currentYear + 5; year >= currentYear - 10; year -= 1) {
    years.push(String(year));
  }
  return saved && !years.includes(saved)
    ? [...years, saved].toSorted((left, right) => right.localeCompare(left))
    : years;
}
