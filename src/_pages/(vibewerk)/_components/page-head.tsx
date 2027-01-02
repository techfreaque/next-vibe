import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { scopedTranslation } from "../i18n";
import { EveningProvider, HeadWords } from "./evening";
import { CONTACT_ID } from "./frame";
import { Band, BUTTON, Headline, Lead } from "./section";

/** The way to send a wish: the one button in the colour of the visitor. */
export const YELLOW_BUTTON = cn(
  BUTTON,
  "bg-[var(--site-yours)] text-[#191b1c] hover:bg-[var(--site-yours)]/90",
);

/** The head of every page: what it is about, one sentence, one button. */
export function PageHead({
  locale,
  name,
  title,
  size = "desk",
  text,
  children,
}: {
  locale: CountryLanguage;
  /** Stands above the headline, for example the app it is about. */
  name?: ReactNode;
  title: string;
  /** A long sentence needs the smaller one. */
  size?: "desk" | "page";
  text: string;
  /** What lies on the desk below. */
  children?: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <EveningProvider>
      <Band
        ground="petrol"
        className={cn(
          "pt-7 pb-9 md:pt-14 md:pb-16 xl:pt-11 2xl:pt-20 2xl:pb-24",
          // What the page shows starts on the first screen.
          !children && "xl:pb-14 2xl:pb-20",
        )}
      >
        <Div className="flex flex-col items-center text-center">
          {name && (
            <Div className="mb-4 flex items-center gap-4 text-xl font-semibold sm:text-2xl xl:mb-6">
              {name}
            </Div>
          )}
          <HeadWords locale={locale}>
            <Headline size={size} first>
              {title}
            </Headline>
            <Lead className="mt-4 max-w-[46rem] text-white/90 xl:mt-6 xl:text-2xl xl:leading-normal">
              {text}
            </Lead>
          </HeadWords>
          <Button asChild className={`${YELLOW_BUTTON} mt-5 xl:mt-7`}>
            <Link href={`#${CONTACT_ID}`}>{t("hero.action")}</Link>
          </Button>
        </Div>
        {children && <Div className="mt-7 xl:mt-10 2xl:mt-16">{children}</Div>}
      </Band>
    </EveningProvider>
  );
}
