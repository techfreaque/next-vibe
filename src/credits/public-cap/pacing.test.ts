import { describe, expect, it } from "vitest";

import {
  DEFAULT_PACING,
  HOURLY_SLOTS,
  STAGE_LIMIT_SHARE,
  STAGE_PROMPT_SHARE,
  TIER_DAILY_LIMIT,
} from "./constants";
import {
  hourlySlot as computeHourlySlot,
  nextTierLimit,
  poolExhausted,
  SLOT_REOPEN_SPREAD_MS,
  slotOpensForCallerAt,
  slotReopenOffsetMs,
  slotStartOf,
  stageRank,
  tierCreditsLeft,
} from "./pacing";

/** 24,000 credits/day = 1,000 per hourly slot. */
const CAP = 24_000;
const at = (hour: number, minute = 30): Date =>
  new Date(Date.UTC(2026, 11, 14, hour, minute));

function hourlySlot(params: Omit<Parameters<typeof computeHourlySlot>[0], "settings">) {
  return computeHourlySlot({ ...params, settings: DEFAULT_PACING });
}

describe("hourly slot budget", () => {
  it("splits the daily cap into equal hourly slots", () => {
    const slot = hourlySlot({
      capAmount: CAP,
      spendToday: 0,
      slotSpend: 0,
      now: at(0),
    });
    expect(HOURLY_SLOTS).toBe(24);
    expect(slot.slotIndex).toBe(0);
    expect(slot.slotBudget).toBe(1000);
    expect(slot.carryOver).toBe(0);
    expect(slot.available).toBe(1000);
    expect(slot.stage).toBe("normal");
    expect(slot.nextSlotAt.toISOString()).toBe("2026-12-14T01:00:00.000Z");
  });

  it("carries unused budget of quiet hours forward to later hours", () => {
    // 10:30 UTC: hours 0-9 had 10,000 budget, spent 4,000 before this slot.
    const slot = hourlySlot({
      capAmount: CAP,
      spendToday: 4_300,
      slotSpend: 300,
      now: at(10),
    });
    expect(slot.carryOver).toBe(6000);
    expect(slot.available).toBe(7000);
    expect(slot.pressure).toBeCloseTo(300 / 7000);
    expect(slot.stage).toBe("normal");
  });

  it("gives no carry-over after busy hours and never passes the daily cap", () => {
    const busy = hourlySlot({
      capAmount: CAP,
      spendToday: 12_000,
      slotSpend: 0,
      now: at(5),
    });
    expect(busy.carryOver).toBe(0);
    expect(busy.available).toBe(1000);

    const lastHour = hourlySlot({
      capAmount: CAP,
      spendToday: 23_500,
      slotSpend: 0,
      now: at(23),
    });
    expect(lastHour.available).toBe(500);
  });

  it("moves through the stages on the slot's pressure", () => {
    const stageAt = (slotSpend: number): string =>
      hourlySlot({ capAmount: CAP, spendToday: slotSpend, slotSpend, now: at(0) })
        .stage;
    expect(stageAt(STAGE_PROMPT_SHARE * 1000 - 1)).toBe("normal");
    expect(stageAt(STAGE_PROMPT_SHARE * 1000)).toBe("prompt");
    expect(stageAt(STAGE_LIMIT_SHARE * 1000)).toBe("limited");
    expect(stageAt(1000)).toBe("slotFull");
    expect(stageRank("prompt")).toBeLessThan(stageRank("limited"));
  });

  it("reports the daily pool as exhausted before any slot stage", () => {
    expect(poolExhausted(22_000, 21_997.62, DEFAULT_PACING.exhaustedPercent)).toBe(true);
    expect(poolExhausted(22_000, 21_970, DEFAULT_PACING.exhaustedPercent)).toBe(false);
    expect(
      hourlySlot({
        capAmount: 22_000,
        spendToday: 22_000,
        slotSpend: 0,
        now: at(23),
      }).stage,
    ).toBe("exhausted");
  });

  it("leaves a zero cap to the gate's own pool check", () => {
    expect(
      hourlySlot({ capAmount: 0, spendToday: 0, slotSpend: 0, now: at(3) })
        .stage,
    ).toBe("normal");
  });
});

