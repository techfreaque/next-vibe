import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const PROVIDER_USAGE_ALIAS = "agent-usage";

export const providerUsageDashboard: DashboardDefault = {
  dashboard: PROVIDER_USAGE_ALIAS,
  sources: [PROVIDER_USAGE_ALIAS],
  blocks: [
    {
      id: "recommendations",
      source: { tool: PROVIDER_USAGE_ALIAS, figure: "recommendations" },
      display: "list",
      width: 12,
    },
    ...["weeklyQuotas", "fiveHourQuotas", "policies"].map((figure) => ({
      id: figure,
      source: { tool: PROVIDER_USAGE_ALIAS, figure },
      display: "table" as const,
      width: 12 as const,
    })),
  ],
};
