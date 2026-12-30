import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

export const CASH_RESERVE_ALIAS = "cash-reserve" as const;

function block(figure: string, display: SenseBlock["display"]): SenseBlock {
  return {
    id: figure,
    source: { tool: CASH_RESERVE_ALIAS, figure },
    display,
    width: display === "tile" ? 4 : 12,
  };
}

export const cashReserveDashboard: DashboardDefault = {
  dashboard: CASH_RESERVE_ALIAS,
  sources: [CASH_RESERVE_ALIAS],
  blocks: [
    block("reserveStatus", "list"),
    block("cashFigure", "tile"),
    block("requiredFigure", "tile"),
    block("freeFigure", "tile"),
    block("costFigure", "tile"),
    block("paymentsFigure", "tile"),
    block("receivablesFigure", "tile"),
    block("lowestFigure", "tile"),
    block("heldFigure", "tile"),
    block("forecastDays", "table"),
    block("accountBalances", "table"),
  ],
};
