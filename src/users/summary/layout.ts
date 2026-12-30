import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const USERS_SUMMARY_ALIAS = "users-admin-summary" as const;

export const usersSummaryDashboard: DashboardDefault = {
  dashboard: USERS_SUMMARY_ALIAS,
  sources: [USERS_SUMMARY_ALIAS],
  blocks: [
    ...["accounts", "signups", "verified", "unverified"].map((figure) => ({
      id: figure,
      source: { tool: USERS_SUMMARY_ALIAS, figure },
      display: "tile" as const,
      width: 3 as const,
    })),
    {
      id: "pendingVerification",
      source: { tool: USERS_SUMMARY_ALIAS, figure: "pendingVerification" },
      display: "alert",
      width: 12,
      steps: [{ kind: "limit", when: "above", value: 0 }],
    },
  ],
};
