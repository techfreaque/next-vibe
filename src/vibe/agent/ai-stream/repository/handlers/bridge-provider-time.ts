/**
 * Model request time inside one tracked attachment bridge call, for the AI
 * turn's slow-phase classification (turn-timing.ts). Bridge calls run in
 * parallel, so each tracked call carries its own meter in async context;
 * runBridgeChain adds the duration of every model attempt it made.
 */
import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

export interface BridgeProviderTimeMeter {
  /** Sum of the measured model attempt durations. */
  ms: number;
  /** Measured model attempts; 0 means no model call was made. */
  attempts: number;
}

const meters = new AsyncLocalStorage<BridgeProviderTimeMeter>();

export function measureBridgeProviderTime<T>(
  meter: BridgeProviderTimeMeter,
  call: () => Promise<T>,
): Promise<T> {
  return meters.run(meter, call);
}

export function addBridgeProviderTime(durations: readonly number[]): void {
  const meter = meters.getStore();
  if (!meter) {
    return;
  }
  for (const ms of durations) {
    meter.ms += ms;
    meter.attempts += 1;
  }
}
