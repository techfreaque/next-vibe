import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import { INDUSTRIES_PATH } from "../offer";
import { FIELD_FACTS, FIELDS } from "./fields";

/** One card per field: who, what hurts there, and what helps. */
export function IndustryCards({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  return (
    <Div className="grid gap-x-12 sm:grid-cols-2 xl:grid-cols-4">
      {FIELDS.map((field) => (
        <Link
          key={field}
          href={`/${locale}/${INDUSTRIES_PATH}/${FIELD_FACTS[field].slug}`}
          className="group flex flex-col border-t border-border py-3 sm:border-t-2 sm:border-foreground sm:py-4 outline-offset-4 xl:pb-0"
        >
          <Span className="flex items-center justify-between text-base font-semibold text-primary">
            {industriesT(`items.${field}.name`)}
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
          </Span>
          <Span className="mt-0.5 text-xl leading-tight font-bold sm:mt-2 sm:text-2xl text-balance group-hover:underline group-hover:underline-offset-4 xl:text-3xl [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
            {industriesT(`items.${field}.hook`)}
          </Span>
          <Span className="mt-2 hidden text-lg leading-relaxed text-pretty sm:block">
            {industriesT(`items.${field}.help`)}
          </Span>
        </Link>
      ))}
    </Div>
  );
}
