/**
 * Time Field Widget Types
 * Handles TIME field type
 */

import type { FieldDataType } from "../../../../core/definition/enums";
import type { StringWidgetSchema } from "../../../_shared/schema-constraints";
import type { FieldUsageConfig } from "../../../_shared/types";
import type { BaseFormFieldWidgetConfig } from "../_shared/types";

/**
 * Time field widget configuration. The value is the browser's "HH:MM", so the
 * schema is a string, not a date.
 */
export interface TimeFieldWidgetConfig<
  out TKey extends string,
  TSchema extends StringWidgetSchema,
  TUsage extends FieldUsageConfig,
> extends BaseFormFieldWidgetConfig<TKey, TUsage, "primitive", TSchema> {
  fieldType: FieldDataType.TIME;
  minTime?: string;
  maxTime?: string;
  step?: number;
}
