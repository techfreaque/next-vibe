/**
 * Plan quota of quota-first routes (Gab Plus): Gab leads a turn only while
 * the month's plan credits are on a linear pace (with carry-over and an
 * end-of-month burn) and a turn would not eat the reserve that keeps Gab AI
 * Arya answering. Pure on stored readings, no network.
 */

import { afterEach, describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../models/models";
import { chatModelOptionsPool } from "../models";
import {
  clearQuotaReadings,
  estimateQuotaTurn,
  isProviderQuotaOpen,
  isQuotaRouteOpen,
  QUOTA_BURN_HOURS,
  QUOTA_PLAN_CREDITS,
  QUOTA_READING_MAX_AGE_MS,
  QUOTA_ROUTE_RESERVE_CREDITS,
  QUOTA_UNKNOWN_PROMPT_TOKENS,
  quotaRouteStatus,
  recordQuotaReading,
} from "./quota-routes";

const logger = createEndpointLogger(false, defaultLocale);
const plan = QUOTA_PLAN_CREDITS[ApiProvider.GAB_AI] ?? 0;
const reserve = QUOTA_ROUTE_RESERVE_CREDITS[ApiProvider.GAB_AI] ?? 0;
const spendable = plan - reserve;
const HOUR = 3_600_000;

// December 2026 has 31 days; UTC.
const dec = (day: number, hour = 0): number =>
  Date.UTC(2026, 11, day, hour);
const startOfDec = dec(1);
const startOfJan = Date.UTC(2027, 0, 1);

/** Credits used when the month is at `elapsed` of its length, exactly on pace. */
const onPace = (elapsed: number): number => spendable * elapsed;

/** Record a reading `usedCredits` into the plan, taken at `now`. */
function readingAt(now: number, usedCredits: number): void {
  recordQuotaReading(ApiProvider.GAB_AI, plan - usedCredits, now);
}

afterEach(() => {
  clearQuotaReadings();
});

describe("quota-first plan routes: sizes", () => {
  it("plans 2,000 credits and keeps 500 for Gab AI Arya", () => {
    expect(plan).toBe(2_000);
    expect(reserve).toBe(500);
  });
});

describe("quota-first plan routes: linear monthly pace", () => {
  it("opens at the start of the month and closes once ahead of pace", () => {
    const now = dec(1, 12);
    readingAt(now, 0);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(true);
    // Half a day in: pace limit is 1,500 / 62 half-days = ~24 credits.
    readingAt(now, 100);
    const status = quotaRouteStatus(ApiProvider.GAB_AI, now);
    expect(status?.open).toBe(false);
    expect(status?.closedReason).toBe("pace");
    expect(status?.paceLimitCredits).toBeCloseTo(spendable / 62, 0);
  });

  it("allows the pace limit in the middle of the month", () => {
    const now = dec(16);
    const elapsed = 15 / 31;
    readingAt(now, onPace(elapsed) - 1);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(true);
    readingAt(now, onPace(elapsed) + 1);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(false);
    expect(quotaRouteStatus(ApiProvider.GAB_AI, now)?.paceLimitCredits).toBeCloseTo(
      onPace(elapsed),
      0,
    );
  });

  it("burned 1,877 of 2,000 by the 14th: closed (the 2026-12-14 incident)", () => {
    const now = dec(14, 18);
    readingAt(now, 1_877);
    // 1,877 used is past plan - reserve: nothing but the reserve is left.
    const status = quotaRouteStatus(ApiProvider.GAB_AI, now);
    expect(status?.open).toBe(false);
    expect(status?.closedReason).toBe("exhausted");
  });

  it("carries unused pace over: staying under pace re-opens the route", () => {
    readingAt(dec(10), 600);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, dec(10))).toBe(false);
    // Same spend, five days later: the pace limit grew past it.
    readingAt(dec(15), 600);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, dec(15))).toBe(true);
    // A quiet start leaves room for a big turn mid-month.
    readingAt(dec(20), 100);
    const status = quotaRouteStatus(ApiProvider.GAB_AI, dec(20));
    expect(status?.open).toBe(true);
    expect((status?.paceLimitCredits ?? 0) - (status?.usedCredits ?? 0)).toBeGreaterThan(
      600,
    );
  });

  it("lifts the pace limit down to the reserve in the last 36 hours", () => {
    const before = startOfJan - (QUOTA_BURN_HOURS + 1) * HOUR;
    readingAt(before, spendable - 100);
    expect(quotaRouteStatus(ApiProvider.GAB_AI, before)?.burning).toBe(false);
    const inBurn = startOfJan - (QUOTA_BURN_HOURS - 1) * HOUR;
    readingAt(inBurn, spendable - 100);
    const status = quotaRouteStatus(ApiProvider.GAB_AI, inBurn);
    expect(status?.burning).toBe(true);
    expect(status?.open).toBe(true);
    expect(status?.paceLimitCredits).toBeCloseTo(spendable, 5);
  });

  it("never spends the reserve, not even in the burn hours", () => {
    const now = startOfJan - 2 * HOUR;
    readingAt(now, spendable);
    const status = quotaRouteStatus(ApiProvider.GAB_AI, now);
    expect(status?.open).toBe(false);
    expect(status?.remainingCredits).toBe(reserve);
    readingAt(now, spendable + 40);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(false);
    readingAt(now, spendable - 1);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(true);
  });

  it("closes a reading from the previous month and reopens on a new one", () => {
    const lastMinute = startOfJan - 60_000;
    readingAt(lastMinute, 0);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, lastMinute)).toBe(true);
    // An hour into January the December reading describes an expired plan.
    const firstMinute = startOfJan + HOUR;
    expect(quotaRouteStatus(ApiProvider.GAB_AI, firstMinute)?.closedReason).toBe(
      "stale",
    );
    // A fresh January reading starts the pace over: 2,000 credits, 0 elapsed.
    readingAt(firstMinute, 0);
    const status = quotaRouteStatus(ApiProvider.GAB_AI, firstMinute);
    expect(status?.resetsAt).toBe(new Date(Date.UTC(2027, 1, 1)).toISOString());
    expect(status?.open).toBe(true);
    readingAt(firstMinute, 300);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, firstMinute)).toBe(false);
  });

  it("is closed without a reading and once the reading is stale", () => {
    const now = dec(10);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(false);
    expect(quotaRouteStatus(ApiProvider.GAB_AI, now)?.closedReason).toBe(
      "no-reading",
    );
    readingAt(now, 0);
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
    expect(quotaRouteStatus(ApiProvider.NANO_GPT)).toBeUndefined();
    expect(isQuotaRouteOpen({ apiProvider: ApiProvider.NANO_GPT }, logger)).toBe(
      false,
    );
  });

  it("answers a turn from a fresh reading without waiting on the provider", () => {
    const now = dec(20);
    readingAt(now, 100);
    expect(isQuotaRouteOpen({ apiProvider: ApiProvider.GAB_AI }, logger, now)).toBe(
      true,
    );
    readingAt(now, 1_600);
    expect(isQuotaRouteOpen({ apiProvider: ApiProvider.GAB_AI }, logger, now)).toBe(
      false,
    );
  });

  it("each node decides from the shared plan balance it reads itself", () => {
    // Two nodes with the same plan balance reach the same answer.
    const now = dec(16);
    readingAt(now, 300);
    const first = quotaRouteStatus(ApiProvider.GAB_AI, now);
    clearQuotaReadings();
    readingAt(now, 300);
    expect(quotaRouteStatus(ApiProvider.GAB_AI, now)).toEqual(first);
  });
});

