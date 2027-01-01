/**
 * Keeps the newest version of every loaded definition, so an open page can
 * change to it without a reload (unified-ui/_shared/live-endpoint.ts). Every
 * evaluation of a definition.ts reports here, also a second copy that a later
 * import brings under another version of the address.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { LiveEndpoints } from "next-vibe/unified-ui/_shared/live-endpoint";
import { z } from "zod";

interface DefinitionModule {
  default?: Partial<Record<string, CreateApiEndpointAny>>;
}

declare global {
  /** Called by every definition.ts in the browser (dev-scoped-hmr.ts). */
  var __vibeDefinitionLoaded:
    | ((path: string, definition: DefinitionModule) => void)
    | undefined;
}

export interface LiveDefinitions extends LiveEndpoints {
  loaded: (path: string, definition: DefinitionModule) => void;
}

export function createLiveDefinitions(): LiveDefinitions {
  const newest = new Map<string, CreateApiEndpointAny>();
  const names = new WeakMap<CreateApiEndpointAny, string>();
  const listeners = new Set<() => void>();
  let version = 0;
  return {
    loaded(path, definition): void {
      let changed = false;
      for (const [method, endpoint] of Object.entries(
        definition.default ?? {},
      )) {
        if (typeof endpoint !== "object" || endpoint === null) {
          continue;
        }
        const name = `${path}#${method}`;
        names.set(endpoint, name);
        changed ||= newest.has(name);
        newest.set(name, endpoint);
      }
      if (changed) {
        version++;
        for (const listener of listeners) {
          listener();
        }
      }
    },
    subscribe(listener): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    version: () => version,
    current<T extends CreateApiEndpointAny>(endpoint: T): T {
      const live = newest.get(names.get(endpoint) ?? "");
      // Same definition and method, so the same type as far as the code that
      // was written against it can know.
      return (
        z.custom<T>((value) => value !== undefined).safeParse(live).data ??
        endpoint
      );
    },
  };
}
