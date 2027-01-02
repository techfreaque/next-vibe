import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { getCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { site } from "../site";
import { type CountryFacts, countryFacts, OWN_RULES } from "./country-facts";
import { CountryLine } from "./country-line";
import { DUTIES, type Duty } from "./duty-list";
import { Headline } from "./section";

type DutyKey = {
  [D in Duty]: `${D}.${CountryFacts["duties"][D]}`;
}[Duty];

/** How far the product goes, for every answer it can give. */
const STATES: Record<DutyKey, "full" | "partly"> = {
  "eInvoice.DE": "full",
  "eInvoice.AT": "full",
  "eInvoice.SK": "partly",
  "eInvoice.XX": "partly",
  "books.DE_HGB": "full",
  "books.AT_UGB": "partly",
  "books.SK_MUJ": "full",
  "books.IFRS": "partly",
  "vat.DE_USTVA": "full",
  "vat.AT_UVA": "partly",
  "vat.SK_DPH": "full",
  "vat.GENERIC": "partly",
  "audit.GDPDU": "partly",
  "audit.NONE": "partly",
  "people.RATES": "partly",
  "people.NO_RATES": "partly",
  "move.DE": "full",
  "move.AT": "full",
  "move.SK": "full",
  "move.XX": "full",
};

/** The same under the name of the country, as a part of the start page. */
export function CountryDuties({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const country = getCountryFromLocale(locale);
  return (
    <>
      <Headline
        size="page"
        className="mb-7 text-center max-sm:text-4xl xl:mb-14"
      >
        {country === "GLOBAL"
          ? t("duties.general")
          : t("duties.title", {
              country: formatCountryDisplayName(country, locale),
            })}
      </Headline>
      <Duties locale={locale} centred />
    </>
  );
}

/**
 * What the law and the accountant ask for, and how far the product goes. Wide
 * screens show every answer, a phone the state, and the answer on a tap.
 */
export function Duties({
  locale,
  duties = DUTIES,
  centred = false,
}: {
  locale: CountryLanguage;
  duties?: readonly Duty[];
  centred?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const facts = countryFacts(locale);
  return (
    <>
      <CountryLine
        locale={locale}
        ownRules={facts.rules !== "XX"}
        countries={OWN_RULES}
        named={centred}
        className={cn(centred && "mx-auto text-center xl:-mt-6 xl:mb-14")}
      />
      <Div className="grid gap-3 md:grid-cols-2 md:gap-6 xl:grid-cols-6">
        {duties.map((duty, index) => {
          const key = dutyKey(facts, duty);
          const text = t(`duties.items.${key}.text`, {
            name: site.name,
            from: facts.eInvoicesFrom,
          });
          const state = STATES[key];
          return (
            <Details
              key={duty}
              className={cn(
                "group rounded-2xl bg-card px-5 text-card-foreground md:rounded-3xl md:p-8 md:[&::details-content]:block md:[&::details-content]:[content-visibility:visible]",
                place(index, duties.length),
              )}
            >
              <Summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 md:pointer-events-none md:min-h-0 [&::-webkit-details-marker]:hidden">
                <Span className="text-xl leading-tight font-bold md:text-3xl [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
                  {t(`duties.items.${key}.title`)}
                </Span>
                <Span
                  className={cn(
                    "ml-auto shrink-0 rounded-full border-2 border-primary px-3 py-0.5 text-base font-semibold",
                    state === "full"
                      ? "bg-primary text-primary-foreground"
                      : "text-primary",
                  )}
                >
                  {t(`duties.states.${state}`)}
                </Span>
                <ChevronDown className="size-5 shrink-0 text-muted-foreground group-open:rotate-180 md:hidden" />
              </Summary>
              <P className="pb-5 text-lg leading-relaxed text-pretty md:pt-4 md:pb-0">
                {duty === "people"
                  ? `${text} ${t(`duties.holidays.${facts.holidays}`)}`
                  : text}
              </P>
            </Details>
          );
        })}
      </Div>
    </>
  );
}

/** Three in a row, and a last row of two or one shares the width. */
function place(index: number, count: number): string {
  const rest = count % 3;
  if (rest > 0 && index >= count - rest) {
    return rest === 1 ? "xl:col-span-6" : "xl:col-span-3";
  }
  return "xl:col-span-2";
}

/** The answer that fits what the apps do in the country. */
function dutyKey({ duties }: CountryFacts, duty: Duty): DutyKey {
  const keys: { [D in Duty]: DutyKey } = {
    eInvoice: `eInvoice.${duties.eInvoice}`,
    books: `books.${duties.books}`,
    vat: `vat.${duties.vat}`,
    audit: `audit.${duties.audit}`,
    people: `people.${duties.people}`,
    move: `move.${duties.move}`,
  };
  return keys[duty];
}
