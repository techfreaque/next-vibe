"use client";

import { Span } from "next-vibe/ui/components/span";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

/** Samples behind tabs, the first one open. */
export function SampleTabs({
  label,
  tabs,
  className,
  value,
  onChange,
}: {
  label: string;
  tabs: ReadonlyArray<{
    id: string;
    name: string;
    /** What is in it for the reader, below the name. */
    hint?: string;
    content: ReactNode;
  }>;
  /** Columns of the tab bar. */
  className: string;
  /** Both, when something outside follows the choice. */
  value?: string;
  onChange?: (id: string) => void;
}): JSX.Element {
  return (
    <Tabs defaultValue={tabs[0]?.id} value={value} onValueChange={onChange}>
      <TabsList
        aria-label={label}
        className={cn("grid h-auto w-full gap-1 rounded-md", className)}
      >
        {tabs.map(({ id, name, hint }) => (
          <TabsTrigger
            key={id}
            value={id}
            className="h-auto min-h-11 flex-col gap-0.5 rounded-sm px-3 py-2 whitespace-normal data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-none data-[state=active]:ring-2 data-[state=active]:ring-primary"
          >
            <Span className="font-semibold">{name}</Span>
            {hint !== undefined && (
              <Span className="text-xs font-normal text-muted-foreground">
                {hint}
              </Span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(({ id, content }) => (
        <TabsContent key={id} value={id} className="mt-6">
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
