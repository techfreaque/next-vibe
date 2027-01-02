import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { EnquiryForm } from "./enquiry-form";
import { CONTACT_ID } from "./frame";
import { Band, Headline, Lead } from "./section";

/** The end of every public page: the yellow note again, large, to write on. */
export function EnquirySection({
  locale,
  about = "desk",
}: {
  locale: CountryLanguage;
  /** What the page was about, so that its last question fits. */
  about?: "desk" | "prices" | "technology";
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Band id={CONTACT_ID} ground="petrol" className="max-sm:px-3 xl:py-24">
      <Div className="mx-auto max-w-[62rem] rounded-sm bg-[var(--site-yours)] px-5 py-8 text-[#191b1c] shadow-[0_1px_2px_rgb(0_0_0/0.25),0_30px_60px_-20px_rgb(0_0_0/0.6)] sm:px-12 sm:py-14 lg:-rotate-1 xl:px-20 xl:py-16">
        <Headline size="page" className="max-sm:text-4xl">
          {t(`contact.about.${about}.title`)}
        </Headline>
        <Lead className="mt-3 mb-6 max-w-[44rem] sm:mt-5 sm:mb-10">
          {t(`contact.about.${about}.text`)}
        </Lead>
        <EnquiryForm locale={locale} />
      </Div>
    </Band>
  );
}
