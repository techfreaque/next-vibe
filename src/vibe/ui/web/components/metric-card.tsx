import { Link } from "next-vibe/ui/components/link";
import type * as React from "react";

import { useTranslation } from "../../../core/i18n/core/client";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { cn } from "../../../unified-ui/_shared/cn";
import {
  formatMetricValue,
  isLongMetricValue,
  METRIC_CHEVRON_GLYPH,
  type MetricCardFormat,
} from "../../../unified-ui/_shared/metric-value";
import type { StyleType } from "../utils/style-type";
import { Skeleton } from "./skeleton";

/**
 * MetricCard: THE KPI card for every dashboard, list header and report
 * (web, native and CLI share these props). Label, value, optional change
 * against a previous period, a hint line, a link to the filtered list behind
 * the number and a loading skeleton. Analytics `KpiTile` only formats its
 * numbers and renders this card.
 */

export type MetricCardVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "muted"
  | "violet";

export type MetricCardTrend = "up" | "down" | "neutral";

export type { MetricCardFormat };

/** Change against the previous period, already formatted by the caller. */
export interface MetricCardDelta {
  /** "+12%", "-3 pts". */
  label: string;
  /** good / bad / no judgement (colours the chip). */
  tone: "positive" | "negative" | "neutral";
  /** Direction arrow; omit for no change. */
  direction?: "up" | "down";
  /** "vs 1,204" next to the chip. */
  note?: string;
}

export type MetricCardProps = {
  label: string;
  /** Preformatted string, a number (formatted with `format`) or null ("-"). */
  value: string | number | null;
  /** Small muted line under the value ("12 open", "of 40 visits"). */
  description?: string;
  icon?: React.ReactNode;
  variant?: MetricCardVariant;
  trend?: MetricCardTrend;
  trendValue?: string;
  delta?: MetricCardDelta;
  format?: MetricCardFormat;
  colored?: boolean;
  /** Value is still loading: show a skeleton instead of a number. */
  loading?: boolean;
  /** Opens what the number counts (e.g. the list filtered to it). */
  onClick?: () => void;
  /** Same as onClick as a real link (`/<locale>/tools/<alias>?status=...`). */
  href?: string;
  /** Let long labels wrap instead of truncating. */
  wrapLabel?: boolean;
  /** Extra content at the bottom (e.g. a sparkline). */
  footer?: React.ReactNode;
  /** CLI/MCP: tool alias behind the number (printed as "-> alias"). */
  drillHint?: string;
} & StyleType;

const variantClasses: Record<MetricCardVariant, string> = {
  default: "text-foreground",
  success: "text-success",
  warning: "text-amber-700 dark:text-amber-400",
  danger: "text-destructive",
  info: "text-info",
  muted: "text-muted-foreground",
  violet: "text-violet-600 dark:text-violet-300",
};

const coloredBgClasses: Record<MetricCardVariant, string> = {
  default: "bg-card border-border",
  success: "bg-success/10 border-success/30",
  warning: "bg-warning/10 border-warning/30",
  danger: "bg-destructive/10 border-destructive/30",
  info: "bg-info/10 border-info/30",
  muted: "bg-muted/30 border-border",
  violet:
    "bg-violet-50 dark:bg-violet-900/20 border-violet-200 dark:border-violet-800",
};

const deltaClasses: Record<MetricCardDelta["tone"], string> = {
  positive: "bg-success/10 text-success",
  negative: "bg-destructive/10 text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

const trendIcons: Record<MetricCardTrend, string> = {
  up: "▲",
  down: "▼",
  neutral: "●",
};

const trendColors: Record<MetricCardTrend, string> = {
  up: "text-success",
  down: "text-destructive",
  neutral: "text-muted-foreground",
};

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
  colored = false,
  loading = false,
  onClick,
  href,
  wrapLabel = false,
  footer,
  className,
  style,
}: MetricCardProps): React.JSX.Element {
  const interactive = Boolean(onClick ?? href);
  const { locale } = useTranslation();
  const formatted = formatMetricValue(value, format, toIntlLocale(locale));
  const content = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "min-w-0 text-xs font-medium text-muted-foreground",
            wrapLabel ? "break-words whitespace-normal" : "truncate",
          )}
        >
          {label}
        </span>
        {icon ? (
          <span className="flex-shrink-0 text-muted-foreground/60">{icon}</span>
        ) : interactive ? (
          <span
            className="text-base leading-none text-muted-foreground transition-colors group-hover:text-foreground"
            aria-hidden="true"
          >
            {METRIC_CHEVRON_GLYPH}
          </span>
        ) : null}
      </span>
      {loading ? (
        <Skeleton className="h-7 w-24 max-w-full" />
      ) : (
        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span
            className={cn(
              // Before the rest: a later text size would drop leading-none.
              isLongMetricValue(formatted) ? "text-base" : "text-xl",
              "min-w-0 max-w-full [overflow-wrap:anywhere] font-semibold leading-none tracking-tight tabular-nums sm:text-2xl",
              value === null
                ? "text-muted-foreground"
                : variantClasses[variant],
            )}
          >
            {formatted}
          </span>
          {trend ? (
            <span
              className={cn(
                "text-xs font-medium tabular-nums",
                trendColors[trend],
              )}
            >
              {trendIcons[trend]}
              {trendValue ? ` ${trendValue}` : ""}
            </span>
          ) : null}
        </span>
      )}
      {delta && !loading ? (
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
          <span
            className={cn(
              "inline-flex items-center rounded px-1.5 py-0.5 font-medium tabular-nums",
              deltaClasses[delta.tone],
            )}
          >
            {delta.direction === "up"
              ? "↑ "
              : delta.direction === "down"
                ? "↓ "
                : ""}
            {delta.label}
          </span>
          {delta.note ? (
            <span className="text-muted-foreground">{delta.note}</span>
          ) : null}
        </span>
      ) : null}
      {description ? (
        <span className="text-xs text-muted-foreground">{description}</span>
      ) : null}
      {footer ? <span className="mt-auto block pt-1">{footer}</span> : null}
    </>
  );
  const base = cn(
    "flex min-w-0 flex-col gap-2 rounded-lg border px-3 py-3 text-start sm:px-4",
    colored ? coloredBgClasses[variant] : "bg-card",
    interactive &&
      "group transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    className,
  );
  if (href) {
    return (
      <Link href={href} onClick={onClick} className={base}>
        {content}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} style={style} className={base}>
        {content}
      </button>
    );
  }
  return (
    <div className={base} style={style}>
      {content}
    </div>
  );
}
MetricCard.displayName = "MetricCard";
