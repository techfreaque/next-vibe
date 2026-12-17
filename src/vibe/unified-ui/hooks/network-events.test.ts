import { describe, expect, it } from "bun:test";

import {
  classifyRequestTrigger,
  createNetworkEventClock,
  describeNetworkEvents,
  type NetworkEventListeners,
  REQUEST_TRIGGER_WINDOW_MS,
  trackNetworkEvents,
} from "./network-events";

function fakePage(): {
  listeners: NetworkEventListeners;
  emit: (event: "online" | "offline" | "pageshow", persisted?: boolean) => void;
  setVisible: (visible: boolean) => void;
} {
  const windowHandlers = new Map<string, Array<(persisted: boolean) => void>>();
  const visibilityHandlers: Array<(visible: boolean) => void> = [];
  return {
    listeners: {
      addWindowListener: (event, handler) => {
        windowHandlers.set(event, [
          ...(windowHandlers.get(event) ?? []),
          handler,
        ]);
      },
      addVisibilityListener: (handler) => {
        visibilityHandlers.push(handler);
      },
    },
    emit: (event, persisted = false) => {
      for (const handler of windowHandlers.get(event) ?? []) {
        handler(persisted);
      }
    },
    setVisible: (visible) => {
      for (const handler of visibilityHandlers) {
        handler(visible);
      }
    },
  };
}

describe("network event clock", () => {
  it("marks a request started right after an online event as a reconnect burst", () => {
    let now = 1_000;
    const clock = createNetworkEventClock();
    const page = fakePage();
    trackNetworkEvents(clock, page.listeners, () => now);

    page.emit("offline");
    now = 60_000;
    page.emit("online");
    now = 60_002;

    expect(classifyRequestTrigger(clock, now)).toBe("after-online-event");
    expect(describeNetworkEvents(clock, now, now + 77)).toMatchObject({
      requestTrigger: "after-online-event",
      onlineEventBeforeStartMs: 2,
      offlineEventBeforeStartMs: 59_002,
      onlineEventDuringRequest: false,
      offlineEventDuringRequest: false,
      hiddenDuringRequest: false,
    });
  });

  it("separates page resume, offline pages and steady links", () => {
    let now = 10_000;
    const clock = createNetworkEventClock();
    const page = fakePage();
    trackNetworkEvents(clock, page.listeners, () => now);

    expect(classifyRequestTrigger(clock, now)).toBe("steady");

    page.setVisible(false);
    now = 20_000;
    page.setVisible(true);
    expect(classifyRequestTrigger(clock, now + 3)).toBe("after-page-resume");
    expect(
      classifyRequestTrigger(clock, now + REQUEST_TRIGGER_WINDOW_MS + 1),
    ).toBe("steady");

    now = 40_000;
    page.emit("pageshow", false);
    expect(classifyRequestTrigger(clock, now + 1)).toBe("steady");
    page.emit("pageshow", true);
    expect(classifyRequestTrigger(clock, now + 1)).toBe("after-page-resume");

    now = 50_000;
    page.emit("offline");
    expect(classifyRequestTrigger(clock, now + 30_000)).toBe("while-offline");
  });

  it("records what changed while the request was in flight", () => {
    let now = 5_000;
    const clock = createNetworkEventClock();
    const page = fakePage();
    trackNetworkEvents(clock, page.listeners, () => now);
    const startedAt = now;

    now = 5_300;
    page.setVisible(false);
    now = 6_000;
    page.emit("offline");
    now = 6_500;
    page.setVisible(true);

    expect(describeNetworkEvents(clock, startedAt, 7_000)).toMatchObject({
      requestTrigger: "steady",
      hiddenDuringRequest: true,
      lastHiddenAfterStartMs: 300,
      lastVisibleAfterStartMs: 1_500,
      offlineEventDuringRequest: true,
      onlineEventDuringRequest: false,
      onlineEventBeforeStartMs: null,
    });
    expect(describeNetworkEvents(clock, startedAt, 6_200)).toMatchObject({
      lastHiddenAfterStartMs: 300,
      lastVisibleAfterStartMs: null,
    });
  });
});
