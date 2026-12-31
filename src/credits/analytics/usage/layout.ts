import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { CREDIT_FIGURES_ALIAS } from "../figures/constants";
import { CREDIT_MARGIN_REPORT_ALIAS } from "../margin/constants";
import { CREDIT_USAGE_REPORT_ALIAS } from "./constants";

const block = (
  figure: string,
  display: SenseBlock["display"] = "tile",
  width: SenseBlock["width"] = display === "tile" ? 3 : 12,
): SenseBlock => ({
  id: figure,
  source: { tool: CREDIT_FIGURES_ALIAS, figure },
  display,
  width,
});
/** A table with the columns everybody understands. */
const short = (figure: string, columns: string[]): SenseBlock => ({
  ...block(figure, "table"),
  id: `${figure}Short`,
  preview: 10,
  steps: [{ kind: "columns", ids: columns }],
});
const PEOPLE_BLOCK = short("topSpenders", [
  "spender",
  "topModel",
  "answers",
  "costUsd",
  "planValueUsd",
]);
const MODELS_BLOCK = short("byModel", [
  "name",
  "spenders",
  "costUsd",
  "planValueUsd",
]);
const DAYS_BLOCK = block("costByDay", "bar");
const CREDITS_BLOCK: SenseBlock = {
  ...block("creditsSpent", "tile", 6),
  more: true,
};
/** Limits count credits, so the report of one person shows them at the top. */
const PERSON_CREDITS_BLOCK = block("creditsSpent", "tile", 4);
const PERSON_BLOCKS: ReadonlyMap<SenseBlock, SenseBlock> = new Map([
  [DAYS_BLOCK, block("creditsByDay", "bar")],
  [
    MODELS_BLOCK,
    short("byModel", ["name", "credits", "costUsd", "planValueUsd"]),
  ],
]);

/** People without an account, who only come through the public website. */
const GUEST_FIGURES: ReadonlySet<string> = new Set([
  "guestShare",
  "spendByActor",
]);
/** One person has no list of people. */
const EVERYBODY_FIGURES: ReadonlySet<string> = new Set([
  ...GUEST_FIGURES,
  "activeSpenders",
  "topSpenders",
  PEOPLE_BLOCK.id,
]);

/** Who uses AI and what that costs, or what the credits brought in. */
export type CreditReport = "usage" | "margin";

const REPORTS: Record<CreditReport, DashboardDefault> = {
  // Cost by day, then who and which model. The rest stands behind "more".
  usage: {
    dashboard: CREDIT_USAGE_REPORT_ALIAS,
    sources: [CREDIT_FIGURES_ALIAS],
    blocks: [
      block("upstreamCostUsd", "tile", 4),
      block("planValueUsd", "tile", 4),
      block("activeSpenders", "tile", 4),
      PERSON_CREDITS_BLOCK,
      block("answers", "tile", 4),
      DAYS_BLOCK,
      PEOPLE_BLOCK,
      MODELS_BLOCK,
      CREDITS_BLOCK,
      { ...block("guestShare", "tile", 6), more: true },
      { ...block("spendByActor", "stacked"), more: true },
      { ...short("byProvider", ["name", "spenders", "costUsd"]), more: true },
      { ...short("byFeature", ["name", "spenders", "costUsd"]), more: true },
    ],
  },
  margin: {
    dashboard: CREDIT_MARGIN_REPORT_ALIAS,
    sources: [CREDIT_FIGURES_ALIAS],
    blocks: [
      block("spendUsd"),
      block("upstreamCostUsd"),
      block("marginUsd"),
      block("marginPct"),
      block("paidShare"),
      block("freeShare"),
      block("freeCostUsd"),
      block("costedSpendUsd"),
      block("costVsSpend", "line"),
      block("spendByFunding", "stacked"),
      { ...block("topSpenders", "table"), preview: 10 },
      { ...block("byModel", "table"), preview: 10 },
      { ...block("byProvider", "table"), preview: 10 },
      { ...block("byFeature", "table"), preview: 10 },
    ],
  },
};

export function creditReportDashboard(
  report: CreditReport,
  {
    websiteOn,
    person = false,
    subscriptionUsed = false,
  }: {
    websiteOn: boolean;
    /** Runs on a subscription of the owner fall into the period. */
    subscriptionUsed?: boolean;
    /** Only what one person used. */
    person?: boolean;
  },
): DashboardDefault {
  const shipped = REPORTS[report];
  return {
    ...shipped,
    blocks: shipped.blocks
      .filter(
        (entry) =>
          entry !== (person ? CREDITS_BLOCK : PERSON_CREDITS_BLOCK) &&
          (websiteOn || !GUEST_FIGURES.has(entry.id)) &&
          (subscriptionUsed || entry.id !== "planValueUsd") &&
          !(person && EVERYBODY_FIGURES.has(entry.id)),
      )
      .map((entry) => (person ? (PERSON_BLOCKS.get(entry) ?? entry) : entry))
      // Four tiles share the row that three fill otherwise.
      .map((entry) =>
        subscriptionUsed && entry.display === "tile" && !entry.more
          ? { ...entry, width: 3 }
          : entry,
      ),
  };
}
