import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { AppWall } from "./app-wall";
import { CONTACT_ID, CONTAINER } from "./frame";
import { BUTTON } from "./price-list";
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
      <Div className={cn(CONTAINER, "pt-10 pb-12 md:pt-14 xl:pb-16")}>
        <Headline size="hero" first>
          {t("hero.title")}
        </Headline>
        <Div className="mt-6 flex flex-col gap-x-16 gap-y-6 lg:flex-row lg:items-end lg:justify-between xl:mt-8">
          <Lead>{t("hero.text", { count: apps.length })}</Lead>
          <Div className="flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:items-center">
            <Button asChild className={BUTTON}>
              <Link href={`#${CONTACT_ID}`}>{t("hero.cta")}</Link>
            </Button>
            <P className="text-base text-muted-foreground">{t("hero.note")}</P>
          </Div>
        </Div>
        <AppWall
          locale={locale}
          apps={apps}
          className="mt-8 grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 xl:mt-10"
        />
      </Div>
    </Section>
  );
}
