import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Section } from "next-vibe/ui/components/section";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { CONTAINER, SiteFrame } from "./frame";

/** A page of plain text, for the legal pages. */
export function TextPage({
  locale,
  title,
  intro,
  sections,
}: {
  locale: CountryLanguage;
  title: string;
  intro: string;
  sections: ReadonlyArray<{ title: string; content: ReactNode }>;
}): JSX.Element {
  return (
    <SiteFrame locale={locale}>
      <Div className={cn(CONTAINER, "py-12 md:py-20")}>
        <H1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          {title}
        </H1>
        <P className="mt-4 max-w-2xl text-lg text-muted-foreground">{intro}</P>
        <Div className="mt-12 max-w-2xl">
          {sections.map((section) => (
            <Section
              key={section.title}
              className="border-t border-border py-6"
            >
              <H2 className="border-none pb-0 text-xl font-semibold tracking-tight">
                {section.title}
              </H2>
              <Div className="mt-2 text-base leading-relaxed text-muted-foreground">
                {section.content}
              </Div>
            </Section>
          ))}
        </Div>
      </Div>
    </SiteFrame>
  );
}
