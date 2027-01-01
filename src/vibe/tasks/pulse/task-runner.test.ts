import { describe, expect, it } from "bun:test";

import { taskRunners } from "@/generated/tasks/runners";

import { RunningTaskRegistry } from "../watchdog/registry";
import { warmPulseRepositoryModules } from "./task-runner";

describe("task runners startup index and pulse warmup", () => {
  it("exports only task-runner modules without pulling in cron task definitions", () => {
    expect(taskRunners.length).toBeGreaterThan(0);
    for (const runner of taskRunners) {
      expect(runner.type).toBe("task-runner");
    }
    expect(
      taskRunners.some((runner) => runner.name === "pulseRunner.name"),
    ).toBe(true);
  });

  it("warms pulse repository dependencies in yielded slices", async () => {
    const startedAt = Date.now();
    let immediates = 0;
    const counter = (): void => {
      immediates++;
    };
    const interleave = setInterval(counter, 0);
    try {
      await warmPulseRepositoryModules();
    } finally {
      clearInterval(interleave);
    }
    expect(immediates).toBeGreaterThan(0);
    expect(RunningTaskRegistry.activeSince(startedAt)).toContainEqual(
      expect.objectContaining({
        label: "pulse-warmup:watchdog-handler",
        endedAt: expect.any(Number),
      }),
    );
    const { PulseHealthRepository } = await import("./repository");
    expect(typeof PulseHealthRepository.executePulse).toBe("function");
  });

  it("finds the watchdog route by alias and canonical path", async () => {
    const { getRouteHandler } = await import("@/generated/routes/handlers");
    const { tools } = await import("../watchdog/sweep/route");
    expect(
      Object.is(await getRouteHandler("task-watchdog-sweep"), tools.POST),
    ).toBe(true);
    expect(
      Object.is(
        await getRouteHandler("vibe_tasks_watchdog_sweep_POST"),
        tools.POST,
      ),
    ).toBe(true);
    const { getRouteHandler: getDevRouteHandler } =
      await import("@/generated/routes/handlers-dev");
    expect(
      Object.is(await getDevRouteHandler("task-watchdog-sweep"), tools.POST),
    ).toBe(true);
    expect(
      await getDevRouteHandler("zzzz-nonexistent-verify-route"),
    ).toBeNull();
  });
});

describe("pulse timing", () => {
  it("fires mid-minute, away from the minute-mark steal bursts", async () => {
    const { PULSE_SECOND_OFFSET_MS } = await import("./timing");
    const { msUntilNextPulse } =
      await import("./task-runner");
    const minute = Date.UTC(2026, 11, 18, 15, 0, 0);
    const firesAt = (now: number, interval: number): number =>
      now + msUntilNextPulse(now, interval);
    // A pulse that ended at :31 waits for :30 of the next minute.
    expect(firesAt(minute + 31_000, 60_000)).toBe(
      minute + 60_000 + PULSE_SECOND_OFFSET_MS,
    );
    // A pulse that drifted onto the minute mark moves to :30 of that minute.
    expect(firesAt(minute + 2_000, 60_000)).toBe(
      minute + PULSE_SECOND_OFFSET_MS,
    );
    // Exactly on the slot: the next slot, never zero wait.
    expect(firesAt(minute + PULSE_SECOND_OFFSET_MS, 60_000)).toBe(
      minute + 60_000 + PULSE_SECOND_OFFSET_MS,
    );
    // A 5-minute pulse interval keeps its spacing and the offset.
    expect(firesAt(minute + 31_000, 300_000)).toBe(
      minute + 300_000 + PULSE_SECOND_OFFSET_MS,
    );
  });
});
