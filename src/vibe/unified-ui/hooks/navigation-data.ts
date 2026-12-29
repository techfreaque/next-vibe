/**
 * Request data as URL arguments and back. Without React, so that the server
 * can build and read the same addresses.
 */

import { z } from "zod";

import type { NavigationStackEntry } from "../../core/definition/endpoint";
import type { WidgetData } from "../../core/utils/json";

function appendNavigationData(
  data: Record<string, WidgetData>,
  params: Record<string, string>,
  prefix: string,
  preserveEmptyArrays: boolean,
): void {
  for (const [name, value] of Object.entries(data)) {
    const key = `${prefix}${name}`;
    if (value instanceof Date) {
      if (Number.isFinite(value.getTime())) {
        params[key] = value.toISOString();
      }
    } else if (typeof value === "boolean") {
      params[`${key}:bool`] = String(value);
    } else if (typeof value === "string" || typeof value === "number") {
      params[key] = String(value);
    } else if (
      Array.isArray(value) &&
      (value.length > 0 || preserveEmptyArrays) &&
      value.every((item) => typeof item === "string")
    ) {
      // Multi-selects use a distinct argument key, so literal search strings
      // that look like JSON are still restored as strings.
      params[`${key}[]`] = JSON.stringify(value);
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      appendNavigationData(value, params, `${key}.`, preserveEmptyArrays);
    }
  }
}

export function serializeNavigationData(
  data: NavigationStackEntry["params"]["data"],
  { preserveEmptyArrays = false }: { preserveEmptyArrays?: boolean } = {},
): Record<string, string> {
  const params: Record<string, string> = {};
  if (data) {
    appendNavigationData(data, params, "", preserveEmptyArrays);
  }
  return params;
}

export type NavigationArgument = string | string[] | boolean | number;

interface NavigationData {
  [key: string]: NavigationArgument | NavigationData;
}

function unwrapNavigationField(
  schema: z.core.$ZodType | undefined,
): z.core.$ZodType | undefined {
  while (
    schema instanceof z.ZodOptional ||
    schema instanceof z.ZodNullable ||
    schema instanceof z.ZodDefault ||
    schema instanceof z.ZodPrefault
  ) {
    schema = schema.unwrap();
  }
  return schema;
}

export function navigationField(
  schema: z.core.$ZodType | undefined,
  key: string,
): z.core.$ZodType | undefined {
  let field = unwrapNavigationField(schema);
  for (const segment of key.split(".")) {
    if (
      !(field instanceof z.ZodObject) ||
      !Object.hasOwn(field.shape, segment)
    ) {
      return undefined;
    }
    field = unwrapNavigationField(field.shape[segment]);
  }
  return field;
}

/** "enums.poStatus.partiallyReceived", "PARTIALLY_RECEIVED", "partially-received" -> "partiallyreceived". */
function looseEnumKey(value: string): string {
  return (value.split(".").at(-1) ?? value)
    .replaceAll(/[-_\s]/gu, "")
    .toLowerCase();
}

/**
 * Hand-written links may name an enum option by its short name
 * (`?status=RECEIVED`) instead of its stored value
 * (`enums.poStatus.received`). An exact value always wins; otherwise the one
 * option whose last dot segment matches, ignoring case, `_` and `-`.
 */
function matchEnumOption(
  schema: z.core.$ZodType | undefined,
  value: string,
): string {
  if (!(schema instanceof z.ZodEnum)) {
    return value;
  }
  const options = schema.options.filter(
    (option): option is string => typeof option === "string",
  );
  if (options.includes(value)) {
    return value;
  }
  const wanted = looseEnumKey(value);
  const matches = options.filter((option) => looseEnumKey(option) === wanted);
  return matches.length === 1 ? (matches[0] ?? value) : value;
}

function enumItemSchema(
  schema: z.core.$ZodType | undefined,
): z.core.$ZodType | undefined {
  return schema instanceof z.ZodArray
    ? unwrapNavigationField(schema.element)
    : schema;
}

/**
 * Reads tool URL arguments back into request data. The format, written by
 * `serializeNavigationData` and accepted from hand-written links:
 * - `arg.<field>=<value>` (bare `<field>=<value>` also works on /tools)
 * - `arg.<field>:bool=true|false` booleans (plain `true|false` for a boolean field)
 * - `arg.<field>[]=["a","b"]` multi-selects as a JSON string array
 * - `arg.<group>.<field>=<value>` one container deep
 * Enum values may use the option's short name (`RECEIVED`, `overdue`).
 */
export function deserializeNavigationData(
  args: Record<string, string>,
  schema?: z.ZodType,
): NavigationData {
  const data: NavigationData = {};
  for (const [rawKey, value] of Object.entries(args)) {
    const isArray = rawKey.endsWith("[]");
    const isBoolean = rawKey.endsWith(":bool");
    const key = isArray
      ? rawKey.slice(0, -2)
      : isBoolean
        ? rawKey.slice(0, -5)
        : rawKey;
    const field = navigationField(schema, key);
    const path = field ? key.split(".") : [key];
    if (
      path.some(
        (part) =>
          part === "__proto__" ||
          part === "constructor" ||
          part === "prototype",
      )
    ) {
      continue;
    }

    let argument: NavigationArgument = value;
    if (isArray) {
      try {
        const parsed = z.array(z.string()).safeParse(JSON.parse(value));
        if (!parsed.success) {
          continue;
        }
        const item = enumItemSchema(field);
        argument = parsed.data.map((entry) => matchEnumOption(item, entry));
      } catch {
        // Skip malformed multi-select values in manually edited URLs.
        continue;
      }
    } else if (isBoolean || field instanceof z.ZodBoolean) {
      if (value === "true" || value === "false") {
        argument = value === "true";
      } else if (isBoolean) {
        continue;
      }
    } else if (
      field instanceof z.ZodNumber &&
      value.trim() !== "" &&
      Number.isFinite(Number(value))
    ) {
      argument = Number(value);
    } else {
      argument = matchEnumOption(field, value);
    }

    // React Hook Form submits nested fields as objects. Store declared
    // dotted inputs in that same shape so edits preserve their siblings.
    const leaf = path.pop() ?? key;
    let target = data;
    for (const segment of path) {
      const previous = Object.hasOwn(target, segment)
        ? target[segment]
        : undefined;
      if (
        previous &&
        typeof previous === "object" &&
        !Array.isArray(previous)
      ) {
        target = previous;
      } else {
        const nested: NavigationData = {};
        target[segment] = nested;
        target = nested;
      }
    }
    target[leaf] = argument;
  }
  return data;
}
