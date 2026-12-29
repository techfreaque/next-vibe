import { describe, expect, it } from "bun:test";

import {
  DEFAULT_BOOT_WARMUPS,
  type WarmableTask,
  warmCronRouteHandlers,
  warmCronTasks,
} from "./boot-warmup";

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

describe("warmCronRouteHandlers", () => {
  it("reports a route absent from the local registry", async () => {
    const failed = await warmCronRouteHandlers(async () => [
      "retired-cron-route-id",
    ]);
    expect(failed).toEqual(["retired-cron-route-id (unknown-route)"]);
  });

  it("loads each enabled cron route once and reports why each failed", async () => {
    const loaded: string[] = [];
    const routes = ["task-watchdog-sweep", "stale-run-reaper", "ai-run", "gone", "excluded", "missing"];
    const failed = await warmCronRouteHandlers(
      async () => [...routes, "ai-run"],
      async (routeId) => {
        loaded.push(routeId);
        if (routeId === "stale-run-reaper") {
          throw new Error("import failed");
        }
        switch (routeId) {
          case "gone":
            return "unknown-route";
          case "excluded":
            return "excluded-from-build";
          case "missing":
            return "missing-handler";
          default:
            return null;
        }
      },
    );
    expect(loaded).toEqual(routes);
    expect(failed).toEqual([
      "stale-run-reaper (import-failed)",
      "gone (unknown-route)",
      "excluded (excluded-from-build)",
      "missing (missing-handler)",
    ]);
  });

  it("reports a warm-up's parts that were not warmed under its label", async () => {
    const result = await warmCronTasks(
      () => () => undefined,
      async () => [],
      [{ label: "cron-route-handlers", run: async () => ["gone"] }],
    );
    expect(result).toEqual({ warmed: [], failed: ["cron-route-handlers:gone"] });
  });

  it("includes AI first-use work in default boot warmups", () => {
    const labels = DEFAULT_BOOT_WARMUPS.map((entry) => entry.label);
    expect(labels).toContain("ai-stream-translations");
    expect(labels).toContain("help-tool-metadata");
    expect(labels).toContain("ai-tool-policy");
    expect(labels).toContain("cortex-prompt-mounts");
  });
});
