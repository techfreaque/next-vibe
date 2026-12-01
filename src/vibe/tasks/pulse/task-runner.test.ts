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
