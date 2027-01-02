import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { scopedTranslation } from "../i18n";
import { PRICES_PATH } from "../offer";
import { CONTACT_ID } from "./frame";
import { BUTTON } from "./price-list";
import { Band, Headline, Lead } from "./section";

/** The head of a page about one app or one trade: what it is, what to do. */
export function PageHead({
  locale,
  name,
  title,
  text,
}: {
  locale: CountryLanguage;
  name: ReactNode;
  title: string;
  text: string;
}): JSX.Element {
  return (
    <Band ground="petrol" className="py-10 md:py-16 xl:py-20">
      <Div className="flex items-center gap-4 text-xl font-semibold sm:text-2xl">
        {name}
      </Div>
      <Div className="mt-5 xl:mt-7">
        <HeadGrid
          title={
            <Headline size="page" first>
              {title}
            </Headline>
          }
        >
          <Lead className="text-white/90">{text}</Lead>
          <HeadActions locale={locale} />
        </HeadGrid>
      </Div>
    </Band>
  );
}

/** The headline of a head, and beside it where there is room what follows. */
export function HeadGrid({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="grid items-end gap-x-16 gap-y-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,33rem)]">
      {title}
      <Div className="flex flex-col gap-y-6">{children}</Div>
    </Div>
  );
}

/** Ask for a quote, or read the prices first. */
export function HeadActions({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <YellowActions locale={locale}>
      <Link
        href={`/${locale}/${PRICES_PATH}`}
        className="inline-flex min-h-11 items-center text-base underline decoration-white/40 underline-offset-4 hover:decoration-white"
      >
        {t("hero.price")}
      </Link>
    </YellowActions>
  );
}

/** The way to send a wish: the one button in the colour of the visitor. */
export const YELLOW_BUTTON = cn(
  BUTTON,
  "bg-[var(--site-yours)] text-[#191b1c] hover:bg-[var(--site-yours)]/90",
);

/** The one button of a head, and the quieter link beside it. */
export function YellowActions({
  locale,
  children,
}: {
  locale: CountryLanguage;
  children: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex flex-col gap-x-6 gap-y-1 sm:flex-row sm:items-center">
      <Button asChild className={YELLOW_BUTTON}>
        <Link href={`#${CONTACT_ID}`}>{t("hero.action")}</Link>
      </Button>
      {children}
    </Div>
  );
}
