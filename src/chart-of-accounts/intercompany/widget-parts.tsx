"use client";

import { Button } from "next-vibe/ui/components/button";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import type { JSX } from "react";

type Variant = "success" | "warning" | "danger" | "info" | "muted";

/** Status pill for table cells (keeps JSX out of cell object literals). */
export function cellPill(
  status: string,
  label: string,
  variant: Variant,
): JSX.Element {
  return <StatusPill status={status} label={label} variant={variant} />;
}

/** Small ghost button for table cells. */
export function cellButton(label: string, onClick: () => void): JSX.Element {
  return (
    <Button size="sm" variant="ghost" onClick={onClick}>
      {label}
    </Button>
  );
}
