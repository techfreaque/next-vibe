import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { Folded, FoldedList } from "./folded";

/** Short answers: what it is about, then what holds. */
export function Facts({
  items,
  ground = "card",
}: {
  items: ReadonlyArray<{ title: string; text: string }>;
  /** The colour that stands out from the band it is on. */
  ground?: "card" | "muted";
}): JSX.Element {
  return (
    <FoldedList
      className={cn(
        ground === "card" ? "bg-card" : "bg-muted",
        "md:bg-transparent",
        items.length % 3 === 0 && "md:grid-cols-1 lg:grid-cols-3",
      )}
    >
      {items.map(({ title, text }) => (
        <Folded
          key={title}
          title={title}
          className={cn(
            "text-foreground md:rounded-3xl md:p-8",
            ground === "card" ? "md:bg-card" : "md:bg-muted",
          )}
        >
          {text}
        </Folded>
      ))}
    </FoldedList>
  );
}
