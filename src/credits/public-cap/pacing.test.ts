import { describe, expect, it } from "vitest";

import {
  DEFAULT_PACING,
  HOURLY_SLOTS,
  SLOT_RELEASE_STEPS,
  STAGE_LIMIT_SHARE,
  STAGE_PROMPT_SHARE,
  TIER_DAILY_LIMIT,
} from "./constants";
import {
  hourlySlot as computeHourlySlot,
  newcomersFirstLimit,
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

function hourlySlot(
  params: Omit<Parameters<typeof computeHourlySlot>[0], "settings">,
) {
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

  it("lets the next hour pay back what running replies overspent", () => {
    // 3 hours of 1,000 allowed, 3,200 spent: 200 less in the next one.
    const next = hourlySlot({
      capAmount: CAP,
      spendToday: 3_200,
      slotSpend: 0,
      now: at(3, 0),
    });
    expect(next.carryOver).toBeCloseTo(-200);
    expect(next.available).toBeCloseTo(800);
    expect(next.released).toBeCloseTo(800 / SLOT_RELEASE_STEPS);
  });

  it("keeps half an hour's budget after very busy hours and never passes the daily cap", () => {
    const busy = hourlySlot({
      capAmount: CAP,
      spendToday: 12_000,
      slotSpend: 0,
      now: at(5),
    });
    expect(busy.carryOver).toBe(-7000);
    expect(busy.available).toBe(500);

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
      hourlySlot({
        capAmount: CAP,
        spendToday: slotSpend,
        slotSpend,
        now: at(0),
      }).stage;
    expect(stageAt(STAGE_PROMPT_SHARE * 1000 - 1)).toBe("normal");
    expect(stageAt(STAGE_PROMPT_SHARE * 1000)).toBe("prompt");
    expect(stageAt(STAGE_LIMIT_SHARE * 1000)).toBe("limited");
    expect(stageAt(1000)).toBe("slotFull");
    expect(stageRank("prompt")).toBeLessThan(stageRank("limited"));
  });

  it("reports the daily pool as exhausted before any slot stage", () => {
    expect(
      poolExhausted(22_000, 21_997.62, DEFAULT_PACING.exhaustedPercent),
    ).toBe(true);
    expect(poolExhausted(22_000, 21_970, DEFAULT_PACING.exhaustedPercent)).toBe(
      false,
    );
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
    expect(nextTierLimit("guest", TIER_DAILY_LIMIT)).toEqual({
      tier: "account",
      limit: 20,
    });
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
    expect(slot).toMatchObject({
      slotBudget: 300,
      carryOver: 20,
      available: 320,
      stage: "prompt",
    });
    expect(slot.tierDailyLimits.guest).toBe(3);
  });

  it("uses configured stage thresholds and remaining pool share", () => {
    const slotAt = (spend: number) =>
      computeHourlySlot({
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
    expect(slot).toMatchObject({
      slotBudget: 0,
      carryOver: 900,
      available: 900,
    });
    expect(
      computeHourlySlot({
        capAmount: 1000,
        spendToday: 0,
        slotSpend: 0,
        now: at(0),
        settings: {
          ...settings,
          hourlyWeights: [0, ...settings.hourlyWeights.slice(1)],
        },
      }).stage,
    ).toBe("slotFull");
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

describe("stepwise slot release", () => {
  const stepMs = (60 / SLOT_RELEASE_STEPS) * 60_000;

  it("releases the slot in equal cumulative steps", () => {
    const first = hourlySlot({
      capAmount: CAP,
      spendToday: 3000,
      slotSpend: 0,
      now: at(3, 0),
    });
    expect(first.releaseStep).toBe(0);
    expect(first.releaseSteps).toBe(SLOT_RELEASE_STEPS);
    expect(first.released).toBeCloseTo(first.available / SLOT_RELEASE_STEPS);
    expect(first.nextReleaseAt.getTime()).toBe(at(3, 0).getTime() + stepMs);

    const last = hourlySlot({
      capAmount: CAP,
      spendToday: 3000,
      slotSpend: 0,
      now: at(3, 59),
    });
    expect(last.releaseStep).toBe(SLOT_RELEASE_STEPS - 1);
    expect(last.released).toBeCloseTo(last.available);
    expect(last.nextReleaseAt).toEqual(last.nextSlotAt);
  });

  it("keeps all released carry-over available when the hour changes", () => {
    const next = hourlySlot({
      capAmount: CAP,
      spendToday: 2_500,
      slotSpend: 0,
      now: at(3, 0),
    });
    expect(next.carryOver).toBe(500);
    expect(next.released).toBeCloseTo(500 + 1000 / SLOT_RELEASE_STEPS);
    expect(next.available).toBe(1500);
  });

  it("waits for the next step once the released part is used up, keeping stages on the hour", () => {
    // 3,000 of 12,000 (hours 0-2) spent before 03:00: no carry-over, 1,000 this hour.
    const early = hourlySlot({
      capAmount: CAP,
      spendToday: 3_000 + 1000 / SLOT_RELEASE_STEPS,
      slotSpend: 1000 / SLOT_RELEASE_STEPS,
      now: at(3, 1),
    });
    expect(early.releaseFull).toBe(true);
    // The fairness stages still read the whole hour's pressure.
    expect(early.pressure).toBeCloseTo(1 / SLOT_RELEASE_STEPS);
    expect(early.stage).toBe("normal");

    // Unused credits of earlier steps stay available in later ones.
    const later = hourlySlot({
      capAmount: CAP,
      spendToday: 3_000 + 1000 / SLOT_RELEASE_STEPS,
      slotSpend: 1000 / SLOT_RELEASE_STEPS,
      now: new Date(at(3, 0).getTime() + 3 * stepMs),
    });
    expect(later.releaseFull).toBe(false);
    expect(later.released).toBeCloseTo((4 * 1000) / SLOT_RELEASE_STEPS);

    // The last step has nothing left to release: a used-up hour is slotFull.
    const full = hourlySlot({
      capAmount: CAP,
      spendToday: 4_000,
      slotSpend: 1000,
      now: at(3, 59),
    });
    expect(full.releaseFull).toBe(false);
    expect(full.stage).toBe("slotFull");
  });

  /**
   * Prod 2026-12-19 00:00-12:59 UTC, mean per minute of the hour: credits
   * served plus credits asked by refused requests (public_cap_events cost).
   * With the whole hour released at :00 these hours were full after 29-57
   * min (mean 44).
   */
  const DEMAND_PER_MINUTE = [
    11.4, 19.2, 17.9, 17.7, 12.5, 18.4, 12.4, 5.8, 11.3, 14.1, 13.9, 9.4, 9.0,
    12.8, 6.6, 8.3, 4.3, 11.6, 14.8, 14.2, 10.4, 8.9, 11.2, 11.5, 10.4, 7.6,
    12.3, 5.6, 7.9, 11.5, 11.9, 13.1, 7.9, 10.2, 9.9, 10.4, 12.9, 18.3, 12.2,
    12.2, 19.3, 19.8, 7.8, 18.6, 21.5, 15.7, 19.2, 21.4, 17.3, 15.6, 29.5, 20.9,
    21.2, 26.5, 28.5, 28.5, 19.7, 13.2, 24.5, 25.2,
  ];
  const PROD_WEIGHTS = [
    2.16, 2.51, 2.61, 2.96, 2.14, 2.56, 3.52, 3.35, 3.35, 3.57, 3.73, 3.43, 3.4,
    4.29, 4.94, 7.61, 10.18, 11.27, 9.13, 7.92, 3.36, 0.97, 0.84, 0.2,
  ];

  /** Replays the demand through the gate's slot checks, one request at a time. */
  function replay(
    hour: number,
    stepped: boolean,
  ): {
    served: number;
    fullMinute: number | null;
  } {
    const settings = { ...DEFAULT_PACING, hourlyWeights: PROD_WEIGHTS };
    const cap = 15_000;
    const before = PROD_WEIGHTS.slice(0, hour).reduce((a, b) => a + b, 0);
    const spentBefore = (cap * before) / 100;
    const perMinute = 20;
    let served = 0;
    let fullMinute: number | null = null;
    for (const [minute, demand] of DEMAND_PER_MINUTE.entries()) {
      for (let index = 0; index < perMinute; index += 1) {
        const now = new Date(
          at(hour, minute).getTime() + (index * 60_000) / perMinute,
        );
        const slot = computeHourlySlot({
          capAmount: cap,
          spendToday: spentBefore + served,
          slotSpend: served,
          now,
          settings,
        });
        if (slot.stage === "slotFull") {
          fullMinute ??= minute;
          continue;
        }
        if (stepped && slot.releaseFull) {
          continue;
        }
        served += demand / perMinute;
      }
    }
    return { served, fullMinute };
  }

  it("makes the slot last the hour on the 2026-12-19 demand with the same credits served", () => {
    for (const hour of [0, 4, 9, 12]) {
      const once = replay(hour, false);
      const stepped = replay(hour, true);
      expect(once.fullMinute).not.toBeNull();
      expect(once.fullMinute ?? 60).toBeLessThan(50);
      expect(stepped.fullMinute ?? 60).toBeGreaterThanOrEqual(55);
      // Same total: both serve the whole hour budget (within one request).
      expect(Math.abs(stepped.served - once.served)).toBeLessThan(2);
    }
  });
});

describe("newcomers first", () => {
  const window = {
    from: "2026-12-14T00:00:00.000Z",
    until: "2026-12-15T00:00:00.000Z",
    credits: 10,
  };
  const settings = { ...DEFAULT_PACING, newcomersFirst: window };
  const step = 1000 / SLOT_RELEASE_STEPS;
  /** 03:xx with nothing carried over, `minute` into the hour. */
  const limitAt = (
    minute: number,
    slotSpend: number,
    rules: typeof DEFAULT_PACING = settings,
    now = at(3, minute),
  ): number | null =>
    newcomersFirstLimit(
      computeHourlySlot({
        capAmount: CAP,
        spendToday: 3000 + slotSpend,
        slotSpend,
        now,
        settings: rules,
      }),
      rules,
      now,
    );

  it("keeps the newest step for newcomers and opens what earlier steps left", () => {
    // Minute 12 is the third step: two earlier steps released 2/12.
    expect(limitAt(12, 2 * step)).toBe(10);
    expect(limitAt(12, 2.5 * step)).toBe(10);
    expect(limitAt(12, 1.9 * step)).toBeNull();
  });

  it("applies only from the start up to the end, and never when off", () => {
    const spent = 2 * step;
    expect(limitAt(12, spent, DEFAULT_PACING)).toBeNull();
    const until = (value: string): typeof DEFAULT_PACING => ({
      ...DEFAULT_PACING,
      newcomersFirst: { ...window, until: value },
    });
    expect(limitAt(12, spent, until("2026-12-14T03:12:00.001Z"))).toBe(10);
    expect(limitAt(12, spent, until("2026-12-14T03:12:00.000Z"))).toBeNull();
    const from = (value: string): typeof DEFAULT_PACING => ({
      ...DEFAULT_PACING,
      newcomersFirst: { ...window, from: value },
    });
    expect(limitAt(12, spent, from("2026-12-14T03:12:00.000Z"))).toBe(10);
    expect(limitAt(12, spent, from("2026-12-14T03:12:00.001Z"))).toBeNull();
  });

  it("moves credits of a full hour to newcomers and serves the same total", () => {
    /** One request a second in turn, `demand` credits an hour in all. */
    const replay = (
      demand: number,
      rules: typeof DEFAULT_PACING,
    ): { newcomers: number; heavy: number } => {
      const served = { newcomers: 0, heavy: 0 };
      for (let second = 0; second < 3600; second += 1) {
        const now = new Date(at(3, 0).getTime() + second * 1000);
        const slotSpend = served.newcomers + served.heavy;
        const slot = computeHourlySlot({
          capAmount: CAP,
          spendToday: 3000 + slotSpend,
          slotSpend,
          now,
          settings: rules,
        });
        const isHeavy = second % 3 === 0;
        if (
          slot.stage === "slotFull" ||
          slot.releaseFull ||
          (isHeavy && newcomersFirstLimit(slot, rules, now) !== null)
        ) {
          continue;
        }
        served[isHeavy ? "heavy" : "newcomers"] += demand / 3600;
      }
      return served;
    };
    const before = replay(3000, DEFAULT_PACING);
    const during = replay(3000, settings);
    expect(before.heavy).toBeGreaterThan(300);
    expect(during.heavy).toBeLessThan(20);
    expect(during.newcomers + during.heavy).toBeCloseTo(
      before.newcomers + before.heavy,
      -1,
    );
    // Too few newcomers to fill the hour: the others still get the rest.
    const calm = replay(600, settings);
    expect(calm.heavy).toBeGreaterThan(150);
    expect(calm.newcomers).toBeCloseTo(400, 0);
  });
});
