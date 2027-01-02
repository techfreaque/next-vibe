import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

/** Titles with a text each: one list to unfold on a phone, a grid above it. */
export function FoldedList({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      className={cn(
        "grid text-left max-md:divide-y max-md:divide-border max-md:rounded-2xl md:grid-cols-2 md:gap-6",
        className,
      )}
    >
      {children}
    </Div>
  );
}

/** Wide screens show the text, a phone the title, and the text on a tap. */
export function Folded({
  title,
  end,
  className,
  children,
}: {
  title: string;
  /** Stands at the end of the title. */
  end?: ReactNode;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Details
      className={cn(
        "group px-5 md:[&::details-content]:block md:[&::details-content]:[content-visibility:visible]",
        className,
      )}
    >
      <Summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 md:pointer-events-none md:min-h-0 [&::-webkit-details-marker]:hidden">
        <Span className="text-xl leading-tight font-bold max-md:py-2 md:text-3xl [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
          {title}
        </Span>
        <Span
          className={cn(
            "ml-auto flex shrink-0 items-center gap-3 max-md:py-1.5",
            !end && "md:hidden",
          )}
        >
          {end}
          <ChevronDown className="size-5 text-muted-foreground group-open:rotate-180 md:hidden" />
        </Span>
      </Summary>
      <P className="pb-5 text-lg leading-relaxed text-pretty md:pt-4 md:pb-0">
        {children}
      </P>
    </Details>
  );
}
