/**
 * Hands the model decisions of the installation to the model catalogs.
 *
 * The catalogs are module data that every picker, price and route check reads
 * synchronously, and Next.js evaluates them once per bundle graph. Each copy
 * registers here, and the availability snapshot, which reaches server and
 * client before anything reads a model, applies the current decisions to all
 * of them.
 */
import type { AgentEnvAvailability } from "../../availability/env-availability";

type Listener = (availability: AgentEnvAvailability) => void;

declare global {
  var __vibeInstallationModels:
    | { current: AgentEnvAvailability | null; listeners: Set<Listener> }
    | undefined;
}

const store = (globalThis.__vibeInstallationModels ??= {
  current: null,
  listeners: new Set(),
});

/** Runs at once when the decisions are known, and again when they change. */
export function onInstallationModels(listener: Listener): void {
  store.listeners.add(listener);
  if (store.current?.installationModels) {
    listener(store.current);
  }
}

export function applyInstallationModels(
  availability: AgentEnvAvailability,
): void {
  if (
    availability.installationModels === store.current?.installationModels &&
    availability.unbottledSystem === store.current?.unbottledSystem
  ) {
    return;
  }
  const hadDecisions = store.current?.installationModels !== undefined;
  store.current = availability;
  if (hadDecisions || availability.installationModels) {
    for (const listener of store.listeners) {
      listener(availability);
    }
  }
}
