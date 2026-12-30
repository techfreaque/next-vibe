import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { FINANCE_STATUS_ALIAS } from "../constants";

export const financeStatusDashboard: DashboardDefault = {
  dashboard: FINANCE_STATUS_ALIAS,
  sources: [FINANCE_STATUS_ALIAS],
  blocks: [
    ...[
      "financeEarned",
      "financeCost",
      "financeMargin",
      "financeMarginRate",
      "financePaidRate",
    ].map((figure) => ({
      id: figure,
      source: { tool: FINANCE_STATUS_ALIAS, figure },
      display: "tile" as const,
      width: 4 as const,
    })),
    ...(
      [
        ["financeDaily", "table"],
        ["financeIngest", "list"],
        ["financeProviders", "list"],
        ["financeQuotas", "list"],
        ["financeRevenue", "list"],
        ["financeAlerts", "list"],
        ["financeThresholds", "table"],
      ] as const
    ).map(([figure, display]) => ({
      id: figure,
      source: { tool: FINANCE_STATUS_ALIAS, figure },
      display,
      width: 12 as const,
    })),
  ],
};
