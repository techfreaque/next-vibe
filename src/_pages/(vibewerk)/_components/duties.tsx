import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { H3, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { site } from "../site";
import { DUTIES, type Duty } from "./duty-list";

/** What the law and the accountant ask for, and how far the product goes. */
export function Duties({
  locale,
  duties = DUTIES,
}: {
  locale: CountryLanguage;
  duties?: readonly Duty[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div>
      {duties.map((duty) => (
        <Div
          key={duty}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-8 gap-y-2 border-t border-border py-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,2fr)_minmax(0,7fr)]"
        >
          <H3 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {t(`duties.items.${duty}.title`)}
          </H3>
          <P className="text-lg font-semibold text-primary">
            {t(`duties.items.${duty}.state`)}
          </P>
          <P className="col-span-full text-lg leading-relaxed text-pretty lg:col-span-1">
            {t(`duties.items.${duty}.text`, site)}
          </P>
        </Div>
      ))}
    </Div>
  );
}
