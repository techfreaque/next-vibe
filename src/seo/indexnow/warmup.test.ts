import { describe, expect, it } from "bun:test";

import { tasks } from "./task";

describe("IndexNow boot warm-up", () => {
  it("runs the cron's pure steps without submitting", async () => {
    const [task] = tasks;
    expect(task?.type).toBe("cron");
    const warmup = task?.type === "cron" ? task.warmup : undefined;
    expect(warmup).toBeDefined();
    // Reads the stored fingerprints, writes and submits nothing.
    await warmup?.();
    // First DB connection of the test process included.
  }, 30_000);
});
