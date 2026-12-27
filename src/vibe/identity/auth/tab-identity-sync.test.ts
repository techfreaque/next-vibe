import { afterEach, beforeEach, describe, expect, it, jest, mock } from "bun:test";

import { createTabRefreshScheduler } from "./tab-refresh-scheduler";

function createVisibilityHarness(initialVisible: boolean): {
  visible: boolean;
  setVisible: (next: boolean) => void;
  listenerCount: () => number;
  onVisibilityChange: (handler: () => void) => () => void;
} {
  let visible = initialVisible;
  const listeners = new Set<() => void>();
  return {
    get visible(): boolean {
      return visible;
    },
    setVisible: (next: boolean): void => {
      visible = next;
      for (const listener of [...listeners]) {
        listener();
      }
    },
    listenerCount: (): number => listeners.size,
    onVisibilityChange: (handler: () => void): (() => void) => {
      listeners.add(handler);
      return (): void => {
        listeners.delete(handler);
      };
    },
  };
}

describe("createTabRefreshScheduler", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("refreshes immediately after debounce in a visible tab", () => {
    const harness = createVisibilityHarness(true);
    const onReplaceSocket = mock(() => undefined);
    const onInvalidateCache = mock(() => undefined);
    const onRefreshRoute = mock(() => undefined);

    const scheduler = createTabRefreshScheduler({
      debounceMs: 10,
      isVisible: () => harness.visible,
      onVisibilityChange: harness.onVisibilityChange,
      onReplaceSocket,
      onInvalidateCache,
      onRefreshRoute,
    });

    scheduler.queue(true);
    jest.advanceTimersByTime(10);

    expect(onReplaceSocket).toHaveBeenCalledTimes(1);
    expect(onInvalidateCache).toHaveBeenCalledTimes(1);
    expect(onRefreshRoute).toHaveBeenCalledTimes(1);
    expect(harness.listenerCount()).toBe(0);
    scheduler.dispose();
  });

  it("defers router.refresh in background tabs until visibilitychange while still revoking socket and cache", () => {
    const harness = createVisibilityHarness(false);
    const onReplaceSocket = mock(() => undefined);
    const onInvalidateCache = mock(() => undefined);
    const onRefreshRoute = mock(() => undefined);

    const scheduler = createTabRefreshScheduler({
      debounceMs: 10,
      isVisible: () => harness.visible,
      onVisibilityChange: harness.onVisibilityChange,
      onReplaceSocket,
      onInvalidateCache,
      onRefreshRoute,
    });

    scheduler.queue(true);
    jest.advanceTimersByTime(10);

    expect(onReplaceSocket).toHaveBeenCalledTimes(1);
    expect(onInvalidateCache).toHaveBeenCalledTimes(1);
    expect(onRefreshRoute).toHaveBeenCalledTimes(0);
    expect(harness.listenerCount()).toBe(1);

    // Staying hidden does not trigger a route refresh
    harness.setVisible(false);
    expect(onRefreshRoute).toHaveBeenCalledTimes(0);

    // Returning to the tab triggers a single route refresh and unsubscribes
    harness.setVisible(true);
    expect(onRefreshRoute).toHaveBeenCalledTimes(1);
    expect(harness.listenerCount()).toBe(0);
    scheduler.dispose();
  });

  it("coalesces multiple hidden-tab auth events into one route refresh on return", () => {
    const harness = createVisibilityHarness(false);
    const onReplaceSocket = mock(() => undefined);
    const onInvalidateCache = mock(() => undefined);
    const onRefreshRoute = mock(() => undefined);

    const scheduler = createTabRefreshScheduler({
      debounceMs: 10,
      isVisible: () => harness.visible,
      onVisibilityChange: harness.onVisibilityChange,
      onReplaceSocket,
      onInvalidateCache,
      onRefreshRoute,
    });

    scheduler.queue(true);
    jest.advanceTimersByTime(10);
    scheduler.queue(false);
    jest.advanceTimersByTime(10);

    expect(onReplaceSocket).toHaveBeenCalledTimes(1);
    expect(onInvalidateCache).toHaveBeenCalledTimes(2);
    expect(onRefreshRoute).toHaveBeenCalledTimes(0);
    expect(harness.listenerCount()).toBe(1);

    harness.setVisible(true);
    expect(onRefreshRoute).toHaveBeenCalledTimes(1);
    expect(harness.listenerCount()).toBe(0);
    scheduler.dispose();
  });

  it("avoids double-refreshing when a tab becomes visible mid-debounce", () => {
    const harness = createVisibilityHarness(false);
    const onReplaceSocket = mock(() => undefined);
    const onInvalidateCache = mock(() => undefined);
    const onRefreshRoute = mock(() => undefined);

    const scheduler = createTabRefreshScheduler({
      debounceMs: 25,
      isVisible: () => harness.visible,
      onVisibilityChange: harness.onVisibilityChange,
      onReplaceSocket,
      onInvalidateCache,
      onRefreshRoute,
    });

    // First event defers refresh while hidden
    scheduler.queue(true);
    jest.advanceTimersByTime(25);
    expect(onRefreshRoute).toHaveBeenCalledTimes(0);

    // Second event starts debouncing, then user switches to the tab before flush
    scheduler.queue(true);
    harness.setVisible(true);
    expect(onRefreshRoute).toHaveBeenCalledTimes(0);

    jest.advanceTimersByTime(25);
    expect(onReplaceSocket).toHaveBeenCalledTimes(2);
    expect(onRefreshRoute).toHaveBeenCalledTimes(1);
    expect(harness.listenerCount()).toBe(0);
    scheduler.dispose();
  });

  it("cleans up pending timers and visibility listeners on dispose", () => {
    const harness = createVisibilityHarness(false);
    const onReplaceSocket = mock(() => undefined);
    const onInvalidateCache = mock(() => undefined);
    const onRefreshRoute = mock(() => undefined);

    const scheduler = createTabRefreshScheduler({
      debounceMs: 10,
      isVisible: () => harness.visible,
      onVisibilityChange: harness.onVisibilityChange,
      onReplaceSocket,
      onInvalidateCache,
      onRefreshRoute,
    });

    scheduler.queue(true);
    jest.advanceTimersByTime(10);
    expect(harness.listenerCount()).toBe(1);

    scheduler.dispose();
    expect(harness.listenerCount()).toBe(0);

    harness.setVisible(true);
    expect(onRefreshRoute).toHaveBeenCalledTimes(0);
  });
});
