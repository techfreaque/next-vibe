"use client";

import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { ComponentState, type ComponentStateValue } from "./enum";

const BAR_TONE: Record<ComponentStateValue, string> = {
  [ComponentState.OPERATIONAL]: "bg-success",
  [ComponentState.DEGRADED]: "bg-warning",
  [ComponentState.DOWN]: "bg-destructive",
  [ComponentState.MAINTENANCE]: "bg-info",
  [ComponentState.NO_DATA]: "bg-muted",
};

const TERMINAL_TONE: Record<ComponentStateValue, string> = {
  [ComponentState.OPERATIONAL]: "text-success",
  [ComponentState.DEGRADED]: "text-warning",
  [ComponentState.DOWN]: "text-destructive",
  [ComponentState.MAINTENANCE]: "text-info",
  [ComponentState.NO_DATA]: "text-muted-foreground",
};

/** Not by colour alone: a terminal may print none. */
const TERMINAL_MARK: Record<ComponentStateValue, string> = {
  [ComponentState.OPERATIONAL]: "█",
  [ComponentState.DEGRADED]: "▄",
  [ComponentState.DOWN]: "x",
  [ComponentState.MAINTENANCE]: "▒",
  [ComponentState.NO_DATA]: "·",
};

/** The sign of one state, for a legend. */
export function DayMark({
  state,
  className,
}: {
  state: ComponentStateValue;
  className?: string;
}): JSX.Element {
  return useWidgetPlatform() === Platform.CLI ? (
    <Span className={TERMINAL_TONE[state]}>{TERMINAL_MARK[state]}</Span>
  ) : (
    <Div className={cn("h-3 w-3 rounded-sm", BAR_TONE[state], className)} />
  );
}

/** One bar per day, oldest first. A terminal draws one character per day. */
export function DayBars({
  days,
  label,
  className,
  barClassName,
  selected,
  onSelect,
}: {
  days: readonly { date: string; state: ComponentStateValue; title: string }[];
  label: string;
  className: string;
  barClassName: string;
  selected?: string | null;
  /** A phone shows no title on hover: a tap picks the day instead. */
  onSelect?: (date: string) => void;
}): JSX.Element {
  const terminal = useWidgetPlatform() === Platform.CLI;
  return (
    <Div className={cn("flex flex-row", className)} ariaLabel={label}>
      {days.map((day) =>
        terminal ? (
          <Span key={day.date} className={TERMINAL_TONE[day.state]}>
            {TERMINAL_MARK[day.state]}
          </Span>
        ) : onSelect ? (
          <Button
            key={day.date}
            variant={null}
            size="unset"
            aria-label={day.title}
            aria-pressed={day.date === selected}
            onClick={() => onSelect(day.date)}
            className={cn(
              "min-w-0 flex-1 rounded-sm",
              BAR_TONE[day.state],
              barClassName,
              day.date === selected &&
                "ring-2 ring-foreground ring-offset-2 ring-offset-background",
            )}
          />
        ) : (
          <Div
            key={day.date}
            title={day.title}
            className={cn(
              "flex-1 rounded-sm",
              BAR_TONE[day.state],
              barClassName,
            )}
          />
        ),
      )}
    </Div>
  );
}
