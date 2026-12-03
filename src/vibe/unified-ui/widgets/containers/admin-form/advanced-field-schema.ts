import type { z } from "zod";

import { WidgetType } from "../../../../core/definition/enums";
import type { WidgetData } from "../../../../core/utils/json";
import type { FieldUsageConfig } from "../../../_shared/types";

/**
 * Put `.meta({ adminAdvanced: true })` on the outer optional schema to opt in.
 * Only editable request-body inputs that accept omission qualify.
 */
export function isAdminAdvancedField(field: {
  type: WidgetType;
  usage: FieldUsageConfig;
  schema?: z.ZodType;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  inline?: boolean;
}): boolean {
  return (
    field.type === WidgetType.FORM_FIELD &&
    field.usage.request === "data" &&
    field.usage.response !== true &&
    field.required !== true &&
    field.disabled !== true &&
    field.readonly !== true &&
    field.inline !== true &&
    field.schema?.def.type === "optional" &&
    field.schema.meta()?.adminAdvanced === true
  );
}

export function shouldKeepAdvancedFieldOpen(
  value: WidgetData,
  invalid: boolean,
): boolean {
  if (invalid) {
    return true;
  }
  return (
    value !== undefined &&
    value !== null &&
    value !== "" &&
    (!Array.isArray(value) || value.length > 0)
  );
}
