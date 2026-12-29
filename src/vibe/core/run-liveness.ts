/**
 * Heartbeat for work owned by this process. An owner registers at admission
 * and releases on settlement or loss of ownership. Silence from an upstream
 * provider does not end ownership.
 */
import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

export const RUN_HEARTBEAT_INTERVAL_MS = 60_000;
export const RUN_HEARTBEAT_EXPIRY_MS = 10 * RUN_HEARTBEAT_INTERVAL_MS;

interface OwnerHeartbeat {
  at: number;
  progressAt: number;
  registrations: number;
}

interface HeartbeatState {
  owners: Map<string | symbol, OwnerHeartbeat>;
  writers: Set<(at: Date) => void>;
  timer: ReturnType<typeof setInterval> | null;
}

declare global {
  var __vibeRunLiveness: HeartbeatState | undefined;
  var __vibeRunProgress: AsyncLocalStorage<() => void> | undefined;
}

function progressScope(): AsyncLocalStorage<() => void> {
  return (globalThis.__vibeRunProgress ??= new AsyncLocalStorage());
}

/** Attribute work to every enclosing owner (for example a loop and its cron task). */
export function withRunProgress<T>(progress: () => void, work: () => T): T {
  const scope = progressScope();
  const parent = scope.getStore();
  return scope.run(() => {
    progress();
    parent?.();
  }, work);
}

export function reportRunProgress(): void {
  captureRunProgress()();
}

/** Callbacks invoked outside the run's async chain keep their owner. */
export function captureRunProgress(): () => void {
  return progressScope().getStore() ?? (() => undefined);
}

function state(): HeartbeatState {
  return (globalThis.__vibeRunLiveness ??= {
    owners: new Map(),
    writers: new Set(),
    timer: null,
  });
}

/** Refresh the local heartbeat and publish the same tick to durable owners. */
export function beatRunOwners(at: Date = new Date()): void {
  const { owners, writers } = state();
  const now = performance.now();
  for (const owner of owners.values()) {
    owner.at = now;
  }
  for (const write of writers) {
    write(at);
  }
}

function unref(timer: number | { unref?: () => void }): void {
  if (typeof timer === "object") {
    timer.unref?.();
  }
}

function startTimer(current: HeartbeatState): void {
  if (current.timer === null) {
    current.timer = setInterval(beatRunOwners, RUN_HEARTBEAT_INTERVAL_MS);
    unref(current.timer);
  }
}

function stopTimerIfIdle(current: HeartbeatState): void {
  if (
    current.owners.size === 0 &&
    current.writers.size === 0 &&
    current.timer !== null
  ) {
    clearInterval(current.timer);
    current.timer = null;
  }
}

export interface RunHeartbeat {
  beat: () => void;
  idleMs: (now: number) => number;
  progressIdleMs: (now: number) => number;
  release: () => void;
}

/** Registrations of the same run (e.g. the loop and the claim) share a clock. */
export function registerRunHeartbeat(
  id: string | symbol = Symbol(),
): RunHeartbeat {
  const current = state();
  const registeredAt = performance.now();
  const owner = current.owners.get(id) ?? {
    at: registeredAt,
    progressAt: registeredAt,
    registrations: 0,
  };
  owner.registrations++;
  current.owners.set(id, owner);
  startTimer(current);

  let released = false;
  return {
    beat: (): void => {
      if (!released) {
        owner.at = performance.now();
        owner.progressAt = owner.at;
      }
    },
    idleMs: (now) => Math.round(now - owner.at),
    progressIdleMs: (now) => Math.round(now - owner.progressAt),
    release: (): void => {
      if (released) {
        return;
      }
      released = true;
      owner.registrations--;
      if (owner.registrations === 0) {
        current.owners.delete(id);
        stopTimerIfIdle(current);
      }
    },
  };
}

/** A durable owner writes to its own claim on each shared heartbeat tick. */
export function onRunHeartbeat(write: (at: Date) => void): () => void {
  const current = state();
  current.writers.add(write);
  startTimer(current);
  return (): void => {
    current.writers.delete(write);
    stopTimerIfIdle(current);
  };
}

/** One write at a time for an owner, even if a database request is slow. */
export function persistRunHeartbeat(
  write: (at: Date) => Promise<void>,
  reportError: (error: Error) => void,
): () => void {
  let writing = false;
  return onRunHeartbeat((at) => {
    if (!writing) {
      writing = true;
      void write(at)
        .catch(reportError)
        .finally(() => {
          writing = false;
        });
    }
  });
}
