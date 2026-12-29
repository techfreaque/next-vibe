import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { FUNNEL_FIGURES_ALIAS } from "../figures/constants";
import { LANDING_PAGES_REPORT_ALIAS } from "./constants";

const block = (figure: string, display: SenseBlock["display"]): SenseBlock => ({
  id: figure,
  source: { tool: FUNNEL_FIGURES_ALIAS, figure },
  display,
  width: display === "tile" ? 3 : 12,
});

export const landingPagesDashboard: DashboardDefault = {
  dashboard: LANDING_PAGES_REPORT_ALIAS,
  sources: [FUNNEL_FIGURES_ALIAS],
  blocks: [
    block("landingSignups", "tile"),
    block("landingPaidSignups", "tile"),
    block("landingFirstPurchases", "tile"),
    {
      ...block("landingCoverage", "tile"),
      steps: [{ kind: "limit", when: "below", value: 0.5 }],
    },
    block("landingPages", "table"),
  ],
};
