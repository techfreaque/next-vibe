import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { prices, PRICES_PATH } from "../offer";
import { AppWall } from "./app-wall";
import { CONTAINER } from "./frame";
import { formatPrice } from "./price-list";
import { Headline, Lead } from "./section";
import type { SiteApp } from "./site-app";

/** One sentence over the full width, the wall of apps below it. */
export function Hero({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Section>
      <Div className={cn(CONTAINER, "pt-10 pb-4 md:pt-14")}>
        <Headline size="hero" first>
          {t("hero.title")}
        </Headline>
        <Div className="mt-6 mb-7 flex flex-col gap-x-16 gap-y-2 lg:flex-row lg:items-end lg:justify-between xl:mt-8 xl:mb-9">
          <Lead>{t("hero.text", { count: apps.length })}</Lead>
          <Link
            href={`/${locale}/${PRICES_PATH}`}
            className="inline-flex min-h-11 items-center text-lg font-semibold underline decoration-border underline-offset-4 hover:decoration-foreground sm:text-xl"
          >
            {t("hero.price", {
              price: formatPrice(locale, prices.ourServerMonthly),
              setup: formatPrice(locale, prices.setup),
            })}
          </Link>
        </Div>
        <AppWall locale={locale} apps={apps} />
      </Div>
    </Section>
  );
}
