import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { CRM_PIPELINE_FIGURES_ALIAS } from "../../figures/constants";
import type { CrmPipelineFiguresResponseOutput } from "../../figures/definition";
import { CRM_WEBSITE_FIGURES } from "../../figures/website-figures";
import { CRM_PIPELINE_DASHBOARD_ALIAS } from "./constants";

function block(
  figure: keyof CrmPipelineFiguresResponseOutput,
  width: SenseBlock["width"],
  display: SenseBlock["display"] = "tile",
): SenseBlock {
  return {
    id: figure,
    source: { tool: CRM_PIPELINE_FIGURES_ALIAS, figure },
    display,
    width,
  };
}

export function crmPipelineDashboard(website: boolean): DashboardDefault {
  return {
    dashboard: CRM_PIPELINE_DASHBOARD_ALIAS,
    sources: [CRM_PIPELINE_FIGURES_ALIAS],
    blocks: [
      block("openRevenue", 6),
      block("openWeighted", 6),
      block("todayCalls", 12, "table"),
      block("openCount", 4),
      ...(website
        ? CRM_WEBSITE_FIGURES.map((figure) =>
            block(figure, figure === "websiteRevenue" ? 12 : 3),
          )
        : []),
      block("byStage", 12, "table"),
      block("wonCount", 3),
      block("lostCount", 3),
      block("winRate", 3),
      block("avgDaysToWin", 3),
      block("byOwner", 12, "table"),
    ],
  };
}
