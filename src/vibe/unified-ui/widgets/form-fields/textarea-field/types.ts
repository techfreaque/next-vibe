/**
 * Textarea Field Widget Types
 */

import type { FieldDataType } from "../../../../core/definition/enums";
import type { StringWidgetSchema } from "../../../_shared/schema-constraints";
import type { FieldUsageConfig } from "../../../_shared/types";
import type { BaseFormFieldWidgetConfig } from "../_shared/types";

export interface TextareaFieldWidgetConfig<
  out TKey extends string,
  TSchema extends StringWidgetSchema,
  TUsage extends FieldUsageConfig,
> extends BaseFormFieldWidgetConfig<TKey, TUsage, "primitive", TSchema> {
  fieldType: FieldDataType.TEXTAREA;
  rows?: number;
  /** Hard limit: the textarea stops accepting input past it. */
  maxLength?: number;
  /**
   * Limit shown in the character counter, which turns red past it. Never
   * blocks typing or pasting (a cut-off paste would lose text silently), so
   * the submit answers with a clear error instead. Overrides the schema max,
   * e.g. a per-model limit below the endpoint's cap.
   */
  softMaxLength?: number;
}
