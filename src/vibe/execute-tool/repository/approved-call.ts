/**
 * What an approved call runs with: the request the card handed over, read by
 * the schema of the tool the stored call names. The card decides the values,
 * never the tool, its instance or the way it runs.
 */

import "server-only";

import { normalizeWaitingExecuteToolCall } from "../../agent/ai-stream/repository/tools/execute-tool-args";
import type { ToolCall } from "../../agent/chat/db";
import { getFullPath } from "../../core/core-utils/path";
import type { WidgetData } from "../../core/utils/json";
import { filterUserPermissionRoles } from "../../identity/roles/enum";
import { generateInputSchema } from "../../platforms/ai/tool-input-schema";
import {
  readResourceRecord,
  type ResourceRecord,
} from "../../unified-ui/templates/collection/projection";
import { isSameValue } from "../call-input";
import { callThatRuns } from "../card-request";
import { EXECUTE_TOOL_ALIAS } from "../constants";
import type { ApprovedRequest } from "../tool-confirmation";
import { splitToolTarget } from "../tool-target";
import { resolveCallerRequestDefaults } from "./transport/wire";
import type { RouteExecuteContext } from "./types";

type ApprovalContext = Pick<
  RouteExecuteContext,
  "user" | "locale" | "platform" | "toolExecutionContext" | "logger"
>;

export interface ApprovedCall {
  /** The call with the arguments it runs with. */
  toolCall: ToolCall;
  /** Names of the values that differ from what the model asked for. */
  changed: string[];
}

/** The parts of a call the card cannot change. */
function dispatchOf(
  args: ResourceRecord,
  isWrapper: boolean,
): { fixed: ResourceRecord; input: ResourceRecord } {
  if (isWrapper) {
    const { input, ...fixed } = args;
    return { fixed, input: readResourceRecord(input) ?? {} };
  }
  const { callbackMode, ...input } = args;
  return { fixed: { callbackMode }, input };
}

function isSameDispatch(left: ResourceRecord, right: ResourceRecord): boolean {
  return [...new Set([...Object.keys(left), ...Object.keys(right)])].every(
    (name) => isSameValue(left[name], right[name]),
  );
}

/** Reads an input like the tool of that name does. Undefined: not known here. */
async function inputReader(
  ctx: ApprovalContext,
  toolName: string,
): Promise<((input: ResourceRecord) => Promise<ResourceRecord>) | undefined> {
  const path = getFullPath(toolName);
  const { getEndpoint } = await import("@/generated/endpoints/endpoint");
  const endpoint = path === null ? null : await getEndpoint(path);
  if (!endpoint) {
    return undefined;
  }
  const fields = new Set(
    Object.keys(
      generateInputSchema(endpoint, filterUserPermissionRoles(ctx.user.roles))
        .shape,
    ),
  );
  return async (input) => {
    const requested = await resolveCallerRequestDefaults({
      ctx,
      toolName,
      input,
    });
    return callThatRuns(endpoint.formSchema, requested ?? input, fields).values;
  };
}

/** Undefined when the request does not belong to the stored call. */
export async function readApprovedCall(
  ctx: ApprovalContext,
  stored: ToolCall,
  approved: ApprovedRequest | undefined,
): Promise<ApprovedCall | undefined> {
  const argsOf = (args: ToolCall["args"]): ToolCall["args"] =>
    normalizeWaitingExecuteToolCall({
      ...stored,
      args,
      waitingForConfirmation: true,
    }).args;
  const waiting = normalizeWaitingExecuteToolCall(stored);
  if (!approved) {
    return { toolCall: waiting, changed: [] };
  }
  const isWrapper = stored.toolName === EXECUTE_TOOL_ALIAS;
  const asked = dispatchOf(
    readResourceRecord(argsOf(stored.args)) ?? {},
    isWrapper,
  );
  const shown = dispatchOf(
    readResourceRecord(argsOf(approved.request)) ?? {},
    isWrapper,
  );
  if (!isSameDispatch(asked.fixed, shown.fixed)) {
    return undefined;
  }
  const named: WidgetData = isWrapper ? asked.fixed.toolName : stored.toolName;
  const target = splitToolTarget(typeof named === "string" ? named : "");
  const runsElsewhere =
    target.instanceId !== undefined ||
    (isWrapper && typeof asked.fixed.instanceId === "string");
  const read = await inputReader(ctx, target.toolName);
  const before = read ? await read(asked.input) : asked.input;
  const after = read ? await read(shown.input) : shown.input;
  // Another instance reads the request with its own version of the tool.
  const input = runsElsewhere ? shown.input : after;
  const changed = [
    ...new Set([...Object.keys(before), ...Object.keys(after)]),
  ].filter((name) => !isSameValue(before[name], after[name]));
  const { rawArgs: modelWords = waiting.args, ...call } = waiting;
  return {
    changed,
    toolCall: {
      ...call,
      args: isWrapper
        ? { ...asked.fixed, input }
        : asked.fixed.callbackMode === undefined
          ? input
          : { ...input, ...asked.fixed },
      // The chat and the model read these first, so after a change they would
      // still tell what was not run.
      ...(changed.length === 0 && { rawArgs: modelWords }),
    },
  };
}
