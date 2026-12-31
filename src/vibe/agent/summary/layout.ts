import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

export const AI_SUMMARY_ALIAS = "ai-admin-summary";
/** Usage and cost come from the figures of the credit ledger. */
const USAGE_FIGURES = "credit-figures";

const block = (
  tool: string,
  figure: string,
  display: SenseBlock["display"] = "tile",
): SenseBlock => ({
  id: figure,
  source: { tool, figure },
  display,
  width: display === "tile" ? 3 : 12,
});

/** The top of a table; the usage report shows all of it. */
const top = (figure: string, columns: string[]): SenseBlock => ({
  ...block(USAGE_FIGURES, figure, "table"),
  steps: [
    { kind: "top", count: 5 },
    { kind: "columns", ids: columns },
  ],
});

/** Public chats and community skills exist only on a public website. */
const WEBSITE_FIGURES: ReadonlySet<string> = new Set(["moderation", "skills"]);

export function aiSummaryDashboard(websiteOn: boolean): DashboardDefault {
  return {
    ...fullDashboard,
    blocks: fullDashboard.blocks.filter(
      ({ id }) => websiteOn || !WEBSITE_FIGURES.has(id),
    ),
  };
}

const fullDashboard: DashboardDefault = {
  dashboard: AI_SUMMARY_ALIAS,
  sources: [AI_SUMMARY_ALIAS, USAGE_FIGURES],
  blocks: [
    block(AI_SUMMARY_ALIAS, "attention", "list"),
    block(USAGE_FIGURES, "creditsSpent"),
    block(USAGE_FIGURES, "upstreamCostUsd"),
    block(USAGE_FIGURES, "activeSpenders"),
    block(AI_SUMMARY_ALIAS, "failedAnswers"),
    block(AI_SUMMARY_ALIAS, "moderation", "list"),
    ...["conversations", "models", "providers", "skills"].map((figure) =>
      block(AI_SUMMARY_ALIAS, figure),
    ),
    top("byModel", ["name", "spenders", "costUsd"]),
    top("topSpenders", ["spender", "topModel", "answers", "costUsd"]),
  ],
};
