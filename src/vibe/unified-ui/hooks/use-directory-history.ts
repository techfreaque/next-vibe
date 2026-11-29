"use client";

import { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import {
  getCurrentPathname,
  getCurrentSearch,
  getHistoryNavState,
} from "next-vibe/ui/lib/location";
import { useCallback } from "react";

import {
  matchesDirectoryPath,
  withEndpointSearchParams,
} from "@/_pages/tools/initial-state";

import { serializeNavigationData } from "./use-url-nav-stack";

type DirectoryFilters = Parameters<typeof serializeNavigationData>[0];

/** Save the current directory's filters on its own history entry before drill-down. */
export function useDirectoryHistory(
  alias: string,
  getValues: (() => DirectoryFilters) | undefined,
): () => void {
  const history = useSilentHistory();
  return useCallback(() => {
    const pathname = getCurrentPathname();
    if (!getValues || !matchesDirectoryPath(pathname, alias)) {
      return;
    }
    const params = withEndpointSearchParams(
      new URLSearchParams(getCurrentSearch()),
      serializeNavigationData(getValues(), { preserveEmptyArrays: true }),
    );
    const query = params.toString();
    history.replaceState(
      query ? `${pathname}?${query}` : pathname,
      getHistoryNavState() ?? undefined,
    );
  }, [alias, getValues, history]);
}
