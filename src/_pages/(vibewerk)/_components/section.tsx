import { Div } from "next-vibe/ui/components/div";
import { Section } from "next-vibe/ui/components/section";
import { H2, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { CONTAINER } from "./frame";

/** A section between two hairlines: heading on the left, content beside it. */
export function SiteSection({
  id,
  title,
  text,
  aside,
  wide = false,
  children,
}: {
  id?: string;
  title: string;
  text?: string;
  /** Goes below the text, in the heading column. */
  aside?: ReactNode;
  /** The content needs the full width and goes below the heading. */
  wide?: boolean;
  children?: ReactNode;
}): JSX.Element {
  return (
    <Section id={id} className="scroll-mt-16 border-t border-border">
      <Div
        className={cn(
          CONTAINER,
          "grid gap-x-16 gap-y-8 py-12 md:gap-y-10 md:py-24",
          !wide && "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
        )}
      >
        <Div className={cn(wide && "max-w-3xl")}>
          <H2 className="border-none pb-0 text-3xl font-semibold leading-tight tracking-tight text-balance whitespace-pre-line md:text-4xl">
            {title}
          </H2>
          {text !== undefined && (
            <P className="mt-4 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
              {text}
            </P>
          )}
          {aside}
        </Div>
        {children !== undefined && <Div className="min-w-0">{children}</Div>}
      </Div>
    </Section>
  );
}
