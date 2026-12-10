"use client";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import type { JSX } from "react";

import type { CreateApiEndpointAny } from "../../../../core/definition/endpoint-base";
import type {
  ReactRequestResponseWidgetProps,
  ReactStaticWidgetProps,
} from "../../../_shared/react-types";
import type { NumberWidgetSchema } from "../../../_shared/schema-constraints";
import type { FieldUsageConfig } from "../../../_shared/types";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
} from "../../../_shared/use-widget-context";
import { Icon } from "../../form-fields/icon-field/icon-component";
import { formatStatValue } from "./shared";
import type { StatWidgetConfig } from "./types";

/**
 * Stat Widget: one number with its label, rendered as the shared MetricCard
 * (the same KPI card every dashboard uses, on web, native and CLI).
 *
 * UI config: label, format ("number" | "percentage" | "currency" |
 * "compact", locale-aware), icon, variant (semantic colour of the value),
 * trend ("up" | "down" | "neutral") with trendValue in percent.
 * A non-numeric value shows "-".
 */
export function StatWidget<
  TEndpoint extends CreateApiEndpointAny,
  TKey extends (TEndpoint extends CreateApiEndpointAny
    ? TEndpoint["scopedTranslation"]["ScopedTranslationKey"]
    : never),
  TUsage extends FieldUsageConfig,
>(
  props:
    | ReactStaticWidgetProps<
        TEndpoint,
        TUsage,
        StatWidgetConfig<TKey, never, TUsage, "widget">
      >
    | ReactRequestResponseWidgetProps<
        TEndpoint,
        TUsage,
        StatWidgetConfig<TKey, NumberWidgetSchema, TUsage, "primitive">
      >,
): JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<TEndpoint>();
  const form = useWidgetForm();
  const { field } = props;
  const fieldName = "fieldName" in props ? props.fieldName : undefined;
  const {
    label: labelKey,
    format,
    icon,
    variant = "default",
    trend,
    trendValue,
    className,
  } = field;
  const usage = "usage" in field ? field.usage : undefined;

  const fieldValue = "value" in field ? field.value : undefined;
  const value =
    usage?.request && fieldName && form
      ? (form.watch(fieldName) ?? fieldValue)
      : fieldValue;

  const numeric = typeof value === "number";
  return (
    <MetricCard
      label={labelKey ? t(labelKey) : "-"}
      value={
        typeof value === "number"
          ? formatStatValue(value, format, locale)
          : null
      }
      variant={variant}
      icon={icon ? <Icon icon={icon} className="h-4 w-4" /> : undefined}
      trend={numeric ? trend : undefined}
      trendValue={
        numeric && trend && trendValue !== undefined
          ? `${Math.abs(trendValue)}%`
          : undefined
      }
      className={className}
    />
  );
}

StatWidget.displayName = "StatWidget";

export default StatWidget;
