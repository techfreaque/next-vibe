"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { NumberInput } from "next-vibe/ui/components/number-input";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

export interface LineQuantity {
  orderLineId: string;
  quantity: number;
}

/** Difference of two quantities without floating point leftovers. */
export function quantityLeft(total: number, done: number): number {
  return (Math.round(total * 10_000) - Math.round(done * 10_000)) / 10_000;
}

/** One quantity per order line: what to deliver, invoice or take back now. */
export function OrderLineQuantities({
  lines,
  openLabel,
  value,
  onChange,
}: {
  lines: readonly {
    id: string;
    description: string;
    open: number;
    /** Second fact beside the open quantity, e.g. the free stock. */
    hint?: string;
    warning?: boolean;
  }[];
  openLabel: string;
  value: readonly LineQuantity[];
  onChange: (value: LineQuantity[]) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const number = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 4,
  });
  return (
    <Div className="flex flex-col gap-3">
      {lines.map((line) => {
        const inputId = `quantity-${line.id}`;
        const rest = value.filter(({ orderLineId }) => orderLineId !== line.id);
        return (
          <Div
            key={line.id}
            className="flex flex-wrap items-center gap-x-3 gap-y-2"
          >
            <Div className="flex min-w-0 grow basis-40 flex-col">
              <Label htmlFor={inputId}>{line.description}</Label>
              <Span
                className={
                  line.warning
                    ? "text-xs text-warning"
                    : "text-xs text-muted-foreground"
                }
              >
                {[`${number.format(line.open)} ${openLabel}`, line.hint]
                  .filter(Boolean)
                  .join(" \u00B7 ")}
              </Span>
            </Div>
            <NumberInput
              className="w-40"
              id={inputId}
              min={0}
              max={line.open}
              allowDecimals
              locale={locale}
              value={
                value.find(({ orderLineId }) => orderLineId === line.id)
                  ?.quantity ?? 0
              }
              onChange={(quantity) =>
                onChange(
                  Number.isFinite(quantity) && quantity > 0
                    ? [...rest, { orderLineId: line.id, quantity }]
                    : rest,
                )
              }
            />
          </Div>
        );
      })}
    </Div>
  );
}
