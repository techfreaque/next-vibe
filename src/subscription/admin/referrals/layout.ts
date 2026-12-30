import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { SUBSCRIPTION_ADMIN_REFERRALS_ALIAS } from "./constants";

export const referralSummaryFigures = [
  "totalCodes",
  "totalSignups",
  "totalEarned",
  "totalPaidOut",
  "pendingPayouts",
] as const;

export const subscriptionReferralsDashboard: DashboardDefault = {
  dashboard: SUBSCRIPTION_ADMIN_REFERRALS_ALIAS,
  sources: [SUBSCRIPTION_ADMIN_REFERRALS_ALIAS],
  blocks: referralSummaryFigures.map((figure) => ({
    id: figure,
    source: { tool: SUBSCRIPTION_ADMIN_REFERRALS_ALIAS, figure },
    display: "tile",
    width: 3,
  })),
};
