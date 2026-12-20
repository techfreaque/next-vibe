"use client";

import { getCurrentPathname } from "next-vibe/ui/lib/location";
import { useSyncExternalStore } from "react";

function subscribeNever(): () => void {
  return () => undefined;
}

function serverPathname(): null {
  return null;
}

/** Chat can update the address bar without a router navigation. */
export function useCortexViewerOrigin(): string | null {
  return useSyncExternalStore<string | null>(
    subscribeNever,
    getCurrentPathname,
    serverPathname,
  );
}
