import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { Ol } from "next-vibe/ui/components/ol";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { EnquiryForm } from "./enquiry-form";
import { CONTACT_ID } from "./frame";
import { OperatorMail } from "./operator";
import { Band, Headline, Lead } from "./section";

const STEPS = ["first", "second", "third"] as const;

/**
 * The end of every public page: say what you need, a person answers. Below the
 * apps it is the free place for what is missing, in the colour that stands for it.
 */
export function EnquirySection({
  locale,
  missing = false,
}: {
  locale: CountryLanguage;
  missing?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const accent = missing ? "text-current" : "text-primary";
  return (
    <Band
      ground={missing ? "yours" : "muted"}
      className="grid gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
    >
      <Div>
        <Headline size="section">
          {t(missing ? "wish.title" : "contact.title")}
        </Headline>
        <Lead className="mt-5">{t("contact.text")}</Lead>
        <Ol className="my-5 ml-0 flex list-none flex-col gap-2 text-base sm:gap-3 sm:text-lg">
          {STEPS.map((step, index) => (
            <Li key={step} className="grid grid-cols-[2rem_1fr]">
              <Span className={cn("font-bold tabular-nums", accent)}>
                {index + 1}
              </Span>
              <Span>{t(`contact.steps.${step}`)}</Span>
            </Li>
          ))}
        </Ol>
        <P className="text-base">{t("contact.direct")}</P>
        <OperatorMail className={accent} />
      </Div>
      <Div
        id={CONTACT_ID}
        className="scroll-mt-20 lg:scroll-mt-36 lg:self-start xl:scroll-mt-44 rounded-2xl bg-card p-5 text-foreground sm:p-8"
      >
        <EnquiryForm locale={locale} />
      </Div>
    </Band>
  );
}
