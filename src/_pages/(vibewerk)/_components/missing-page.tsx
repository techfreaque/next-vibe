import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { APPS_PATH, PRICES_PATH } from "../offer";
import { SiteFrame } from "./frame";
import { Band, BUTTON, Headline, Lead } from "./section";

const LINK =
  "inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4";

/** What a wrong address shows: where to go from here. */
export function MissingPage({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <SiteFrame locale={locale}>
      <Band ground="petrol">
        <Div className="flex flex-col items-center text-center">
          <Headline size="desk" first>
            {t("missing.title")}
          </Headline>
          <Lead className="mt-6 text-white/90">{t("missing.text")}</Lead>
          <Div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            <Button
              asChild
              className={`${BUTTON} bg-white text-[#191b1c] hover:bg-white/90`}
            >
              <Link href={`/${locale}`}>{t("nav.home")}</Link>
            </Button>
            <Link href={`/${locale}/${APPS_PATH}`} className={LINK}>
              {t("nav.apps")}
            </Link>
            <Link href={`/${locale}/${PRICES_PATH}`} className={LINK}>
              {t("nav.prices")}
            </Link>
          </Div>
        </Div>
      </Band>
    </SiteFrame>
  );
}
