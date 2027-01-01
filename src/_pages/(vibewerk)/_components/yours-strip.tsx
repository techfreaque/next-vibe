import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation as appsTranslation } from "../apps/i18n";
import { scopedTranslation } from "../i18n";
import { CONTACT_ID, CONTAINER } from "./frame";
import { BUTTON } from "./price-list";
import { Headline, Lead } from "./section";

/** The free place as wide as the page: below lists and app pages. */
export function YoursStrip({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  return (
    <Section className="bg-[var(--site-yours)] text-[#191b1c]">
      <Div
        className={cn(
          CONTAINER,
          "flex flex-col gap-x-16 gap-y-7 py-14 lg:flex-row lg:items-center lg:justify-between xl:py-20",
        )}
      >
        <Div>
          <Headline size="section">{appsT("yours.title")}</Headline>
          <Lead className="mt-3">{appsT("yours.text")}</Lead>
        </Div>
        <Button
          asChild
          className={cn(
            BUTTON,
            "shrink-0 bg-[#191b1c] text-white hover:bg-[#191b1c]/90",
          )}
        >
          <Link href={`#${CONTACT_ID}`}>{t("nav.contact")}</Link>
        </Button>
      </Div>
    </Section>
  );
}
