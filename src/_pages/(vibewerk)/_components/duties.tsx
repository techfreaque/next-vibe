import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { H3, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { site } from "../site";
import { type CountryFacts, countryFacts, OWN_RULES } from "./country-facts";
import { CountryLine } from "./country-line";
import { DUTIES, type Duty } from "./duty-list";

/** What the law and the accountant ask for, and how far the product goes. */
export function Duties({
  locale,
  duties = DUTIES,
  folded = false,
}: {
  locale: CountryLanguage;
  duties?: readonly Duty[];
  /** Name and state only. The rest opens on a click. */
  folded?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const facts = countryFacts(locale);
  const items = duties.map((duty) => {
    const key = dutyKey(facts, duty);
    const text = t(`${key}.text`, {
      name: site.name,
      from: facts.eInvoicesFrom,
    });
    return {
      duty,
      title: t(`${key}.title`),
      state: t(`${key}.state`),
      text:
        duty === "people"
          ? `${text} ${t(`duties.holidays.${facts.holidays}`)}`
          : text,
    };
  });
  return (
    <>
      <CountryLine
        locale={locale}
        ownRules={facts.rules !== "XX"}
        countries={OWN_RULES}
      />
      {folded ? (
        <Div className="grid items-start gap-x-16 lg:grid-cols-2">
          {items.map(({ duty, title, state, text }) => (
            <Details key={duty} className="group border-t border-border">
              <Summary className="flex min-h-12 cursor-pointer list-none items-center gap-4 text-base sm:min-h-14 sm:text-lg [&::-webkit-details-marker]:hidden">
                <Span className="font-semibold">{title}</Span>
                <Span className="ml-auto text-primary">{state}</Span>
                <ChevronDown className="size-5 shrink-0 text-muted-foreground group-open:rotate-180" />
              </Summary>
              <P className="max-w-[38rem] pb-5 text-lg leading-relaxed text-pretty">
                {text}
              </P>
            </Details>
          ))}
        </Div>
      ) : (
        <Div>
          {items.map(({ duty, title, state, text }) => (
            <Div
              key={duty}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-8 gap-y-2 border-t border-border py-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,2fr)_minmax(0,7fr)]"
            >
              <H3 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {title}
              </H3>
              <P className="text-lg font-semibold text-primary">{state}</P>
              <P className="col-span-full text-lg leading-relaxed text-pretty lg:col-span-1">
                {text}
              </P>
            </Div>
          ))}
        </Div>
      )}
    </>
  );
}

type DutyKey = {
  [D in Duty]: `duties.items.${D}.${CountryFacts["duties"][D]}`;
}[Duty];

/** The answer that fits what the apps do in the country. */
function dutyKey({ duties }: CountryFacts, duty: Duty): DutyKey {
  const keys: { [D in Duty]: DutyKey } = {
    eInvoice: `duties.items.eInvoice.${duties.eInvoice}`,
    books: `duties.items.books.${duties.books}`,
    vat: `duties.items.vat.${duties.vat}`,
    audit: `duties.items.audit.${duties.audit}`,
    people: `duties.items.people.${duties.people}`,
    move: `duties.items.move.${duties.move}`,
  };
  return keys[duty];
}
