import { z } from "zod";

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
