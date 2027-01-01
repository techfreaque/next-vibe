import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H3, P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import {
  COMPARED_ON,
  COMPARED_PEOPLE,
  perPerson,
  prices,
  PRICES_PATH,
} from "../offer";
import { site } from "../site";
import { formatPrice } from "./price-list";
import { Headline } from "./section";

const INCLUDES = ["install", "access", "hours"] as const;

const AMOUNT =
  "font-bold tracking-tight tabular-nums [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]";

/** The price, what the start pays for, and what others take per person. */
export function Cost({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <>
      <Headline size="section">{t("cost.title")}</Headline>
      <Div className="mt-8 grid gap-x-20 gap-y-12 lg:mt-14 lg:grid-cols-2">
        <Div>
          <P
            className={`${AMOUNT} text-6xl leading-none sm:text-7xl xl:text-9xl`}
          >
            {formatPrice(locale, prices.ourServerMonthly)}
          </P>
          <P className="mt-2 text-lg text-white/85">{t("cost.monthly")}</P>
          <P className={`${AMOUNT} mt-8 text-4xl leading-none xl:text-5xl`}>
            {formatPrice(locale, prices.setup)}
          </P>
          <P className="mt-2 text-lg text-white/85">{t("cost.setup")}</P>
          <Ul className="my-4 ml-0 list-none text-lg">
            {INCLUDES.map((item) => (
              <Li
                key={item}
                className="border-t border-[var(--site-ground-line)] py-3 text-pretty"
              >
                {t(`cost.includes.${item}`, { hours: prices.setupHours })}
              </Li>
            ))}
          </Ul>
          <P className="text-base text-white/85">{t("cost.usage")}</P>
          <Link
            href={`/${locale}/${PRICES_PATH}`}
            className="mt-2 inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4"
          >
            {t("cost.all")}
          </Link>
        </Div>
        <PriceComparison locale={locale} />
      </Div>
    </>
  );
}

/** One price for all beside prices per person, as long as their amount. */
export function PriceComparison({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const rows = [
    {
      name: t("cost.compare.ours", site),
      amount: prices.ourServerMonthly,
      source: undefined,
    },
    ...perPerson.map(({ name, monthly, source }) => ({
      name,
      amount: monthly * COMPARED_PEOPLE,
      source,
    })),
  ];
  const most = Math.max(...rows.map(({ amount }) => amount));
  const [discounted] = perPerson;
  return (
    <Div>
      <H3 className="text-2xl font-semibold tracking-tight">
        {t("cost.compare.title", { people: COMPARED_PEOPLE })}
      </H3>
      <Div className="mt-5 flex flex-col gap-5">
        {rows.map(({ name, amount, source }) => (
          <Div key={name}>
            <Div className="flex items-baseline justify-between gap-4 text-lg">
              <Span>
                {name}
                {source && (
                  <ExternalLink
                    href={source}
                    className="ml-3 text-base text-white/75 underline underline-offset-4"
                  >
                    {t("cost.compare.source")}
                  </ExternalLink>
                )}
              </Span>
              <Span className={`${AMOUNT} text-2xl xl:text-3xl`}>
                {formatPrice(locale, amount)}
              </Span>
            </Div>
            <Div
              aria-hidden={true}
              style={{ width: `${(amount / most) * 100}%` }}
            >
              <Div
                className={
                  source
                    ? "mt-2 h-5 rounded-sm bg-white/35"
                    : "mt-2 h-5 rounded-sm bg-[var(--site-yours)]"
                }
              />
            </Div>
          </Div>
        ))}
      </Div>
      <P className="mt-6 text-sm leading-relaxed text-white/75">
        {t("cost.compare.note", {
          name: site.name,
          date: new Intl.DateTimeFormat(toIntlLocale(locale), {
            dateStyle: "long",
            timeZone: "UTC",
          }).format(new Date(COMPARED_ON)),
          first: formatPrice(locale, discounted.firstYear * COMPARED_PEOPLE),
        })}
      </P>
    </Div>
  );
}
