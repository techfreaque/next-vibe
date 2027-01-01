import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { EnquiryButton } from "./enquiry-draft";
import { BUTTON } from "./price-list";
import { Headline } from "./section";

/** The extra for teams that test their own systems. */
export function SecurityPack({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex flex-col gap-x-16 gap-y-6 border-t-2 border-foreground pt-6 lg:flex-row lg:items-start lg:justify-between">
      <Headline size="small" className="shrink-0">
        {t("security.title")}
      </Headline>
      <P className="max-w-2xl text-lg leading-relaxed text-pretty">
        {t("security.text")}
      </P>
      <EnquiryButton
        sentence={t("security.enquiry")}
        className={cn(BUTTON, "shrink-0 bg-card")}
      >
        {t("security.cta")}
      </EnquiryButton>
    </Div>
  );
}
