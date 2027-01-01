"use client";

import { expectRowInView } from "next-vibe/ui/hooks/use-scroll-return";
import { useSyncExternalStore } from "react";

let savedId: string | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Names the record a form has just saved, so that the list it returns to can
 * mark it and bring it into view. Without an id, nothing is marked any more.
 */
export function markJustSaved(id: string | undefined): void {
  savedId = id;
  expectRowInView(id !== undefined);
  for (const listener of listeners) {
    listener();
  }
}

export function useJustSaved(): string | undefined {
  return useSyncExternalStore(
    subscribe,
    () => savedId,
    () => undefined,
  );
}
