/**
 * Canonical value type for endpoint payloads (request + response shapes).
 *
 * WidgetData accepts any JS value that can flow through an endpoint:
 * primitives, Date, undefined, nested objects and arrays.
 * No functions - those are stripped at serialization boundaries.
 * Field schemas in the endpoint definition handle specific coercions (e.g. string → Date).
 *
 * Type is declared before the schema to satisfy TypeScript's forward-reference
 * requirement for recursive Zod schemas (z.infer cannot resolve its own cycle).
 */

import { z } from "zod";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

// JSON.parse produces only these values when the optional reviver only removes members.
const parseJson: (
  text: string,
  reviver?: (key: string, value: JsonValue) => JsonValue | undefined,
) => JsonValue = JSON.parse;

/** Decode once, dropping keys that would change the prototype in a later object copy. */
export function parseJsonData(
  text: string,
  onUnsafeKey?: (key: string) => void,
): JsonValue {
  // Every escaped character in "__proto__" must use a Unicode escape in the ASCII block.
  if (!text.includes("__proto__") && !text.includes("\\u00")) {
    return parseJson(text);
  }
  return parseJson(text, (key, value) => {
    if (key === "__proto__") {
      onUnsafeKey?.(key);
      return undefined;
    }
    return value;
  });
}

export type WidgetData =
  | string
  | number
  | boolean
  | null
  | undefined
  | Date
  | WidgetData[]
  | { [key: string]: WidgetData };

// Input typed explicitly: z.ZodType defaults Input to `unknown`, which would
// bleed `unknown` into every endpoint's ResponseInput using this schema.
export const WidgetDataSchema: z.ZodType<WidgetData, WidgetData> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.undefined(),
    z.date(),
    z.array(WidgetDataSchema),
    z.record(z.string(), WidgetDataSchema),
  ]),
);

/**
 * PostgreSQL text and JSONB cannot hold U+0000: a tool result carrying one
 * (a shell command printing NUL bytes from a data file, prod 2026-12-14)
 * failed the whole tool message write with 22P05 "\u0000 cannot be converted to text".
 */
const JSONB_NUL = "\u0000";

export function postgresSafeText(value: string): string {
  const wellFormed = value.isWellFormed() ? value : value.toWellFormed();
  return wellFormed.includes(JSONB_NUL)
    ? wellFormed.replaceAll(JSONB_NUL, "\uFFFD")
    : wellFormed;
}

/**
 * Repair lone UTF-16 surrogates (e.g. from a mid-emoji UTF-16 slice or external
 * page text) and NUL characters with U+FFFD so PostgreSQL JSONB never rejects
 * the serialized value ("Unicode low surrogate must follow a high surrogate",
 * "\u0000 cannot be converted to text").
 * Returns the original reference untouched when already well-formed.
 */
export function sanitizeWidgetDataForJsonb(value: WidgetData): WidgetData {
  if (typeof value === "string") {
    return postgresSafeText(value);
  }
  if (
    value === null ||
    value === undefined ||
    typeof value !== "object" ||
    value instanceof Date
  ) {
    return value;
  }
  if (Array.isArray(value)) {
    let changed = false;
    const next: WidgetData[] = value.map((item) => {
      const sanitized = sanitizeWidgetDataForJsonb(item);
      if (sanitized !== item) {
        changed = true;
      }
      return sanitized;
    });
    return changed ? next : value;
  }
  let changed = false;
  const next: { [key: string]: WidgetData } = {};
  for (const [k, v] of Object.entries(value)) {
    const cleanKey = postgresSafeText(k);
    const cleanVal = sanitizeWidgetDataForJsonb(v);
    if (cleanKey !== k || cleanVal !== v) {
      changed = true;
    }
    next[cleanKey] = cleanVal;
  }
  return changed ? next : value;
}
