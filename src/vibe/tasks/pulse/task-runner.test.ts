import { describe, expect, it } from "bun:test";

import { taskRunners } from "@/generated/tasks/runners";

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
    const { PulseHealthRepository } = await import("./repository");
    expect(typeof PulseHealthRepository.executePulse).toBe("function");
  });
});
