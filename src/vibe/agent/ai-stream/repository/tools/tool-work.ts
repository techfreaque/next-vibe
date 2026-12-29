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

export async function kindOfCall(call: {
  toolName: string;
  /** The tool behind an execute-tool call. */
  targetToolName: string | undefined;
}): Promise<FinishedCall["kind"]> {
  if (isAnswerHousekeepingCall(call.toolName, call.targetToolName)) {
    return "lookup";
  }
  const name =
    call.toolName === EXECUTE_TOOL_ALIAS
      ? (call.targetToolName ?? call.toolName)
      : call.toolName;
  const endpoint = await getEndpoint(splitToolTarget(name).toolName);
  if (!endpoint) {
    // Not in our catalog (a tool of a connected server): it did run.
    return "work";
  }
  if (endpoint.path.includes(WEB_SEARCH_SEGMENT)) {
    return "work";
  }
  return endpoint.method === Methods.GET ||
    (endpoint.aliases ?? []).some((alias) => READS_OVER_POST.has(alias))
    ? "lookup"
    : "work";
}
