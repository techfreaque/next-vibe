import "server-only";

import { errorResponseSchema } from "../../../core/route/error-response.schema";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../../core/route/response.schema";
import { CronTaskStatus } from "../../../tasks/enum";
import { AWAIT_TASK_ALIAS } from "../../await-task/constants";
import type { AwaitTaskResponseOutput } from "../../await-task/definition";
import { CallbackMode } from "../../constants";
import type { RouteExecuteResponseOutput } from "../../definition";
import { callToolDirect } from "./direct";

type DirectCall = Parameters<typeof callToolDirect>[0];

async function pollPeerTask(
  call: DirectCall,
): Promise<ResponseType<AwaitTaskResponseOutput>> {
  const { POST } = await import("../../await-task/definition").then(
    (module) => module.default,
  );
  for (;;) {
    const response = await callToolDirect({
      ...call,
      toolName: AWAIT_TASK_ALIAS,
      input: { ...call.input, pollOnly: true },
      callbackMode: CallbackMode.WAIT,
      toolTimeoutMs: undefined,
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
    if (!result.data.waiting || call.input?.["pollOnly"] === true) {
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
 * The peer owns an unbounded CLI job and its durable result. Each status
 * request is short and uses the original connection's credentials.
 */
export async function callDirectCliTool(params: {
  call: DirectCall;
  unbounded: boolean;
}): Promise<ResponseType<RouteExecuteResponseOutput>> {
  const { call, unbounded } = params;
  if (
    call.callbackMode === CallbackMode.DETACH ||
    call.callbackMode === CallbackMode.WAKE_UP
  ) {
    return await callToolDirect({ ...call, toolTimeoutMs: undefined });
  }
  if (call.toolName === AWAIT_TASK_ALIAS) {
    const result = await pollPeerTask(call);
    return result.success ? success({ result: result.data }) : result;
  }
  if (!unbounded) {
    return await callToolDirect(call);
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
  const settled = await pollPeerTask({ ...call, input: { taskId } });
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
