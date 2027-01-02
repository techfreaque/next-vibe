import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { scopedTranslation } from "../i18n";
import { formatPrice, prices, PRICES_PATH } from "../offer";
import { Headline, Lead } from "./section";

const EXIT = ["server", "word", "source"] as const;

/** One number, what comes on top, and why nobody gets stuck with us. */
export function Cost({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex flex-col items-center text-center">
      <BigAmount className="text-primary">
        {formatPrice(locale, prices.ourServerMonthly)}
      </BigAmount>
      <Headline size="page" className="mt-5 max-sm:text-4xl xl:mt-9">
        {t("cost.amount")}
      </Headline>
      <Lead className="mt-4 max-w-[52rem] xl:mt-7 xl:text-2xl xl:leading-normal">
        {t("cost.text", { setup: formatPrice(locale, prices.setup) })}
      </Lead>
      <Link
        href={`/${locale}/${PRICES_PATH}`}
        className="mt-4 inline-flex min-h-12 items-center text-lg font-semibold text-primary underline underline-offset-4 xl:text-xl"
      >
        {t("cost.all")}
      </Link>
      <Div className="mt-8 grid w-full gap-x-14 gap-y-5 md:grid-cols-3 xl:mt-20">
        {EXIT.map((reason) => (
          <Div key={reason}>
            <Headline size="small">{t(`cost.exit.${reason}.title`)}</Headline>
            <P className="mx-auto mt-1 max-sm:text-base sm:mt-2 max-w-[28rem] text-lg leading-relaxed text-pretty xl:mt-3 xl:text-xl xl:leading-relaxed">
              {t(`cost.exit.${reason}.text`)}
            </P>
          </Div>
        ))}
      </Div>
    </Div>
  );
}

/** The one number, as large as the page allows. */
export function BigAmount({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <P
      className={cn(
        "text-[7.5rem] leading-[0.85] font-bold tracking-[-0.05em] tabular-nums sm:text-[11rem] xl:text-[17rem] [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]",
        className,
      )}
    >
      {children}
    </P>
  );
}
