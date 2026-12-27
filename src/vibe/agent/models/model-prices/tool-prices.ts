/**
 * Billable tool prices (web search). Their credit cost is derived from a base
 * USD constant in products/repository-client.ts, so a tool price update patches
 * that constant (with the usual `// updated:` comment) instead of a model block.
 */

import { toLedgerCredits } from "@/credits/precision";
import { TOOL_COST_PROVIDERS } from "@/credits/tool-cost-providers";
import {
  CREDIT_VALUE_USD,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";
import { FEATURE_COSTS } from "@/products/repository-client";

import type { CatalogPriceChange } from "../model-catalog-scan/schema";
import type { ToolPriceUpdate } from "./providers/base";

/** A price update changing a tool's credit cost by this much is a broken fetcher, not a price. */
export const TOOL_PRICE_SUSPECT_PERCENT = 500;

export interface ToolPriceTarget {
  toolId: string;
  apiProvider: string;
  /** Base-cost constant in products/repository-client.ts */
  constName: string;
  /** Requests the constant's USD value covers (1000 for "per 1,000", 1 for "per request") */
  requestsPerUnit: number;
  /** Current credit cost per request (from the live constants) */
  currentCredits: number;
}

export const TOOL_PRICE_TARGETS: readonly ToolPriceTarget[] = [
  {
    toolId: TOOL_COST_PROVIDERS.BRAVE.modelId,
    apiProvider: TOOL_COST_PROVIDERS.BRAVE.apiProvider,
    constName: "BRAVE_SEARCH_BASE_COST_PER_1000_USD",
    requestsPerUnit: 1000,
    currentCredits: FEATURE_COSTS.BRAVE_SEARCH,
  },
  {
    toolId: TOOL_COST_PROVIDERS.MOJEEK.modelId,
    apiProvider: TOOL_COST_PROVIDERS.MOJEEK.apiProvider,
    constName: "MOJEEK_SEARCH_BASE_COST_PER_1000_USD",
    requestsPerUnit: 1000,
    currentCredits: FEATURE_COSTS.MOJEEK_SEARCH,
  },
  {
    toolId: TOOL_COST_PROVIDERS.YEP.modelId,
    apiProvider: TOOL_COST_PROVIDERS.YEP.apiProvider,
    constName: "YEP_SEARCH_BASE_COST_PER_1000_USD",
    requestsPerUnit: 1000,
    currentCredits: FEATURE_COSTS.YEP_SEARCH,
  },
  {
    toolId: TOOL_COST_PROVIDERS.KAGI.modelId,
    apiProvider: TOOL_COST_PROVIDERS.KAGI.apiProvider,
    constName: "KAGI_SEARCH_BASE_COST_PER_REQUEST_USD",
    requestsPerUnit: 1,
    currentCredits: FEATURE_COSTS.KAGI_SEARCH,
  },
];

/** Credits per request exactly as repository-client.ts derives them. */
export function toolCreditsPerRequest(usdPerRequest: number): number {
  return toLedgerCredits(
    (usdPerRequest * (1 + STANDARD_MARKUP_PERCENTAGE)) / CREDIT_VALUE_USD,
  );
}

export interface ToolPriceChange {
  toolId: string;
  apiProvider: string;
  oldCredits: number;
  newCredits: number;
  changePercent: number;
  suspect: boolean;
  source: string;
  constName: string;
  constValue: number;
}

export function planToolPriceChanges(
  updates: readonly ToolPriceUpdate[],
): ToolPriceChange[] {
  const changes: ToolPriceChange[] = [];
  for (const update of updates) {
    const target = TOOL_PRICE_TARGETS.find((t) => t.toolId === update.toolId);
    if (
      !target ||
      !Number.isFinite(update.usdPerRequest) ||
      update.usdPerRequest <= 0
    ) {
      continue;
    }
    const newCredits = toolCreditsPerRequest(update.usdPerRequest);
    if (newCredits === target.currentCredits) {
      continue;
    }
    const changePercent =
      target.currentCredits === 0
        ? 100
        : Math.round(
            ((newCredits - target.currentCredits) / target.currentCredits) *
              10_000,
          ) / 100;
    changes.push({
      toolId: target.toolId,
      apiProvider: target.apiProvider,
      oldCredits: target.currentCredits,
      newCredits,
      changePercent,
      suspect: Math.abs(changePercent) >= TOOL_PRICE_SUSPECT_PERCENT,
      source: update.source,
      constName: target.constName,
      constValue: Number(
        (update.usdPerRequest * target.requestsPerUnit).toPrecision(6),
      ),
    });
  }
  return changes;
}

function formatConst(value: number): string {
  return Number.isInteger(value) ? value.toFixed(1) : String(value);
}

function sourceHost(source: string): string {
  try {
    return new URL(source).hostname.replace(/^www\./, "");
  } catch {
    return source;
  }
}

/** Patch the base-cost constants. Suspect changes are never written. */
export function applyToolPriceChanges(
  content: string,
  changes: readonly ToolPriceChange[],
  date: string,
): { content: string; applied: ToolPriceChange[] } {
  let next = content;
  const applied: ToolPriceChange[] = [];
  for (const change of changes) {
    if (change.suspect) {
      continue;
    }
    const line = new RegExp(
      `^(const ${change.constName} = )[\\d.]+;[^\\n]*$`,
      "m",
    );
    if (!line.test(next)) {
      continue;
    }
    next = next.replace(
      line,
      `$1${formatConst(change.constValue)}; // updated: ${date} from ${sourceHost(change.source)}`,
    );
    applied.push(change);
  }
  return { content: next, applied };
}

/** Tool price changes in the catalog scan report's price-change shape. */
export function toolPriceCatalogChanges(
  updates: readonly ToolPriceUpdate[],
): CatalogPriceChange[] {
  return planToolPriceChanges(updates).map((c) => ({
    modelId: c.toolId,
    apiProvider: c.apiProvider,
    providerModel: "web-search",
    field: "creditCost",
    oldValue: c.oldCredits,
    newValue: c.newCredits,
    changePercent: c.changePercent,
    suspect: c.suspect,
    source: c.source,
  }));
}
