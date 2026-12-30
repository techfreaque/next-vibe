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
  inline = false,
  placement = "after",
}: {
  label: string;
  total: string;
  breakdown: string;
  stickyOnPhone?: boolean;
  inline?: boolean;
  placement?: "before" | "after";
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      className={`flex min-w-0 flex-wrap items-center justify-between bg-card py-3 ${placement === "before" ? "sticky top-0 z-10 gap-x-2 gap-y-1 border-b [&>button]:shrink-0 max-sm:[&>button]:w-full" : `gap-x-6 gap-y-3 border-t [&>button]:w-full @md:[&>button]:w-auto ${inline ? "" : "sm:sticky sm:bottom-0 sm:z-10"} ${stickyOnPhone && !inline ? "sticky bottom-0 z-10 gap-y-2" : ""}`}`}
    >
      <Div
        aria-live="polite"
        className={`flex min-w-0 flex-wrap items-baseline gap-y-1 ${placement === "before" ? "grow basis-44 gap-x-3" : "gap-x-5"}`}
      >
        <Div className="flex items-baseline gap-2">
          <Span className="text-sm text-muted-foreground">{label}</Span>
          <Span className="text-2xl font-semibold tabular-nums">{total}</Span>
        </Div>
        <Span
          className={`text-sm tabular-nums text-muted-foreground ${placement === "before" ? "max-sm:w-full max-sm:text-xs" : ""}`}
        >
          {breakdown}
        </Span>
      </Div>
      {children}
    </Div>
  );
}
