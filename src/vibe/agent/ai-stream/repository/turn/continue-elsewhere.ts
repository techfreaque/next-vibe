/**
 * Lets another server finish this turn, and finishes one that lost its server.
 * The record is written only for turns whose settings it can restore: a turn
 * with instructions, tools or limits of its own caller would come back as a
 * different one, so it keeps its error card or its caller's own retry.
 */

import "server-only";

import { trackPendingDbWork } from "next-vibe/database";
import { z } from "zod";

import { ApiProvider } from "../../../models/models";
import { resumeAnswer } from "../loop/resume-answer";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import { recordTurn } from "../run-state/turn-record";
import type { Turn } from "./turn";

function canBeRestored({ asked, ready, lease, isPersonTurn }: Turn): boolean {
  const { apiProvider, outputs } = ready.modelConfig;
  return (
    (isPersonTurn || Boolean(asked.isRevival)) &&
    asked.subAgentDepth === 0 &&
    !ready.isIncognito &&
    apiProvider !== ApiProvider.NATIVE_AGENT &&
    apiProvider !== ApiProvider.CLAUDE_CODE &&
    !asked.relayReceiver &&
    !asked.inboundRemoteLoad &&
    !asked.originInstanceId &&
    !lease.claim?.backgroundMain &&
    !asked.extraInstructions &&
    !asked.systemPromptOverride &&
    !asked.toolsOverride &&
    !asked.availableToolsOverride &&
    !asked.pinnedToolsOverride &&
    !asked.confirmationOverridesOverride &&
    !asked.mediaModelOverrides &&
    !asked.maxToolCalls &&
    !asked.excludeMemories &&
    // Not part of every build yet; its turn must not come back with memory on.
    !("memoryDisabled" in asked && asked.memoryDisabled) &&
    !asked.cronTaskId &&
    // Every message from the page names a picture size, a quality and a length.
    // Only a model that makes media reads them, and the record holds none.
    !outputs.some((output) => output !== "text")
  );
}

/** Right before the loop: a summary may have moved the end of the chat. */
export function resumeUnfinishedAnswer(
  { lease, ready }: Turn,
  ctx: ToolExecutionContextImpl,
): void {
  const answer = lease.claim?.takeover?.answer;
  if (answer) {
    resumeAnswer(ctx, ready.messages, answer);
  }
}

export function prepareContinuation(
  turn: Turn,
  ctx: ToolExecutionContextImpl,
): void {
  const { data, ready, lease, userId, turnStepLimit, turnCreditLimit } = turn;
  const { toolExecutionContext, threadId } = ready;
  const runId = z.uuid().safeParse(toolExecutionContext.streamRunId).data;
  const takeover = lease.claim?.takeover;
  const startMessageId = ctx.lastParentId;
  if (!runId || !startMessageId || !(takeover || canBeRestored(turn))) {
    return;
  }
  const startedAt = new Date(turn.startedAt);
  ctx.dbWriter.engine.recordedRunId = runId;
  ctx.dbWriter.recordedCharge = {
    id: runId,
    threadId,
    attemptedSince: startedAt,
  };
  if (takeover) {
    // Its record moved here together with the claim.
    return;
  }
  trackPendingDbWork(
    // The upload rewrites the message's metadata.
    Promise.resolve(ready.fileUploadPromise)
      .catch(() => undefined)
      .then(() =>
        recordTurn(threadId, startMessageId, {
          runId,
          startedAt,
          model: data.model,
          skill: data.skill,
          favoriteId: toolExecutionContext.favoriteId,
          userId: userId ?? null,
          stepLimit: turnStepLimit,
          creditLimit: turnCreditLimit,
          takeovers: 0,
          lostRunIds: [],
        }),
      )
      .catch((error: Error) => {
        turn.asked.logger.error(
          "[AI Stream] Could not record the turn for another server",
          { threadId, runId, error: error.message },
        );
      }),
  );
}
