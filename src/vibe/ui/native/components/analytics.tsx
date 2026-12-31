/**
 * Analytics components (native).
 *
 * Uses the shared signed scale and SVG geometry with native press targets.
 */

import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { G, Line, Polygon, Polyline, Rect, Svg } from "react-native-svg";

import { cn } from "../../../unified-ui/_shared/cn";
import {
  barGeometry,
  barPlacement,
  chartPalette,
  plotAreas,
  prepareChartSeries,
  seriesPlot,
  sparklinePlot,
} from "../../../unified-ui/analytics/chart";
import {
  ANALYTICS_RANGE_SHORT_KEY,
  AnalyticsGranularity,
  AnalyticsRange,
} from "../../../unified-ui/analytics/enum";
import {
  formatAnalyticsValue,
  formatAxisValue,
  formatBucketLabel,
  formatKpiChange,
  formatPeriod,
  kpiChange,
  seriesTotal,
} from "../../../unified-ui/analytics/format";
import { funnelShares } from "../../../unified-ui/analytics/funnel";
import { scopedTranslation } from "../../../unified-ui/analytics/i18n";
import type {
  AnalyticsSegmentedProps,
  AnalyticsToolbarProps,
  BreakdownTableProps,
  FunnelChartProps,
  KpiGridProps,
  KpiTileProps,
  TimeSeriesChartProps,
} from "../../web/components/analytics";
import { useColorScheme } from "../lib/useColorScheme";
import { styledNative } from "../utils/style-converter";
import { Button } from "./button";
import { MetricCard } from "./metric-card";
import { Text } from "./text";

export type {
  AnalyticsColor,
  AnalyticsFilterChip,
  AnalyticsSegmentedProps,
  AnalyticsTone,
  AnalyticsToolbarProps,
  AnalyticsWindowValue,
  BreakdownColumn,
  BreakdownTableProps,
  BreakdownTableRow,
  FunnelChartProps,
  FunnelChartStep,
  KpiGridProps,
  KpiTileProps,
  TimeSeriesChartProps,
  TimeSeriesChartSeries,
  TimeSeriesVariant,
} from "../../web/components/analytics";

const StyledView = styledNative(View);
const StyledPressable = styledNative(Pressable);
const StyledScrollView = styledNative(ScrollView);

/** Native has no CSS variables: fixed palette matching the chart tokens. */
const NATIVE_PALETTE = [
  "#2f5bd9",
  "#1fa356",
  "#078aa8",
  "#f29d12",
  "#e8467c",
  "#6366f1",
  "#8b8f98",
  "#dc2626",
];

function colorAt(index: number): string {
  return NATIVE_PALETTE[index % NATIVE_PALETTE.length];
}

export function KpiTile({
  label,
  value,
  previous,
  format = "number",
  currency,
  currencyPrecision,
  locale,
  invertDelta = false,
  deltaTone = "auto",
  hint,
  sparkline,
  onClick,
  className,
}: KpiTileProps): React.JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const delta = kpiChange(value, previous, format);
  const change =
    delta === undefined ? undefined : delta === null ? null : delta.amount;
  const deltaLabel = formatKpiChange(delta, {
    format,
    currency,
    currencyPrecision,
    locale,
  });
  const vsText =
    previous === null || previous === undefined
      ? t("analytics.chart.vsPrevious")
      : t("analytics.chart.vsValue", {
          value: formatAnalyticsValue(previous, {
            format,
            currency,
            currencyPrecision,
            locale,
          }),
        });
  const good =
    deltaTone === "neutral" ||
    change === undefined ||
    change === null ||
    change === 0
      ? null
      : invertDelta
        ? change < 0
        : change > 0;
  const spark =
    sparkline && sparkline.length > 1 ? sparklinePlot(sparkline) : null;
  const { colorScheme } = useColorScheme();
  const sparkColor =
    colorScheme === "dark" ? chartPalette[0].dark : chartPalette[0].light;
  // One card for every KPI: this tile only formats, MetricCard renders.
  return (
    <MetricCard
      label={label}
      value={formatAnalyticsValue(value, {
        format,
        currency,
        currencyPrecision,
        locale,
      })}
      delta={
        change === undefined
          ? undefined
          : change === null
            ? { label: t("analytics.chart.noPrevious"), tone: "neutral" }
            : {
                label: deltaLabel,
                note: vsText,
                tone:
                  good === null ? "neutral" : good ? "positive" : "negative",
              }
      }
      description={hint}
      footer={
        spark ? (
          <Svg
            width="100%"
            height={30}
            viewBox="0 0 100 30"
            preserveAspectRatio="none"
          >
            <Line
              x1={0}
              x2={100}
              y1={spark.zero}
              y2={spark.zero}
              stroke={sparkColor}
              opacity={0.35}
            />
            <Polyline
              points={spark.points}
              fill="none"
              stroke={sparkColor}
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
            />
          </Svg>
        ) : undefined
      }
      onClick={onClick}
      className={className}
    />
  );
}

