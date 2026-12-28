/**
 * Number Field Widget Types
 * Handles NUMBER and INT field types
 */

import type { FieldDataType } from "../../../../core/definition/enums";
import type { NumberWidgetSchema } from "../../../_shared/schema-constraints";
import type { FieldUsageConfig } from "../../../_shared/types";
import type { BaseFormFieldWidgetConfig } from "../_shared/types";
import type { DecimalPresentation } from "./decimal-value";

export interface NumberFieldWidgetConfig<
  out TKey extends string,
  TSchema extends NumberWidgetSchema,
  TUsage extends FieldUsageConfig,
> extends BaseFormFieldWidgetConfig<TKey, TUsage, "primitive", TSchema> {
  fieldType: FieldDataType.NUMBER | FieldDataType.INT;
  min?: number;
  max?: number;
  step?: number;
  /** How people read and type the number, e.g. 0.2 as 20 %. */
  presentation?: DecimalPresentation;
}
