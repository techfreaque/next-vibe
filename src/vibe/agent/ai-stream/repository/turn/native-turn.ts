/** A turn on an own subscription: its session and the provider that runs it. */

import "server-only";

import { RemoteConnectionRepository } from "../../../../remote-connection/repository";
import type { ChatMessage } from "../../../chat/db";
import { agentEnv } from "../../../env";
import { ApiProvider } from "../../../models/models";
import {
  claudeAccountDir,
  MAIN_CLAUDE_ACCOUNT,
} from "../../providers/native-agent/claude/accounts";
import { claudeTranscriptMatches } from "../../providers/native-agent/claude-session";
import { nativeWorkspaceRoot } from "../../providers/native-agent/paths";
import { parseNativeModel } from "../../providers/native-agent/provider";
import {
  NativeTurnSession,
  resumableNativeSession,
} from "../../providers/native-agent/session";
import {
  nativeThreadFolder,
  resolveNativeRepository,
} from "../../providers/native-agent/workspace";
import { fetchAncestorBranch } from "../context/tree-walk";
import { ProviderFactory } from "../model-choice/infra";
import { LocalStreamRuns } from "../run-state/local-stream-runs";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { Turn } from "./turn";

function lastSummaryId(chain: readonly ChatMessage[]): string | null {
  return (
    chain.findLast(
      (message) =>
        message.metadata?.isCompacting && !message.metadata.compactingFailed,
    )?.id ?? null
  );
}

function repositoryOf({ runOptions, data, ready }: Turn): string | undefined {
  return runOptions.data?.policy
    ? runOptions.data.policy.repository
    : resolveNativeRepository({
        scopes: agentEnv.NATIVE_AGENT_REPO_SCOPES,
        threadId: ready.threadId,
        skillId: data.skill,
      });
}

/**
 * The CLI still has this conversation and shortens it itself. A summary by us
 * would replace what the provider has cached and start the CLI over.
 */
export async function cliKeepsHistory(turn: Turn): Promise<boolean> {
  const { modelConfig, threadId, isIncognito, nativeMeter } = turn.ready;
  const parentId = turn.ready.effectiveParentMessageId;
  if (
    isIncognito ||
    !parentId ||
    (modelConfig.apiProvider !== ApiProvider.NATIVE_AGENT &&
      modelConfig.apiProvider !== ApiProvider.CLAUDE_CODE)
  ) {
    return false;
  }
  const parsed = parseNativeModel(modelConfig.providerModel);
  if (parsed?.cli !== "claude" && parsed?.cli !== "codex") {
    return false;
  }
  const chain = await fetchAncestorBranch(
    threadId,
    parentId,
    turn.asked.logger,
  );
  const workspace =
    repositoryOf(turn) ??
    nativeThreadFolder(
      nativeWorkspaceRoot(agentEnv.NATIVE_AGENT_WORKSPACE_ROOT),
      threadId,
    );
  const saved = await resumableNativeSession({
    threadId,
    instanceId: RemoteConnectionRepository.deriveDefaultSelfInstanceId(),
    chain,
    target: { ...parsed, workspace },
    compactionGeneration: lastSummaryId(chain),
  });
  return (
    saved !== null &&
    (parsed.cli !== "claude" ||
      claudeTranscriptMatches(
        workspace,
        saved.sessionId,
        saved.cursor,
        claudeAccountDir(nativeMeter?.claudeAccount ?? MAIN_CLAUDE_ACCOUNT),
      ))
  );
}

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
    compactionGeneration: lastSummaryId(chain),
  });
}

export function nativeProvider(
  turn: Turn,
  nativeSession: NativeTurnSession,
): ReturnType<typeof ProviderFactory.getProviderForModel> {
  const { timing, runOptions } = turn;
  const { logger } = turn.asked;
  const { modelConfig, nativeMeter, toolExecutionContext } = turn.ready;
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
    repositoryOf(turn),
    runOptions.data?.policy,
  );
}
