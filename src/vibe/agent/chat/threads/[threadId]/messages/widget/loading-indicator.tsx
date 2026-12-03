"use client";

import { Div } from "next-vibe/ui/components/div";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";
import { memo } from "react";

export const LoadingIndicator = memo(function LoadingIndicator({
  label,
}: {
  label: string;
}): JSX.Element {
  return (
    <Div
      aria-live="polite"
      className="flex items-center gap-2 text-sm text-muted-foreground"
    >
      <Loader2 aria-hidden className="h-4 w-4 motion-safe:animate-spin" />
      <Span>{label}</Span>
    </Div>
  );
});
