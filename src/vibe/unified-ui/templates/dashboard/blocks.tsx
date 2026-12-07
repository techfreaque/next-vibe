"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import type { JSX, ReactNode } from "react";

import { cn } from "../../_shared/cn";

export interface BridgeStep {
  id: string;
  label: string;
  sublabel?: string;
  valueLabel: string;
  start: number;
  end: number;
  kind: "base" | "positive" | "negative" | "total";
}

const BRIDGE_BAR_CLASS: Record<BridgeStep["kind"], string> = {
  base: "bg-muted-foreground/45",
  positive: "bg-success",
  negative: "bg-destructive",
  total: "bg-primary",
};

const BRIDGE_TEXT_CLASS: Record<BridgeStep["kind"], string> = {
  base: "text-foreground",
  positive: "text-success",
  negative: "text-destructive",
  total: "text-primary",
};

const BRIDGE_TRACK_SEGMENTS = [...Array(40).keys()];

/**
 * Horizontal bridge/waterfall bar visualization with exact arithmetic steps.
 * Works identically on desktop and 390px phone with zero horizontal overflow.
 */
export function DashboardBridgeList({
  steps,
}: {
  steps: readonly BridgeStep[];
}): JSX.Element {
  const maxVal = Math.max(
    1,
    ...steps.flatMap((step) => [Math.abs(step.start), Math.abs(step.end)]),
  );

  return (
    <Div className="flex min-w-0 flex-col gap-2.5">
      {steps.map((step) => {
        const lo = Math.max(0, Math.min(step.start, step.end));
        const hi = Math.max(0, Math.max(step.start, step.end));
        const startSlot = Math.min(
          BRIDGE_TRACK_SEGMENTS.length - 1,
          Math.floor((lo / maxVal) * BRIDGE_TRACK_SEGMENTS.length),
        );
        const endSlot =
          hi > lo
            ? Math.min(
                BRIDGE_TRACK_SEGMENTS.length,
                Math.max(
                  startSlot + 1,
                  Math.ceil((hi / maxVal) * BRIDGE_TRACK_SEGMENTS.length),
                ),
              )
            : startSlot;
        return (
          <Div
            key={step.id}
            className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[11rem_minmax(0,1fr)_7.5rem]"
          >
            <Div className="min-w-0">
              <Span className="block truncate text-xs font-medium text-foreground">
                {step.label}
              </Span>
              {step.sublabel && (
                <Span className="block truncate text-[11px] text-muted-foreground">
                  {step.sublabel}
                </Span>
              )}
            </Div>
            <Div className="col-span-2 order-3 flex h-3.5 w-full overflow-hidden rounded bg-muted/60 sm:col-span-1 sm:order-2">
              {BRIDGE_TRACK_SEGMENTS.map((slot) => {
                const filled = slot >= startSlot && slot < endSlot;
                return (
                  <Div
                    key={slot}
                    className={cn(
                      "h-full flex-1",
                      filled && BRIDGE_BAR_CLASS[step.kind],
                      filled && slot === startSlot && "rounded-l",
                      filled && slot === endSlot - 1 && "rounded-r",
                    )}
                  />
                );
              })}
            </Div>
            <Span
              className={cn(
                "order-2 text-right text-xs font-semibold tabular-nums sm:order-3 sm:text-sm",
                BRIDGE_TEXT_CLASS[step.kind],
              )}
            >
              {step.valueLabel}
            </Span>
          </Div>
        );
      })}
    </Div>
  );
}

export type SignalTone = "warning" | "positive" | "negative" | "info" | "muted";

export interface DashboardSignalItem {
  id: string;
  tone: SignalTone;
  category?: string;
  title: string;
  detail: string;
  rule: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

const SIGNAL_ACCENT_CLASS: Record<SignalTone, string> = {
  warning: "border-l-warning",
  positive: "border-l-success",
  negative: "border-l-destructive",
  info: "border-l-primary",
  muted: "border-l-muted-foreground/40",
};

/**
 * Deterministic rule-based signal rail ("What to do" / "Needs you here").
 * Always renders an explicit zero-state when no rules fire.
 */
export function DashboardSignalGrid({
  title,
  subtitle,
  signals,
  emptyTitle,
  emptyDetail,
  columns = "grid",
}: {
  title: string;
  subtitle?: string;
  signals: readonly DashboardSignalItem[];
  emptyTitle: string;
  emptyDetail?: string;
  columns?: "grid" | "stack";
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4">
      <Div className="flex flex-wrap items-baseline justify-between gap-2">
        <H2 className="text-sm font-semibold">{title}</H2>
        {subtitle && (
          <Span className="text-xs text-muted-foreground">{subtitle}</Span>
        )}
      </Div>
      {signals.length === 0 ? (
        <Div className="rounded-lg border border-dashed bg-muted/20 px-3.5 py-3">
          <Span className="block text-sm font-medium text-foreground">
            {emptyTitle}
          </Span>
          {emptyDetail && (
            <Span className="mt-0.5 block text-xs text-muted-foreground">
              {emptyDetail}
            </Span>
          )}
        </Div>
      ) : (
        <Div
          className={cn(
            "grid min-w-0 gap-3",
            columns === "grid"
              ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
              : "grid-cols-1",
          )}
        >
          {signals.map((signal) => (
            <Div
              key={signal.id}
              className={cn(
                "flex min-w-0 flex-col justify-between gap-2.5 rounded-lg border border-l-4 bg-background/60 p-3",
                SIGNAL_ACCENT_CLASS[signal.tone],
              )}
            >
              <Div className="min-w-0 space-y-1">
                {signal.category && (
                  <Span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {signal.category}
                  </Span>
                )}
                <Span className="block text-sm font-semibold leading-snug text-foreground">
                  {signal.title}
                </Span>
                <P className="text-xs leading-relaxed text-muted-foreground">
                  {signal.detail}
                </P>
                <Span className="block text-[11px] text-muted-foreground/90">
                  {signal.rule}
                </Span>
              </Div>
              {(signal.onAction || signal.onSecondary) && (
                <Div className="flex flex-wrap items-center gap-2 pt-1">
                  {signal.onAction && signal.actionLabel && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="min-h-9 gap-1 text-xs"
                      onClick={signal.onAction}
                    >
                      {signal.actionLabel}
                      <ChevronRight className="size-3.5" aria-hidden="true" />
                    </Button>
                  )}
                  {signal.onSecondary && signal.secondaryLabel && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="min-h-9 text-xs"
                      onClick={signal.onSecondary}
                    >
                      {signal.secondaryLabel}
                    </Button>
                  )}
                </Div>
              )}
            </Div>
          ))}
        </Div>
      )}
    </Div>
  );
}

/**
 * Compact "Today so far" pace card separated from complete-day comparisons.
 */
export function DashboardPaceCard({
  label,
  headline,
  detail,
  action,
}: {
  label: string;
  headline: string;
  detail?: string;
  action?: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-1 rounded-lg border bg-muted/35 px-3 py-2.5 text-xs">
      <Span className="font-medium text-muted-foreground">{label}</Span>
      <Span className="text-sm font-semibold tabular-nums text-foreground">
        {headline}
      </Span>
      {detail && (
        <Span className="text-muted-foreground tabular-nums">{detail}</Span>
      )}
      {action && <Div className="pt-1">{action}</Div>}
    </Div>
  );
}