describe("tier daily limit", () => {
  it("limits guests to 10, accounts to 20 and newsletter accounts to 40", () => {
    expect(TIER_DAILY_LIMIT).toEqual({
      guest: 10,
      account: 20,
      accountNewsletter: 40,
    });
    expect(tierCreditsLeft("guest", 4, TIER_DAILY_LIMIT)).toBe(6);
    expect(tierCreditsLeft("account", 25, TIER_DAILY_LIMIT)).toBe(0);
    expect(tierCreditsLeft("accountNewsletter", -3, TIER_DAILY_LIMIT)).toBe(40);
  });

  it("names the next tier and its higher limit", () => {
    expect(nextTierLimit("guest", TIER_DAILY_LIMIT)).toEqual({ tier: "account", limit: 20 });
    expect(nextTierLimit("account", TIER_DAILY_LIMIT)).toEqual({
      tier: "accountNewsletter",
      limit: 40,
    });
    expect(nextTierLimit("accountNewsletter", TIER_DAILY_LIMIT)).toBeNull();
  });
});

describe("configured hourly pacing", () => {
  const settings = {
    ...DEFAULT_PACING,
    hourlyWeights: [5, 15, 30, ...Array.from({ length: 21 }, () => 0)],
    promptPercent: 20,
    limitedPercent: 40,
    slotFullPercent: 75,
    guestDailyLimit: 3,
    exhaustedPercent: 2,
  };

  it("normalizes unequal weights and carries only unused earlier budget", () => {
    const slot = computeHourlySlot({
      capAmount: 1000,
      spendToday: 150,
      slotSpend: 70,
      now: at(1),
      settings,
    });
    expect(slot).toMatchObject({ slotBudget: 300, carryOver: 20, available: 320, stage: "prompt" });
    expect(slot.tierDailyLimits.guest).toBe(3);
  });

  it("uses configured stage thresholds and remaining pool share", () => {
    const slotAt = (spend: number) => computeHourlySlot({
      capAmount: 1000,
      spendToday: spend,
      slotSpend: spend,
      now: at(0),
      settings,
    }).stage;
    expect(slotAt(19)).toBe("normal");
    expect(slotAt(20)).toBe("prompt");
    expect(slotAt(40)).toBe("limited");
    expect(slotAt(75)).toBe("slotFull");
    expect(slotAt(981)).toBe("exhausted");
  });

  it("allows a zero-weight hour to use only earlier carry-over", () => {
    const slot = computeHourlySlot({
      capAmount: 1000,
      spendToday: 100,
      slotSpend: 0,
      now: at(3),
      settings,
    });
    expect(slot).toMatchObject({ slotBudget: 0, carryOver: 900, available: 900 });
    expect(computeHourlySlot({
      capAmount: 1000,
      spendToday: 0,
      slotSpend: 0,
      now: at(0),
      settings: { ...settings, hourlyWeights: [0, ...settings.hourlyWeights.slice(1)] },
    }).stage).toBe("slotFull");
  });
});

describe("slot reopen spread", () => {
  it("gives each caller a stable offset inside the spread", () => {
    const offsets = Array.from({ length: 200 }, (_, index) =>
      slotReopenOffsetMs(`lead-${String(index)}`),
    );
    expect(offsets.every((ms) => ms >= 0 && ms < SLOT_REOPEN_SPREAD_MS)).toBe(
      true,
    );
    expect(offsets.every((ms) => ms % 1000 === 0)).toBe(true);
    expect(slotReopenOffsetMs("lead-7")).toBe(slotReopenOffsetMs("lead-7"));
    // Spread, not clumped: callers land in most minutes of the window.
    const minutes = new Set(offsets.map((ms) => Math.floor(ms / 60_000)));
    expect(minutes.size).toBe(SLOT_REOPEN_SPREAD_MS / 60_000);
  });

  it("opens the slot at its start for a caller without a key", () => {
    const start = new Date("2026-12-18T06:00:00.000Z");
    expect(slotOpensForCallerAt(start, undefined)).toEqual(start);
    expect(slotOpensForCallerAt(start, "lead-a").getTime()).toBe(
      start.getTime() + slotReopenOffsetMs("lead-a"),
    );
    expect(slotStartOf(new Date("2026-12-18T06:59:59.999Z"))).toEqual(start);
  });
});
