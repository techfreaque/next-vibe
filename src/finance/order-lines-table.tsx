"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetIsInteractive,
  useWidgetResponseOnly,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

export interface OrderTableLine {
  id: string;
  description: string;
  /** The section this line starts. */
  heading?: string | null;
  /** Quiet remarks under the name, e.g. what is invoiced already. */
  remarks?: readonly { id: string; text: string; warning?: boolean }[];
  /** Quantity, price, VAT and so on, in the order of `columns`. */
  cells: readonly { id: string; text: string; done?: boolean }[];
  /** The same figures in one sentence, for a narrow screen. */
  summary: string;
  net: string;
}

/**
 * The lines of a saved sales or purchase order with their totals: a table on
 * a wide page, stacked rows on a phone so no price is cut off.
 */
export function OrderLinesTable({
  nameLabel,
  columns,
  netLabel,
  lines,
  empty,
  totals,
  removeLabel,
  onRemove,
}: {
  nameLabel: string;
  columns: readonly { id: string; label: string }[];
  netLabel: string;
  lines: readonly OrderTableLine[];
  empty: string;
  /** Net, tax, total; the last one is the sum that counts. */
  totals: readonly { id: string; label: string; value: string }[];
  removeLabel: string;
  onRemove?: (lineId: string) => void;
}): JSX.Element {
  // A terminal or an AI reads one view: it always gets the sentence.
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  if (lines.length === 0) {
    return (
      <Div className="rounded-sm border">
        <Span className="block p-4 text-sm text-muted-foreground">{empty}</Span>
      </Div>
    );
  }
  const rowClass = cn(
    "grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-3 gap-y-1 px-3 py-2",
    columns.length === 5
      ? "@2xl/lines:grid-cols-[minmax(0,3fr)_repeat(6,minmax(0,1fr))_2rem]"
      : "@2xl/lines:grid-cols-[minmax(0,3fr)_repeat(5,minmax(0,1fr))_2rem]",
  );
  return (
    <Div className="@container/lines min-w-0 overflow-hidden rounded-sm border text-sm">
      <Div
        className={cn(
          rowClass,
          "border-b bg-muted/40 text-xs font-medium text-muted-foreground",
        )}
      >
        <Span>{nameLabel}</Span>
        {columns.map((column) => (
          <Span key={column.id} className="text-right @max-2xl/lines:hidden">
            {column.label}
          </Span>
        ))}
        <Span className="text-right">{netLabel}</Span>
        <Span className="w-8" />
      </Div>
      {lines.map((line) => (
        <Div
          key={line.id}
          className={cn(rowClass, "items-start border-b last:border-b-0")}
        >
          {line.heading ? (
            <Span className="col-span-full text-xs font-semibold text-muted-foreground">
              {line.heading}
            </Span>
          ) : null}
          <Div className="flex min-w-0 flex-col gap-0.5">
            <Span className="[overflow-wrap:anywhere]">{line.description}</Span>
            <Span
              className={cn(
                "text-xs text-muted-foreground tabular-nums",
                interactive && "@2xl/lines:hidden",
              )}
            >
              {line.summary}
            </Span>
            {line.remarks?.map((remark) => (
              <Span
                key={remark.id}
                className={cn(
                  "text-xs",
                  remark.warning ? "text-warning" : "text-muted-foreground",
                )}
              >
                {remark.text}
              </Span>
            ))}
          </Div>
          {line.cells.map((cell) => (
            <Span
              key={cell.id}
              className={cn(
                "text-right tabular-nums @max-2xl/lines:hidden",
                cell.done && "text-success",
              )}
            >
              {cell.text}
            </Span>
          ))}
          <Span className="text-right font-medium tabular-nums">
            {line.net}
          </Span>
          {onRemove ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="-my-1.5 size-8 text-muted-foreground hover:text-destructive"
              aria-label={`${removeLabel} ${line.description}`}
              title={removeLabel}
              onClick={() => onRemove(line.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          ) : (
            <Span className="w-8" />
          )}
        </Div>
      ))}
      <Div className="flex flex-col items-end gap-1 border-t bg-muted/20 py-2 pr-14 pl-3">
        {totals.map((total, index) => (
          <Span
            key={total.id}
            className={cn(
              "tabular-nums",
              index === totals.length - 1 && "font-semibold",
            )}
          >
            {total.label}: {total.value}
          </Span>
        ))}
      </Div>
    </Div>
  );
}
