/**
 * Local WAIT execution — sync inline tool dispatch. "Run it here, now, inline."
 *
 * Steps:
 *   1. Pre-execution gates (permission cascade + requiresConfirmation) — ./guards.
 *   2. Execute the target via RouteExecutionExecutor.executeGenericHandler.
 *   3. Race that execution against a mid-flight control signal — ./local-control.
 *   4. Keep a settled result even when the stream was cancelled mid-execution.
 *   5. Return the success data directly.
 *
 * Everything this file needs beyond "call the handler" is behind one call each,
 * on purpose: steps 1 and 3 are the only places an agent layer (favorites/skills,
 * confirmation UI, realtime control channel, task system) reaches into the inline
 * path, and both are declinable modules rather than inline blocks. DETACH /
 * WAKE_UP task creation lives in ./local-async and is reached only from
 * ./local-control, so this file stays DB-free.
 */

import "server-only";

import {
  cortexChangeScope,
  type EnclosingCall,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";

import { inheritChatMediaNames } from "../../agent/chat/storage/chat-media-names";
import { inheritCallMessages } from "../../agent/tools/fetch-url-content/address-origin";
import { getPreferredName } from "../../core/core-utils/path";
import type { ResponseType } from "../../core/route/response.schema";
import { success } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { CronTaskStatus } from "../../tasks/enum";
import type { CallbackModeValue } from "../constants";
import type { RouteExecuteRequestOutput } from "../definition";
import { RouteExecutionExecutor } from "./core";
import { ExecuteToolGuards } from "./guards";
import { LocalControl } from "./local-control";
import type { RouteExecuteContext } from "./types";

export class LocalExecution {
  static async execute(params: {
    ctx: RouteExecuteContext;
    data: RouteExecuteRequestOutput;
    input: RouteExecuteRequestOutput["input"];
    instanceId: string | undefined;
    callbackMode: CallbackModeValue | null;
  }): Promise<ResponseType<WidgetData>> {
    const { ctx, data, input, instanceId, callbackMode } = params;
    const { toolName, user, locale, logger, toolExecutionContext, platform } =
      ctx;
    const { preloadedHandler, urlPathParams } = ctx;

    logger.debug("[RouteExecute] Executing route", { toolName });

    const blocked = await ExecuteToolGuards.preflight({
      ctx,
      callbackMode: data.callbackMode,
      instanceId,
      input: input ?? {},
    });
    if (blocked) {
      return blocked;
    }

    toolExecutionContext.callerCallbackMode = callbackMode ?? undefined;

    // Subscribe BEFORE starting the execution so a signal delivered while the
    // target is running is not missed. Undefined for every headless caller.
    const controlCallId = toolExecutionContext.callerToolCallId;
    const perCallAbort = new AbortController();
    const control = await LocalControl.subscribe({
      controlCallId,
      user,
      logger,
    });

    const handlerAbort = LocalControl.deriveAbortSignal(
      toolExecutionContext,
      perCallAbort,
    );
    const enclosingCall: EnclosingCall = {
      outer: toolExecutionContext.enclosingCall,
      changeScope: cortexChangeScope(toolExecutionContext) ?? undefined,
      toolMessageId: toolExecutionContext.currentToolMessageId,
      toolName: getPreferredName(toolName),
    };
    const exectoolExecutionContext: ToolExecutionContext = {
      ...toolExecutionContext,
      enclosingCall,
      abortSignal: handlerAbort.signal,
    };

    inheritChatMediaNames(toolExecutionContext, exectoolExecutionContext);
    inheritCallMessages(toolExecutionContext, exectoolExecutionContext);

    const execPromise =
      RouteExecutionExecutor.executeGenericHandler<WidgetData>({
        toolName,
        data: input ?? {},
        urlPathParams,
        user,
        locale,
        logger,
        platform,
        preloadedHandler,
        toolExecutionContext: exectoolExecutionContext,
      });

    // Race execution against a control signal. Returns a response to
    // short-circuit with (cancel / detach / wakeUp), or null to settle inline.
    const controlled = await LocalControl.settle({
      control,
      execPromise,
      perCallAbort,
      releaseFromStream: handlerAbort.releaseFromStream,
      enclosingCall,
      ctx,
      input,
      controlCallId,
    });
    if (controlled) {
      return controlled;
    }

    // Non-control path: await the execution to settle.
    const result = await execPromise;
    handlerAbort.releaseFromStream();

    // The stream was cancelled or superseded while the tool ran. A result the
    // target already produced is delivered anyway: it may be billed and stored
    // (a finished video, prod 2026-12-14: 395 and 20.6 credits charged for
    // clips that were then dropped as a "Validation Error"). The aborted
    // stream does not continue the turn, and a model-called tool's return value
    // is dropped with it: a chat media call writes its own tool message
    // (media-studio/call-jobs/cut-off-call.ts). A failure keeps its reason.
    if (toolExecutionContext.abortSignal.aborted) {
      logger.debug(
        "[RouteExecute] Stream was cancelled during tool execution - keeping the settled result",
        { toolName, success: result.success },
      );
    }

    if (enclosingCall.handedOver) {
      // The turn parks: whoever finishes the work resumes it with the result.
      toolExecutionContext.waitingForRemoteResult = true;
      return success({ status: CronTaskStatus.PENDING });
    }

    if (!result.success) {
      // Whatever the tool wanted to change, the place that decides may want the
      // user's OK first: then this call waits on its approval card. Validation
      // detail is already baked into `message` by validateData.
      return await ExecuteToolGuards.askOrRefuse({
        ctx,
        input: input ?? {},
        refusal: result,
      });
    }

    // Record successful tool execution in this turn for skill requiredOrder guardrails.
    const executed =
      toolExecutionContext.executedToolsInTurn ?? new Set<string>();
    executed.add(getPreferredName(toolName));
    toolExecutionContext.executedToolsInTurn = executed;

    // Preserve isErrorResponse / performance metadata — CLI relies on isErrorResponse
    // for exit codes (e.g. vibe check) and on performance for its execution summary.
    return success(result.data, {
      ...(result.isErrorResponse && { isErrorResponse: true }),
      ...(result.performance && { performance: result.performance }),
    });
  }
}
