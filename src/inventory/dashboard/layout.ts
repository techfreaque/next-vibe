import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { PURCHASING_FIGURES_ALIAS } from "@/purchasing/figures/constants";

import { INVENTORY_FIGURES_ALIAS } from "../figures/constants";
import { INVENTORY_DASHBOARD_ALIAS } from "./constants";

const inventory = (figure: string): { tool: string; figure: string } => ({
  tool: INVENTORY_FIGURES_ALIAS,
  figure,
});
const anyWaiting = { kind: "limit", when: "above", value: 0 } as const;

/** The inventory overview until somebody changes it. Purchasing figures can
 * be added. */
export const inventoryDashboard: DashboardDefault = {
  dashboard: INVENTORY_DASHBOARD_ALIAS,
  sources: [INVENTORY_FIGURES_ALIAS, PURCHASING_FIGURES_ALIAS],
  blocks: [
    {
      id: "in-stock",
      source: inventory("productsInStock"),
      display: "tile",
      width: 3,
    },
    {
      id: "out-of-stock",
      source: inventory("productsOutOfStock"),
      display: "tile",
      width: 3,
      steps: [anyWaiting],
    },
    {
      id: "low-stock",
      source: inventory("productsLowOnStock"),
      display: "tile",
      width: 3,
      steps: [anyWaiting],
    },
    {
      id: "transfers",
      source: inventory("transfersInTransit"),
      display: "tile",
      width: 3,
    },
    {
      id: "watch",
      source: inventory("stockToWatch"),
      display: "table",
      width: 12,
    },
  ],
};
