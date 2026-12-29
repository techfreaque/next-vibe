"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import type { JSX, ReactNode } from "react";

/** One label height, one control height, help and errors below the control. */
export function DocumentField({
  label,
  help,
  error,
  children,
}: {
  label: string;
  help?: string;
  error?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Span className="text-sm font-medium leading-6">{label}</Span>
      {children}
      {error ? (
        <P className="text-xs text-destructive">{error}</P>
      ) : (
        help && <P className="text-xs text-muted-foreground">{help}</P>
      )}
    </Div>
  );
}

/** What the document comes to, with the save after the items. */
export function DocumentTotalBar({
  label,
  total,
  breakdown,
  children,
  stickyOnPhone = false,
}: {
  label: string;
  total: string;
  breakdown: string;
  stickyOnPhone?: boolean;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      className={`flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t bg-card py-3 sm:sticky sm:bottom-0 sm:z-10 [&>button]:w-full @md:[&>button]:w-auto ${stickyOnPhone ? "sticky bottom-0 z-10 gap-y-2" : ""}`}
    >
      <Div className="flex min-w-0 flex-wrap items-baseline gap-x-5 gap-y-1">
        <Div className="flex items-baseline gap-2">
          <Span className="text-sm text-muted-foreground">{label}</Span>
          <Span className="text-2xl font-semibold tabular-nums">{total}</Span>
        </Div>
        <Span className="text-sm tabular-nums text-muted-foreground">
          {breakdown}
        </Span>
      </Div>
      {children}
    </Div>
  );
}
