import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { CREDIT_FIGURES_ALIAS } from "../figures/constants";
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
const more = (...args: Parameters<typeof block>): SenseBlock => ({
  ...block(...args),
  more: true,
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
]);
const MODELS_BLOCK = short("byModel", ["name", "spenders", "costUsd"]);
const DAYS_BLOCK = block("costByDay", "bar");
/** Limits count credits, so the report of one person shows them. */
const PERSON_BLOCKS: ReadonlyMap<SenseBlock, SenseBlock> = new Map([
  [DAYS_BLOCK, block("creditsByDay", "bar")],
  [MODELS_BLOCK, short("byModel", ["name", "credits", "costUsd"])],
]);

/** Prices, margins and what people bought: nothing to see where nobody buys. */
const SALES_FIGURES: ReadonlySet<string> = new Set([
  "paidShare",
  "spendUsd",
  "marginUsd",
  "marginPct",
  "freeShare",
  "costedSpendUsd",
  "freeCostUsd",
  "spendByFunding",
]);
/** People without an account, who only come through the public website. */
const GUEST_FIGURES: ReadonlySet<string> = new Set([
  "guestShare",
  "spendByActor",
]);
/** One person has no list of people, and how they were paid for is no question. */
const EVERYBODY_FIGURES: ReadonlySet<string> = new Set([
  ...GUEST_FIGURES,
  ...SALES_FIGURES,
  "activeSpenders",
  "topSpenders",
  PEOPLE_BLOCK.id,
]);

export function creditUsageDashboard({
  websiteOn,
  creditSalesOn,
  person = false,
}: {
  websiteOn: boolean;
  creditSalesOn: boolean;
  /** Only what one person used. */
  person?: boolean;
}): DashboardDefault {
  return {
    ...fullDashboard,
    blocks: [
      block("upstreamCostUsd", "tile", 4),
      person
        ? block("creditsSpent", "tile", 4)
        : block("activeSpenders", "tile", 4),
      block("answers", "tile", 4),
      ...fullDashboard.blocks.map((entry) =>
        person ? (PERSON_BLOCKS.get(entry) ?? entry) : entry,
      ),
    ].filter(
      ({ id, more: behind }) =>
        (creditSalesOn || !SALES_FIGURES.has(id)) &&
        (websiteOn || !GUEST_FIGURES.has(id)) &&
        !(
          person &&
          (EVERYBODY_FIGURES.has(id) || (behind && id === "creditsSpent"))
        ),
    ),
  };
}

const fullDashboard: DashboardDefault = {
  dashboard: CREDIT_USAGE_REPORT_ALIAS,
  sources: [CREDIT_FIGURES_ALIAS],
  // Cost by day, then who and which model. How it was paid stands behind "more".
  blocks: [
    DAYS_BLOCK,
    PEOPLE_BLOCK,
    MODELS_BLOCK,
    more("creditsSpent"),
    more("guestShare"),
    more("spendUsd"),
    more("marginUsd"),
    more("marginPct"),
    more("paidShare"),
    more("freeShare"),
    more("costedSpendUsd"),
    more("freeCostUsd"),
    more("costVsSpend", "line"),
    more("topSpenders", "table"),
    more("byModel", "table"),
    more("byProvider", "table"),
    more("byFeature", "table"),
    more("spendByActor", "stacked", 6),
    more("spendByFunding", "stacked", 6),
  ],
};
