import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { INVENTORY_FIGURES_ALIAS } from "../figures/constants";

export const DIGITAL_STOCK_ALIAS = "inventory-digital-stock";
export const DIGITAL_PRODUCT_PAGE_SIZE = 1000;

export function digitalProductPage(total: number, page: number): number {
  return Math.min(
    page,
    Math.max(1, Math.ceil(total / DIGITAL_PRODUCT_PAGE_SIZE)),
  );
}

export const digitalStockDashboard: DashboardDefault = {
  dashboard: DIGITAL_STOCK_ALIAS,
  sources: [INVENTORY_FIGURES_ALIAS],
  blocks: [
    ...["prepaidValue", "prepaidLedger", "prepaidDifference", "prepaidLow"].map(
      (figure) => ({
        id: figure,
        source: { tool: INVENTORY_FIGURES_ALIAS, figure },
        width: 3 as const,
        display: "tile" as const,
      }),
    ),
    ...["prepaidBalances", "prepaidMovements", "digitalProducts"].map(
      (figure) => ({
        id: figure,
        source: { tool: INVENTORY_FIGURES_ALIAS, figure },
        width: 12 as const,
        display: "table" as const,
      }),
    ),
  ],
};
