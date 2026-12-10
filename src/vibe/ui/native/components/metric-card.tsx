import { Link as ExpoLink } from "expo-router";
import { Pressable, View } from "react-native";

import { cn } from "../../../unified-ui/_shared/cn";
import {
  formatMetricValue,
  METRIC_CHEVRON_GLYPH,
} from "../../../unified-ui/_shared/metric-value";
import type {
  MetricCardDelta,
  MetricCardProps,
  MetricCardTrend,
  MetricCardVariant,
} from "../../web/components/metric-card";
import { styledNative } from "../utils/style-converter";
import { Skeleton } from "./skeleton";
import { Text } from "./text";

export type {
  MetricCardDelta,
  MetricCardFormat,
  MetricCardProps,
  MetricCardTrend,
  MetricCardVariant,
} from "../../web/components/metric-card";

const StyledView = styledNative(View);
const StyledPressable = styledNative(Pressable);

const variantClasses: Record<MetricCardVariant, string> = {
  default: "text-foreground",
  success: "text-success",
  warning: "text-amber-700 dark:text-amber-400",
  danger: "text-destructive",
  info: "text-info",
  muted: "text-muted-foreground",
  violet: "text-violet-600",
};

const trendColors: Record<MetricCardTrend, string> = {
  up: "text-success",
  down: "text-destructive",
  neutral: "text-muted-foreground",
};

const deltaColors: Record<MetricCardDelta["tone"], string> = {
  positive: "text-success",
  negative: "text-destructive",
  neutral: "text-muted-foreground",
};

/** Same card as web: label, value, change, hint, tap to open the list. */
export function MetricCard({
  label,
  value,
  description,
  icon,
  variant = "default",
  trend,
  trendValue,
  delta,
  format,
  loading = false,
  onClick,
  href,
  footer,
  className,
}: MetricCardProps): React.JSX.Element {
  const card = (
    <StyledPressable
      onPress={onClick}
      disabled={!onClick && !href}
      className={cn(
        "flex-1 flex-col gap-1 rounded-lg border border-border bg-card px-4 py-3",
        className,
      )}
    >
      <StyledView className="flex-row items-center justify-between gap-2">
        <Text className="text-xs text-muted-foreground">{label}</Text>
        {icon ? (
          <StyledView className="opacity-50">{icon}</StyledView>
        ) : onClick || href ? (
          <Text className="text-base text-muted-foreground">
            {METRIC_CHEVRON_GLYPH}
          </Text>
        ) : null}
      </StyledView>
      {loading ? (
        <Skeleton className="h-7 w-24" />
      ) : (
        <StyledView className="flex-row items-baseline gap-2">
          <Text
            className={cn(
              "text-2xl font-semibold",
              value === null
                ? "text-muted-foreground"
                : variantClasses[variant],
            )}
          >
            {formatMetricValue(value, format)}
          </Text>
          {trend ? (
            <Text className={cn("text-xs font-medium", trendColors[trend])}>
              {trend === "up" ? "▲" : trend === "down" ? "▼" : "●"}
              {trendValue ? ` ${trendValue}` : ""}
            </Text>
          ) : null}
        </StyledView>
      )}
      {delta && !loading ? (
        <Text className={cn("text-xs", deltaColors[delta.tone])}>
          {[delta.label, delta.note].filter(Boolean).join(" ")}
        </Text>
      ) : null}
      {description ? (
        <Text className="text-xs text-muted-foreground">{description}</Text>
      ) : null}
      {footer ?? null}
    </StyledPressable>
  );
  if (href) {
    return (
      <ExpoLink href={href} asChild>
        {card}
      </ExpoLink>
    );
  }
  return card;
}
MetricCard.displayName = "MetricCard";
