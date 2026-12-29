"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";

/** Says why nothing is written although a recurring invoice is active. */
export function CompanyOffNotice({
  companyId,
}: {
  companyId: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  return (
    <ResultBanner
      variant="warning"
      title={t("recurring.companyOff")}
      message={t("recurring.companyOffHint")}
    >
      {interactive && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void import("@/payment/company-settings/definition").then(
              (settings) => push(settings.default.GET, { data: { companyId } }),
            );
          }}
        >
          {t("recurring.openSettings")}
        </Button>
      )}
    </ResultBanner>
  );
}
