import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ExternalLink } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { configScopedTranslation } from "@/env/i18n";

import { site } from "../site";

/** Name and address of the operator, from the one place that holds them. */
export function OperatorAddress({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = configScopedTranslation.scopedT(locale);
  return (
    <>
      <P>{t("group.responsiblePerson.name")}</P>
      <P>{t("group.address.street")}</P>
      <P>{t("group.address.city")}</P>
      <P>{t("group.address.country")}</P>
    </>
  );
}

/** From the config of the site, so that no environment can show another one. */
export function OperatorMail({
  className,
}: {
  className?: string;
}): JSX.Element {
  const { mail } = site;
  return (
    <ExternalLink
      href={`mailto:${mail}`}
      className={cn(
        "inline-flex min-h-11 items-center text-primary underline underline-offset-4",
        className,
      )}
    >
      {mail}
    </ExternalLink>
  );
}
