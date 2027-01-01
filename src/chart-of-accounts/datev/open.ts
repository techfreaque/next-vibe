"use client";

import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";
import {
  countryCharts,
  DATEV_CHARTS,
  getCountryProfile,
} from "@/tax/compliance/profiles";

/**
 * Opens the handover to the tax adviser. Undefined where advisers do not work
 * with DATEV, so that other countries never see the button.
 */
export function useDatevHandover(
  companyId?: string,
): ((range?: { from?: string; to?: string }) => void) | undefined {
  const navigation = useWidgetNavigation();
  const workspace = useWorkspaceCompany();
  const toolCompanyId = useToolCompanyId();
  const chosen = companyId ?? toolCompanyId;
  const company = chosen
    ? workspace?.companies.find(({ id }) => id === chosen)
    : workspace?.active;
  const charts = countryCharts(getCountryProfile(company?.country));
  if (!company || !DATEV_CHARTS.some((chart) => charts.includes(chart))) {
    return undefined;
  }
  return ({ from, to } = {}) => {
    void import("./definition").then((module) =>
      navigation.push(module.default.GET, {
        data: {
          companyId: company.id,
          // Without a whole period the screen starts with the last month.
          ...(from && to ? { dateFrom: from, dateTo: to } : {}),
        },
      }),
    );
  };
}
