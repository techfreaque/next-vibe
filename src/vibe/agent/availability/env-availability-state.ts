import { createStore, type StoreApi } from "zustand";

import type { InstallationModels } from "../models/access/rules";
import type { AgentEnvAvailability } from "./env-availability";

interface AgentAvailabilityState {
  availability: AgentEnvAvailability | null;
  /** Model decisions saved in this tab after the page was rendered. */
  savedModels?: InstallationModels;
}

declare global {
  var __vibeAgentAvailabilityStore:
    | StoreApi<AgentAvailabilityState>
    | undefined;
}

export const agentAvailabilityStore =
  (globalThis.__vibeAgentAvailabilityStore ??=
    createStore<AgentAvailabilityState>(() => ({ availability: null })));

/** Availability outside React — client route handlers, event handlers. */
export function getClientAvailability(): AgentEnvAvailability {
  const { availability } = agentAvailabilityStore.getState();
  if (!availability) {
    // oxlint-disable-next-line restricted/restricted-syntax
    throw new Error(
      "getClientAvailability called before AgentAvailabilityProvider rendered",
    );
  }
  return availability;
}
