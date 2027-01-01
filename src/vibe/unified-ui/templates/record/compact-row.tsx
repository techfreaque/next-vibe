"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX, ReactNode } from "react";

import { cn } from "../../_shared/cn";

function bringIntoView(row: DivRefObject | null): void {
  row?.scrollIntoView({ block: "center" });
}

/** One row of a RecordTable on a phone: name and amount, details and action below. */
export function RecordCompactRow({
  title,
  amount,
  details,
  action,
  onOpen,
  saved = false,
}: {
  title: string;
  amount?: string;
  details?: ReactNode;
  action?: ReactNode;
  onOpen?: () => void;
  /** The record a form has just saved: tinted and brought into view. */
  saved?: boolean;
}): JSX.Element {
  return (
    <Div
      ref={saved ? bringIntoView : undefined}
      className={cn(
        "flex min-w-0 flex-col gap-1.5 border-b py-2.5 last:border-b-0",
        saved &&
          "-mx-3 bg-primary/10 px-3 first:rounded-t-lg last:rounded-b-lg",
      )}
    >
      <Div className="flex min-w-0 flex-row items-baseline justify-between gap-3">
        {onOpen ? (
          <Button
            type="button"
            variant="link"
            size="unset"
            className="h-auto min-w-0 justify-start text-start font-medium whitespace-normal"
            onClick={onOpen}
          >
            {title}
          </Button>
        ) : (
          <Span className="min-w-0 text-sm font-medium">{title}</Span>
        )}
        {amount ? (
          <Span className="shrink-0 text-sm tabular-nums">{amount}</Span>
        ) : null}
      </Div>
      {details || action ? (
        <Div className="flex min-w-0 flex-row flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {details}
          {action}
        </Div>
      ) : null}
    </Div>
  );
}
