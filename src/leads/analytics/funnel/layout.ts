import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { FUNNEL_FIGURES_ALIAS } from "../figures/constants";
import { FUNNEL_REPORT_ALIAS } from "./constants";

function block(
  figure: string,
  display: SenseBlock["display"],
  width: SenseBlock["width"],
): SenseBlock {
  return {
    id: figure,
    source: { tool: FUNNEL_FIGURES_ALIAS, figure },
    display,
    width,
  };
}

export const funnelDashboard: DashboardDefault = {
  dashboard: FUNNEL_REPORT_ALIAS,
  sources: [FUNNEL_FIGURES_ALIAS],
  blocks: [
    block("funnelHumanLeads", "tile", 3),
    block("funnelSignupRate", "tile", 3),
    block("funnelPayRate", "tile", 3),
    block("funnelOverallRate", "tile", 3),
    block("leadFunnel", "funnel", 6),
    block("funnelTrend", "line", 6),
    block("funnelSegments", "table", 12),
    block("funnelSignupStarted", "tile", 3),
    block("funnelConfirmRate", "tile", 3),
    block("funnelSignupBounced", "tile", 3),
    block("funnelSignupExpired", "tile", 3),
    block("signupFunnel", "funnel", 6),
    block("funnelSignupSegments", "table", 6),
    block("funnelCreditWallGuests", "tile", 4),
    block("funnelCreditWallAccounts", "tile", 4),
    block("funnelConsentDeclined", "tile", 4),
    block("funnelWallSegments", "table", 12),
  ],
};
