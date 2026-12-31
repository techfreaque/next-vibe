import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { countFigure, moneyFigure } from "next-vibe/dataflow/dashboard/figures";

import type { CurrencyReconciliation } from "../calculator";
import { scopedTranslation } from "../i18n";
import type { AssetTaxPlanListResponse } from "./definition";
import { ASSET_TAX_PLAN_ALIAS, type TAX_PLAN_FIGURES } from "./layout";

export function taxPlanFigures(
  {
    reconciliationSummary: { byCurrency, totalAssets, configuredAssets },
    scopeCompanyId: companyId,
    resolvedFiscalYear: fiscalYear,
    currency,
  }: AssetTaxPlanListResponse,
  locale: CountryLanguage,
): Pick<AssetTaxPlanListResponse, (typeof TAX_PLAN_FIGURES)[number]> {
  const { t } = scopedTranslation.scopedT(locale);
  const extras = {
    range: {
      from: new Date(Date.UTC(fiscalYear, 0, 1)),
      to: new Date(Date.UTC(fiscalYear + 1, 0, 1)),
    },
    link: {
      tool: ASSET_TAX_PLAN_ALIAS,
      label: t("list.title"),
      data: { companyId, fiscalYear },
    },
  };
  const money = (
    key: Exclude<keyof CurrencyReconciliation, "currency">,
  ): AssetTaxPlanListResponse["taxPlanBook"] =>
    moneyFigure(
      byCurrency.map((row) => ({
        currency: row.currency,
        amount: row[key] / 100,
      })),
      currency,
      extras,
    );
  return {
    taxPlanBook: money("bookDepreciationCents"),
    taxPlanTax: money("taxDepreciationCents"),
    taxPlanDifference: money("bookMinusTaxDeltaCents"),
    taxPlanConfigured: countFigure(configuredAssets, {
      ...extras,
      note: t("list.metrics.allAssets", { count: totalAssets }),
    }),
  };
}
