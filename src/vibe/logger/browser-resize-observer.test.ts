/// <reference path="../unified-ui/hooks/jsdom.d.ts" />

import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import {
  isClosedPopperResizeObserverDelivery,
  isResizeObserverLoopMessage,
  isResizingResizeObserverRepeat,
  isSettledResizeObserverDelivery,
  isPopperFollowingItsTrigger,
  isStableResizeObserverRepeat,
  observeResizeObserverDelivery,
  trackResizeObserverDeliveries,
} from "./browser-resize-observer";
import {
  isClientOperationalOutcome,
  OperationalOutcome,
} from "./operational-outcomes";

const browserGlobals = [
  "window",
  "document",
  "HTMLElement",
  "requestAnimationFrame",
  "cancelAnimationFrame",
] as const;
const originalGlobals = browserGlobals.map((name) => ({
  name,
  descriptor: Object.getOwnPropertyDescriptor(globalThis, name),
}));

let dom: JSDOM;
let nextFrame: number;
const frames = new Map<number, FrameRequestCallback>();

function renderFrame(): void {
  const pending = [...frames.values()];
  frames.clear();
  for (const callback of pending) {
    callback(performance.now());
  }
}

beforeEach(() => {
  dom = new JSDOM("<!doctype html><div data-radix-scroll-area-viewport></div>");
  Object.defineProperty(dom.window.document, "visibilityState", {
    value: "visible",
  });
  nextFrame = 0;
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    HTMLElement: dom.window.HTMLElement,
    requestAnimationFrame: (callback: FrameRequestCallback): number => {
      const id = ++nextFrame;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame: (id: number): void => {
      frames.delete(id);
    },
  });
});

