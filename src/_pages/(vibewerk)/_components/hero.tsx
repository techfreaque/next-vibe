import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { PRICES_PATH } from "../offer";
import { AppScreen } from "./app-screen";
import { CONTACT_ID } from "./frame";
import { BUTTON } from "./price-list";
import { Band, Headline, Lead } from "./section";
import type { SiteApp } from "./site-app";

/** Enough invoices to see the late one, few enough for a phone. */
const ROWS = 3;

/** What it is, for whom, what to do next, and the program itself. */
export function Hero({
  locale,
  app,
}: {
  locale: CountryLanguage;
  app: SiteApp;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Band ground="petrol" className="py-10 md:py-14 xl:py-16">
      <Headline size="hero" first>
        {t("hero.title")}
      </Headline>
      <Div className="mt-5 flex flex-col gap-x-16 gap-y-5 lg:flex-row lg:items-end lg:justify-between xl:mt-7">
        <Lead className="text-white/90">{t("hero.text")}</Lead>
        <Div className="flex shrink-0 flex-col gap-x-6 gap-y-1 sm:flex-row-reverse sm:items-center sm:justify-end">
          <Button
            asChild
            className={`${BUTTON} bg-[var(--site-yours)] text-[#191b1c] hover:bg-[var(--site-yours)]/90`}
          >
            <Link href={`#${CONTACT_ID}`}>{t("hero.action")}</Link>
          </Button>
          <Link
            href={`/${locale}/${PRICES_PATH}`}
            className="inline-flex min-h-11 items-center text-base underline decoration-white/40 underline-offset-4 hover:decoration-white"
          >
            {t("hero.price")}
          </Link>
        </Div>
      </Div>
      <AppScreen
        locale={locale}
        app={app}
        rows={ROWS}
        className="mt-7 border-transparent xl:mt-10"
      />
    </Band>
  );
}
