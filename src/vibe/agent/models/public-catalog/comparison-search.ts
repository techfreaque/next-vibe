/**
 * Search demand by comparison page. Search Console knows some pairs in both
 * spellings: they are one page here.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { canonicalComparisonPathForSlugs } from "./compare-canonical";
import { COMPARE_PAIR_CLICKS, COMPARE_PAIR_DEMAND } from "./compare-demand";

export interface ComparisonSearchDemand {
  slugs: readonly [string, string];
  /** SEO locales whose edition Google showed. */
  locales: ReadonlySet<CountryLanguage>;
  /** Clicks over all locales. */
  clicks: number;
}

const demandByPath = new Map<string, ComparisonSearchDemand>();
for (const pair of new Set([
  ...Object.keys(COMPARE_PAIR_DEMAND),
  ...Object.keys(COMPARE_PAIR_CLICKS),
])) {
  const [left = "", right = ""] = pair.split("/");
  const path = canonicalComparisonPathForSlugs(left, right);
  const known = demandByPath.get(path);
  demandByPath.set(path, {
    slugs: [left, right],
    locales: new Set([
      ...(known?.locales ?? []),
      ...(COMPARE_PAIR_DEMAND[pair] ?? []),
    ]),
    clicks: (known?.clicks ?? 0) + (COMPARE_PAIR_CLICKS[pair] ?? 0),
  });
}

/** Every comparison page Google showed, by canonical path. */
export const COMPARISON_SEARCH_DEMAND: ReadonlyMap<
  string,
  ComparisonSearchDemand
> = demandByPath;

/**
 * True while people click this comparison in search and Google has not shown
 * the comparison that replaces it. A page Google shows is indexed, so the old
 * page steps back with the first export that contains the new one.
 */
export function holdsSearchPlace(
  path: string,
  successorPath: string,
  demand: ReadonlyMap<
    string,
    Pick<ComparisonSearchDemand, "clicks">
  > = COMPARISON_SEARCH_DEMAND,
): boolean {
  return (demand.get(path)?.clicks ?? 0) > 0 && !demand.has(successorPath);
}
