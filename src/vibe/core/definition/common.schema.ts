import { z } from "zod";

import type { IconKey } from "../../unified-ui/widgets/form-fields/icon-field/icons";
import type { TranslatedKeyType } from "../i18n/core/scoped-translation";

// Common reusable schemas

function unwrapQueryField(
  schema: z.ZodType | undefined,
): z.ZodType | undefined {
  let current = schema;
  while (
    current instanceof z.ZodOptional ||
    current instanceof z.ZodNullable ||
    current instanceof z.ZodDefault
  ) {
    const inner = current.unwrap();
    current = inner instanceof z.ZodType ? inner : undefined;
  }
  return current;
}

/** Query fields declared as strings retain their literal values, including inside typed options. */
export function isStringQueryField(
  schema: z.ZodType | undefined,
  field: string,
): boolean {
  let current = schema;
  for (const part of field.replace(/\[(\d+)\]/g, ".$1").split(".")) {
    const parent = unwrapQueryField(current);
    if (parent instanceof z.ZodObject && Object.hasOwn(parent.shape, part)) {
      current = parent.shape[part];
    } else if (parent instanceof z.ZodArray && /^\d+$/.test(part)) {
      current =
        parent.element instanceof z.ZodType ? parent.element : undefined;
    } else {
      return false;
    }
  }
  return unwrapQueryField(current) instanceof z.ZodString;
}

export const dateSchema = z
  .union([z.string(), z.date(), z.coerce.number()])
  .transform((val): Date => {
    if (val instanceof Date) {
      return val;
    }
    // Tolerate a JSON-quoted ISO string ("\"2026-01-05T00:00:00.000Z\"") from
    // older clients that JSON.stringify'd Dates into GET query params.
    if (typeof val === "string" && val.length > 1 && val.startsWith('"')) {
      return new Date(val.replaceAll('"', ""));
    }
    return new Date(val);
  });

// Runtime: accepts any string (emoji, IconKey), Type: IconKey
export const iconSchema = z.string() as z.ZodType<IconKey>;
const iconOptionalSchema = z.string().optional() as z.ZodType<
  IconKey | undefined
>;
export const iconNullishSchema = z
  .string()
  .nullable() as z.ZodType<IconKey | null>;

export type IconSchemaType = typeof iconSchema;
export type IconSchemaOptionalType = typeof iconOptionalSchema;
export type IconSchemaNullishType = typeof iconNullishSchema;
export type IconSchemaGenericType = z.ZodType<IconKey>;

// Runtime: accepts any string, Type: TranslatedKeyType (already-translated value)
export const translatedValueSchema = z.string() as z.ZodType<TranslatedKeyType>;

export const undefinedSchema = z.undefined();
export type UndefinedType = z.input<typeof undefinedSchema>;
