import { Div } from "next-vibe/ui/components/div";
import { H3, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

/** Short answers below each other: what it is about, then what holds. */
export function Facts({
  items,
}: {
  items: ReadonlyArray<{ title: string; text: string }>;
}): JSX.Element {
  return (
    <Div>
      {items.map(({ title, text }) => (
        <Div
          key={title}
          className="grid gap-x-12 gap-y-2 border-t border-border py-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
        >
          <H3 className="text-xl font-semibold tracking-tight text-balance sm:text-2xl">
            {title}
          </H3>
          <P className="text-lg leading-relaxed text-pretty">{text}</P>
        </Div>
      ))}
    </Div>
  );
}
