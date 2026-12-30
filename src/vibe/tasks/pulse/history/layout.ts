import type { DashboardDefault } from "../../../dataflow/dashboard/repository";
import { PULSE_HISTORY_ALIAS } from "./constants";

export const pulseHistoryDashboard: DashboardDefault = {
  dashboard: PULSE_HISTORY_ALIAS,
  sources: [PULSE_HISTORY_ALIAS],
  blocks: [
    "historyTotal",
    "historySuccessful",
    "historyFailed",
    "historySuccessRate",
    "historyAverageDuration",
  ].map((figure) => ({
    id: figure,
    source: { tool: PULSE_HISTORY_ALIAS, figure },
    display: "tile",
    width: 3,
  })),
};
