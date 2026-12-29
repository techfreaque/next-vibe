/** Which tool calls of a finished step were refused or failed. */
import type { StepResult, ToolSet } from "ai";
import { InvalidToolInputError } from "ai";
import { errorResponseSchema } from "next-vibe/core/route/error-response.schema";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { WidgetDataSchema } from "next-vibe/core/utils/json";

import { isThreadRenameCall } from "../loop/helpers";
import { modelDispatchControls } from "./execute-tool-args";

export function validationRejectedToolCalls(
  step: StepResult<ToolSet>,
): Set<string> {
  return new Set(
    step.toolResults
      .filter(
        (result) =>
          errorResponseSchema.safeParse(result.output).data?.errorType
            .errorKey === ErrorResponseTypes.VALIDATION_ERROR.errorKey,
      )
      .map((result) => result.toolCallId),
  );
}

/** Calls answered with an error, whatever its kind. */
export function failedToolCalls(step: StepResult<ToolSet>): Set<string> {
  return new Set([
    ...step.toolResults
      .filter((result) => errorResponseSchema.safeParse(result.output).success)
      .map((result) => result.toolCallId),
    ...step.content.flatMap((part) =>
      part.type === "tool-error" ? [part.toolCallId] : [],
    ),
  ]);
}

export function onlyRejectedRenames(step: StepResult<ToolSet>): boolean {
  const rejected = validationRejectedToolCalls(step);
  return (
    step.toolCalls.length > 0 &&
    step.toolCalls.every((call) => {
      const { wrappedToolName } = modelDispatchControls(
        call.toolName,
        WidgetDataSchema.safeParse(call.input).data,
      );
      return (
        isThreadRenameCall(call.toolName, wrappedToolName) &&
        (rejected.has(call.toolCallId) ||
          InvalidToolInputError.isInstance(call.error))
      );
    })
  );
}
