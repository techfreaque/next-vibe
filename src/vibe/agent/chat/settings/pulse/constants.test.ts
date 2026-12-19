import { describe, expect, it } from "bun:test";

import {
  AUTOPILOT_DEFAULT_SCHEDULE,
  defaultAutopilotScheduleForUser,
  defaultDreamerScheduleForUser,
  DREAM_DEFAULT_SCHEDULE,
  generateRandomAutopilotSchedule,
  generateRandomDreamerSchedule,
  MAMA_DEFAULT_SCHEDULE,
  staggeredDefaultMinute,
} from "./constants";

function minuteOf(schedule: string): number {
  return Number(schedule.trim().split(/\s+/u)[0]);
}

describe("user pulse default schedule staggering", () => {
  it("keeps static fallback defaults off minute 0", () => {
    expect(minuteOf(DREAM_DEFAULT_SCHEDULE)).toBeGreaterThanOrEqual(5);
    expect(minuteOf(AUTOPILOT_DEFAULT_SCHEDULE)).toBeGreaterThanOrEqual(5);
    expect(minuteOf(MAMA_DEFAULT_SCHEDULE)).toBeGreaterThanOrEqual(5);
  });

  it("derives deterministic per-user minutes in 5..54 and spreads users", () => {
    const userIds = [
      "1e974bfc-0000-4000-8000-000000000001",
      "96f34ed8-0000-4000-8000-000000000002",
      "b09466c9-0000-4000-8000-000000000003",
      "ef15e4b1-0000-4000-8000-000000000004",
      "0f5d7410-0000-4000-8000-000000000005",
      "2aa6c180-0000-4000-8000-000000000006",
    ];
    const minutes = new Set<number>();
    for (const userId of userIds) {
      const m = staggeredDefaultMinute(userId);
      expect(m).toBe(staggeredDefaultMinute(userId));
      expect(m).toBeGreaterThanOrEqual(5);
      expect(m).toBeLessThanOrEqual(54);
      expect(defaultDreamerScheduleForUser(userId)).toBe(`${m} 2 * * *`);
      expect(defaultAutopilotScheduleForUser(userId)).toBe(`${m} 8 * * 1-5`);
      minutes.add(m);
    }
    expect(minutes.size).toBeGreaterThanOrEqual(4);
  });

  it("keeps random dreamer and autopilot schedules outside the :00..:04 window", () => {
    for (let i = 0; i < 200; i++) {
      const dm = minuteOf(generateRandomDreamerSchedule("UTC"));
      const am = minuteOf(generateRandomAutopilotSchedule("UTC"));
      expect(dm).toBeGreaterThanOrEqual(5);
      expect(dm).toBeLessThanOrEqual(54);
      expect(am).toBeGreaterThanOrEqual(5);
      expect(am).toBeLessThanOrEqual(54);
    }
  });
});

describe("pulse schedule floor", () => {
  it("measures the shortest gap between runs", async () => {
    const { shortestCronGapMinutes } = await import("./schedule-frequency");
    expect(shortestCronGapMinutes("* * * * *")).toBe(1);
    expect(shortestCronGapMinutes("*/30 * * * *")).toBe(30);
    expect(shortestCronGapMinutes("0,45 * * * *")).toBe(15);
    expect(shortestCronGapMinutes("17 * * * *")).toBe(60);
    expect(shortestCronGapMinutes("19 */4 * * *")).toBe(240);
    expect(shortestCronGapMinutes("17 2 * * *")).toBe(1440);
    expect(shortestCronGapMinutes("not a cron")).toBeNull();
  });

  it("refuses AI pulse schedules more frequent than hourly", async () => {
    const { isPulseScheduleTooFrequent } = await import("./schedule-frequency");
    for (const schedule of ["* * * * *", "*/5 * * * *", "*/30 * * * *", "0,30 * * * *"]) {
      expect(isPulseScheduleTooFrequent(schedule)).toBe(true);
    }
    for (const schedule of ["0 * * * *", DREAM_DEFAULT_SCHEDULE, AUTOPILOT_DEFAULT_SCHEDULE, MAMA_DEFAULT_SCHEDULE, "manual-garbage"]) {
      expect(isPulseScheduleTooFrequent(schedule)).toBe(false);
    }
  });
});
