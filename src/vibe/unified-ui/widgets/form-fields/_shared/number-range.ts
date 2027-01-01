/**
 * The limits a number field takes from its schema, and what to say about a
 * value outside of them while it is still being typed.
 */

import { z } from "zod";

import type { CountryLanguage } from "../../../../core/i18n/core/config";
import type { WidgetData } from "../../../../core/utils/json";
import { createFormErrorMap } from "../../../hooks/form-error-map";

const zodTypeSchema = z.custom<z.ZodType>((val) => val instanceof z.ZodType);

/** Read constraints on the number inside optional, nullable and default field schemas. */
export function numberSchema(
  schema: z.ZodType | undefined,
): z.ZodNumber | undefined {
  let current = schema;
  for (let depth = 0; depth < 6 && current; depth++) {
    if (current instanceof z.ZodNumber) {
      return current;
    }
    const parsedInner = zodTypeSchema.safeParse(
      Reflect.get(current.def, "innerType"),
    );
    current = parsedInner.success ? parsedInner.data : undefined;
  }
  return undefined;
}

/**
 * `z.number().int()` reports the safe-integer range as its bounds: that is no
 * real limit, and an empty stepper must not start at -9007199254740991.
 */
export function isRealBound(bound: number): boolean {
  return Number.isFinite(bound) && Math.abs(bound) < Number.MAX_SAFE_INTEGER;
}

/**
 * What is wrong with the typed number, or nothing. More digits can still lift
 * "1" to a minimum of 10, so a value that is only too small waits until the
 * person has left the field.
 */
export function rangeProblem(
  schema: z.ZodType,
  value: WidgetData,
  left: boolean,
  locale: CountryLanguage,
): string | undefined {
  const typed = z.coerce.number().safeParse(value === "" ? undefined : value);
  if (value === null || !typed.success) {
    return undefined;
  }
  const min = numberSchema(schema)?.minValue;
  const negative = typeof min === "number" && min >= 0 && typed.data < 0;
  const issue = schema
    .safeParse(typed.data, { error: createFormErrorMap(locale) })
    .error?.issues.find(
      ({ code }) =>
        code === "too_big" || (code === "too_small" && (left || negative)),
    );
  return issue?.message;
}
