"use client";

/**
 * The complete tool list for pickers outside help's own widget (favorite and
 * skill tool editor, blocked tools, ai-run, execute-tool).
 *
 * Every read of help without its own query key shares one cache entry, and the
 * chat's tools button fills that entry with the default "pinned" view. A picker
 * reading it offered only the active favorite's pins: a tool that was switched
 * off could never be switched on again (T-250), and turning on an override
 * saved those pins as the whole allow list.
 */

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import helpEndpoints, { type HelpToolMetadataSerialized } from "./definition";

const TOOL_LIST_STALE_MS = 5 * 60 * 1000;
/** All tools in one page: a picker that saves a list must see every one. */
const ALL_TOOLS_PAGE_SIZE = 5000;
const NO_TOOLS: HelpToolMetadataSerialized[] = [];

/**
 * `allowed`: every tool the AI may be given for this user.
 * `all`: every tool the user may run themselves.
 */
export function useToolList(
  scope: "allowed" | "all",
  user: JwtPayloadType,
  logger: EndpointLogger,
): HelpToolMetadataSerialized[] {
  const query = useApiQuery({
    endpoint: helpEndpoints.GET,
    requestData: {
      statsFilter: scope,
      page: 1,
      pageSize: ALL_TOOLS_PAGE_SIZE,
    },
    logger,
    user,
    options: {
      queryKey: `help-tool-list-${scope}`,
      staleTime: TOOL_LIST_STALE_MS,
      refetchOnWindowFocus: false,
    },
  });
  return query.data?.tools ?? NO_TOOLS;
}
