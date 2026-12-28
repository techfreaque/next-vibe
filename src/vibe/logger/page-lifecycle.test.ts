import { describe, expect, it } from "bun:test";

import {
  createPageLifecycle,
  DEVICE_SLEEP_MIN_MS,
  LIFECYCLE_TICK_MS,
  type PageLifecycle,
  type PageLifecycleEnv,
} from "./page-lifecycle";

interface FakePage {
  lifecycle: PageLifecycle;
  advance: (ms: number) => void;
  /** Wall time moves, the monotonic clock and timers do not. */
  sleep: (ms: number) => void;
  /** Wall and monotonic time move, timers do not (OS without clock pause). */
  stall: (ms: number) => void;
  fire: (
    event:
      | "pagehide"
      | "pageshow"
      | "online"
      | "offline"
      | "visibilitychange"
      | "freeze"
      | "resume",
    persisted?: boolean,
  ) => void;
  setVisible: (visible: boolean) => void;
  setOnline: (online: boolean) => void;
  startDocumentNavigation: () => AbortController;
  now: () => number;
}

function fakePage(): FakePage {
  let wall = 1_000_000;
  let mono = 0;
  let visible = true;
  let online = true;
  const handlers = new Map<string, ((persisted: boolean) => void)[]>();
  const ticks: { every: number; next: number; run: () => void }[] = [];
  let startDocumentNavigation = (): AbortController => new AbortController();
  const on = (event: string, handler: (persisted: boolean) => void): void => {
    handlers.set(event, [...(handlers.get(event) ?? []), handler]);
  };
  const env: PageLifecycleEnv = {
    now: () => wall,
    monotonicNow: () => mono,
    isVisible: () => visible,
    isOnline: () => online,
    addWindowListener: on,
    addDocumentListener: (event, handler) => on(event, () => handler()),
    observeDocumentNavigation: (handler) => {
      startDocumentNavigation = () => {
        const navigation = new AbortController();
        handler(() => !navigation.signal.aborted);
        return navigation;
      };
    },
    setInterval: (run, every) => {
      ticks.push({ every, next: wall + every, run });
    },
  };
  const lifecycle = createPageLifecycle(env);
  const advance = (ms: number): void => {
    const end = wall + ms;
    for (;;) {
      const due = ticks
        .filter((tick) => tick.next <= end)
        .toSorted((a, b) => a.next - b.next)[0];
      if (!due) {
        break;
      }
      // A timer that came due while the device slept fires at the wake.
      const at = Math.max(wall, due.next);
      mono += at - wall;
      wall = at;
      due.next = at + due.every;
      due.run();
    }
    mono += end - wall;
    wall = end;
  };
  return {
    lifecycle,
    advance,
    sleep: (ms) => {
      wall += ms;
    },
    stall: (ms) => {
      wall += ms;
      mono += ms;
    },
    fire: (event, persisted = false) => {
      for (const handler of handlers.get(event) ?? []) {
        handler(persisted);
      }
    },
    setVisible: (value) => {
      visible = value;
    },
    setOnline: (value) => {
      online = value;
    },
    now: () => wall,
    startDocumentNavigation: () => startDocumentNavigation(),
  };
}

