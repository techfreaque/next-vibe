/**
 * Plan quota of quota-first routes (Gab Plus): Gab leads a turn only while a
 * fresh reading of the month's remaining plan credits is above the reserve
 * that keeps Gab AI Arya answering. Pure on stored readings, no network.
 */

import { afterEach, describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../models/models";
import {
  clearQuotaReadings,
  isProviderQuotaOpen,
  isQuotaRouteOpen,
  QUOTA_READING_MAX_AGE_MS,
  QUOTA_ROUTE_RESERVE_CREDITS,
  recordQuotaReading,
} from "./quota-routes";

const logger = createEndpointLogger(false, defaultLocale);
const reserve = QUOTA_ROUTE_RESERVE_CREDITS[ApiProvider.GAB_AI] ?? 0;

afterEach(() => {
  clearQuotaReadings();
});

describe("quota-first plan routes", () => {
  it("keeps 150 Gab plan credits in reserve", () => {
    expect(reserve).toBe(150);
  });

  it("is open above the reserve and closed at or below it", () => {
    const now = 1_000_000;
    recordQuotaReading(ApiProvider.GAB_AI, 1_929.3, now);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(true);
    recordQuotaReading(ApiProvider.GAB_AI, reserve + 0.5, now);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(true);
    recordQuotaReading(ApiProvider.GAB_AI, reserve, now);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(false);
    recordQuotaReading(ApiProvider.GAB_AI, 12, now);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(false);
  });

  it("is closed without a reading and once the reading is stale", () => {
    const now = 5_000_000;
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(false);
    recordQuotaReading(ApiProvider.GAB_AI, 1_500, now);
    expect(
      isProviderQuotaOpen(ApiProvider.GAB_AI, now + QUOTA_READING_MAX_AGE_MS - 1),
    ).toBe(true);
    expect(
      isProviderQuotaOpen(ApiProvider.GAB_AI, now + QUOTA_READING_MAX_AGE_MS),
    ).toBe(false);
  });

  it("never opens a provider without a plan reserve", () => {
    recordQuotaReading(ApiProvider.NANO_GPT, 10_000);
    expect(isProviderQuotaOpen(ApiProvider.NANO_GPT)).toBe(false);
    expect(isQuotaRouteOpen({ apiProvider: ApiProvider.NANO_GPT }, logger)).toBe(
      false,
    );
  });

  it("answers a turn from a fresh reading without waiting on the provider", () => {
    const now = Date.now();
    recordQuotaReading(ApiProvider.GAB_AI, 800, now);
    expect(isQuotaRouteOpen({ apiProvider: ApiProvider.GAB_AI }, logger, now)).toBe(
      true,
    );
    recordQuotaReading(ApiProvider.GAB_AI, 100, now);
    expect(isQuotaRouteOpen({ apiProvider: ApiProvider.GAB_AI }, logger, now)).toBe(
      false,
    );
  });
});
