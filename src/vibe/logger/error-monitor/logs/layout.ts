import type { DashboardDefault } from "../../../dataflow/dashboard/repository";
import type { SenseBlock } from "../../../dataflow/dashboard/schema";
import { OPERATIONS_FIGURES_ALIAS } from "../../figures/constants";
import { ERROR_LOGS_ALIAS } from "./constants";

const block = (figure: string, display: SenseBlock["display"]): SenseBlock => ({
  id: figure,
  source: { tool: OPERATIONS_FIGURES_ALIAS, figure },
  display,
  width: display === "tile" ? 4 : 12,
});

export const errorDashboard: DashboardDefault = {
  dashboard: ERROR_LOGS_ALIAS,
  sources: [OPERATIONS_FIGURES_ALIAS],
  blocks: [
    block("unresolvedInView", "tile"),
    block("occurrences", "tile"),
    block("newClasses", "tile"),
    block("affectedUsers", "tile"),
    block("affectedLeads", "tile"),
    block("trend", "stacked"),
    block("byEndpoint", "table"),
    block("unresolved", "tile"),
  ],
};
