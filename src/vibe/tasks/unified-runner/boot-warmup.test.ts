import { describe, expect, it } from "bun:test";

import { type WarmableTask, warmCronTasks } from "./boot-warmup";

function cron(
  id: string,
  enabled: boolean,
  warmup?: () => Promise<void>,
): WarmableTask {
  return { type: "cron", id, enabled, warmup };
}

describe("warmCronTasks", () => {
  it("warms enabled cron tasks once each, in labelled phases, and reports failures", async () => {
    const ran: string[] = [];
    const phases: string[] = [];
    const tasks: WarmableTask[] = [
      { type: "task-runner", warmup: async () => undefined },
      cron("indexnow-submit", true, async () => {
        ran.push("indexnow-submit");
      }),
      cron("disabled", false, async () => {
        ran.push("disabled");
      }),
      cron("no-warmup", true),
      cron("broken", true, async () => {
        throw new Error("boom");
      }),
    ];
    const result = await warmCronTasks(
      (label) => {
        phases.push(label);
        return () => undefined;
      },
      async () => tasks,
      [],
    );
    expect(ran).toEqual(["indexnow-submit"]);
    expect(result).toEqual({ warmed: ["indexnow-submit"], failed: ["broken"] });
    expect(phases).toEqual([
      "cron-warmup:task-index",
      "cron-warmup:indexnow-submit",
      "cron-warmup:broken",
    ]);
  });

  it("runs extra boot warm-ups after the cron tasks in their own phases", async () => {
    const phases: string[] = [];
    const ran: string[] = [];
    const result = await warmCronTasks(
      (label) => {
        phases.push(label);
        return () => undefined;
      },
      async () => [],
      [
        {
          label: "meta",
          run: async () => {
            ran.push("meta");
          },
        },
        {
          label: "broken",
          run: async () => {
            throw new Error("boom");
          },
        },
      ],
    );
    expect(ran).toEqual(["meta"]);
    expect(result).toEqual({ warmed: ["meta"], failed: ["broken"] });
    expect(phases).toEqual([
      "cron-warmup:task-index",
      "boot-warmup:meta",
      "boot-warmup:broken",
    ]);
  });
});
