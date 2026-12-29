"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "./i18n";

/** The amounts of a leasing contract for the annual accounts. A draft for the accountant. */
export function LeaseSummary({
  summary,
  currency,
}: {
  summary: {
    presentValue: string;
    initialRouAsset: string;
    monthlyRouAmortization: string;
    totalInterestUnwinding: string;
  };
  currency: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex flex-col gap-3">
      <ResultBanner
        variant="warning"
        title={t("list.leaseSectionTitle")}
        message={t("list.leaseDraftNotice")}
      />
      <DetailGrid>
        <DetailField
          label={t("fields.presentValue")}
          value={formatMoney(summary.presentValue, currency, locale)}
        />
        <DetailField
          label={t("fields.initialRouAsset")}
          value={formatMoney(summary.initialRouAsset, currency, locale)}
        />
        <DetailField
          label={t("fields.monthlyRouAmortization")}
          value={formatMoney(summary.monthlyRouAmortization, currency, locale)}
        />
        <DetailField
          label={t("fields.totalInterestUnwinding")}
          value={formatMoney(summary.totalInterestUnwinding, currency, locale)}
        />
      </DetailGrid>
    </Div>
  );
}
