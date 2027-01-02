import { Div } from "next-vibe/ui/components/div";
import { H3, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

/** Short answers as large cards: what it is about, then what holds. */
export function Facts({
  items,
  ground = "card",
}: {
  items: ReadonlyArray<{ title: string; text: string }>;
  /** The colour that stands out from the band it is on. */
  ground?: "card" | "muted";
}): JSX.Element {
  return (
    <Div
      className={cn(
        "grid gap-3 md:gap-6",
        items.length % 3 === 0 ? "lg:grid-cols-3" : "md:grid-cols-2",
      )}
    >
      {items.map(({ title, text }) => (
        <Div
          key={title}
          className={cn(
            "rounded-2xl p-5 text-foreground md:rounded-3xl md:p-8",
            ground === "card" ? "bg-card" : "bg-muted",
          )}
        >
          <H3 className="text-2xl leading-tight font-bold text-balance md:text-3xl [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
            {title}
          </H3>
          <P className="mt-3 text-lg leading-relaxed text-pretty">{text}</P>
        </Div>
      ))}
    </Div>
  );
}
