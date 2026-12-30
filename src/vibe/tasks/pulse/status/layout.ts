import type { DashboardDefault } from "../../../dataflow/dashboard/repository";
import { TASK_FIGURES_ALIAS } from "../../cron/figures/constants";
import { PULSE_STATUS_ALIAS } from "./constants";

export const PULSE_FIGURES = [
  "pulseExecutions",
  "pulseSuccessRate",
  "pulseState",
  "pulseLastRun",
] as const;

export const pulseStatusDashboard: DashboardDefault = {
  dashboard: PULSE_STATUS_ALIAS,
  sources: [TASK_FIGURES_ALIAS],
  blocks: PULSE_FIGURES.map((figure) => ({
    id: figure,
    source: { tool: TASK_FIGURES_ALIAS, figure },
    display:
      figure === "pulseLastRun"
        ? "table"
        : figure === "pulseState"
          ? "list"
          : "tile",
    width: 6,
  })),
};