export function KpiGrid({
  children,
  className,
}: KpiGridProps): React.JSX.Element {
  return (
    <StyledView className={cn("flex-row flex-wrap gap-3", className)}>
      {children}
    </StyledView>
  );
}

export function TimeSeriesChart({
  title,
  subtitle,
  legendNote,
  buckets,
  bucket,
  series,
  variant = "area",
  format = "number",
  currency,
  locale,
  height = 180,
  onBucketClick,
  activePeriod,
  emptyLabel,
  className,
}: TimeSeriesChartProps): React.JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { colorScheme } = useColorScheme();
  const [selected, setSelected] = useState<number | null>(null);
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const plotted = prepareChartSeries(
    series,
    buckets.length,
    t("analytics.chart.other"),
  );
  const visible = plotted.filter((s) => !hidden.includes(s.key));
  const {
    scale: { ticks, y },
    bands,
  } = seriesPlot(
    visible,
    buckets.length,
    variant,
    format === "number" || format === "compact",
  );
  const stacked = variant === "stacked-bar" || variant === "stacked-area";
  const bars = variant === "bar" || variant === "stacked-bar";
  const fmt = { format, currency, locale };
  const last = buckets.length - 1;
  const active = Math.min(selected ?? last, last);
  const lineColor = colorScheme === "dark" ? "#aab5c5" : "#5c6572";
  const cardColor = colorScheme === "dark" ? "#121826" : "#ffffff";
  const color = (slot: number): string =>
    colorScheme === "dark" ? chartPalette[slot].dark : chartPalette[slot].light;

  return (
    <StyledView
      className={cn(
        "flex-col gap-2 rounded-lg border border-border bg-card p-3",
        className,
      )}
    >
      {title ? <Text className="text-sm font-semibold">{title}</Text> : null}
      {subtitle ? (
        <Text className="text-xs text-muted-foreground">{subtitle}</Text>
      ) : null}
      {activePeriod && (
        <StyledView className="flex-row flex-wrap items-center justify-between gap-2">
          <Text className="text-xs font-medium">{activePeriod.label}</Text>
          <Button size="sm" variant="outline" onClick={activePeriod.onRestore}>
            {t("analytics.chart.restoreRange")}
          </Button>
        </StyledView>
      )}
      <StyledView className="flex-row flex-wrap gap-2">
        {plotted.map((s) => {
          const off = hidden.includes(s.key);
          const total = seriesTotal(s);
          return (
            <StyledPressable
              key={s.key}
              accessibilityRole="button"
              accessibilityState={{ selected: !off }}
              onPress={() =>
                setHidden((previous) =>
                  off
                    ? previous.filter((key) => key !== s.key)
                    : [...previous, s.key],
                )
              }
              className="min-h-8 flex-row items-center gap-1.5"
              style={{ opacity: off ? 0.4 : 1 }}
            >
              <StyledView
                className="size-2.5 rounded-sm"
                style={{ backgroundColor: color(s.slot) }}
              />
              <Text className="text-xs">
                {s.label}
                {total === null ||
                ((format === "percent" || format === "duration") &&
                  s.total === undefined &&
                  (s.aggregate ?? "sum") === "sum")
                  ? ""
                  : ` ${formatAnalyticsValue(total, fmt)}`}
              </Text>
            </StyledPressable>
          );
        })}
      </StyledView>
      {legendNote && (
        <Text className="text-xs text-muted-foreground">{legendNote}</Text>
      )}
      {visible.length === 0 ? (
        <Text className="py-6 text-center text-sm text-muted-foreground">
          {plotted.length > 0
            ? t("analytics.chart.noSeries")
            : (emptyLabel ?? t("analytics.chart.empty"))}
        </Text>
      ) : (
        <>
          <StyledView className="my-2 flex-row gap-2" style={{ height }}>
            <StyledView className="w-12">
              {ticks.map((tick) => (
                <Text
                  key={tick}
                  className="absolute right-0 text-[10px] text-muted-foreground"
                  style={{ top: (y(tick) * height) / 100 - 7 }}
                >
                  {formatAxisValue(tick, fmt)}
                </Text>
              ))}
            </StyledView>
            <StyledView className="relative flex-1">
              <Svg
                width="100%"
                height="100%"
                viewBox={`0 0 ${buckets.length} 100`}
                preserveAspectRatio="none"
                style={{ position: "absolute" }}
              >
                {ticks
                  .filter((tick) => tick !== 0)
                  .map((tick) => (
                    <Line
                      key={tick}
                      x1={0}
                      x2={buckets.length}
                      y1={y(tick)}
                      y2={y(tick)}
                      stroke={lineColor}
                      opacity={0.28}
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                {visible.map((s, index) => {
                  const band = bands[index];
                  const fill = color(s.slot);
                  if (bars) {
                    return band.map(({ base, end }, i) =>
                      base === end ? null : (
                        <Rect
                          key={`${s.key}-${i}`}
                          {...barPlacement(i, index, visible.length, stacked)}
                          {...barGeometry(y, base, end)}
                          fill={fill}
                          stroke={stacked ? cardColor : undefined}
                          strokeWidth={stacked ? 0.65 : undefined}
                          vectorEffect="non-scaling-stroke"
                        />
                      ),
                    );
                  }
                  return plotAreas(band, y, stacked).map(
                    ({ fill: area, top }, areaIndex) => (
                      <G key={`${s.key}-${areaIndex}`}>
                        {variant !== "line" && (
                          <Polygon
                            points={area}
                            fill={fill}
                            opacity={stacked ? 0.35 : 0.12}
                          />
                        )}
                        <Polyline
                          points={top}
                          fill="none"
                          stroke={fill}
                          strokeWidth={2}
                          strokeDasharray={
                            buckets.length > 1
                              ? chartPalette[s.slot].dash
                              : undefined
                          }
                          vectorEffect="non-scaling-stroke"
                          strokeLinecap="round"
                        />
                      </G>
                    ),
                  );
                })}
                <Line
                  x1={0}
                  x2={buckets.length}
                  y1={y(0)}
                  y2={y(0)}
                  stroke={lineColor}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
                <Line
                  x1={active + 0.5}
                  x2={active + 0.5}
                  y1={0}
                  y2={100}
                  stroke={lineColor}
                  opacity={0.4}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              </Svg>
              <StyledView className="h-full flex-row">
                {buckets.map((key, index) => (
                  <StyledPressable
                    key={key}
                    className="h-full flex-1"
                    accessibilityRole="button"
                    accessibilityLabel={[
                      formatBucketLabel(key, bucket, locale, "long"),
                      ...visible.map(
                        (s) =>
                          `${s.label} ${formatAnalyticsValue(s.values[index] ?? 0, fmt)}`,
                      ),
                    ].join(", ")}
                    onFocus={() => setSelected(index)}
                    onPress={() => {
                      setSelected(index);
                      onBucketClick?.(key);
                    }}
                  />
                ))}
              </StyledView>
            </StyledView>
          </StyledView>
          <StyledView className="flex-col gap-0.5">
            <Text className="text-xs font-medium">
              {formatBucketLabel(buckets[active], bucket, locale, "long")}
            </Text>
            {visible.map((s) => (
              <StyledView key={s.key} className="flex-row justify-between">
                <Text className="text-xs" style={{ color: color(s.slot) }}>
                  {s.label}
                </Text>
                <Text className="text-xs font-medium">
                  {formatAnalyticsValue(s.values[active] ?? 0, fmt)}
                </Text>
              </StyledView>
            ))}
          </StyledView>
        </>
      )}
    </StyledView>
  );
}

export function FunnelChart({
  title,
  subtitle,
  steps,
  locale,
  className,
}: FunnelChartProps): React.JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const shares = funnelShares(steps);
  return (
    <StyledView
      className={cn(
        "flex-col gap-2 rounded-lg border border-border bg-card p-3",
        className,
      )}
    >
      {title ? <Text className="text-sm font-semibold">{title}</Text> : null}
      {subtitle ? (
        <Text className="text-xs text-muted-foreground">{subtitle}</Text>
      ) : null}
      {steps.map((step, index) => {
        const { ofPrevious, bar } = shares[index];
        return (
          <StyledPressable
            key={step.key}
            onPress={step.onClick}
            disabled={!step.onClick}
            className="flex-col gap-1"
          >
            {ofPrevious !== null ? (
              <Text className="text-xs text-muted-foreground">
                {`↓ ${formatAnalyticsValue(ofPrevious, { format: "percent", locale })} ${t("analytics.chart.ofPrevious")}`}
              </Text>
            ) : null}
            <StyledView className="flex-row justify-between">
              <Text className="text-sm">{step.label}</Text>
              <Text className="text-sm font-semibold">
                {formatAnalyticsValue(step.value, { locale })}
              </Text>
            </StyledView>
            <StyledView className="h-2 overflow-hidden rounded-full bg-muted">
              <StyledView
                className="h-full rounded-full"
                style={{
                  width: `${bar * 100}%`,
                  backgroundColor: colorAt(0),
                }}
              />
            </StyledView>
          </StyledPressable>
        );
      })}
    </StyledView>
  );
}

export function BreakdownTable({
  title,
  dimensionLabel,
  columns,
  rows,
  shareKey,
  limit = 10,
  locale,
  emptyLabel,
  className,
}: BreakdownTableProps): React.JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [expanded, setExpanded] = useState(false);
  const share = shareKey ?? columns[0]?.key ?? "";
  const total = rows.reduce((sum, r) => sum + (r.values[share] ?? 0), 0);
  const shown = expanded ? rows : rows.slice(0, limit);
  return (
    <StyledView
      className={cn(
        "flex-col rounded-lg border border-border bg-card",
        className,
      )}
    >
      {title ? (
        <Text className="border-b border-border px-3 py-2 text-sm font-semibold">
          {title}
        </Text>
      ) : null}
      {rows.length === 0 ? (
        <Text className="px-3 py-6 text-center text-sm text-muted-foreground">
          {emptyLabel ?? t("analytics.chart.empty")}
        </Text>
      ) : (
        <StyledScrollView horizontal>
          <StyledView className="flex-col">
            <StyledView className="flex-row border-b border-border px-3 py-2">
              <Text className="w-40 text-xs text-muted-foreground">
                {dimensionLabel}
              </Text>
              {columns.map((col) => (
                <Text
                  key={col.key}
                  className="w-24 text-right text-xs text-muted-foreground"
                >
                  {col.label}
                </Text>
              ))}
            </StyledView>
            {shown.map((row) => {
              const ratio = total > 0 ? (row.values[share] ?? 0) / total : 0;
              return (
                <StyledPressable
                  key={row.id}
                  onPress={row.onClick}
                  disabled={!row.onClick}
                  className="flex-row border-b border-border px-3 py-2"
                >
                  <StyledView className="w-40 flex-col gap-1">
                    <Text className="text-sm" numberOfLines={1}>
                      {row.label}
                    </Text>
                    <StyledView
                      className="h-1 rounded-full"
                      style={{
                        width: `${ratio * 100}%`,
                        backgroundColor: colorAt(0),
                      }}
                    />
                  </StyledView>
                  {columns.map((col) => (
                    <Text key={col.key} className="w-24 text-right text-sm">
                      {formatAnalyticsValue(row.values[col.key], {
                        format: col.format,
                        currency: col.currency,
                        locale,
                      })}
                    </Text>
                  ))}
                </StyledPressable>
              );
            })}
          </StyledView>
        </StyledScrollView>
      )}
      {rows.length > limit ? (
        <StyledPressable
          onPress={() => setExpanded((v) => !v)}
          className="px-3 py-2"
        >
          <Text className="text-xs text-muted-foreground">
            {expanded
              ? t("analytics.chart.showLess")
              : `${t("analytics.chart.showAll")} (${rows.length})`}
          </Text>
        </StyledPressable>
      ) : null}
    </StyledView>
  );
}

