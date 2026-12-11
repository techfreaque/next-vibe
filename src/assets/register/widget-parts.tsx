"use client";

import { Button } from "next-vibe/ui/components/button";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import type { JSX } from "react";

/** Decimal string amount as money in the viewer's locale. */
export function decimalMoney(
  amount: string,
  currency: string,
  intlLocale: string,
): string {
  return formatMoney(Number(amount), currency, intlLocale);
}

/** Status pill for table cells (keeps JSX out of cell object literals). */
export function cellPill(
  status: string,
  label: string,
  variant: "success" | "warning" | "danger" | "info" | "muted",
): JSX.Element {
  return <StatusPill status={status} label={label} variant={variant} />;
}

/** Small outline button for table cells. */
export function cellButton(label: string, onClick: () => void): JSX.Element {
  return (
    <Button size="sm" variant="outline" onClick={onClick}>
      {label}
    </Button>
  );
}
