"use client";

import { type Context, createContext, useContext, useEffect } from "react";

/** The lines of a form that currently say why its save was refused. */
export interface RefusalLines {
  /** Adds a line; the returned function takes it away again. */
  add: () => () => void;
  any: () => boolean;
  subscribe: (listener: () => void) => () => void;
}

export function createRefusalLines(): RefusalLines {
  let shown = 0;
  const listeners = new Set<() => void>();
  const notify = (): void => {
    for (const listener of listeners) {
      listener();
    }
  };
  return {
    add: () => {
      shown += 1;
      notify();
      return (): void => {
        shown -= 1;
        notify();
      };
    },
    any: () => shown > 0,
    subscribe: (listener) => {
      listeners.add(listener);
      return (): void => {
        listeners.delete(listener);
      };
    },
  };
}

declare global {
  var __vibeRefusalLines: Context<RefusalLines | null> | undefined;
}

// HMR and lazy chunks can evaluate this module separately from the renderer.
export const RefusalLinesContext = (globalThis.__vibeRefusalLines ??=
  createContext<RefusalLines | null>(null));

/**
 * Tells the form that this widget shows the refusal. The terminal and the
 * native app have no page to search, so the form's own notice counts these.
 */
export function useRefusalLine(shows: boolean): void {
  const lines = useContext(RefusalLinesContext);
  useEffect(() => (shows ? lines?.add() : undefined), [shows, lines]);
}
