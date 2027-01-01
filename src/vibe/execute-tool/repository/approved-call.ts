/**
 * What an approved call runs with: the request the card handed over, read by
 * the schema of the tool the stored call names. The card decides the values,
 * never the tool, its instance or the way it runs.
 */

import "server-only";

import { normalizeWaitingExecuteToolCall } from "../../agent/ai-stream/repository/tools/execute-tool-args";
import type { ToolCall } from "../../agent/chat/db";
import { getFullPath } from "../../core/core-utils/path";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { WidgetData } from "../../core/utils/json";
import { filterUserPermissionRoles } from "../../identity/roles/enum";
import { generateInputSchema } from "../../platforms/ai/tool-input-schema";
import {
  readResourceRecord,
  type ResourceRecord,
} from "../../unified-ui/templates/collection/projection";
import { changedNames } from "../call-input";
import { callThatRuns } from "../card-request";
import { EXECUTE_TOOL_ALIAS } from "../constants";
import {
  approvedRequestSchema,
  olderPageValuesSchema,
  type ToolConfirmation,
} from "../tool-confirmation";
import { splitToolTarget } from "../tool-target";
import { isOlderPageUnedited } from "./older-page";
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

/** The tool of that name and how it reads an input, as far as known here. */
async function toolReader(
  ctx: ApprovalContext,
  toolName: string,
): Promise<{
  endpoint: CreateApiEndpointAny | undefined;
  read: (input: ResourceRecord) => Promise<ResourceRecord>;
}> {
  const path = getFullPath(toolName);
  const { getEndpoint } = await import("@/generated/endpoints/endpoint");
  const endpoint = path === null ? null : await getEndpoint(path);
  if (!endpoint) {
    return { endpoint: undefined, read: async (input) => input };
  }
  const fields = new Set(
    Object.keys(
      generateInputSchema(endpoint, filterUserPermissionRoles(ctx.user.roles))
        .shape,
    ),
  );
  return {
    endpoint,
    read: async (input) => {
      const requested = await resolveCallerRequestDefaults({
        ctx,
        toolName,
        input,
      });
      return callThatRuns(endpoint.formSchema, requested ?? input, fields)
        .values;
    },
  };
}

/** Why a decision cannot be read as one about the stored call. */
export type UnreadableDecision = "other-tool" | "older-page";

export async function readApprovedCall(
  ctx: ApprovalContext,
  stored: ToolCall,
  { confirmed, updatedArgs }: ToolConfirmation,
): Promise<ApprovedCall | UnreadableDecision> {
  const argsOf = (args: ToolCall["args"]): ToolCall["args"] =>
    normalizeWaitingExecuteToolCall({
      ...stored,
      args,
      waitingForConfirmation: true,
    }).args;
  const waiting = normalizeWaitingExecuteToolCall(stored);
  if (!confirmed) {
    return { toolCall: waiting, changed: [] };
  }
  const isWrapper = stored.toolName === EXECUTE_TOOL_ALIAS;
  const asked = dispatchOf(
    readResourceRecord(argsOf(stored.args)) ?? {},
    isWrapper,
  );
  const approved = approvedRequestSchema.safeParse(updatedArgs).data;
  const shown = approved
    ? dispatchOf(readResourceRecord(argsOf(approved.request)) ?? {}, isWrapper)
    : asked;
  if (changedNames(asked.fixed, shown.fixed).length > 0) {
    return "other-tool";
  }
  const named: WidgetData = isWrapper ? asked.fixed.toolName : stored.toolName;
  const target = splitToolTarget(typeof named === "string" ? named : "");
  const runsElsewhere =
    target.instanceId !== undefined ||
    (isWrapper && typeof asked.fixed.instanceId === "string");
  const { endpoint, read } = await toolReader(ctx, target.toolName);
  const older = approved
    ? undefined
    : olderPageValuesSchema.safeParse(updatedArgs).data;
  if (
    older &&
    !(await isOlderPageUnedited({
      values: older,
      fixed: asked.fixed,
      asked: asked.input,
      endpoint,
      read,
    }))
  ) {
    return "older-page";
  }
  const before = await read(asked.input);
  const after = await read(shown.input);
  // Another instance reads the request with its own version of the tool.
  const input = runsElsewhere ? shown.input : after;
  const changed = changedNames(before, after);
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
