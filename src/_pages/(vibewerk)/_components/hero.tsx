import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { Desk } from "./desk";
import { CONTACT_ID } from "./frame";
import { YELLOW_BUTTON } from "./page-head";
import { Band, Headline, Lead } from "./section";
import type { SiteApp } from "./site-app";

/** What it is, what to do next, and a desk full of notes to clear. */
export function Hero({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Band
      ground="petrol"
      className="pt-7 pb-8 md:pt-14 md:pb-16 xl:pt-11 xl:pb-16 2xl:pt-20 2xl:pb-24"
    >
      <Div className="flex flex-col items-center text-center">
        <Headline size="desk" first>
          {t("hero.title")}
        </Headline>
        <Lead className="mt-4 max-w-[46rem] text-white/90 xl:mt-6 xl:text-2xl xl:leading-normal">
          {t("hero.text")}
        </Lead>
        <Button asChild className={`${YELLOW_BUTTON} mt-5 xl:mt-7`}>
          <Link href={`#${CONTACT_ID}`}>{t("hero.action")}</Link>
        </Button>
      </Div>
      <Div className="mt-7 xl:mt-10 2xl:mt-16">
        <Desk locale={locale} apps={apps} />
      </Div>
    </Band>
  );
}
