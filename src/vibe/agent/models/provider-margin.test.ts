/**
 * Max 2026-12-06: always >= 30% net profit on every provider. Fails when a
 * markup, settlement factor, funding factor or new wallet evidence puts any
 * provider below the target. Fix the provider's cost factor in models.ts (or
 * the OpenUncensored settlement factor); never lower the target here.
 */

import { describe, expect, it } from "bun:test";

import { ApiProvider } from "./models";
import {
  PROVIDER_WALLET_EVIDENCE,
  providerNetMargin,
  providersBelowMarginTarget,
  TARGET_NET_MARGIN,
} from "./provider-margin";

describe("provider net margin guard", () => {
  it("keeps every provider at or above 30% net margin", () => {
    expect(providersBelowMarginTarget()).toEqual([]);
  });

  it("lands the 1:1 providers on the 30% target the markup was set for", () => {
    expect(providerNetMargin(ApiProvider.REFUSELESS)).toBeCloseTo(0.3, 4);
    expect(providerNetMargin(ApiProvider.OPENROUTER)).toBeCloseTo(0.3, 4);
  });

  it("lifts OpenUncensored above target with the 1.20 settlement factor", () => {
    // margin-1205: 22.4% at the old 1.065 factor.
    expect(providerNetMargin(ApiProvider.OPENUNCENSORED)).toBeGreaterThan(
      TARGET_NET_MARGIN,
    );
    expect(providerNetMargin(ApiProvider.OPENUNCENSORED)).toBeCloseTo(0.304, 3);
  });

  it("cites a source for every wallet factor", () => {
    for (const evidence of Object.values(PROVIDER_WALLET_EVIDENCE)) {
      expect(evidence.cashPerTariffUsd).toBeGreaterThan(0);
      expect(evidence.source.length).toBeGreaterThan(20);
    }
  });
});
