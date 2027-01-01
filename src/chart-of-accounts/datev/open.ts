"use client";

import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";

import { countryCharts, DATEV_CHARTS } from "@/tax/compliance/profiles";
import { useCompanyProfile } from "@/tax/compliance/use-profile";

/**
 * Opens the handover to the tax adviser. Undefined where advisers do not work
 * with DATEV, so that other countries never see the button.
 */
export function useDatevHandover(
  companyId?: string,
): ((range?: { from?: string; to?: string }) => void) | undefined {
  const navigation = useWidgetNavigation();
  const company = useCompanyProfile(companyId);
  if (!company) {
    return undefined;
  }
  const charts = countryCharts(company.profile);
  if (!DATEV_CHARTS.some((chart) => charts.includes(chart))) {
    return undefined;
  }
  return ({ from, to } = {}) => {
    void import("./definition").then((module) =>
      navigation.push(module.default.GET, {
        data: {
          companyId: company.companyId,
          // Without a whole period the screen starts with the last month.
          ...(from && to ? { dateFrom: from, dateTo: to } : {}),
        },
      }),
    );
  };
}
