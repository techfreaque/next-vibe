"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

export function AdvanceFigures({
  currency,
  openAmount,
  availableAdvance,
  openLabel,
  availableLabel,
}: {
  currency: string;
  openAmount: number;
  availableAdvance: number;
  openLabel: (amount: string) => string;
  availableLabel: (amount: string) => string;
}): JSX.Element {
  const locale = useWidgetLocale();
  return (
    <Div className="flex flex-col gap-1 text-sm">
      <Span className="font-medium tabular-nums">
        {openLabel(formatMoney(openAmount, currency, locale))}
      </Span>
      <Span className="tabular-nums text-muted-foreground">
        {availableLabel(formatMoney(availableAdvance, currency, locale))}
      </Span>
    </Div>
  );
}