export function AnalyticsSegmented<TValue extends string>({
  options,
  value,
  onSelect,
  size = "toolbar",
}: AnalyticsSegmentedProps<TValue>): React.JSX.Element {
  return (
    <StyledScrollView horizontal>
      <StyledView className="flex-row gap-1">
        {options.map((option) => (
          <StyledPressable
            key={option.value}
            onPress={() => onSelect(option.value)}
            className={cn(
              "rounded-md border border-border",
              size === "field" ? "h-11 justify-center px-4" : "px-2.5 py-1",
              option.value === value && "bg-muted",
            )}
          >
            <Text className={size === "field" ? "text-sm" : "text-xs"}>
              {option.label}
            </Text>
          </StyledPressable>
        ))}
      </StyledView>
    </StyledScrollView>
  );
}

const RANGE_PRESETS = [
  AnalyticsRange.LAST_7_DAYS,
  AnalyticsRange.LAST_30_DAYS,
  AnalyticsRange.LAST_90_DAYS,
  AnalyticsRange.LAST_12_MONTHS,
  AnalyticsRange.ALL_TIME,
] as const;

const GRANULARITIES = [
  AnalyticsGranularity.AUTO,
  AnalyticsGranularity.DAY,
  AnalyticsGranularity.WEEK,
  AnalyticsGranularity.MONTH,
] as const;

