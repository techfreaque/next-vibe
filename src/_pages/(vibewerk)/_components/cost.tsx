import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { scopedTranslation } from "../i18n";
import { formatPrice, prices, PRICES_PATH } from "../offer";
import type { AiMonth } from "./ai-month.server";
import { Folded, FoldedList } from "./folded";
import { Headline, Lead } from "./section";

const EXIT = ["server", "word", "source"] as const;

/** One number, what comes on top, and why nobody gets stuck with us. */
export function Cost({
  locale,
  aiMonth,
}: {
  locale: CountryLanguage;
  aiMonth: AiMonth;
}): JSX.Element {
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
        {t("cost.text", {
          ...aiMonth,
          setup: formatPrice(locale, prices.setup),
        })}
      </Lead>
      <Link
        href={`/${locale}/${PRICES_PATH}`}
        className="mt-4 inline-flex min-h-12 items-center text-lg font-semibold text-primary underline underline-offset-4 xl:text-xl"
      >
        {t("cost.all")}
      </Link>
      <FoldedList className="mt-5 w-full bg-muted md:mt-8 md:grid-cols-3 md:gap-x-14 md:bg-transparent md:text-center xl:mt-20">
        {EXIT.map((reason) => (
          <Folded
            key={reason}
            title={t(`cost.exit.${reason}.title`)}
            className="md:px-0 md:[&>summary]:justify-center md:[&_p]:mx-auto md:[&_p]:max-w-[28rem] xl:[&_p]:text-xl xl:[&_p]:leading-relaxed"
          >
            {t(`cost.exit.${reason}.text`)}
          </Folded>
        ))}
      </FoldedList>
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
        "text-[7.5rem] leading-[0.85] font-bold tracking-[-0.05em] sm:text-[11rem] xl:text-[17rem] [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]",
        className,
      )}
    >
      {children}
    </P>
  );
}
