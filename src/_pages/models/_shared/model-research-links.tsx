import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import { scopedTranslation as apiDocsTranslation } from "@/v1/reference/i18n";

import { CardLink } from "../../story/_shared/marketing";
import { scopedTranslation } from "next-vibe/agent/models/public-catalog/i18n";

export function ModelPricingLink({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <CardLink
      href={`/${locale}/subscription/overview`}
      label={t("researchLinks.pricing")}
    />
  );
}

export function ModelApiDocsLink({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = apiDocsTranslation.scopedT(locale);
  return <CardLink href={`/${locale}/docs/api`} label={t("hero.badge")} />;
}

export function ModelTaskGuideLink({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <CardLink
      href={`/${locale}/models/guide`}
      label={t("researchLinks.guide")}
    />
  );
}
