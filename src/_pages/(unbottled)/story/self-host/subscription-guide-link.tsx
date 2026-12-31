import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import { CardLink } from "../_shared/marketing";
import { scopedTranslation } from "./i18n";
import { AI_SUBSCRIPTION_GUIDE_PATH } from "./subscription-path";

export function SubscriptionGuideLink({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <CardLink
      href={`/${locale}${AI_SUBSCRIPTION_GUIDE_PATH}`}
      label={t("subscriptionGuide.meta.title")}
    />
  );
}
