import type { z } from "zod";

import type { WidgetData } from "../../core/utils/json";
import { readResourceRecord } from "../templates/collection/projection";

const CONTAINER_TYPES: ReadonlySet<string> = new Set([
  "array",
  "map",
  "object",
  "record",
  "set",
  "tuple",
]);

/**
 * The stored input of a call, as values a form can show.
 *
 * A model writes its arguments freely: a refused call can hold text where the
 * tool takes a list. Omit malformed containers from a card's form values.
 * The stored request remains available in the raw view and for validation.
 */
export function requestFormValues(
  schema: z.ZodType,
  data: WidgetData,
): WidgetData {
  const record = readResourceRecord(data);
  if (!record) {
    return data;
  }
  const parsed = schema.safeParse(record);
  if (parsed.success) {
    return data;
  }
  const misshapen = new Set<string>();
  for (const issue of parsed.error.issues) {
    const [field] = issue.path;
    if (
      issue.code === "invalid_type" &&
      typeof field === "string" &&
      Object.hasOwn(record, field) &&
      record[field] !== undefined &&
      (CONTAINER_TYPES.has(issue.expected) || Array.isArray(record[field]))
    ) {
      misshapen.add(field);
    }
  }
  return misshapen.size === 0
    ? data
    : Object.fromEntries(
        Object.entries(record).filter(([field]) => !misshapen.has(field)),
      );
}
