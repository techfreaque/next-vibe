import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { FAILED_ANSWERS_ALIAS } from "./constants";

const table = (figure: "reasons" | "byModel" | "answers") =>
  ({
    id: figure,
    source: { tool: FAILED_ANSWERS_ALIAS, figure },
    display: "table",
    width: 12,
  }) as const;

/** What failed and what to do, then the same by model and one by one. */
export const failedAnswersDashboard: DashboardDefault = {
  dashboard: FAILED_ANSWERS_ALIAS,
  sources: [FAILED_ANSWERS_ALIAS],
  blocks: [
    table("reasons"),
    { ...table("byModel"), more: true },
    { ...table("answers"), more: true },
  ],
};
