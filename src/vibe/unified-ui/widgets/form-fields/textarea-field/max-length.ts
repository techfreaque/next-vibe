import { z } from "zod";

import type { StringWidgetSchema } from "../../../_shared/schema-constraints";

const MAX_UNWRAP_DEPTH = 8;

function isPositiveMaxLength(value: number | null): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

/**
 * Extract a positive max-length constraint from a string Zod schema,
 * unwrapping optional/nullable/default/readonly/catch wrappers.
 */
export function extractStringSchemaMaxLength(
  schema: StringWidgetSchema,
): number | undefined {
  let current: z.core.$ZodType = schema;
  for (let depth = 0; depth < MAX_UNWRAP_DEPTH; depth++) {
    if (current instanceof z.ZodString) {
      return isPositiveMaxLength(current.maxLength)
        ? current.maxLength
        : undefined;
    }
    if (
      current instanceof z.ZodOptional ||
      current instanceof z.ZodNullable ||
      current instanceof z.ZodDefault ||
      current instanceof z.ZodReadonly ||
      current instanceof z.ZodCatch
    ) {
      current = current.unwrap();
      continue;
    }
    return undefined;
  }
  return undefined;
}
