/**
 * Agent Availability Store (Zustand)
 *
 * Source of truth flow:
 * 1. Server page calls `getEnvAvailability()` — env flags plus live
 *    connections-DB inference state, which only the server can read.
 * 2. Page wraps children in <AgentAvailabilityProvider> with that value.
 * 3. The provider seeds the store on its own render, before any child renders,
 *    so the value is defined from the very first render — SSR included.
 * 4. Components read it via useProviderAvailability().
 * 5. Code outside React — client route handlers and endpoint event handlers,
 *    both invoked by vibe core — reads it via getClientAvailability().
 *
 * Nothing here computes availability: the client never touches env flags, it
 * only holds what the server handed it. The server-only `env-availability.ts`
 * is never imported at runtime — the type crosses as a type-only import, which
 * erases at compile time.
 *
 * React readers use the document's context. Client handlers outside the React
 * tree use the store seeded by the same provider.
 */

"use client";

import {
  type Context,
  createContext,
  type JSX,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { useStore } from "zustand";

import { applyInstallationModels } from "../models/access/installation-store";
import type { AgentEnvAvailability } from "./env-availability";
import { agentAvailabilityStore } from "./env-availability-state";
import { nextHoldEnd, withoutEndedHolds } from "./route-availability";

declare global {
  var __vibeAgentAvailabilityContext:
    | Context<AgentEnvAvailability | null>
    | undefined;
}

// HMR and lazy SSR chunks can evaluate this module separately from the root.
const AvailabilityContext = (globalThis.__vibeAgentAvailabilityContext ??=
  createContext<AgentEnvAvailability | null>(null));

/** setTimeout fires at once above this. */
const LONGEST_TIMER_MS = 2 ** 31 - 1;

/**
 * Seeds the store with the value its surface computed. The root layout passes
 * `getEnvAvailability()`; CLI, MCP and native pass `getEnvAvailability()`,
 * since none of them has connections-DB state.
 *
 * Seeding happens during this component's own render, which React runs before
 * any child's — so every reader below sees a defined value, SSR included.
 */
export function AgentAvailabilityProvider({
  availability: rendered,
  children,
}: {
  availability: AgentEnvAvailability;
  children: ReactNode;
}): JSX.Element {
  const saved = useStore(agentAvailabilityStore, (state) => state.savedModels);
  // Holds as the server listed them for the first render, which has to repeat
  // the HTML of a page that may come from a cache. Ended ones leave afterwards.
  const [readAt, setReadAt] = useState(0);
  const availability = useMemo(() => {
    const current = saved
      ? { ...rendered, installationModels: saved }
      : rendered;
    // The first render reads no field: CLI and MCP load the live state only for
    // a screen that reads it (render-with-availability.ts).
    return readAt === 0 ? current : withoutEndedHolds(current, readAt);
  }, [rendered, saved, readAt]);
  // The model lists below are module data: they take the decisions first. On
  // the server getEnvAvailability() did it, and a draft made from the keys
  // alone would take the decisions back for everybody.
  if (typeof window !== "undefined") {
    applyInstallationModels(availability);
  }
  if (agentAvailabilityStore.getState().availability === null) {
    agentAvailabilityStore.setState({ availability });
  }
  useLayoutEffect(() => {
    if (agentAvailabilityStore.getState().availability !== availability) {
      agentAvailabilityStore.setState({ availability });
    }
  }, [availability]);
  useEffect(() => {
    // A terminal needs no timer: its route checks read the clock themselves.
    if (typeof window === "undefined") {
      return undefined;
    }
    const until = nextHoldEnd(availability);
    if (until === undefined) {
      return undefined;
    }
    const timer = setTimeout(
      () => setReadAt(Math.max(Date.now(), until)),
      Math.min(Math.max(until - Date.now(), 0), LONGEST_TIMER_MS),
    );
    return (): void => clearTimeout(timer);
  }, [availability]);
  return (
    <AvailabilityContext.Provider value={availability}>
      {children}
    </AvailabilityContext.Provider>
  );
}

/** Availability for agent components. Re-renders when the value changes. */
export function useProviderAvailability(): AgentEnvAvailability {
  const availability = useContext(AvailabilityContext);
  if (!availability) {
    // oxlint-disable-next-line restricted/restricted-syntax
    throw new Error(
      "useProviderAvailability requires an AgentAvailabilityProvider above it",
    );
  }
  return availability;
}

/** The same, or null where no provider is mounted (previews, story pages). */
export function useKnownProviderAvailability(): AgentEnvAvailability | null {
  return useContext(AvailabilityContext);
}
