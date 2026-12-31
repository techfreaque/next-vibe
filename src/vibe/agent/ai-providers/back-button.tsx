"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

/** Back to the provider list the form was opened from. */
export function BackButton({ label }: { label: string }): JSX.Element | null {
  const { pop, canGoBack } = useWidgetNavigation();
  return canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {label}
    </Button>
  ) : null;
}
