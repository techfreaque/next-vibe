import { describe, expect, it } from "bun:test";
import { FETCH_URL_ALIAS } from "next-vibe/agent/fetch-url-content/constants";
import { BRAVE_SEARCH_ALIAS } from "next-vibe/agent/web-search/brave/constants";
import { SearchProvider } from "next-vibe/agent/web-search/enum";
import { KAGI_ALIAS } from "next-vibe/agent/web-search/kagi/constants";
import { MOJEEK_SEARCH_ALIAS } from "next-vibe/agent/web-search/mojeek/constants";
import { YEP_SEARCH_ALIAS } from "next-vibe/agent/web-search/yep/constants";

import { FEATURE_COSTS } from "@/products/repository-client";

import {
  resolveSearchReattributionCostUsd,
  resolveToolChargeAttribution,
  resolveToolChargeCost,
} from "./tool-charge-attribution";
import { TOOL_COST_PROVIDERS } from "./tool-cost-providers";

describe("tool charge cost recording", () => {
  it("derives raw provider USD for every fixed billable tool service", () => {
    const brave = resolveToolChargeCost(
      resolveToolChargeAttribution(BRAVE_SEARCH_ALIAS, undefined),
      FEATURE_COSTS.BRAVE_SEARCH,
    );
    expect(brave?.upstreamCostUsd).toBe(0);
    expect(brave?.fallbackCostUsd).toBeCloseTo(0.005, 12);
    expect(brave?.billingBasis).toBe("token_price");

    const scrappey = resolveToolChargeCost(
      resolveToolChargeAttribution(FETCH_URL_ALIAS, undefined),
      FEATURE_COSTS.FETCH_URL_CONTENT,
    );
    expect(scrappey?.fallbackCostUsd).toBeCloseTo(0.001, 12);
    expect(scrappey?.billingBasis).toBe("token_price");

    const mojeek = resolveToolChargeCost(
      resolveToolChargeAttribution(MOJEEK_SEARCH_ALIAS, undefined),
      FEATURE_COSTS.MOJEEK_SEARCH,
    );
    expect(mojeek?.fallbackCostUsd).toBeCloseTo(0.004, 12);

    const yep = resolveToolChargeCost(
      resolveToolChargeAttribution(YEP_SEARCH_ALIAS, undefined),
      FEATURE_COSTS.YEP_SEARCH,
    );
    expect(yep?.fallbackCostUsd).toBeCloseTo(0.004, 12);

    const kagi = resolveToolChargeCost(
      resolveToolChargeAttribution(KAGI_ALIAS, undefined),
      FEATURE_COSTS.KAGI_SEARCH,
    );
    expect(kagi?.fallbackCostUsd).toBeCloseTo(0.015, 12);

    // Unattributed or zero-cost features emit no provider cost metadata.
    expect(resolveToolChargeCost(undefined, 0.65)).toBeUndefined();
    expect(resolveToolChargeCost(TOOL_COST_PROVIDERS.BRAVE, 0)).toBeUndefined();
  });

  it("caps unified web-search reattribution cost so Kagi top-ups never double-count", () => {
    // Brave pre-charge: exact $0.005
    expect(resolveSearchReattributionCostUsd(SearchProvider.BRAVE)).toBeCloseTo(
      0.005,
      12,
    );
    // Mojeek / Yep failover: lower real provider tariff ($0.004)
    expect(
      resolveSearchReattributionCostUsd(SearchProvider.MOJEEK),
    ).toBeCloseTo(0.004, 12);
    expect(resolveSearchReattributionCostUsd(SearchProvider.YEP)).toBeCloseTo(
      0.004,
      12,
    );
    // Kagi: $0.005 on pre-charge row + $0.010 on settleCharge delta = $0.015 total
    const prechargeUsd = resolveSearchReattributionCostUsd(SearchProvider.KAGI);
    const settleDeltaCredits =
      Math.round((FEATURE_COSTS.KAGI_SEARCH - FEATURE_COSTS.BRAVE_SEARCH) * 100) /
      100;
    const settleUsd = resolveToolChargeCost(
      TOOL_COST_PROVIDERS.KAGI,
      settleDeltaCredits,
    )?.fallbackCostUsd;
    expect(prechargeUsd).toBeCloseTo(0.005, 12);
    expect(settleUsd).toBeCloseTo(0.01, 12);
    expect((prechargeUsd ?? 0) + (settleUsd ?? 0)).toBeCloseTo(0.015, 12);
  });
});
