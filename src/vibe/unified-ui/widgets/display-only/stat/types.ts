/**
 * Stat Widget Type Definitions
 */

import type { WidgetType } from "../../../../core/definition/enums";
import type { NumberWidgetSchema } from "../../../_shared/schema-constraints";
import type {
  BasePrimitiveWidgetConfig,
  FieldUsageConfig,
} from "../../../_shared/types";
import type { IconKey } from "../../form-fields/icon-field/icons";

/**
 * Stat Widget Configuration
 */
export interface StatWidgetConfig<
  TKey extends string,
  TSchema extends (TSchemaType extends "widget" ? never : NumberWidgetSchema),
  TUsage extends FieldUsageConfig,
  TSchemaType extends "primitive" | "widget",
> extends BasePrimitiveWidgetConfig<TUsage, TSchemaType, TSchema> {
  type: WidgetType.STAT;
  label?: NoInfer<TKey>;
  format?: StatFormat;
  icon?: IconKey;
  variant?: StatVariant;
  trend?: "up" | "down" | "neutral";
  /** Change in percent; shown with the trend arrow. */
  trendValue?: number;
  schema: TSchema;
}

/**
 * Stat format types from UI config
 */
export type StatFormat = "number" | "percentage" | "currency" | "compact";

/**
 * Stat variant types from UI config
 */
export type StatVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "muted";
