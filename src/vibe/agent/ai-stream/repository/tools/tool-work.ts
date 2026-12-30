/**
 * Whether a tool call works for the person or only reads for the model. Taken
 * from the endpoint's method, so a new tool needs no entry here.
 */

import "server-only";

import { CORTEX_PREVIEW_ALIAS } from "next-vibe/agent/cortex/constants";
import { Methods } from "next-vibe/core/definition/enums";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { splitToolTarget } from "next-vibe/execute-tool/tool-target";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import { isAnswerHousekeepingCall } from "../loop/helpers";
import type { FinishedCall } from "../loop/step-outcome";

/** These answer over POST and change nothing. */
const READS_OVER_POST: ReadonlySet<string> = new Set([
  "cortex-exists",
  CORTEX_PREVIEW_ALIAS,
]);

/** The chat shows the results of these to the person. */
const WEB_SEARCH_SEGMENT = "web-search";

interface CalledTool {
  toolName: string;
  /** The tool behind an execute-tool call. */
  targetToolName: string | undefined;
}

type Endpoint = Awaited<ReturnType<typeof getEndpoint>>;

function calledEndpoint(call: CalledTool): Promise<Endpoint> {
  const name =
    call.toolName === EXECUTE_TOOL_ALIAS
      ? (call.targetToolName ?? call.toolName)
      : call.toolName;
  return getEndpoint(splitToolTarget(name).toolName);
}

function readsOnly(endpoint: NonNullable<Endpoint>): boolean {
  return (
    endpoint.method === Methods.GET ||
    (endpoint.aliases ?? []).some((alias) => READS_OVER_POST.has(alias))
  );
}

/** The call can run again without doing anything twice. */
export async function isRepeatableCall(call: CalledTool): Promise<boolean> {
  const endpoint = await calledEndpoint(call);
  return endpoint !== null && endpoint !== undefined && readsOnly(endpoint);
}

export async function kindOfCall(
  call: CalledTool,
): Promise<FinishedCall["kind"]> {
  if (isAnswerHousekeepingCall(call.toolName, call.targetToolName)) {
    return "lookup";
  }
  const endpoint = await calledEndpoint(call);
  if (!endpoint) {
    // Not in our catalog (a tool of a connected server): it did run.
    return "work";
  }
  if (endpoint.path.includes(WEB_SEARCH_SEGMENT)) {
    return "work";
  }
  return readsOnly(endpoint) ? "lookup" : "work";
}
