"use client";

import { useSyncExternalStore } from "react";

const noopUnsubscribe = (): void => undefined;
const subscribeNever = (): (() => void) => noopUnsubscribe;

/**
 * True while the server draws and while the browser takes that HTML over, in
 * every Suspense boundary. False afterwards and for everything mounted later.
 */
export function useHydrating(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => false,
    () => true,
  );
}
