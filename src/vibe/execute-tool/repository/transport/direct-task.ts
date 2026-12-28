import "server-only";

import { z } from "zod";

import { errorResponseSchema } from "../../../core/route/error-response.schema";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../../core/route/response.schema";
import { TOOL_HELP_ALIAS } from "../../../help-tool/constants";
import { CronTaskStatus } from "../../../tasks/enum";
import { AWAIT_TASK_ALIAS } from "../../await-task/constants";
import type { AwaitTaskResponseOutput } from "../../await-task/definition";
import { CallbackMode } from "../../constants";
import type { RouteExecuteResponseOutput } from "../../definition";
import { callToolDirect } from "./direct";

type DirectCall = Parameters<typeof callToolDirect>[0];

const PeerAwaitParameters = z.object({
  tools: z.array(
    z.object({
      parameters: z
        .object({
          properties: z.object({
            pollOnly: z.object({ type: z.literal("boolean") }).optional(),
          }),
        })
        .optional(),
    }),
  ),
});

async function peerSupportsTaskPolling(
  call: DirectCall,
): Promise<ResponseType<boolean>> {
  const response = await callToolDirect({
    ...call,
    toolName: TOOL_HELP_ALIAS,
    input: { toolName: AWAIT_TASK_ALIAS },
    callbackMode: CallbackMode.WAIT,
    toolTimeoutMs: undefined,
  });
  if (!response.success) {
    return response;
  }
  const catalog = PeerAwaitParameters.safeParse(response.data.result);
  return success(
    catalog.data?.tools[0]?.parameters?.properties.pollOnly !== undefined,
  );
}

async function readPeerTask(
  call: DirectCall,
  supportsPolling: boolean,
): Promise<ResponseType<AwaitTaskResponseOutput>> {
  const { POST } = await import("../../await-task/definition").then(
    (module) => module.default,
  );
  const { pollOnly, ...input } = call.input ?? {};
  for (;;) {
    const response = await callToolDirect({
      ...call,
      toolName: AWAIT_TASK_ALIAS,
      input: supportsPolling ? { ...input, pollOnly: true } : input,
      callbackMode: CallbackMode.WAIT,
      toolTimeoutMs: supportsPolling ? undefined : POST.timeoutMs,
    });
    if (!response.success) {
      return response;
    }
    const result = POST.responseSchema.safeParse(response.data.result);
    if (!result.success) {
      return fail({
        message: call.t("executeTool.post.errors.remoteFailed.detail", {
          toolName: call.toolName,
          message: result.error.message,
        }),
        errorType: ErrorResponseTypes.INVALID_RESPONSE_ERROR,
      });
    }
    if (!result.data.waiting || pollOnly === true) {
      return success(result.data);
    }
    if (call.abortSignal?.aborted) {
      return fail({
        message: call.t("executeTool.post.errors.network.title"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    await Bun.sleep(1000);
  }
}

/**
 * The peer owns the job and its result. Check its live schema because the
 * caller can update independently of the peer.
 */
export async function callDirectCliTool(params: {
  call: DirectCall;
  unbounded: boolean;
}): Promise<ResponseType<RouteExecuteResponseOutput>> {
  const { call, unbounded } = params;
  const awaitingTask = call.toolName === AWAIT_TASK_ALIAS;
  const background =
    call.callbackMode === CallbackMode.DETACH ||
    call.callbackMode === CallbackMode.WAKE_UP;
  if (background && (!awaitingTask || call.input?.["pollOnly"] === undefined)) {
    return await callToolDirect({ ...call, toolTimeoutMs: undefined });
  }
  if (!awaitingTask && !unbounded) {
    return await callToolDirect(call);
  }

  const support = await peerSupportsTaskPolling(call);
  if (!support.success) {
    return support;
  }
  if (background) {
    const { pollOnly, ...input } = call.input ?? {};
    return await callToolDirect({
      ...call,
      input: support.data ? { ...input, pollOnly } : input,
      toolTimeoutMs: undefined,
    });
  }
  if (awaitingTask) {
    const result = await readPeerTask(call, support.data);
    return result.success ? success({ result: result.data }) : result;
  }

  const launched = await callToolDirect({
    ...call,
    toolTimeoutMs: undefined,
    callbackMode: CallbackMode.DETACH,
  });
  // Immediate answers (for example a confirmation placeholder) have no task.
  if (!launched.success || !launched.data.taskId) {
    return launched;
  }
  const taskId = launched.data.taskId;
  const settled = await readPeerTask(
    { ...call, input: { taskId } },
    support.data,
  );
  if (!settled.success) {
    return settled;
  }
  if (settled.data.status === CronTaskStatus.COMPLETED) {
    return success({ result: settled.data.result ?? {} });
  }
  const output = settled.data.result;
  const structured = errorResponseSchema.safeParse(output);
  if (structured.success) {
    return structured.data;
  }
  const message =
    output &&
    typeof output === "object" &&
    !Array.isArray(output) &&
    !(output instanceof Date)
      ? (output["message"] ?? output["error"])
      : undefined;
  return fail({
    message: call.t("executeTool.post.errors.remoteFailed.detail", {
      toolName: call.toolName,
      message: typeof message === "string" ? message : settled.data.status,
    }),
    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
}
