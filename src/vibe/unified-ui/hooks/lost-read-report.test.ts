import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import {
  holdLostReadReport,
  type LostReadSettlement,
  onLostReadPageReturn,
  onPageHidden,
  onPagehide,
  onPageVisible,
  settleLostRead,
} from "./lost-read-report";

const KEY = "chat-settings|{}|{}";

describe("held lost-read reports", () => {
  let settlements: LostReadSettlement[] = [];

  beforeEach(() => {
    settlements = [];
    globalThis.__vibeLostReadReports = undefined;
    globalThis.__vibeLostReadUnloadAt = undefined;
    globalThis.__vibeLostReadReturnListeners = undefined;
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

  it("keeps the report over a persisted pagehide (back-forward cache)", () => {
    holdLostReadReport(KEY, (s) => settlements.push(s));
    onPagehide(true, Date.now() + 100);
    expect(settlements).toEqual([]);
  });

  it("reads a loss again when the hidden page returns and counts the recovery", () => {
    let returns = 0;
    const stop = onLostReadPageReturn(() => {
      returns += 1;
    });
    holdLostReadReport(KEY, (s) => settlements.push(s));
    onPageHidden();
    expect(settlements).toEqual([]);
    onPageVisible();
    expect(returns).toBe(1);
    settleLostRead(KEY, { recovered: true, requestId: "r2" });
    stop();
    expect(settlements).toMatchObject([
      { recovered: true, requestId: "r2", hiddenBeforeSettle: true },
    ]);
  });

  it("keeps holding a read lost again right after the return", () => {
    const now = Date.now();
    holdLostReadReport(KEY, (s) => settlements.push(s), now);
    onPageHidden();
    onPageVisible(now + 1_000);
    holdLostReadReport(KEY, (s) => settlements.push(s), now + 1_050);
    onPageHidden();
    expect(settlements).toEqual([]);
    settleLostRead(KEY, { recovered: true, requestId: "r3" });
    expect(settlements).toMatchObject([{ recovered: true, lostAttempts: 2 }]);
  });

  it("reports a loss nothing read again while the page was back", () => {
    const now = Date.now();
    holdLostReadReport(KEY, (s) => settlements.push(s), now);
    onPageHidden();
    onPageVisible(now + 1_000);
    onPageHidden();
    expect(settlements).toMatchObject([
      { recovered: false, reason: "not-read-again", hiddenBeforeSettle: true },
    ]);
  });

  it("counts a read lost on a hidden page that unloaded without showing it", () => {
    Object.defineProperty(globalThis, "document", {
      value: {
        visibilityState: "hidden",
        addEventListener: (): void => {},
        removeEventListener: (): void => {},
      },
      configurable: true,
      writable: true,
    });
    expect(holdLostReadReport(KEY, (s) => settlements.push(s))).toBe(true);
    onPagehide(false, Date.now() + 5_000);
    expect(settlements).toMatchObject([
      { recovered: false, reason: "left-unseen" },
    ]);
  });

  it("reports a seen loss when the hidden page unloads later", () => {
    holdLostReadReport(KEY, (s) => settlements.push(s));
    onPageHidden();
    onPagehide(false, Date.now() + 5_000);
    expect(settlements).toMatchObject([
      { recovered: false, reason: "page-left" },
    ]);
  });

  it("counts a read that succeeded again as recovered", () => {
    holdLostReadReport(KEY, (s) => settlements.push(s));
    settleLostRead(KEY, { recovered: true, requestId: "r1" });
    expect(settlements).toMatchObject([{ recovered: true }]);
  });
});
