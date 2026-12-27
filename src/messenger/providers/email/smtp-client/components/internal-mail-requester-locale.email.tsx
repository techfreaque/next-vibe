import { Text } from "@react-email/text";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatLocaleDisplayName } from "next-vibe/core/i18n/core/display-names";
import type { ReactElement } from "react";

import { scopedTranslation } from "@/contact/i18n";

export function InternalMailRequesterLocale({
  requesterLocale,
  locale,
}: {
  requesterLocale: string;
  locale: CountryLanguage;
}): ReactElement {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Text>
      <strong>{t("email.admin_notification.locale")}</strong>{" "}
      {formatLocaleDisplayName(requesterLocale, locale)}
    </Text>
  );
}
