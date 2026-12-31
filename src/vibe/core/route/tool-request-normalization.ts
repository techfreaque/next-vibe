import { z } from "zod";

import {
  parseAspectRatio,
  snapAspectRatio,
} from "../../agent/media/image-generation/aspect-ratio";
import { type WidgetData, WidgetDataSchema } from "../utils/json";

/** Find the input schema below wrappers that keep the field's declared input type. */
export function unwrapToolInputField(
  schema: z.core.$ZodType | undefined,
): z.core.$ZodType | undefined {
  let field = schema;
  while (field) {
    if (field instanceof z.ZodPipe) {
      field = field.in;
    } else if (
      field instanceof z.ZodOptional ||
      field instanceof z.ZodNullable ||
      field instanceof z.ZodDefault ||
      field instanceof z.ZodPrefault ||
      field instanceof z.ZodReadonly ||
      field instanceof z.ZodNonOptional
    ) {
      field = field.unwrap();
    } else {
      return field;
    }
  }
  return field;
}

/** "16/9", "16x9" and "16 : 9" as the "16:9" every ratio list uses. */
const RATIO = /^(\d{1,5})\s*[:/x×]\s*(\d{1,5})$/i;
/** A plain decimal: no exponent, no sign but minus, no leading zero. */
const DECIMAL = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

/**
 * A text that has one reading in its field but not the field's type: "true"
 * for a yes/no field (glm-5.4, prod 2026-12-27 26URBer0), "41" for a number
 * (glm-5.3, prod 2026-12-31 Izgxju6e: browser reqid). A ratio a list does
 * not hold becomes the nearest listed one, as for a model that cannot make the
 * requested one (prod zyn4TM-q: 1:2). A list word in other letter case, or a
 * file format by its extension or MIME type, is that word (e3NJXFh6).
 * Undefined when nothing needs changing.
 */
function scalarFieldValue(
  trimmed: string,
  value: string,
  field: z.core.$ZodType | undefined,
): boolean | number | string | undefined {
  if (field instanceof z.ZodBoolean) {
    const word = trimmed.toLowerCase();
    return word === "true" ? true : word === "false" ? false : undefined;
  }
  if (field instanceof z.ZodNumber && DECIMAL.test(trimmed)) {
    const number = Number(trimmed);
    // A longer number than JavaScript holds would arrive as another one.
    const exact = !Number.isInteger(number) || Number.isSafeInteger(number);
    return exact && z.safeParse(field, number).success ? number : undefined;
  }
  if (field instanceof z.ZodEnum && !z.safeParse(field, value).success) {
    const word = trimmed.toLowerCase();
    // "JPG", ".jpg" and "image/jpeg" all name the JPEG format.
    const format = word.replace(/^(?:image\/|\.)/, "").replace(/^jpg$/, "jpeg");
    for (const wanted of [word, format]) {
      const same = field.options.filter(
        (option): option is string =>
          typeof option === "string" && option.toLowerCase() === wanted,
      );
      if (same.length === 1) {
        return same[0];
      }
    }
    const ratio = RATIO.exec(trimmed);
    const sent = ratio && `${Number(ratio[1])}:${Number(ratio[2])}`;
    const listed = field.options.filter(
      (option): option is string =>
        typeof option === "string" && parseAspectRatio(option) !== null,
    );
    return sent && parseAspectRatio(sent) !== null && listed.length > 0
      ? snapAspectRatio(sent, listed)
      : undefined;
  }
  return undefined;
}

/**
 * Normalize structured values in tool requests.
 * AI models sometimes send object/array fields as JSON-stringified strings.
 * This normalizes them so Zod validation succeeds. A string the field's own
 * schema already accepts (e.g. a JSON file passed to a string field via
 * `--field-file`) stays a string. Only an unambiguous array schema
 * accepts a single item in place of its array.
 */
export function normalizeToolRequestData(
  value: Record<string, WidgetData>,
  schema: z.ZodObject,
): Record<string, WidgetData>;
export function normalizeToolRequestData(
  value: WidgetData,
  schema?: z.core.$ZodType,
): WidgetData;
export function normalizeToolRequestData(
  value: WidgetData,
  schema?: z.core.$ZodType,
): WidgetData {
  const field = unwrapToolInputField(schema);
  if (typeof value === "string") {
    const trimmed = value.trim();
    const scalar = scalarFieldValue(trimmed, value, field);
    if (scalar !== undefined) {
      return scalar;
    }
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      if (field && z.safeParse(field, value).success) {
        return value;
      }
      try {
        // Drop own `__proto__` keys like the HTTP body parser does.
        const parsed = WidgetDataSchema.safeParse(
          JSON.parse(trimmed, (key: string, parsedValue: WidgetData) =>
            key === "__proto__" ? undefined : parsedValue,
          ),
        );
        if (
          parsed.success &&
          (!(field instanceof z.ZodArray) ||
            Array.isArray(parsed.data) ||
            !z.safeParse(field.element, value).success)
        ) {
          return normalizeToolRequestData(parsed.data, field);
        }
      } catch {
        // not valid JSON, return as-is
      }
    }
  }
  if (
    field instanceof z.ZodArray &&
    !Array.isArray(value) &&
    value !== null &&
    value !== undefined &&
    // Let the blank-optional repair handle unneeded fields sent as "".
    !(
      typeof value === "string" &&
      value.trim() === "" &&
      !z.safeParse(field.element, value).success
    )
  ) {
    return [normalizeToolRequestData(value, field.element)];
  }
  if (Array.isArray(value)) {
    const element = field instanceof z.ZodArray ? field.element : undefined;
    const items = value.map((item) => normalizeToolRequestData(item, element));
    return items.every((item, index) => item === value[index]) ? value : items;
  }
  if (value instanceof Date || value instanceof File || value instanceof Blob) {
    return value;
  }
  if (value !== null && typeof value === "object") {
    const shape = field instanceof z.ZodObject ? field.shape : undefined;
    const result: Record<string, WidgetData> = {};
    const hasNullPrototype = Object.getPrototypeOf(value) === null;
    let changed =
      !hasNullPrototype && Object.getPrototypeOf(value) !== Object.prototype;
    for (const [k, v] of Object.entries(value)) {
      // Tool and CLI args are JSON.parse output: an own `__proto__` key
      // assigned here would swap the prototype that Zod then reads through.
      if (k === "__proto__") {
        changed = true;
        continue;
      }
      result[k] = normalizeToolRequestData(
        v,
        shape && Object.hasOwn(shape, k) ? shape[k] : undefined,
      );
      changed ||= result[k] !== v;
    }
    if (hasNullPrototype) {
      Object.setPrototypeOf(result, null);
    }
    return changed ? result : value;
  }
  return value;
}