export function AnalyticsToolbar({
  locale,
  value,
  onChange,
  period,
  filters,
  hideGranularity = false,
  rangeControls,
  className,
}: AnalyticsToolbarProps): React.JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const range = value.range ?? AnalyticsRange.LAST_30_DAYS;
  const granularity = value.granularity ?? AnalyticsGranularity.AUTO;
  return (
    <StyledView className={cn("flex-col gap-2", className)}>
      {rangeControls}
      <StyledScrollView horizontal>
        <StyledView className="flex-row gap-1">
          {!rangeControls &&
            RANGE_PRESETS.map((preset) => (
              <StyledPressable
                key={preset}
                onPress={() => onChange({ range: preset })}
                className={cn(
                  "rounded-md border border-border px-2.5 py-1",
                  preset === range && "bg-primary",
                )}
              >
                <Text
                  className={cn(
                    "text-xs",
                    preset === range
                      ? "text-primary-foreground"
                      : "text-foreground",
                  )}
                >
                  {t(ANALYTICS_RANGE_SHORT_KEY[preset])}
                </Text>
              </StyledPressable>
            ))}
          {!hideGranularity
            ? GRANULARITIES.map((g) => (
                <StyledPressable
                  key={g}
                  onPress={() => onChange({ granularity: g })}
                  className={cn(
                    "rounded-md border border-border px-2.5 py-1",
                    g === granularity && "bg-muted",
                  )}
                >
                  <Text className="text-xs">{t(g)}</Text>
                </StyledPressable>
              ))
            : null}
        </StyledView>
      </StyledScrollView>
      {period ? (
        <Text className="text-xs text-muted-foreground">
          {formatPeriod(period.from, period.to, locale)}
        </Text>
      ) : null}
      {filters && filters.length > 0 ? (
        <StyledView className="flex-row flex-wrap gap-1">
          {filters.map((chip) => (
            <StyledPressable
              key={chip.key}
              onPress={chip.onRemove}
              className="rounded-full border border-border px-2 py-0.5"
            >
              <Text className="text-xs">{`${chip.label}: ${chip.value} ×`}</Text>
            </StyledPressable>
          ))}
        </StyledView>
      ) : null}
    </StyledView>
  );
}
