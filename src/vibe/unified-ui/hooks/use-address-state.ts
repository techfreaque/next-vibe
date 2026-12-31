"use client";

import {
  useSearchParams,
  useSilentHistory,
} from "next-vibe/ui/hooks/use-navigation";
import {
  getCurrentPathname,
  getCurrentSearch,
  getHistoryNavState,
  subscribeToBrowserHistory,
} from "next-vibe/ui/lib/location";
import { useCallback, useContext, useState, useSyncExternalStore } from "react";

import {
  type AddressStatePatch,
  readAddressState,
  withAddressState,
} from "../_shared/address-state";
import { AddressStateContext } from "../_shared/address-state-context";
import { useToolPageNested } from "../templates/control-panel/context";

interface AddressState {
  get: (name: string) => string | undefined;
  /** A new step for Back, unless `replace` keeps the current one. */
  set: (patch: AddressStatePatch, options?: { replace?: boolean }) => void;
}

/**
 * View state that Back, reload and a shared link bring back. Use it wherever
 * a click swaps what a page shows. A widget inside another page or in a
 * dialog keeps the state to itself: the address is not its own.
 */
export function useAddressState(): AddressState {
  const nested = useToolPageNested();
  const inAddress = useContext(AddressStateContext) && !nested;
  const routed = useSearchParams().toString();
  const { pushState, replaceState } = useSilentHistory();
  const [own, setOwn] = useState("");
  const current = useSyncExternalStore(
    subscribeToBrowserHistory,
    getCurrentSearch,
    () => routed,
  );
  const search = inAddress ? current : own;

  const get = useCallback(
    (name: string) => readAddressState(new URLSearchParams(search), name),
    [search],
  );
  const set = useCallback<AddressState["set"]>(
    (patch, options) => {
      if (!inAddress) {
        setOwn((previous) =>
          withAddressState(new URLSearchParams(previous), patch).toString(),
        );
        return;
      }
      const before = new URLSearchParams(getCurrentSearch());
      const next = withAddressState(before, patch).toString();
      if (next === before.toString()) {
        return;
      }
      const write = options?.replace ? replaceState : pushState;
      write(
        `${getCurrentPathname()}${next ? `?${next}` : ""}`,
        getHistoryNavState() ?? undefined,
      );
    },
    [inAddress, pushState, replaceState],
  );
  return { get, set };
}

/** The open tab or view of a page. An address with an unknown one shows the first. */
export function useAddressTab<TTab extends string>(
  tabs: readonly TTab[],
  first: TTab,
  name = "tab",
): [tab: TTab, open: (tab: string) => void] {
  const { get, set } = useAddressState();
  const current = get(name);
  const tab = tabs.find((candidate) => candidate === current) ?? first;
  const open = (next: string): void =>
    set({ [name]: next === first ? undefined : next });
  return [tab, open];
}
