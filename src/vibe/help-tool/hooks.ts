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
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import helpEndpoints, {
  type HelpToolMetadataSerialized,
  type HelpToolParameters,
} from "./definition";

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

/**
 * The input of a tool as a connected instance last described it. Only an admin
 * may read the tools of another instance: for everybody else, and for a tool
 * that instance does not list, the description stays undefined.
 */
export function useInstanceToolInput(
  target: { toolName: string; instanceId: string } | undefined,
  user: JwtPayloadType,
  logger: EndpointLogger,
): { parameters: HelpToolParameters; isLoading: boolean } {
  const enabled =
    target !== undefined &&
    !user.isPublic &&
    user.roles.includes(UserPermissionRole.ADMIN);
  const query = useApiQuery({
    endpoint: helpEndpoints.GET,
    requestData: {
      toolName: target?.toolName,
      instanceId: target?.instanceId,
      page: 1,
      pageSize: 1,
    },
    logger,
    user,
    options: {
      queryKey: `help-tool-input-${target?.instanceId}-${target?.toolName}`,
      enabled,
      staleTime: TOOL_LIST_STALE_MS,
      refetchOnWindowFocus: false,
    },
  });
  return {
    parameters: query.data?.tools[0]?.parameters,
    isLoading: enabled && query.isLoading,
  };
}
