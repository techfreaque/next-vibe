import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { H3, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { Band, Headline } from "./section";

const ITEMS = ["server", "rights", "ask", "budgets", "models", "exit"] as const;

/** What the person who runs the servers wants to know. */
export function Control({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Band ground="muted">
      <Headline size="section">{t("control.title")}</Headline>
      <Div className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-y-12">
        {ITEMS.map((item) => (
          <Div key={item} className="border-t-2 border-foreground pt-4">
            <H3 className="text-2xl font-semibold tracking-tight">
              {t(`control.items.${item}.title`)}
            </H3>
            <P className="mt-2 text-lg leading-relaxed text-pretty text-muted-foreground">
              {t(`control.items.${item}.text`)}
            </P>
          </Div>
        ))}
      </Div>
      <P className="mt-10 text-base text-muted-foreground">
        {t("control.contract")}
      </P>
    </Band>
  );
}
