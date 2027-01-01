"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "next-vibe/ui/components/collapsible";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Span } from "next-vibe/ui/components/span";
import { type JSX, type ReactNode, useState } from "react";

/** Rarely needed form fields: closed unless they hold something or are wrong. */
export function AdminFormMore({
  title,
  expanded = false,
  children,
}: {
  title: string;
  expanded?: boolean;
  children: ReactNode;
}): JSX.Element {
  const [choice, setChoice] = useState<boolean | null>(null);
  return (
    <Collapsible
      open={choice ?? expanded}
      onOpenChange={setChoice}
      className="rounded-lg border"
    >
      <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
        <Span className="text-sm font-medium">{title}</Span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="grid min-w-0 gap-4 px-4 pt-2 pb-4 @lg:grid-cols-2">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}
