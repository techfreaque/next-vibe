import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H3, P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { prices, PRICES_PATH } from "../offer";
import { YellowActions } from "./page-head";
import { formatPrice } from "./price-list";
import { Headline } from "./section";

/** From a small workshop to a whole company. */
const TEAMS = [5, 10, 20] as const;

const INCLUDES = ["install", "access", "hours"] as const;

const AMOUNT =
  "font-bold tracking-tight tabular-nums [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]";

/** The price, what the start pays for, and what the first year comes to. */
export function Cost({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const actions = (
    <YellowActions locale={locale}>
      <Link
        href={`/${locale}/${PRICES_PATH}`}
        className="inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4"
      >
        {t("cost.all")}
      </Link>
    </YellowActions>
  );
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
          <P className="mt-1 text-lg font-semibold">{t("cost.term")}</P>
          <P className="mt-6 text-lg leading-relaxed sm:text-xl">
            {t("cost.yourServer", {
              price: formatPrice(locale, prices.yourServerMonthly),
            })}
          </P>
          <P className="mt-2 text-lg leading-relaxed text-pretty sm:text-xl">
            {t("cost.usage")}
          </P>
          <Div className="mt-8 max-lg:hidden">{actions}</Div>
        </Div>
        <Div>
          <P className={`${AMOUNT} text-4xl leading-none xl:text-6xl`}>
            {formatPrice(locale, prices.setup)}
          </P>
          <P className="mt-2 text-lg text-white/85">{t("cost.setup")}</P>
          <StartIncludes locale={locale} />
          <P className="text-lg font-semibold sm:text-xl">
            {t("cost.firstYear", {
              total: formatPrice(
                locale,
                prices.setup + 12 * prices.ourServerMonthly,
              ),
            })}
          </P>
          <Div className="mt-8 lg:hidden">{actions}</Div>
        </Div>
      </Div>
    </>
  );
}

/** What the price for the start pays for. */
export function StartIncludes({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Ul className="my-4 ml-0 list-none text-base sm:text-lg">
      {INCLUDES.map((item) => (
        <Li
          key={item}
          className="border-t border-[var(--site-ground-line)] py-2.5 text-pretty sm:py-3"
        >
          {t(`cost.includes.${item}`, { hours: prices.setupHours })}
        </Li>
      ))}
    </Ul>
  );
}

/** What the one price comes to per head. */
export function PricePerHead({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div>
      <H3 className="text-2xl font-semibold tracking-tight">
        {t("cost.perHead.title")}
      </H3>
      <Div className="mt-4">
        {TEAMS.map((people) => (
          <Div
            key={people}
            className="flex items-baseline justify-between gap-4 border-t border-[var(--site-ground-line)] py-3 text-lg"
          >
            <Span>{t("cost.perHead.people", { people })}</Span>
            <Span className={`${AMOUNT} text-2xl xl:text-3xl`}>
              {formatPrice(locale, prices.ourServerMonthly / people)}
            </Span>
          </Div>
        ))}
      </Div>
      <P className="mt-4 text-base leading-relaxed text-white/85">
        {t("cost.perHead.note", {
          price: formatPrice(locale, prices.ourServerMonthly),
        })}
      </P>
    </Div>
  );
}
