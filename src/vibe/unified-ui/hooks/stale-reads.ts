/**
 * What a save makes out of date.
 *
 * One saved record changes many lists: booking an offset changes invoices,
 * bills, the journal and every total built from them. No endpoint can name them
 * all, and those that named none left a list showing the state before the save
 * for a minute. So a save marks every cached read as out of date. Nothing is
 * fetched here: each read asks the server again the next time it is opened.
 *
 * Chats keep their own live state over the realtime channels and stay out.
 */

import type { QueryClient } from "@tanstack/react-query";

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
