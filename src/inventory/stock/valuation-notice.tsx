"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import {
  type StockValuation,
  ValuationSkipReason,
  ValuationSkipReasonOptions,
} from "./valuation-enum";

/**
 * Shows whether a stock movement was booked to the ledger. A skipped booking
 * renders as a warning with the reason and a way into the chart of accounts.
 */
export function ValuationNotice({
  valuation,
}: {
  valuation: StockValuation | null | undefined;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  if (!valuation) {
    return null;
  }
  const { t } = scopedTranslation.scopedT(locale);
  if (valuation.posted) {
    return (
      <Span className="text-sm text-muted-foreground">
        {t("valuation.booked")}
      </Span>
    );
  }
  const reasonOption = ValuationSkipReasonOptions.find(
    (option) => option.value === valuation.reason,
  );
  const openChart = (): void => {
    void import("@/chart-of-accounts/account/list/definition").then(
      ({ default: list }) => navigation.push(list.GET, {}),
    );
  };
  if (valuation.reason === ValuationSkipReason.NO_VALUE) {
    return (
      <SectionGroup
        title={t("stockWrite.more")}
        subtitle={t("valuation.quantityOnly")}
        collapsible
        defaultOpen={false}
      >
        {interactive && (
          <Button type="button" variant="outline" onClick={openChart}>
            {t("valuation.openChart")}
          </Button>
        )}
      </SectionGroup>
    );
  }
  return (
    <Div className="flex flex-col gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4">
      <Div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 size-5 shrink-0 text-warning"
          aria-hidden="true"
        />
        <Div className="flex min-w-0 flex-col gap-1">
          <Span className="text-sm font-semibold">
            {t("valuation.notBooked")}
          </Span>
          {reasonOption && (
            <Span className="text-sm text-muted-foreground">
              {t(reasonOption.label)}
            </Span>
          )}
        </Div>
      </Div>
      {interactive && (
        <Div>
          <Button
            type="button"
            variant="outline"
            className="min-h-10"
            onClick={openChart}
          >
            {t("valuation.openChart")}
          </Button>
        </Div>
      )}
    </Div>
  );
}
