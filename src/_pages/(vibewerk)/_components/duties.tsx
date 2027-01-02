import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { getCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { site } from "../site";
import { type CountryFacts, countryFacts, OWN_RULES } from "./country-facts";
import { CountryLine } from "./country-line";
import { DUTIES, type Duty } from "./duty-list";
import { Folded, FoldedList } from "./folded";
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
  "eInvoice.PL": "partly",
  "eInvoice.IT": "partly",
  "eInvoice.GLOBAL": "full",
  "books.DE_HGB": "full",
  "books.AT_UGB": "partly",
  "books.SK_MUJ": "full",
  "books.IFRS": "partly",
  "books.GLOBAL": "full",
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
        className="mb-7 text-center max-sm:text-3xl xl:mb-14"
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
  publicOffice = false,
}: {
  locale: CountryLanguage;
  duties?: readonly Duty[];
  centred?: boolean;
  /** It moves over from lists, not from the bookkeeping of a business. */
  publicOffice?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const facts = countryFacts(locale);
  const answers = duties.map((duty) => {
    const key: DutyKey =
      publicOffice && duty === "move" ? "move.XX" : dutyKey(facts, duty);
    return { duty, key, state: STATES[key] };
  });
  // What works everywhere comes first while no country is chosen.
  const shown = facts.everywhere
    ? answers.toSorted(
        (left, right) =>
          Number(right.state === "full") - Number(left.state === "full"),
      )
    : answers;
  return (
    <>
      <CountryLine
        locale={locale}
        ownRules={facts.rules !== "XX"}
        countries={OWN_RULES}
        named={centred}
        className={cn(centred && "mx-auto text-center xl:-mt-6 xl:mb-14")}
      />
      <FoldedList className="bg-card text-card-foreground md:bg-transparent xl:grid-cols-6">
        {shown.map(({ duty, key, state }, index) => {
          const text = t(`duties.items.${key}.text`, {
            name: site.name,
            from: facts.eInvoicesFrom,
            countries: OWN_RULES.map((code) =>
              formatCountryDisplayName(code, locale),
            ).join(", "),
          });
          return (
            <Folded
              key={duty}
              title={t(`duties.items.${key}.title`)}
              className={cn(
                "md:rounded-3xl md:bg-card md:p-8",
                place(index, duties.length),
              )}
              end={
                <Span
                  className={cn(
                    "rounded-full border-2 border-primary px-3 py-0.5 text-base font-semibold",
                    state === "full"
                      ? "bg-primary text-primary-foreground"
                      : "text-primary",
                  )}
                >
                  {t(`duties.states.${state}`)}
                </Span>
              }
            >
              {duty === "people"
                ? `${text} ${t(`duties.holidays.${facts.holidays}`)}`
                : text}
            </Folded>
          );
        })}
      </FoldedList>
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
