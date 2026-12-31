/**
 * Hands the model decisions of the installation to the model catalogs.
 *
 * The catalogs are module data that every picker, price and route check reads
 * synchronously, and Next.js evaluates them once per bundle graph. Each copy
 * registers here, and the availability snapshot, which reaches server and
 * client before anything reads a model, applies the current decisions to all
 * of them. A copy that nobody reads any more takes its listeners with it: each
 * hot reload of the dev server evaluates the catalogs again.
 */
import type { AgentEnvAvailability } from "../../availability/env-availability";

type Listener = (availability: AgentEnvAvailability) => void;

declare global {
  var __vibeInstallationModelOwners:
    | {
        current: AgentEnvAvailability | null;
        owners: Set<WeakRef<WeakKey>>;
        listeners: WeakMap<WeakKey, Listener[]>;
      }
    | undefined;
}

const store = (globalThis.__vibeInstallationModelOwners ??= {
  current: null,
  owners: new Set(),
  listeners: new WeakMap(),
});

/**
 * Runs at once when the decisions are known, and again when they change, for
 * as long as `owner`, the data the listener updates, is in use.
 */
export function onInstallationModels(owner: WeakKey, listener: Listener): void {
  const registered = store.listeners.get(owner);
  if (registered) {
    registered.push(listener);
  } else {
    store.listeners.set(owner, [listener]);
    store.owners.add(new WeakRef(owner));
  }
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
    for (const ref of store.owners) {
      const owner = ref.deref();
      if (!owner) {
        store.owners.delete(ref);
        continue;
      }
      for (const listener of store.listeners.get(owner) ?? []) {
        listener(availability);
      }
    }
  }
}
