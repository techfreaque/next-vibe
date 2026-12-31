"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "next-vibe/ui/components/collapsible";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

/** The one foldout style of the plans page: a full-width row or a quiet link. */
export function PlansDisclosure({
  label,
  children,
  inline = false,
  open,
  onOpenChange,
}: {
  label: string;
  children: ReactNode;
  /** Sits next to other controls instead of filling a row. */
  inline?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}): JSX.Element {
  return (
    <Collapsible open={open} onOpenChange={onOpenChange}>
      <CollapsibleTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className={cn(
            "group h-auto gap-1.5 whitespace-normal text-left text-[15px] font-medium",
            inline
              ? "min-h-9 px-2 py-1.5 text-primary hover:text-primary"
              : "min-h-12 w-full justify-between rounded-none px-3 py-3 sm:px-5",
          )}
        >
          {label}
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
        </Button>
      </CollapsibleTrigger>
      {/* Rows stay in the page while closed, so prices and answers are part of
          the server HTML that search engines read. */}
      <CollapsibleContent
        forceMount={inline ? undefined : true}
        className={
          inline
            ? "px-2 pb-1 pt-2"
            : "px-3 pb-4 pt-1 data-[state=closed]:hidden sm:px-5 sm:pb-5"
        }
      >
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}
