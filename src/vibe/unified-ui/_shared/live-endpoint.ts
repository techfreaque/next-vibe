"use client";

import { useMemo, useSyncExternalStore } from "react";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { ALL_METHODS, type Methods } from "../../core/definition/enums";

/** The newest version of every definition this tab has loaded. */
export interface LiveEndpoints {
  subscribe: (listener: () => void) => () => void;
  /** Grows with every changed definition. */
  version: () => number;
  current: <T extends CreateApiEndpointAny>(endpoint: T) => T;
}

declare global {
  /** Set by the dev client entry (tooling/builder/repository/dev-tab-updates.ts). */
  var __vibeLiveEndpoints: LiveEndpoints | undefined;
}

const unsubscribe = (): void => undefined;
const subscribe = (listener: () => void): (() => void) =>
  globalThis.__vibeLiveEndpoints?.subscribe(listener) ?? unsubscribe;
const readVersion = (): number =>
  globalThis.__vibeLiveEndpoints?.version() ?? 0;
const serverVersion = (): number => 0;

/**
 * The endpoint as its definition.ts says now. A page keeps the object it was
 * given, so an edit reaches it here and everything computed from it follows,
 * while the form keeps its values. In a build it is the given object.
 */
export function useLiveEndpoint<T extends CreateApiEndpointAny>(
  endpoint: T,
): T {
  const version = useSyncExternalStore(subscribe, readVersion, serverVersion);
  return version === 0
    ? endpoint
    : (globalThis.__vibeLiveEndpoints?.current(endpoint) ?? endpoint);
}

/** The same for the methods of a page. */
export function useLiveEndpoints<
  T extends Partial<Record<Methods, CreateApiEndpointAny>>,
>(endpoints: T): T {
  const version = useSyncExternalStore(subscribe, readVersion, serverVersion);
  return useMemo(() => {
    const live = globalThis.__vibeLiveEndpoints;
    if (version === 0 || !live) {
      return endpoints;
    }
    const changed: Partial<Record<Methods, CreateApiEndpointAny>> = {};
    for (const method of ALL_METHODS) {
      const endpoint: CreateApiEndpointAny | undefined = endpoints[method];
      const current = endpoint && live.current(endpoint);
      if (current !== endpoint) {
        changed[method] = current;
      }
    }
    return Object.keys(changed).length > 0
      ? Object.assign({}, endpoints, changed)
      : endpoints;
  }, [endpoints, version]);
}
