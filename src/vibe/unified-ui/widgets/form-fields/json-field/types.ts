/**
 * JSON Field Widget Types
 * Handles JSON field type
 */

import type { FieldDataType } from "../../../../core/definition/enums";
import type { JsonWidgetSchema } from "../../../_shared/schema-constraints";
import type { FieldUsageConfig } from "../../../_shared/types";
import type { BaseFormFieldWidgetConfig } from "../_shared/types";

/**
 * JSON field widget configuration
 */
export interface JsonFieldWidgetConfig<
  out TKey extends string,
  TSchema extends JsonWidgetSchema,
  TUsage extends FieldUsageConfig,
> extends BaseFormFieldWidgetConfig<TKey, TUsage, "primitive", TSchema> {
  fieldType: FieldDataType.JSON;
  rows?: number;
}
