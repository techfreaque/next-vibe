import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { APPS_PATH } from "../offer";
import { HeadActions, HeadGrid } from "./page-head";
import { Program } from "./program";
import { Band, Headline, Lead } from "./section";
import type { SiteApp } from "./site-app";

/** What it is, for whom, what to do next, and the program itself. */
export function Hero({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Band ground="petrol" className="py-10 md:py-14 xl:py-16">
      <HeadGrid
        title={
          <Headline size="hero" first>
            {t("hero.title")}
          </Headline>
        }
      >
        <Lead className="text-white/90">
          {t("hero.text", { count: apps.length })}
        </Lead>
        <Div>
          <HeadActions locale={locale} />
          <P className="mt-2 text-base text-white/90">{t("hero.terms")}</P>
        </Div>
      </HeadGrid>
      <Program locale={locale} apps={apps} />
      <Link
        href={`/${locale}/${APPS_PATH}`}
        className="mt-5 inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4"
      >
        {t("jobs.all", { count: apps.length })}
      </Link>
    </Band>
  );
}
