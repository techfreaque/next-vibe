/**
 * What makes a cached read out of date: a save, and a read cut before its
 * answer.
 *
 * One saved record changes many lists: booking an offset changes invoices,
 * bills, the journal and every total built from them. No endpoint can name them
 * all, and those that named none left a list showing the state before the save
 * for a minute. So a save marks every cached read as out of date. Nothing is
 * fetched here: each read asks the server again the next time it is opened.
 *
 * Chats keep their own live state over the realtime channels and stay out.
 */

import type { QueryClient, QueryKey } from "@tanstack/react-query";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { JwtPayloadType } from "../../identity/auth/types";

export function markReadsOutOfDate(
  queryClient: QueryClient,
  endpoint: CreateApiEndpointAny,
  user: JwtPayloadType,
): void {
  if (user.isPublic || endpoint.path[0] === "agent") {
    return;
  }
  void queryClient.invalidateQueries({
    refetchType: "none",
    predicate: ({ queryKey: [key] }) =>
      typeof key === "string" && !key.startsWith("query-agent-"),
  });
}

/** Cached answers whose last read was cut: they answer an earlier question. */
const cutReads = new WeakSet();

/**
 * All filters of a list share one cached answer. Cutting a read (the page is
 * left while a new filter loads) puts the answer to the filter before back in
 * place, and it must not count as fresh when the page opens again. Call the
 * returned function once the read has its answer.
 */
export function watchForCutRead(
  client: QueryClient,
  queryKey: QueryKey,
  signal: AbortSignal,
): () => void {
  const query = client.getQueryCache().find({ queryKey, exact: true });
  if (!query) {
    return () => undefined;
  }
  signal.addEventListener("abort", () => cutReads.add(query), { once: true });
  return () => {
    if (!signal.aborted) {
      cutReads.delete(query);
    }
  };
}

export function wasReadCut(query: WeakKey): boolean {
  return cutReads.has(query);
}
