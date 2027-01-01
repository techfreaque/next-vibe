import { describe, expect, test } from "bun:test";

import { describeSlowPage } from "./dev-slow-page";
import { createPageLoad } from "./dev-slow-page-tab";

describe("slow page warning", () => {
  test("names the biggest part first and what the server did meanwhile", () => {
    expect(
      describeSlowPage(
        {
          path: "/en/tools",
          startedAt: 0,
          readyMs: 7200,
          answerMs: 800,
          modules: 2250,
          runningMs: 2300,
        },
        {
          blockedMs: 1200,
          cpuWaitMs: 300,
          browserModules: 12,
          serverModules: 80,
        },
      ),
    ).toBe(
      "[slow page] /en/tools took 7.2 s: 4.1 s loading 2250 modules, 2.3 s running its code in the browser, 0.8 s until the server answered. Meanwhile the dev server was blocked for 1.2 s, waited 0.3 s for a processor, compiled 12 browser and 80 server modules.",
    );
  });

  test("counts a stuck module, and neither a later click nor a hot update", () => {
    const load = createPageLoad(500);
    const module = { kind: "module", name: "/a.tsx" } as const;
    expect(load.add({ ...module, startTime: 600, duration: 8000 })).toBe(true);
    expect(
      load.add({ kind: "task", name: "self", startTime: 8600, duration: 400 }),
    ).toBe(true);
    expect(load.add({ ...module, startTime: 20_000, duration: 50 })).toBe(
      false,
    );
    expect(
      load.add({
        kind: "module",
        name: `/a.tsx?t=${String(Date.now() + 1000)}`,
        startTime: 9100,
        duration: 3000,
      }),
    ).toBe(false);
    expect(load.result()).toEqual({
      readyMs: 9000,
      modules: 1,
      runningMs: 400,
    });
  });
});
