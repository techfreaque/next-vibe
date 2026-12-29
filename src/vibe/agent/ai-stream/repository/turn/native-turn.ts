/** A turn on an own subscription: its session and the provider that runs it. */

import "server-only";

import { RemoteConnectionRepository } from "../../../../remote-connection/repository";
import { agentEnv } from "../../../env";
import { NativeTurnSession } from "../../providers/native-agent/session";
import { resolveNativeRepository } from "../../providers/native-agent/workspace";
import { fetchAncestorBranch } from "../context/tree-walk";
import { ProviderFactory } from "../model-choice/infra";
import { LocalStreamRuns } from "../run-state/local-stream-runs";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { Turn } from "./turn";

export async function openNativeSession(
  turn: Turn,
  ctx: ToolExecutionContextImpl,
  streamRunId: string,
): Promise<NativeTurnSession> {
  const { data } = turn;
  const { logger, relayReceiver, inboundRemoteLoad, originInstanceId } =
    turn.asked;
  const { isIncognito, threadId, aiMessageId, toolExecutionContext } =
    turn.ready;
  if (
    !isIncognito &&
    !relayReceiver &&
    !inboundRemoteLoad &&
    !originInstanceId
  ) {
    LocalStreamRuns.setNativeChat(threadId, streamRunId, {
      assistantId: aiMessageId,
      parentId: ctx.currentParentId ?? null,
      sequenceId: ctx.sequenceId,
      modelId: data.model,
      skill: data.skill ?? null,
      ownerMetered: Boolean(toolExecutionContext.ownerUsageRun),
    });
  }
  // Read the final branch after compaction and confirmed tool writes.
  const chain = await fetchAncestorBranch(
    threadId,
    ctx.currentParentId,
    logger,
  );
  return new NativeTurnSession({
    threadId,
    instanceId: RemoteConnectionRepository.deriveDefaultSelfInstanceId(),
    runId: streamRunId,
    chain,
    compactionGeneration:
      chain.findLast(
        (message) =>
          message.metadata?.isCompacting && !message.metadata.compactingFailed,
      )?.id ?? null,
  });
}

export function nativeProvider(
  turn: Turn,
  nativeSession: NativeTurnSession,
): ReturnType<typeof ProviderFactory.getProviderForModel> {
  const { timing, runOptions, data } = turn;
  const { logger } = turn.asked;
  const { threadId, modelConfig, nativeMeter, toolExecutionContext } =
    turn.ready;
  return ProviderFactory.getProviderForModel(
    modelConfig,
    logger,
    toolExecutionContext,
    undefined,
    "chat-stream",
    timing,
    undefined,
    nativeMeter,
    nativeSession,
    runOptions.data?.policy
      ? runOptions.data.policy.repository
      : resolveNativeRepository({
          scopes: agentEnv.NATIVE_AGENT_REPO_SCOPES,
          threadId,
          skillId: data.skill,
        }),
    runOptions.data?.policy,
  );
}
