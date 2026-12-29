import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { INVENTORY_FIGURES_ALIAS } from "@/inventory/figures/constants";

import { POS_FIGURES_ALIAS } from "../figures/constants";
import { POS_DASHBOARD_ALIAS } from "./constants";

const pos = (figure: string): { tool: string; figure: string } => ({
  tool: POS_FIGURES_ALIAS,
  figure,
});

/** The till overview until somebody changes it. Inventory figures can be
 * added. */
export const posDashboard: DashboardDefault = {
  dashboard: POS_DASHBOARD_ALIAS,
  sources: [POS_FIGURES_ALIAS, INVENTORY_FIGURES_ALIAS],
  blocks: [
    { id: "tills", source: pos("tills"), display: "table", width: 12 },
    {
      id: "gross",
      source: pos("grossSales"),
      display: "tile",
      width: 3,
      period: "today",
    },
    { id: "open", source: pos("openTills"), display: "tile", width: 3 },
    {
      id: "net",
      source: pos("netSales"),
      display: "tile",
      width: 3,
      period: "today",
    },
    {
      id: "refunds",
      source: pos("refunds"),
      display: "tile",
      width: 3,
      period: "today",
    },
  ],
};
