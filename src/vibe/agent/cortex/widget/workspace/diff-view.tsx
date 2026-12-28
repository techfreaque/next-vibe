"use client";

import {
  type CortexDiff,
  type CortexDiffRow,
  cortexDiffRows,
} from "next-vibe/agent/cortex/_shared/content-diff";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

const ROW_STYLE: Record<CortexDiffRow["kind"], string> = {
  add: "bg-green-500/10 text-green-800 dark:text-green-300",
  remove: "bg-red-500/10 text-red-800 dark:text-red-300",
  context: "text-foreground/80",
  hunk: "bg-muted/60 text-muted-foreground",
};

const ROW_MARKER: Record<CortexDiffRow["kind"], string> = {
  add: "+",
  remove: "-",
  context: " ",
  hunk: "",
};

/** Git-style unified diff with old/new line numbers. */
export function DiffView({
  diff,
  emptyLabel,
  truncatedLabel,
}: {
  diff: CortexDiff | null;
  emptyLabel: string;
  truncatedLabel: string;
}): JSX.Element {
  const rows = diff ? cortexDiffRows(diff) : [];
  if (rows.length === 0) {
    return (
      <Span className="text-xs italic text-muted-foreground">{emptyLabel}</Span>
    );
  }
  return (
    <Div className="flex flex-col gap-1">
      <Div className="overflow-x-auto rounded-md border font-mono text-xs">
        {rows.map((row, index) => (
          <Div
            key={`${row.kind}-${row.oldLine ?? ""}-${row.newLine ?? ""}-${index}`}
            className={cn("flex min-w-max", ROW_STYLE[row.kind])}
          >
            <Span className="w-9 shrink-0 select-none px-1 text-right text-muted-foreground/70">
              {row.oldLine ?? ""}
            </Span>
            <Span className="w-9 shrink-0 select-none px-1 text-right text-muted-foreground/70">
              {row.newLine ?? ""}
            </Span>
            <Span className="w-4 shrink-0 select-none text-center">
              {ROW_MARKER[row.kind]}
            </Span>
            <Span className="whitespace-pre pr-3">{row.text}</Span>
          </Div>
        ))}
      </Div>
      {diff?.truncated ? (
        <Span className="text-xs text-muted-foreground">{truncatedLabel}</Span>
      ) : null}
    </Div>
  );
}
