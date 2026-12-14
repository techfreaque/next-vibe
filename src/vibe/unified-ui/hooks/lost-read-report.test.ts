import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import {
  holdLostReadReport,
  type LostReadSettlement,
  onPagehide,
  settleLostRead,
} from "./lost-read-report";

const KEY = "chat-settings|{}|{}";

describe("held lost-read reports", () => {
  let settlements: LostReadSettlement[] = [];

  beforeEach(() => {
    settlements = [];
    globalThis.__vibeLostReadReports = undefined;
    globalThis.__vibeLostReadUnloadAt = undefined;
    Object.defineProperty(globalThis, "document", {
      value: {
        visibilityState: "visible",
        addEventListener: (): void => {},
        removeEventListener: (): void => {},
      },
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, "window", {
      value: {
        addEventListener: (): void => {},
        removeEventListener: (): void => {},
      },
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, "document", { value: undefined, configurable: true, writable: true });
    Object.defineProperty(globalThis, "window", { value: undefined, configurable: true, writable: true });
  });

  it("counts a read lost right before a non-persisted pagehide as the unload's doing", () => {
    expect(holdLostReadReport(KEY, (s) => settlements.push(s))).toBe(true);
    onPagehide(false, Date.now() + 210);
    expect(settlements).toMatchObject([{ recovered: false, reason: "page-unloaded" }]);
  });

  it("still reports a loss the visitor lived with for longer than the window", () => {
    holdLostReadReport(KEY, (s) => settlements.push(s));
    onPagehide(false, Date.now() + 5_000);
    expect(settlements).toMatchObject([{ recovered: false, reason: "page-left" }]);
  });

  it("does not treat a persisted pagehide (back-forward cache) as an unload", () => {
    holdLostReadReport(KEY, (s) => settlements.push(s));
    onPagehide(true, Date.now() + 100);
    expect(settlements).toMatchObject([{ recovered: false, reason: "page-left" }]);
  });

  it("counts a read that succeeded again as recovered", () => {
    holdLostReadReport(KEY, (s) => settlements.push(s));
    settleLostRead(KEY, { recovered: true, requestId: "r1" });
    expect(settlements).toMatchObject([{ recovered: true }]);
  });
});