afterEach(() => {
  dom.window.dispatchEvent(new dom.window.Event("pagehide"));
  dom.window.close();
  frames.clear();
  for (const { name, descriptor } of originalGlobals) {
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
});

type Delivery = Parameters<Parameters<typeof observeResizeObserverDelivery>[1]>[0];

describe("ResizeObserver delivery diagnostics", () => {
  it("joins the open tooltip to an allowlisted control and records its placement change", () => {
    const { document } = dom.window;
    document.body.insertAdjacentHTML(
      "beforeend",
      '<button data-tour="speech-input" data-state="delayed-open" aria-describedby="private-tooltip"></button><div data-radix-popper-content-wrapper><div data-side="top"><span id="private-tooltip" role="tooltip">Private text</span></div></div>',
    );
    const reports: Delivery[] = [];
    observeResizeObserverDelivery(true, (sample) => {
      reports.push(sample);
    });
    renderFrame();
    document.querySelector("[data-side]")?.setAttribute("data-side", "bottom");
    renderFrame();
    expect(reports[0]?.tooltip).toEqual({
      before: { width: 0, height: 0, side: "top" },
      after: { width: 0, height: 0, side: "bottom" },
      control: "speech-input",
    });
    expect(JSON.stringify(reports)).not.toContain("private-tooltip");
    expect(JSON.stringify(reports)).not.toContain("Private text");
  });

  it("measures a disappearing model picker without logging its DOM identifier", () => {
    const { document } = dom.window;
    document.body.insertAdjacentHTML(
      "beforeend",
      '<button data-testid="model-picker-trigger" aria-expanded="true" aria-controls="private-popup"></button><div data-radix-popper-content-wrapper><div id="private-popup" role="dialog"></div></div>',
    );
    const popup = document.getElementById("private-popup");
    if (popup) {
      Object.defineProperty(popup, "scrollHeight", { value: 128 });
    }
    const reports: Delivery[] = [];
    observeResizeObserverDelivery(true, (sample) => {
      reports.push(sample);
    });
    renderFrame();
    popup?.remove();
    renderFrame();
    expect(reports[0]?.modelPicker).toEqual({
      before: { width: 0, height: 0, scrollHeight: 128 },
      after: null,
    });
    expect(JSON.stringify(reports)).not.toContain("private-popup");
  });

  it("captures two frames and reports only changes in fixed layout surfaces", () => {
    const reports: Delivery[] = [];
    observeResizeObserverDelivery(true, (sample) => {
      reports.push(sample);
    });
    renderFrame();
    expect(reports).toHaveLength(0);
    const oldScrollArea = dom.window.document.querySelector("[data-radix-scroll-area-viewport]");
    const replacement = dom.window.document.createElement("div");
    replacement.id = "private-dom-id";
    replacement.setAttribute("data-radix-scroll-area-viewport", "");
    oldScrollArea?.replaceWith(replacement);
    renderFrame();
    expect(reports).toHaveLength(1);
    expect(reports[0]).toMatchObject({
      observation: "two-frames",
      animationFrames: 2,
      surfaceChanges: { document: "stable", scrollArea: "replaced" },
    });
    expect(JSON.stringify(reports)).not.toContain("private-dom-id");
  });

  it("keeps sampling while a popper still resizes and reports it settled once two frames match", () => {
    const popper = dom.window.document.createElement("div");
    popper.setAttribute("data-radix-popper-content-wrapper", "");
    dom.window.document.body.append(popper);
    let height = 100;
    popper.getBoundingClientRect = (): DOMRect => ({
      width: 200,
      height,
      top: 0,
      left: 0,
      right: 200,
      bottom: height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    const reports: Delivery[] = [];
    observeResizeObserverDelivery(true, (sample) => {
      reports.push(sample);
    });
    height = 120;
    renderFrame();
    height = 140;
    renderFrame();
    expect(reports).toHaveLength(0);
    renderFrame();
    expect(reports).toHaveLength(1);
    expect(reports[0]).toMatchObject({
      observation: "settled",
      animationFrames: 3,
      surfaceChanges: { popper: "resized" },
      resizedBoxes: {
        popper: {
          before: { width: 200, height: 100 },
          after: { width: 200, height: 140 },
        },
      },
    });
    expect(isSettledResizeObserverDelivery(reports[0] as Delivery)).toBe(true);
  });

  it("does not call a replaced surface a settled resize", () => {
    expect(
      isSettledResizeObserverDelivery({
        observation: "settled",
        animationFrames: 3,
        surfaceChanges: { popper: "replaced" },
      }),
    ).toBe(false);
    expect(
      isSettledResizeObserverDelivery({
        observation: "settled",
        animationFrames: 2,
        surfaceChanges: { popper: "resized" },
      }),
    ).toBe(false);
  });

  it("reports every warning when a second native notice or pagehide ends observation", () => {
    const reports: Delivery[] = [];
    const report = (sample: Delivery): void => {
      reports.push(sample);
    };
    observeResizeObserverDelivery(true, report);
    observeResizeObserverDelivery(true, report);
    observeResizeObserverDelivery(false, report);
    dom.window.dispatchEvent(new dom.window.Event("pagehide"));
    renderFrame();
    expect(reports.map(({ observation }) => observation)).toEqual([
      "repeat",
      "untrusted",
      "pagehide",
    ]);
    expect(frames.size).toBe(0);
  });

  it("recognizes the native messages without treating arbitrary errors as observer delivery", () => {
    expect(isResizeObserverLoopMessage("ResizeObserver loop limit exceeded")).toBe(true);
    expect(
      isResizeObserverLoopMessage("ResizeObserver loop completed with undelivered notifications."),
    ).toBe(true);
    expect(
      isResizeObserverLoopMessage("Fixture Error: ResizeObserver loop limit exceeded"),
    ).toBe(false);
  });

  it("marks only two-frame all-stable deliveries as settled and keeps repeats or layout changes as errors", () => {
    expect(
      isSettledResizeObserverDelivery({
        observation: "two-frames",
        elapsedMs: 43,
        animationFrames: 2,
        surfaceChanges: {
          document: "stable",
          popper: "stable",
          chatMessages: "stable",
        },
      }),
    ).toBe(true);
    expect(
      isClientOperationalOutcome(OperationalOutcome.RESIZE_OBSERVER_SETTLED),
    ).toBe(true);
    expect(
      isSettledResizeObserverDelivery({
        observation: "repeat",
        elapsedMs: 12,
        animationFrames: 1,
        surfaceChanges: { document: "stable" },
      }),
    ).toBe(false);
    expect(
      isSettledResizeObserverDelivery({
        observation: "deadline",
        elapsedMs: 250,
        animationFrames: 1,
        surfaceChanges: { document: "stable" },
      }),
    ).toBe(false);
    expect(
      isSettledResizeObserverDelivery({
        observation: "hidden",
      }),
    ).toBe(false);
    expect(
      isSettledResizeObserverDelivery({
        observation: "untrusted",
      }),
    ).toBe(false);
    expect(
      isSettledResizeObserverDelivery({
        observation: "pagehide",
        elapsedMs: 20,
        animationFrames: 1,
        surfaceChanges: { document: "stable" },
      }),
    ).toBe(false);
    expect(
      isSettledResizeObserverDelivery({
        observation: "two-frames",
        elapsedMs: 32,
        animationFrames: 2,
        surfaceChanges: { document: "stable", popper: "resized" },
      }),
    ).toBe(false);
    expect(
      isSettledResizeObserverDelivery({
        observation: "two-frames",
        elapsedMs: 32,
        animationFrames: 2,
        surfaceChanges: {},
      }),
    ).toBe(false);
  });

  it("treats a notice from a closing popper as settled only when nothing else moved", () => {
    const closed = {
      popper: "removed" as const,
      document: "stable" as const,
      chatMessages: "stable" as const,
    };
    for (const observation of ["two-frames", "deadline", "settled"] as const) {
      expect(
        isClosedPopperResizeObserverDelivery({
          observation,
          animationFrames: 2,
          surfaceChanges: closed,
        }),
      ).toBe(true);
    }
    expect(
      isClosedPopperResizeObserverDelivery({
        observation: "deadline",
        surfaceChanges: { ...closed, chatMessages: "resized" },
      }),
    ).toBe(false);
    expect(
      isClosedPopperResizeObserverDelivery({
        observation: "deadline",
        surfaceChanges: { ...closed, popper: "resized" },
      }),
    ).toBe(false);
    expect(
      isClosedPopperResizeObserverDelivery({
        observation: "pagehide",
        surfaceChanges: closed,
      }),
    ).toBe(false);
    expect(
      isClosedPopperResizeObserverDelivery({
        observation: "repeat",
        surfaceChanges: closed,
      }),
    ).toBe(false);
    expect(
      isClosedPopperResizeObserverDelivery({
        observation: "deadline",
        surfaceChanges: { popper: "removed" },
      }),
    ).toBe(false);
  });

  it("waits for the page behind a closed popper to settle (prod g555eZuAr-kua-K5)", () => {
    const { document } = dom.window;
    document.body.insertAdjacentHTML(
      "beforeend",
      "<div data-radix-popper-content-wrapper></div>",
    );
    let height = 5102;
    document.documentElement.getBoundingClientRect = (): DOMRect => ({
      width: 1606,
      height,
      top: 0,
      left: 0,
      right: 1606,
      bottom: height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    const reports: Delivery[] = [];
    observeResizeObserverDelivery(true, (sample) => {
      reports.push(sample);
    });
    document.querySelector("[data-radix-popper-content-wrapper]")?.remove();
    renderFrame();
    height = 5075;
    renderFrame();
    expect(reports).toHaveLength(0);
    renderFrame();
    expect(reports).toHaveLength(1);
    const [sample] = reports;
    expect(sample).toMatchObject({
      observation: "settled",
      surfaceChanges: { popper: "removed", document: "resized" },
    });
    expect(
      sample ? isClosedPopperResizeObserverDelivery(sample) : false,
    ).toBe(true);
    expect(
      sample
        ? isClosedPopperResizeObserverDelivery({
            ...sample,
            observation: "deadline",
          })
        : true,
    ).toBe(false);
  });

  it("leaves a stable repeat to the next notice's own sample", () => {
    // Prod f6a23b43: a second notice 6 ms later, every surface stable.
    expect(
      isStableResizeObserverRepeat({
        observation: "repeat",
        elapsedMs: 6,
        animationFrames: 1,
        surfaceChanges: {
          document: "stable",
          popper: "stable",
          scrollArea: "stable",
          chatMessages: "stable",
        },
      }),
    ).toBe(true);
    expect(
      isStableResizeObserverRepeat({
        observation: "repeat",
        elapsedMs: 6,
        animationFrames: 1,
        surfaceChanges: { document: "stable", popper: "resized" },
      }),
    ).toBe(false);
    expect(
      isStableResizeObserverRepeat({
        observation: "pagehide",
        elapsedMs: 6,
        animationFrames: 1,
        surfaceChanges: { document: "stable" },
      }),
    ).toBe(false);
    expect(
      isStableResizeObserverRepeat({ observation: "repeat", surfaceChanges: {} }),
    ).toBe(false);
  });

  it("needs two measured frames before a repeat past the window counts as a loop (prod p8ewf4YmYUC0v2G6)", () => {
    const slowFrame = {
      observation: "repeat",
      elapsedMs: 251,
      animationFrames: 1,
      episodeFrames: 1,
      surfaceChanges: { document: "stable", popper: "stable" },
    } as const;
    expect(isStableResizeObserverRepeat(slowFrame)).toBe(true);
    expect(
      isStableResizeObserverRepeat({ ...slowFrame, episodeFrames: 2 }),
    ).toBe(false);
  });

  it("records allowlisted dialog popper owner and layout without logging private ids", () => {
    const { document } = dom.window;
    document.body.insertAdjacentHTML(
      "beforeend",
      '<button data-testid="skill-selector-trigger" aria-expanded="true" aria-controls="radix-private-123"></button><div data-radix-popper-content-wrapper style="--radix-popper-available-height: 339px"><div data-side="bottom"><div id="radix-private-123" role="dialog">Private content</div></div></div>',
    );
    const dialog = document.getElementById("radix-private-123");
    if (dialog) {
      Object.defineProperty(dialog, "scrollHeight", { value: 240 });
    }
    const reports: Delivery[] = [];
    observeResizeObserverDelivery(true, (sample) => {
      reports.push(sample);
    });
    renderFrame();
    renderFrame();
    expect(reports[0]?.dialogPopper).toEqual({
      before: { width: 0, height: 0, scrollHeight: 240, side: "bottom", triggerTop: 0, scrollY: 0, availableHeight: "339px" },
      after: { width: 0, height: 0, scrollHeight: 240, side: "bottom", triggerTop: 0, scrollY: 0, availableHeight: "339px" },
      owner: "skill-selector-trigger",
    });
    expect(JSON.stringify(reports)).not.toContain("radix-private-123");
    expect(JSON.stringify(reports)).not.toContain("Private content");
  });

  it("records viewport changes for the dialog's matching trigger", () => {
    const { document } = dom.window;
    const visualViewport = {
      width: 344,
      height: 591,
      offsetTop: 0,
      scale: 1,
    };
    Object.defineProperty(dom.window, "visualViewport", {
      value: visualViewport,
    });
    document.body.insertAdjacentHTML(
      "beforeend",
      '<button data-testid="sidebar-toggle" aria-expanded="true" aria-controls="sidebar-panel"></button><button data-testid="model-picker-trigger" aria-expanded="true" aria-controls="radix-:r1:"></button><div data-radix-popper-content-wrapper style="--radix-popper-available-height: 453.33px"><div data-side="bottom"><div id="radix-:r1:" role="dialog">Picker</div></div></div>',
    );
    const trigger = document.querySelector(
      '[data-testid="model-picker-trigger"]',
    );
    if (trigger instanceof dom.window.HTMLElement) {
      trigger.getBoundingClientRect = (): DOMRect => ({
        width: 623,
        height: 56,
        top: 142,
        left: 0,
        right: 623,
        bottom: 198,
        x: 0,
        y: 142,
        toJSON: () => ({}),
      });
    }
    const reports: Delivery[] = [];
    observeResizeObserverDelivery(true, (sample) => {
      reports.push(sample);
    });
    visualViewport.height = 438;
    visualViewport.offsetTop = 90;
    renderFrame();
    renderFrame();
    expect(reports[0]?.dialogPopper).toMatchObject({
      owner: "model-picker-trigger",
      before: {
        triggerTop: 142,
        availableHeight: "453.33px",
        visualViewport: { width: 344, height: 591, offsetTop: 0, scale: 1 },
      },
      after: {
        triggerTop: 142,
        visualViewport: { width: 344, height: 438, offsetTop: 90, scale: 1 },
      },
    });
  });

  it("knows a popper that follows its trigger while the page scrolls", () => {
    // Prod _RBFbC3kwiqzBsxL: one frame took 408 ms, the page scrolled 46 px.
    const before = {
      width: 599,
      height: 353,
      scrollHeight: 352,
      side: "bottom",
      triggerTop: 124,
      scrollY: 354,
      availableHeight: "353.33px",
    };
    const after = {
      ...before,
      height: 399,
      scrollHeight: 398,
      triggerTop: 78,
      scrollY: 400,
      availableHeight: "399.33px",
    };
    const sample: Delivery = {
      observation: "repeat",
      elapsedMs: 408,
      animationFrames: 1,
      surfaceChanges: { document: "stable", popper: "resized" },
      dialogPopper: { before, after, owner: "model-picker-trigger" },
    };
    const withAfter = (change: Partial<typeof after>): Delivery => ({
      ...sample,
      dialogPopper: { before, after: { ...after, ...change }, owner: null },
    });
    expect(isPopperFollowingItsTrigger(sample)).toBe(true);
    // Grew on its own, grew more than it moved, or something else moved too.
    expect(isPopperFollowingItsTrigger(withAfter({ triggerTop: 124 }))).toBe(
      false,
    );
    expect(isPopperFollowingItsTrigger(withAfter({ height: 430 }))).toBe(false);
    expect(isPopperFollowingItsTrigger(withAfter({ scrollY: 354 }))).toBe(
      false,
    );
    expect(
      isPopperFollowingItsTrigger({
        ...sample,
        surfaceChanges: { document: "resized", popper: "resized" },
      }),
    ).toBe(false);
  });

  it("knows a following popper that was measured one scroll step late", () => {
    const layout = (
      height: number,
      triggerTop: number,
      scrollY: number,
      room = height,
    ): NonNullable<Delivery["dialogPopper"]>["before"] => ({
      width: 351,
      height,
      scrollHeight: height,
      side: "top",
      triggerTop,
      scrollY,
      availableHeight: `${room}px`,
    });
    const follows = (
      before: ReturnType<typeof layout>,
      after: ReturnType<typeof layout>,
    ): boolean =>
      isPopperFollowingItsTrigger({
        observation: "deadline",
        surfaceChanges: { document: "stable", popper: "resized" },
        dialogPopper: { before, after, owner: "model-picker-trigger" },
      });
    // Prod RwgqVqaQLoilhTQB, KdgldnpZgsZayF-_ and OROen0n8ubu7uh-P.
    expect(follows(layout(332, 350, 112), layout(370, 394, 68))).toBe(true);
    expect(follows(layout(213, 231, 161), layout(176, 189, 203))).toBe(true);
    expect(follows(layout(327, 345, 117), layout(174, 187, 275))).toBe(true);
    // Moved against the scroll, larger than its room, or no scroll at all.
    expect(follows(layout(332, 350, 112), layout(300, 394, 68))).toBe(false);
    expect(follows(layout(332, 350, 112), layout(390, 394, 68, 370))).toBe(
      false,
    );
    expect(follows(layout(332, 350, 112), layout(370, 350, 112))).toBe(false);
  });

  it("measures two frames for a notice that arrives at the end of the window", async () => {
    const reports: Delivery[] = [];
    observeResizeObserverDelivery(true, (sample) => {
      reports.push(sample);
    });
    await Bun.sleep(240);
    observeResizeObserverDelivery(true, (sample) => {
      reports.push(sample);
    });
    await Bun.sleep(40);
    expect(reports).toHaveLength(1);
    renderFrame();
    renderFrame();
    expect(reports).toHaveLength(2);
    expect(reports[1]).toMatchObject({ observation: "two-frames" });
    expect(
      reports[1] ? isSettledResizeObserverDelivery(reports[1]) : false,
    ).toBe(true);
    // A notice that keeps coming after the window is a loop.
    expect(
      isStableResizeObserverRepeat({
        observation: "repeat",
        elapsedMs: 8,
        episodeElapsedMs: 260,
        surfaceChanges: { document: "stable" },
      }),
    ).toBe(false);
  });

  it("defers a resizing repeat inside the 250 ms episode window until the next notice settles", () => {
    const popper = dom.window.document.createElement("div");
    popper.setAttribute("data-radix-popper-content-wrapper", "");
    dom.window.document.body.append(popper);
    let height = 100;
    popper.getBoundingClientRect = (): DOMRect => ({
      width: 200,
      height,
      top: 0,
      left: 0,
      right: 200,
      bottom: height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    const reports: Delivery[] = [];
    const report = (sample: Delivery): void => {
      reports.push(sample);
    };
    observeResizeObserverDelivery(true, report);
    height = 120;
    renderFrame();
    observeResizeObserverDelivery(true, report);
    height = 140;
    renderFrame();
    height = 160;
    renderFrame();
    renderFrame();
    expect(reports).toHaveLength(2);
    expect(reports[0]).toMatchObject({
      observation: "repeat",
      surfaceChanges: { popper: "resized" },
    });
    expect(
      reports[0] ? isResizingResizeObserverRepeat(reports[0]) : false,
    ).toBe(true);
    expect(reports[1]).toMatchObject({
      observation: "settled",
      repeatCount: 1,
      animationFrames: 3,
      surfaceChanges: { popper: "resized" },
    });
    expect(
      reports[1] ? isSettledResizeObserverDelivery(reports[1]) : false,
    ).toBe(true);
  });

  it("does not defer a resizing repeat once the 250 ms episode deadline is reached", () => {
    expect(
      isResizingResizeObserverRepeat({
        observation: "repeat",
        elapsedMs: 19,
        episodeElapsedMs: 250,
        repeatCount: 12,
        animationFrames: 1,
        surfaceChanges: { document: "stable", popper: "resized" },
      }),
    ).toBe(false);
    expect(
      isResizingResizeObserverRepeat({
        observation: "repeat",
        elapsedMs: 19,
        animationFrames: 1,
        surfaceChanges: { document: "stable", popper: "replaced" },
      }),
    ).toBe(false);
  });

  it("treats sub-pixel fractional DPR jitter (<0.5px) on a popper as stable (prod 3NSM9PSvQM9Posy6, F4F2shQ6ZHFa4hsN)", () => {
    const popper = dom.window.document.createElement("div");
    popper.setAttribute("data-radix-popper-content-wrapper", "");
    dom.window.document.body.append(popper);
    let height = 465.33331298828125;
    popper.getBoundingClientRect = (): DOMRect => ({
      width: 592,
      height,
      top: 0,
      left: 0,
      right: 592,
      bottom: height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    const reports: Delivery[] = [];
    const report = (sample: Delivery): void => {
      reports.push(sample);
    };
    observeResizeObserverDelivery(true, report);
    // Fractional DPR jitter (<0.5px) before a repeat notice arrives.
    height = 465.3333435058594;
    observeResizeObserverDelivery(true, report);
    renderFrame();
    renderFrame();
    expect(reports).toHaveLength(2);
    expect(reports[0]).toMatchObject({
      observation: "repeat",
      surfaceChanges: { document: "stable", popper: "stable" },
    });
    expect(
      reports[0] ? isStableResizeObserverRepeat(reports[0]) : false,
    ).toBe(true);
    expect(reports[1]).toMatchObject({
      observation: "two-frames",
      animationFrames: 2,
      surfaceChanges: { document: "stable", popper: "stable" },
    });
    expect(
      reports[1] ? isSettledResizeObserverDelivery(reports[1]) : false,
    ).toBe(true);
  });

  it("names the elements the last observer callbacks were called for", () => {
    const { document } = dom.window;
    let deliver: ResizeObserverCallback | undefined;
    class FakeResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        deliver = callback;
      }
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    }
    Object.assign(globalThis, { ResizeObserver: FakeResizeObserver });
    trackResizeObserverDeliveries();
    let calls = 0;
    const observer = new ResizeObserver(() => {
      calls++;
    });
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div data-testid="model-filters" class="w-80 p-3">Private text</div>',
    );
    const target = document.querySelector("[data-testid]");
    if (target) {
      deliver?.([{ target } as ResizeObserverEntry], observer);
    }
    const reports: Delivery[] = [];
    observeResizeObserverDelivery(true, (sample) => {
      reports.push(sample);
    });
    renderFrame();
    renderFrame();
    expect(calls).toBe(1);
    expect(reports[0]?.recentDeliveries?.[0]?.targets).toEqual([
      'div[model-filters] "w-80 p-3" 0x0',
    ]);
    expect(JSON.stringify(reports)).not.toContain("Private text");
    Reflect.deleteProperty(globalThis, "ResizeObserver");
  });
});
