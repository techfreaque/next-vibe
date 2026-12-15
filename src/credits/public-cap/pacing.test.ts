import { describe, expect, it } from "vitest";

import {
  HOURLY_SLOTS,
  STAGE_LIMIT_SHARE,
  STAGE_PROMPT_SHARE,
  TIER_DAILY_LIMIT,
} from "./constants";
import {
  hourlySlot,
  nextTierLimit,
  poolExhausted,
  stageRank,
  tierCreditsLeft,
} from "./pacing";

/** 24,000 credits/day = 1,000 per hourly slot. */
const CAP = 24_000;
const at = (hour: number, minute = 30): Date =>
  new Date(Date.UTC(2026, 11, 14, hour, minute));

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
    expect(poolExhausted(22_000, 21_997.62)).toBe(true);
    expect(poolExhausted(22_000, 21_970)).toBe(false);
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
    expect(tierCreditsLeft("guest", 4)).toBe(6);
    expect(tierCreditsLeft("account", 25)).toBe(0);
    expect(tierCreditsLeft("accountNewsletter", -3)).toBe(40);
  });

  it("names the next tier and its higher limit", () => {
    expect(nextTierLimit("guest")).toEqual({ tier: "account", limit: 20 });
    expect(nextTierLimit("account")).toEqual({
      tier: "accountNewsletter",
      limit: 40,
    });
    expect(nextTierLimit("accountNewsletter")).toBeNull();
  });
});
