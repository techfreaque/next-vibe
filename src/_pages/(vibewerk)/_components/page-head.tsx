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
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Band ground="petrol" className="py-10 md:py-16 xl:py-20">
      <Div className="flex items-center gap-4 text-xl font-semibold sm:text-2xl">
        {name}
      </Div>
      <Headline size="page" first className="mt-5 xl:mt-7">
        {title}
      </Headline>
      <Div className="mt-5 flex flex-col gap-x-16 gap-y-5 lg:flex-row lg:items-end lg:justify-between xl:mt-7">
        <Lead className="text-white/90">{text}</Lead>
        <YellowActions locale={locale}>
          <Link
            href={`/${locale}/${PRICES_PATH}`}
            className="inline-flex min-h-11 items-center text-base underline decoration-white/40 underline-offset-4 hover:decoration-white"
          >
            {t("hero.price")}
          </Link>
        </YellowActions>
      </Div>
    </Band>
  );
}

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
    <Div className="flex shrink-0 flex-col gap-x-6 gap-y-1 sm:flex-row-reverse sm:items-center sm:justify-end">
      <Button
        asChild
        className={cn(
          BUTTON,
          "bg-[var(--site-yours)] text-[#191b1c] hover:bg-[var(--site-yours)]/90",
        )}
      >
        <Link href={`#${CONTACT_ID}`}>{t("hero.action")}</Link>
      </Button>
      {children}
    </Div>
  );
}
