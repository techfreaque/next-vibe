import { afterEach, beforeEach, describe, expect, it, jest } from "bun:test";

import {
  holdLostReadReport,
  type LostReadSettlement,
  noteLostReadStarted,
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
    globalThis.__vibeLostReadPageWatch = undefined;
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
    jest.useRealTimers();
    Object.defineProperty(globalThis, "document", { value: undefined, configurable: true, writable: true });
    Object.defineProperty(globalThis, "window", { value: undefined, configurable: true, writable: true });
  });

  it("reports a visible failure even if pagehide immediately follows", () => {
    expect(holdLostReadReport(KEY, (s) => settlements.push(s))).toBe(true);
    onPagehide(false);
    expect(settlements).toMatchObject([{ recovered: false, reason: "page-left" }]);
  });

  it("keeps the report over a persisted pagehide (back-forward cache)", () => {
    holdLostReadReport(KEY, (s) => settlements.push(s));
    onPagehide(true);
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

  it("retries a held read when the page returns before the hidden task runs", () => {
    jest.useFakeTimers();
    const page = new EventTarget();
    let visibility: DocumentVisibilityState = "visible";
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        get visibilityState() {
          return visibility;
        },
        addEventListener: page.addEventListener.bind(page),
        removeEventListener: page.removeEventListener.bind(page),
      },
    });
    const onReturn = jest.fn();
    const stop = onLostReadPageReturn(onReturn);
    try {
      holdLostReadReport(KEY, (s) => settlements.push(s));
      visibility = "hidden";
      page.dispatchEvent(new Event("visibilitychange"));
      visibility = "visible";
      page.dispatchEvent(new Event("visibilitychange"));
      jest.runOnlyPendingTimers();

      expect(onReturn).toHaveBeenCalledTimes(1);
      settleLostRead(KEY, { recovered: true, requestId: "r2" });
      expect(settlements).toMatchObject([
        { recovered: true, requestId: "r2", hiddenBeforeSettle: true },
      ]);
    } finally {
      stop();
    }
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

  it("waits for a read that is still under way when the page hides again (prod _YWar9kTzQ1n649w)", () => {
    const now = Date.now();
    const stop = onLostReadPageReturn(() => noteLostReadStarted(KEY));
    holdLostReadReport(KEY, (s) => settlements.push(s), now);
    onPageHidden();
    onPageVisible(now + 1_000);
    onPageHidden();
    expect(settlements).toEqual([]);

    holdLostReadReport(KEY, (s) => settlements.push(s), now + 3_000);
    stop();
    onPageVisible(now + 4_000);
    onPageHidden();
    expect(settlements).toMatchObject([
      { recovered: false, reason: "not-read-again", readersOnReturn: 0 },
    ]);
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
    onPagehide(false);
    expect(settlements).toMatchObject([
      { recovered: false, reason: "left-unseen" },
    ]);
  });

  it("reports a seen loss when the hidden page unloads later", () => {
    holdLostReadReport(KEY, (s) => settlements.push(s));
    onPageHidden();
    onPagehide(false);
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