describe("quota-first plan routes: reserve guard per request", () => {
  const route = chatModelOptionsPool.find(
    (option) =>
      option.apiProvider === ApiProvider.GAB_AI &&
      "quotaFirst" in option &&
      option.quotaFirst === true &&
      "inputTokenCost" in option &&
      typeof option.inputTokenCost === "number",
  );

  it("finds a token-priced Gab plan route in the catalog", () => {
    expect(route).toBeDefined();
  });

  it("estimates more for a long context than for a short one", () => {
    if (!route) {
      throw new Error("no Gab plan route");
    }
    const short = estimateQuotaTurn(route, 5_000);
    const long = estimateQuotaTurn(route, 200_000);
    expect(long.spendCredits).toBeGreaterThan(short.spendCredits);
    expect(long.holdCredits).toBeGreaterThan(short.holdCredits);
    // Unknown context uses the safety margin, not zero.
    expect(estimateQuotaTurn(route, null)).toEqual(
      estimateQuotaTurn(route, QUOTA_UNKNOWN_PROMPT_TOKENS),
    );
  });

  it("keeps a turn off the plan when it would push the balance below the reserve", () => {
    if (!route) {
      throw new Error("no Gab plan route");
    }
    const now = dec(31);
    const estimate = estimateQuotaTurn(route, 200_000);
    // On pace and above the reserve, but the turn would cross it.
    readingAt(now, plan - (reserve + estimate.spendCredits - 5));
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now)).toBe(true);
    expect(isProviderQuotaOpen(ApiProvider.GAB_AI, now, estimate)).toBe(false);
    // Same balance, small turn: allowed.
    expect(
      isProviderQuotaOpen(ApiProvider.GAB_AI, now, estimateQuotaTurn(route, 1_000)),
    ).toBe(true);
  });

  it("keeps a turn off the plan when Gab could not authorize its hold", () => {
    const now = dec(31);
    readingAt(now, plan - 600);
    expect(
      isProviderQuotaOpen(ApiProvider.GAB_AI, now, {
        spendCredits: 10,
        holdCredits: 700,
      }),
    ).toBe(false);
    expect(
      isProviderQuotaOpen(ApiProvider.GAB_AI, now, {
        spendCredits: 10,
        holdCredits: 128,
      }),
    ).toBe(true);
  });

  it("passes the route's estimate through the turn-setup check", () => {
    if (!route) {
      throw new Error("no Gab plan route");
    }
    const now = dec(31);
    readingAt(now, 1_300);
    expect(
      isQuotaRouteOpen(route, logger, now, (option) =>
        estimateQuotaTurn(option, 500_000),
      ),
    ).toBe(false);
    expect(
      isQuotaRouteOpen(route, logger, now, (option) =>
        estimateQuotaTurn(option, 1_000),
      ),
    ).toBe(true);
  });
});
