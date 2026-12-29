import { describe, expect, it } from "bun:test";
import { FETCH_URL_ALIAS } from "next-vibe/agent/tools/fetch-url-content/constants";
import { BRAVE_SEARCH_ALIAS } from "next-vibe/agent/tools/web-search/brave/constants";
import { SearchProvider } from "next-vibe/agent/tools/web-search/enum";
import { KAGI_ALIAS } from "next-vibe/agent/tools/web-search/kagi/constants";
import { MOJEEK_SEARCH_ALIAS } from "next-vibe/agent/tools/web-search/mojeek/constants";
import { YEP_SEARCH_ALIAS } from "next-vibe/agent/tools/web-search/yep/constants";

import {
  CREDIT_VALUE_USD,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";
import { FEATURE_COSTS } from "@/products/repository-client";

import { toLedgerCredits } from "./precision";
import {
  resolveSearchReattributionCostUsd,
  resolveToolChargeAttribution,
  resolveToolChargeCost,
} from "./tool-charge-attribution";
import { TOOL_COST_PROVIDERS } from "./tool-cost-providers";

describe("tool charge cost recording", () => {
  it("derives raw provider USD for every fixed billable tool service", () => {
    // The fallback reverses the markup on credits normalized to ledger precision.
    const brave = resolveToolChargeCost(
      resolveToolChargeAttribution(BRAVE_SEARCH_ALIAS, undefined),
      FEATURE_COSTS.BRAVE_SEARCH,
    );
    expect(brave?.upstreamCostUsd).toBe(0);
    expect(brave?.fallbackCostUsd).toBeCloseTo(0.005, 4);
    expect(brave?.billingBasis).toBe("token_price");

    const scrappey = resolveToolChargeCost(
      resolveToolChargeAttribution(FETCH_URL_ALIAS, undefined),
      FEATURE_COSTS.FETCH_URL_CONTENT,
    );
    expect(scrappey?.fallbackCostUsd).toBeCloseTo(0.001, 4);
    expect(scrappey?.billingBasis).toBe("token_price");

    const mojeek = resolveToolChargeCost(
      resolveToolChargeAttribution(MOJEEK_SEARCH_ALIAS, undefined),
      FEATURE_COSTS.MOJEEK_SEARCH,
    );
    expect(mojeek?.fallbackCostUsd).toBeCloseTo(0.004, 4);

    const yep = resolveToolChargeCost(
      resolveToolChargeAttribution(YEP_SEARCH_ALIAS, undefined),
      FEATURE_COSTS.YEP_SEARCH,
    );
    // $1 per 1,000 requests x standard markup, at ledger precision.
    expect(FEATURE_COSTS.YEP_SEARCH).toBe(
      toLedgerCredits(
        (0.001 * (1 + STANDARD_MARKUP_PERCENTAGE)) / CREDIT_VALUE_USD,
      ),
    );
    expect(yep?.fallbackCostUsd).toBeCloseTo(0.001, 4);

    const kagi = resolveToolChargeCost(
      resolveToolChargeAttribution(KAGI_ALIAS, undefined),
      FEATURE_COSTS.KAGI_SEARCH,
    );
    expect(kagi?.fallbackCostUsd).toBeCloseTo(0.015, 4);

    // Unattributed or zero-cost features emit no provider cost metadata.
    expect(resolveToolChargeCost(undefined, 0.65)).toBeUndefined();
    expect(resolveToolChargeCost(TOOL_COST_PROVIDERS.BRAVE, 0)).toBeUndefined();
  });

  it("caps unified web-search reattribution cost so Kagi top-ups never double-count", () => {
    // Brave pre-charge: about $0.005 after reversing the markup.
    expect(resolveSearchReattributionCostUsd(SearchProvider.BRAVE)).toBeCloseTo(
      0.005,
      4,
    );
    // Mojeek and Yep failover: lower provider tariffs.
    expect(
      resolveSearchReattributionCostUsd(SearchProvider.MOJEEK),
    ).toBeCloseTo(0.004, 4);
    expect(resolveSearchReattributionCostUsd(SearchProvider.YEP)).toBeCloseTo(
      0.001,
      4,
    );
    // Kagi: $0.005 on pre-charge row + $0.010 on settleCharge delta = $0.015 total
    const prechargeUsd = resolveSearchReattributionCostUsd(SearchProvider.KAGI);
    const settleDeltaCredits = Number(
      (FEATURE_COSTS.KAGI_SEARCH - FEATURE_COSTS.BRAVE_SEARCH).toFixed(6),
    );
    const settleUsd = resolveToolChargeCost(
      TOOL_COST_PROVIDERS.KAGI,
      settleDeltaCredits,
    )?.fallbackCostUsd;
    expect(prechargeUsd).toBeCloseTo(0.005, 4);
    expect(settleUsd).toBeCloseTo(0.01, 4);
    expect((prechargeUsd ?? 0) + (settleUsd ?? 0)).toBeCloseTo(0.015, 4);
  });
});