describe("page lifecycle", () => {
  it("reports document navigation timing without treating an unexplained cut as teardown", () => {
    const page = fakePage();
    const startedAt = page.now();
    page.advance(20);
    const navigation = page.startDocumentNavigation();
    page.advance(10);
    const span = { startedAt, failedAt: page.now() };
    page.advance(1_083);
    page.fire("pagehide");
    expect(page.lifecycle.lifecycleEvidence(span)).toMatchObject({
      documentNavigationOffsetMs: -10,
      transportPagehideAfterFailureMs: 1_083,
      transportPagehidePersisted: false,
      lifecycle: { reason: null },
    });
    const interruptedLoad = { ...span, navigationInterruptibleSince: startedAt };
    expect(page.lifecycle.lifecycleCause(interruptedLoad)).toEqual({
      reason: "teardown",
      evidence: {
        documentNavigationOffsetMs: -10,
        hiddenAtFailure: false,
        pagehideAfterFailureMs: 1_083,
      },
    });
    expect(
      page.lifecycle.lifecycleCause({
        ...span,
        navigationInterruptibleSince: startedAt + 21,
      }),
    ).toBeNull();
    navigation.abort();
    expect(page.lifecycle.lifecycleCause(interruptedLoad)).toBeNull();
    expect(page.lifecycle.lifecycleEvidence(span)).not.toHaveProperty(
      "documentNavigationOffsetMs",
    );
  });
  it("classifies a failure 3 ms before a non-persisted pagehide as teardown", () => {
    const page = fakePage();
    const startedAt = page.now();
    page.advance(2_000);
    const failedAt = page.now();
    page.advance(3);
    page.fire("pagehide");
    expect(page.lifecycle.lifecycleCause({ startedAt, failedAt })).toEqual({
      reason: "teardown",
      evidence: {
        pagehideAfterFailureMs: 3,
        hiddenAtFailure: false,
        teardownLeadMs: 1_000,
      },
    });
  });

  it("classifies a request the unload cut as teardown also when its failure arrives after pagehide", () => {
    const page = fakePage();
    const startedAt = page.now();
    page.advance(765);
    page.fire("pagehide", false);
    page.advance(9);
    const failedAt = page.now();
    expect(page.lifecycle.lifecycleCause({ startedAt, failedAt })).toEqual({
      reason: "teardown",
      evidence: { failureAfterPagehideMs: 9 },
    });
    // Started after the pagehide, or the page came back: not this unload.
    expect(
      page.lifecycle.lifecycleCause({ startedAt: failedAt, failedAt }),
    ).toBeNull();
    page.fire("pageshow", true);
    page.advance(5);
    expect(
      page.lifecycle.lifecycleCause({ startedAt, failedAt: page.now() }),
    ).toBeNull();
  });

  it("keeps a failure 1.5 s before pagehide unexplained unless the browser cancelled the load", () => {
    const page = fakePage();
    const startedAt = page.now();
    const failedAt = page.now();
    page.advance(1_500);
    page.fire("pagehide");
    expect(page.lifecycle.lifecycleCause({ startedAt, failedAt })).toBeNull();
    expect(
      page.lifecycle.lifecycleCause({
        startedAt,
        failedAt,
        cancelledByBrowser: true,
      })?.reason,
    ).toBe("teardown");
  });

  it("settles whether the page was leaving at pagehide, however slowly the next document answers", () => {
    const page = fakePage();
    const fates: (string | null)[] = [];
    const startedAt = page.now();
    page.advance(100);
    page.startDocumentNavigation();
    page.advance(131);
    page.lifecycle.whenPageFateKnown(
      {
        startedAt,
        failedAt: page.now(),
        navigationInterruptibleSince: startedAt,
      },
      (cause) => fates.push(cause?.reason ?? null),
    );
    // A request that still gets through while the next page loads is no proof.
    page.lifecycle.notePageAnswered();
    page.advance(60_000);
    expect(fates).toEqual([]);
    page.fire("pagehide");
    page.fire("pagehide");
    expect(fates).toEqual(["teardown"]);
  });

  it("settles that the page stayed with the next answer, and never by waiting", () => {
    const page = fakePage();
    const fates: (string | null)[] = [];
    const fail = (): void =>
      page.lifecycle.whenPageFateKnown(
        { startedAt: page.now(), failedAt: page.now() },
        (cause) => fates.push(cause?.reason ?? null),
      );
    fail();
    page.advance(60_000);
    expect(fates).toEqual([]);
    page.lifecycle.notePageAnswered();
    expect(fates).toEqual([null]);

    // No answer ever came and the page left much later: still a failure.
    fail();
    page.advance(60_000);
    page.fire("pagehide");
    expect(fates).toEqual([null, null]);

    // A navigation the visitor cancelled leaves the page in place.
    page.fire("pageshow");
    page.advance(1);
    const navigation = page.startDocumentNavigation();
    fail();
    page.lifecycle.notePageAnswered();
    expect(fates).toHaveLength(2);
    navigation.abort();
    page.lifecycle.notePageAnswered();
    expect(fates).toEqual([null, null, null]);
  });

  it("names a BFCache store page-cached, not teardown", () => {
    const page = fakePage();
    const startedAt = page.now();
    page.fire("pagehide", true);
    expect(
      page.lifecycle.lifecycleCause({ startedAt, failedAt: page.now() })?.reason,
    ).toBe("page-cached");
  });

  it("does not call it teardown when a hidden page came back before it unloaded", () => {
    const page = fakePage();
    page.setVisible(false);
    page.fire("visibilitychange");
    const startedAt = page.now();
    page.advance(100);
    const failedAt = page.now();
    page.advance(100);
    page.setVisible(true);
    page.fire("visibilitychange");
    page.advance(100);
    page.fire("pagehide");
    expect(page.lifecycle.lifecycleCause({ startedAt, failedAt })).toBeNull();
  });

  it("detects a Mac sleep from the clock jump, also while hidden", () => {
    const page = fakePage();
    page.setVisible(false);
    page.fire("visibilitychange");
    page.advance(LIFECYCLE_TICK_MS);
    const startedAt = page.now();
    page.sleep(900_000);
    page.advance(1_000);
    const cause = page.lifecycle.lifecycleCause({
      startedAt,
      failedAt: page.now(),
    });
    expect(cause?.reason).toBe("device-sleep");
    expect(cause?.evidence["sleepDetectedBy"]).toBe("clock-jump");
    expect(cause?.evidence["sleptMs"]).toBe(900_000);
    expect(page.lifecycle.lastWakeAt()).toBe(page.now() - 1_000);
  });

  it("detects a visible page whose timers stopped, but not a throttled hidden one", () => {
    const page = fakePage();
    page.advance(LIFECYCLE_TICK_MS);
    page.stall(60_000);
    expect(page.lifecycle.checkDeviceSleep()?.detectedBy).toBe("timer-gap");

    const hidden = fakePage();
    hidden.setVisible(false);
    hidden.fire("visibilitychange");
    hidden.advance(LIFECYCLE_TICK_MS);
    hidden.stall(60_000);
    expect(hidden.lifecycle.checkDeviceSleep()).toBeNull();
  });

  it("associates a wake only with an operation that spanned the sleep", () => {
    const page = fakePage();
    page.advance(LIFECYCLE_TICK_MS);
    const startedAt = page.now();
    page.sleep(DEVICE_SLEEP_MIN_MS * 3);
    page.advance(15_000);
    const failedAt = page.now();
    expect(page.lifecycle.lifecycleCause({ startedAt, failedAt })?.reason).toBe(
      "device-sleep",
    );
    expect(
      page.lifecycle.lifecycleCause({
        startedAt: failedAt - 14_000,
        failedAt,
      }),
    ).toBeNull();
    page.advance(10_000);
    expect(
      page.lifecycle.lifecycleCause({ startedAt, failedAt: page.now() }),
    ).toBeNull();
  });

  it("puts offline first and records the gap", () => {
    const page = fakePage();
    const startedAt = page.now();
    page.setOnline(false);
    page.fire("offline");
    page.advance(400);
    const cause = page.lifecycle.lifecycleCause({
      startedAt,
      failedAt: page.now(),
    });
    expect(cause).toEqual({
      reason: "offline",
      evidence: { onlineAtFailure: false, offlineBeforeFailureMs: 400 },
    });
  });

  it("names a frozen page that resumed right before the failure", () => {
    const page = fakePage();
    const startedAt = page.now();
    page.fire("freeze");
    page.advance(2_000);
    page.fire("resume");
    page.advance(500);
    expect(
      page.lifecycle.lifecycleCause({ startedAt, failedAt: page.now() })?.reason,
    ).toBe("frozen");
    expect(
      page.lifecycle.lifecycleCause({
        startedAt: page.now() - 100,
        failedAt: page.now(),
      }),
    ).toBeNull();
  });

  it("puts the reason and a relative trail in every report", () => {
    const page = fakePage();
    const startedAt = page.now();
    page.advance(10);
    page.setVisible(false);
    page.fire("visibilitychange");
    page.advance(10);
    const failedAt = page.now();
    expect(page.lifecycle.lifecycleEvidence({ startedAt, failedAt })).toEqual({
      lifecycle: { reason: null, trail: ["hidden@-10"] },
    });
  });

  it("runs listeners after the event is recorded", () => {
    const page = fakePage();
    let seen: number | null = null;
    page.lifecycle.onPageLifecycle("pagehide", () => {
      seen = page.lifecycle.pageUnloadedSince(0);
    });
    page.fire("pagehide");
    expect(seen).not.toBeNull();
  });
});
