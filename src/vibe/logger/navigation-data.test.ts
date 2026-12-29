/// <reference path="../unified-ui/hooks/jsdom.d.ts" />
import { expect, it, spyOn } from "bun:test";
import { JSDOM } from "jsdom";

import {
  navigationDataEvidence,
  recordNavigationStart,
} from "./navigation-data";

it("shows how much of a page's data arrived and which page change began meanwhile", () => {
  const page = new JSDOM("", { url: "https://example.com/en-US/story" });
  const saved = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: page.window,
  });
  const now = Date.now();
  const read = (
    path: string,
    startTime: number,
    responseEnd: number,
  ): PerformanceResourceTiming =>
    Object.create(PerformanceResourceTiming.prototype, {
      name: { value: `https://example.com${path}` },
      startTime: { value: startTime },
      responseEnd: { value: responseEnd },
      responseStatus: { value: 200 },
      encodedBodySize: { value: 4096 },
      serverTiming: { value: [] },
    });
  const age = Math.round(performance.now());
  const entries = spyOn(performance, "getEntriesByType").mockReturnValue([
    read("/en-US/user/signup?_rsc=abc12", age - 3000, age - 10),
    read("/en-US/other", age - 2000, age - 1000),
  ]);
  try {
    recordNavigationStart("/en-US/user/signup", "push", now - 3010);
    recordNavigationStart("/en-US/user/login", "push", now - 1000);
    const evidence = navigationDataEvidence(now);
    expect(evidence.navigations.map(({ id, path }) => [id, path])).toEqual([
      [1, "/en-US/user/signup"],
      [2, "/en-US/user/login"],
    ]);
    expect(evidence.reads).toHaveLength(1);
    expect(evidence.reads[0]).toMatchObject({
      id: "abc12",
      path: "/en-US/user/signup",
      status: 200,
      bytes: 4096,
      navigationStartedMeanwhile: 2,
    });
  } finally {
    entries.mockRestore();
    if (saved) {
      Object.defineProperty(globalThis, "window", saved);
    } else {
      Reflect.deleteProperty(globalThis, "window");
    }
  }
});
