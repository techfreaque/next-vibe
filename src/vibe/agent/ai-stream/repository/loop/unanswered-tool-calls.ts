/** A step prompt never leaves with a tool call that has no result. */

import "server-only";

import type { ModelMessage } from "ai";

import {
  answerMissingToolResults,
  findUnansweredToolCalls,
} from "../tools/tool-pairing";
import { summarizePromptToolHistory } from "./prompt-size";
import type { StreamLoopParams } from "./state";

/**
 * Last line of defence before the SDK builds the step request: a tool call
 * without a result makes it throw AI_MissingToolResultsError and the whole
 * turn dies. Name the call (and whether the SDK's own step messages already
 * lacked it or our pipeline - compacting / injection - dropped it), then
 * answer it with an error result so the model can re-run it if needed.
 */
export function answerUnansweredToolCalls<
  T extends { messages?: ModelMessage[] },
>(
  { logger, model, threadId }: StreamLoopParams,
  prepared: T,
  stepMessages: ModelMessage[],
  stepNumber: number,
): T {
  const candidate = prepared.messages ?? stepMessages;
  const unanswered = findUnansweredToolCalls(candidate);
  if (unanswered.length === 0) {
    return prepared;
  }
  const inSdkStepMessages = new Set(
    findUnansweredToolCalls(stepMessages).map((call) => call.toolCallId),
  );
  logger.error(
    "[prepareStep] Tool call without a result in the step prompt - answered with an error result",
    {
      stepNumber,
      threadId,
      model,
      pipelineRewrotePrompt: prepared.messages !== undefined,
      unansweredCount: unanswered.length,
      unansweredToolCalls: unanswered.slice(0, 5).map((call) => ({
        toolCallId: call.toolCallId,
        toolName: call.toolName,
        closedBy: call.closedBy,
        messageIndex: call.messageIndex,
        cause: inSdkStepMessages.has(call.toolCallId)
          ? "missing-in-sdk-step-messages"
          : "dropped-by-prepare-step-pipeline",
      })),
      promptToolHistory: summarizePromptToolHistory(candidate),
    },
  );
  return {
    ...prepared,
    messages: answerMissingToolResults(candidate, unanswered),
  };
}
