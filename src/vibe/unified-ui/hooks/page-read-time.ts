"use client";

/**
 * When the data on screen was read.
 *
 * A page shows data read before its live connection opened. The first
 * subscribe reports this time, so the hub can tell whether anything happened
 * in between (realtime/server/replay-buffer.ts). React Query cannot answer it:
 * it stamps server-rendered data with the moment the page took it over, and a
 * read with the moment it landed.
 */

import type { Query } from "@tanstack/react-query";
import { createContext } from "react";

import type { ChannelDataReadTime } from "../../realtime/client/client";
import { queryClient } from "./store";

/** Server clock (ms) at which the server read the page's initial data. */
export const PageReadTimeContext = createContext<number | undefined>(undefined);

/** Start of the last read that reached the server, per cached query. */
const readStarts = new WeakMap<Query, number>();

function cachedQuery(cacheKey: string): Query | undefined {
  return queryClient
    .getQueryCache()
    .find({ queryKey: [cacheKey], exact: true });
}

/** Call right before a query asks the server. */
export function noteReadStart(cacheKey: string): void {
  const query = cachedQuery(cacheKey);
  if (query) {
    readStarts.set(query, Date.now());
  }
}

/**
 * Read time of this key's cached data: its own read, else the page's when the
 * data is still what the server rendered. Undefined for data the browser made
 * up itself (a new chat before its first answer).
 */
export function readTimeOf(
  cacheKey: string,
  pageReadAt: number | undefined,
): ChannelDataReadTime | undefined {
  const query = cachedQuery(cacheKey);
  const readStartedAt = query ? readStarts.get(query) : undefined;
  if (readStartedAt !== undefined) {
    return { readStartedAt };
  }
  const isPageData =
    query?.state.data !== undefined && query.state.dataUpdateCount === 0;
  return isPageData && pageReadAt !== undefined
    ? { readAt: pageReadAt }
    : undefined;
}
