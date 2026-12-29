"use client";

import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { useEffect } from "react";

/** Read while the buyer can see the checkout, and immediately on return. */
export function useCheckoutRefresh(
  refetch: (() => Promise<void>) | undefined,
  intervalMs: number | false,
  onRefetched?: () => void,
  { pollWhenHidden = false }: { pollWhenHidden?: boolean } = {},
): void {
  useEffect(() => {
    if (!refetch) {
      return undefined;
    }
    const read = refetch;
    const canRefresh = (): boolean =>
      pollWhenHidden || getVisibilityState() === "visible";
    const state: {
      stopped: boolean;
      reading: boolean;
      refreshOnReturn: boolean;
      timer?: ReturnType<typeof setTimeout>;
    } = { stopped: false, reading: false, refreshOnReturn: false };

    function clearTimer(): void {
      clearTimeout(state.timer);
      state.timer = undefined;
    }

    async function refresh(): Promise<void> {
      clearTimer();
      if (state.stopped || state.reading || !canRefresh()) {
        return;
      }
      state.reading = true;
      state.refreshOnReturn = false;
      try {
        await read();
        if (!state.stopped && !state.refreshOnReturn && canRefresh()) {
          onRefetched?.();
        }
      } finally {
        state.reading = false;
        if (!state.stopped && canRefresh()) {
          if (state.refreshOnReturn) {
            tick();
          } else if (intervalMs !== false) {
            state.timer = setTimeout(tick, intervalMs);
          }
        }
      }
    }

    function tick(): void {
      // Endpoint reads report their own errors. Keep checking while mounted.
      void refresh().catch(() => undefined);
    }

    function wake(): void {
      if (state.reading) {
        state.refreshOnReturn = true;
      } else {
        tick();
      }
    }

    const removeVisibilityListener = addDocumentListener(
      "visibilitychange",
      () => {
        if (canRefresh()) {
          wake();
        } else {
          clearTimer();
        }
      },
    );
    const removePageShowListener = addWindowListener("pageshow", wake);
    const removeOnlineListener = addWindowListener("online", wake);
    tick();

    return (): void => {
      state.stopped = true;
      clearTimer();
      removeVisibilityListener();
      removePageShowListener();
      removeOnlineListener();
    };
  }, [refetch, intervalMs, onRefetched, pollWhenHidden]);
}
