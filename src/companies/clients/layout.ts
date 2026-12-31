import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

export const CLIENT_OVERVIEW_ALIAS = "client-overview" as const;

function tile(figure: string, watch = false): SenseBlock {
  return {
    id: figure,
    source: { tool: CLIENT_OVERVIEW_ALIAS, figure },
    display: "tile",
    width: 3,
    steps: watch ? [{ kind: "limit", when: "above", value: 0 }] : undefined,
  };
}

export const clientsDashboard: DashboardDefault = {
  dashboard: CLIENT_OVERVIEW_ALIAS,
  sources: [CLIENT_OVERVIEW_ALIAS],
  blocks: [
    tile("companies"),
    tile("taxFilingsDue", true),
    tile("documentsToBook", true),
    tile("periodsToClose", true),
    {
      id: "clients",
      source: { tool: CLIENT_OVERVIEW_ALIAS, figure: "clients" },
      display: "table",
      width: 12,
    },
  ],
};
