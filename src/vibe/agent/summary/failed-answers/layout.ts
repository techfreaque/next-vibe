import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { FAILED_ANSWERS_ALIAS } from "./constants";

const table = (figure: "reasons" | "byModel" | "answers") =>
  ({
    id: figure,
    source: { tool: FAILED_ANSWERS_ALIAS, figure },
    display: "table",
    width: 12,
  }) as const;

/**
 * What failed and what to do. The answers one by one come first where somebody
 * opened one reason, else they stand behind it, with the same by model.
 */
export function failedAnswersDashboard(oneReason: boolean): DashboardDefault {
  return {
    dashboard: FAILED_ANSWERS_ALIAS,
    sources: [FAILED_ANSWERS_ALIAS],
    blocks: [
      table("reasons"),
      { ...table("answers"), ...(oneReason ? {} : { more: true }) },
      ...(oneReason ? [] : [{ ...table("byModel"), more: true }]),
    ],
  };
}
