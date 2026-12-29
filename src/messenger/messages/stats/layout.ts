import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { MAIL_FIGURES_ALIAS } from "../figures/constants";
import { EMAIL_STATS_ALIAS } from "./constants";

const block = (
  figure: string,
  display: SenseBlock["display"] = "tile",
): SenseBlock => ({
  id: figure,
  source: { tool: MAIL_FIGURES_ALIAS, figure },
  display,
  width: display === "tile" ? 3 : 6,
});

export const emailStatsDashboard: DashboardDefault = {
  dashboard: EMAIL_STATS_ALIAS,
  sources: [MAIL_FIGURES_ALIAS],
  blocks: [
    block("total"),
    block("sent"),
    block("delivered"),
    block("opened"),
    block("clicked"),
    block("bounced"),
    block("failed"),
    block("errors"),
    block("deliveryRate"),
    block("openRate"),
    block("clickRate"),
    block("bounceRate"),
    block("failureRate"),
    block("byStatus", "table"),
    block("byType", "table"),
    block("averageRetryCount"),
    block("averageDeliveryTime"),
  ],
};
