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
  /** Request time by the provider actually attempted, including fallbacks. */
  byProvider: Map<string, number>;
}

const meters = new AsyncLocalStorage<BridgeProviderTimeMeter>();

export function measureBridgeProviderTime<T>(
  meter: BridgeProviderTimeMeter,
  call: () => Promise<T>,
): Promise<T> {
  return meters.run(meter, call);
}

export function addBridgeProviderTime(
  attempts: readonly { apiProvider: string; durationMs: number }[],
): void {
  const meter = meters.getStore();
  if (!meter) {
    return;
  }
  for (const { apiProvider, durationMs } of attempts) {
    meter.ms += durationMs;
    meter.attempts += 1;
    meter.byProvider.set(
      apiProvider,
      (meter.byProvider.get(apiProvider) ?? 0) + durationMs,
    );
  }
}
