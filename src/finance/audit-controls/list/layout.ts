import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

export const AUDIT_CONTROLS_LIST_ALIAS = "audit-controls-list";

function block(figure: string, display: SenseBlock["display"]): SenseBlock {
  return {
    id: figure,
    source: { tool: AUDIT_CONTROLS_LIST_ALIAS, figure },
    display,
    width: display === "tile" ? 4 : 12,
  };
}

export const auditControlsDashboard: DashboardDefault = {
  dashboard: AUDIT_CONTROLS_LIST_ALIAS,
  sources: [AUDIT_CONTROLS_LIST_ALIAS],
  blocks: [
    block("profileStatus", "list"),
    block("openHigh", "tile"),
    block("openMedium", "tile"),
    block("openLow", "tile"),
  ],
};
