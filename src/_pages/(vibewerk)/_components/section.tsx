import { Div } from "next-vibe/ui/components/div";
import { Section } from "next-vibe/ui/components/section";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { CONTAINER } from "./frame";

const DISPLAY =
  "[font-family:'Bricolage_Grotesque_Variable',var(--font-sans)] font-bold whitespace-pre-line text-balance [overflow-wrap:anywhere]";

/** The size of every button that leads somewhere. */
export const BUTTON =
  "h-auto min-h-14 w-full px-7 text-lg font-semibold sm:w-auto";

const SIZES = {
  desk: "text-[2.75rem] leading-[0.98] tracking-[-0.04em] sm:text-7xl lg:text-[5.5rem] xl:text-[6.5rem] 2xl:text-[7.5rem]",
  hero: "text-[2.6rem] leading-[1.02] tracking-[-0.035em] sm:text-6xl xl:text-[4.5rem] 2xl:text-[5.5rem]",
  page: "text-[2.5rem] leading-[1.04] tracking-[-0.03em] sm:text-6xl xl:text-7xl",
  section:
    "text-4xl leading-[1.06] tracking-[-0.025em] sm:text-5xl xl:text-6xl",
  item: "text-3xl leading-[1.1] tracking-[-0.02em] sm:text-4xl xl:text-5xl",
  small: "text-2xl leading-tight tracking-[-0.015em] sm:text-3xl",
} as const;

const GROUNDS = {
  plain: "",
  muted: "bg-muted",
  petrol: "bg-[var(--site-ground)] text-white",
  /** Only for what the visitor says. */
  yours: "bg-[var(--site-yours)] text-[#191b1c]",
} as const;

/** A headline in the voice of the site. Line breaks in the text count. */
export function Headline({
  size,
  first = false,
  className,
  children,
}: {
  size: keyof typeof SIZES;
  /** The one headline that names the page. */
  first?: boolean;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  const Tag = first ? H1 : H2;
  return (
    <Tag className={cn("border-none pb-0", DISPLAY, SIZES[size], className)}>
      {children}
    </Tag>
  );
}

/** The sentence below a headline. */
export function Lead({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <P
      className={cn(
        "max-w-[38rem] text-base leading-relaxed text-pretty sm:text-xl",
        className,
      )}
    >
      {children}
    </P>
  );
}

/** A part of a page, as wide as the page, on its own ground. */
export function Band({
  id,
  ground = "plain",
  className,
  children,
}: {
  id?: string;
  ground?: keyof typeof GROUNDS;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Section id={id} className={cn("scroll-mt-16", GROUNDS[ground])}>
      <Div className={cn(CONTAINER, "py-9 md:py-20 xl:py-28", className)}>
        {children}
      </Div>
    </Section>
  );
}
