import { describe, expect, it, mock } from "bun:test";

import {
  createVisibilityAwareOnlineListener,
  ONLINE_RECONNECT_SETTLE_MS,
  type VisibilityAwareOnlineEnv,
} from "./online-manager";

interface FakeTimer {
  id: number;
  callback: () => void;
  delayMs: number;
  cleared: boolean;
}

function createFakeEnv(initial?: {
  /** navigator.onLine at install; the listener must ignore it. */
  online?: boolean;
  visibility?: DocumentVisibilityState;
  settleMs?: number;
}): {
  env: VisibilityAwareOnlineEnv;
  emitOnline: () => void;
  emitOffline: () => void;
  setVisibility: (next: DocumentVisibilityState) => void;
  flushTimers: () => void;
  activeTimers: () => FakeTimer[];
} {
  let visibility: DocumentVisibilityState = initial?.visibility ?? "visible";
  const onlineListeners = new Set<() => void>();
  const offlineListeners = new Set<() => void>();
  const visibilityListeners = new Set<() => void>();
  let nextTimerId = 1;
  const timers: FakeTimer[] = [];

  const env: VisibilityAwareOnlineEnv = {
    addOnlineListener: (handler) => {
      onlineListeners.add(handler);
      return () => {
        onlineListeners.delete(handler);
      };
    },
    addOfflineListener: (handler) => {
      offlineListeners.add(handler);
      return () => {
        offlineListeners.delete(handler);
      };
    },
    addVisibilityListener: (handler) => {
      visibilityListeners.add(handler);
      return () => {
        visibilityListeners.delete(handler);
      };
    },
    getVisibilityState: () => visibility,
    scheduleTimer: (callback, delayMs) => {
      const entry: FakeTimer = {
        id: nextTimerId++,
        callback,
        delayMs,
        cleared: false,
      };
      timers.push(entry);
      return () => {
        entry.cleared = true;
      };
    },
    settleMs: initial?.settleMs ?? ONLINE_RECONNECT_SETTLE_MS,
  };

  return {
    env,
    emitOnline: () => {
      for (const listener of onlineListeners) {
        listener();
      }
    },
    emitOffline: () => {
      for (const listener of offlineListeners) {
        listener();
      }
    },
    setVisibility: (next) => {
      visibility = next;
      for (const listener of visibilityListeners) {
        listener();
      }
    },
    flushTimers: () => {
      const pending = timers.filter((t) => !t.cleared);
      for (const timer of pending) {
        timer.cleared = true;
        timer.callback();
      }
    },
    activeTimers: () => timers.filter((t) => !t.cleared),
  };
}

describe("createVisibilityAwareOnlineListener", () => {
  it("defers reconnect notifications while hidden and settles once visible", () => {
    const fake = createFakeEnv({ online: true, visibility: "hidden" });
    const setOnline = mock<(online: boolean) => void>(() => undefined);
    const cleanup = createVisibilityAwareOnlineListener(fake.env)(setOnline);

    fake.emitOffline();
    expect(setOnline).toHaveBeenLastCalledWith(false);

    // OS fires "online" while tab is hidden: must NOT notify or arm a timer yet
    fake.emitOnline();
    expect(setOnline).toHaveBeenCalledTimes(1);
    expect(fake.activeTimers()).toHaveLength(0);

    // User brings the tab back to the foreground: settle timer arms
    fake.setVisibility("visible");
    expect(setOnline).toHaveBeenCalledTimes(1);
    expect(fake.activeTimers()).toHaveLength(1);
    expect(fake.activeTimers()[0]?.delayMs).toBe(ONLINE_RECONNECT_SETTLE_MS);

    fake.flushTimers();
    expect(setOnline).toHaveBeenCalledTimes(2);
    expect(setOnline).toHaveBeenLastCalledWith(true);

    cleanup();
  });

  it("applies the settle beat when online fires on a visible tab", () => {
    const fake = createFakeEnv({ online: true, visibility: "visible" });
    const setOnline = mock<(online: boolean) => void>(() => undefined);
    const cleanup = createVisibilityAwareOnlineListener(fake.env)(setOnline);

    fake.emitOffline();
    expect(setOnline).toHaveBeenLastCalledWith(false);

    fake.emitOnline();
    expect(setOnline).toHaveBeenCalledTimes(1);
    expect(fake.activeTimers()).toHaveLength(1);

    fake.flushTimers();
    expect(setOnline).toHaveBeenCalledTimes(2);
    expect(setOnline).toHaveBeenLastCalledWith(true);

    cleanup();
  });

  it("pauses a pending visible settle timer if the tab hides before it fires", () => {
    const fake = createFakeEnv({ online: true, visibility: "visible" });
    const setOnline = mock<(online: boolean) => void>(() => undefined);
    const cleanup = createVisibilityAwareOnlineListener(fake.env)(setOnline);

    fake.emitOffline();
    fake.emitOnline();
    expect(fake.activeTimers()).toHaveLength(1);

    // Tab hides before 250ms completes: timer cancels, reconnect stays deferred
    fake.setVisibility("hidden");
    expect(fake.activeTimers()).toHaveLength(0);
    expect(setOnline).toHaveBeenCalledTimes(1);

    // Tab returns later: timer re-arms and completes
    fake.setVisibility("visible");
    expect(fake.activeTimers()).toHaveLength(1);
    fake.flushTimers();
    expect(setOnline).toHaveBeenCalledTimes(2);
    expect(setOnline).toHaveBeenLastCalledWith(true);

    cleanup();
  });

  it("cancels deferred reconnect when offline arrives before visibility resumes", () => {
    const fake = createFakeEnv({ online: true, visibility: "hidden" });
    const setOnline = mock<(online: boolean) => void>(() => undefined);
    const cleanup = createVisibilityAwareOnlineListener(fake.env)(setOnline);

    fake.emitOffline();
    fake.emitOnline();
    fake.emitOffline();

    fake.setVisibility("visible");
    expect(fake.activeTimers()).toHaveLength(0);
    expect(setOnline).toHaveBeenLastCalledWith(false);

    cleanup();
  });

  it("does not trust navigator.onLine at install time", () => {
    const fake = createFakeEnv({ online: false, visibility: "visible" });
    const setOnline = mock<(online: boolean) => void>(() => undefined);
    const cleanup = createVisibilityAwareOnlineListener(fake.env)(setOnline);

    // Some WebViews report navigator.onLine=false while online; only real
    // offline/online events may change TanStack's state.
    expect(setOnline).not.toHaveBeenCalled();

    cleanup();
  });

  it("cleans up all listeners and pending timers on teardown", () => {
    const fake = createFakeEnv({ online: true, visibility: "visible" });
    const setOnline = mock<(online: boolean) => void>(() => undefined);
    const cleanup = createVisibilityAwareOnlineListener(fake.env)(setOnline);

    fake.emitOffline();
    expect(setOnline).toHaveBeenCalledWith(false);
    fake.emitOnline();
    expect(fake.activeTimers()).toHaveLength(1);

    cleanup();
    expect(fake.activeTimers()).toHaveLength(0);

    fake.emitOnline();
    fake.setVisibility("visible");
    expect(setOnline).toHaveBeenCalledTimes(1);
  });
});
