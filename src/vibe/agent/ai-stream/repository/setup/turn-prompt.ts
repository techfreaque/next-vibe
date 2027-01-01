/** The system prompt of a turn, from here or from the remote it belongs to. */

import "server-only";

import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import { getMemoryBudget } from "../../../cortex/memory-budget";
import { ApiProvider } from "../../../models/models";
import type { resolveAgentContext } from "../../../skills/resolve/resolve-context";
import type { ChatModelOption } from "../../models";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import {
  buildSystemPrompt,
  type SystemPromptParams,
  usesPlainHeadlessPrompt,
} from "../../system-prompt/builder";
import { describeMediaModels, type TurnMediaModels } from "./media-models";
import type { OpenedThread } from "./open-thread";
import { resolveRemoteFolderPrompt } from "./remote-folder-prompt";
import type { AiStreamSetupParams } from "./setup";

type BuiltPrompt = Awaited<ReturnType<typeof buildSystemPrompt>>;

export async function buildTurnPrompt({
  params,
  data,
  isIncognito,
  streamRunId,
  opened,
  modelConfig,
  mediaModels,
  resolvedToolConfig,
  conversationLength,
  toolExecutionContext,
}: {
  params: AiStreamSetupParams;
  data: AiStreamPostRequestOutput;
  isIncognito: boolean;
  streamRunId: string;
  opened: OpenedThread;
  modelConfig: ChatModelOption;
  mediaModels: TurnMediaModels;
  resolvedToolConfig: Awaited<ReturnType<typeof resolveAgentContext>>;
  /** The effective compact trigger of this turn. */
  conversationLength: number;
  toolExecutionContext: ToolExecutionContext;
}): Promise<
  ResponseType<{
    systemPromptParams: SystemPromptParams;
    systemPrompt: string;
    trailingSystemMessage: BuiltPrompt["trailingSystemMessage"];
    /** Unset when the prompt comes from the remote. */
    bindProjectRefresh: BuiltPrompt["bindProjectRefresh"] | undefined;
  }>
> {
  const { timing, locale, logger, user, userId, aiStreamT } = params;
  const {
    thread,
    effectiveContent,
    voiceTranscription,
    userEmbedStages,
    messageEmbedReady,
  } = opened;
  // Build complete system prompt from skill and formatting instructions.
  // Cortex vector search reads this thread's STORED message embeddings (written
  // at message-write time) — no query string is built or embedded here.
  const systemPromptParams: SystemPromptParams = {
    // The thread id flows separately as the fixture anchor now.
    toolExecutionContext,
    // Cortex search awaits this so it sees the just-written user message's vector.
    messageEmbedReady,
    reportPromptStage: (stage, elapsedMs): void =>
      timing.recordSystemPromptStage(stage, elapsedMs),
    skillId: data.skill,
    user,
    logger,
    locale,
    rootFolderId: data.rootFolderId,
    subFolderId: data.subFolderId ?? null,
    callMode: data.voiceMode?.enabled,
    extraInstructions:
      [params.extraInstructions, resolvedToolConfig.promptAppend]
        .filter(Boolean)
        .join("\n\n") || undefined,
    headless: params.headless,
    plainHeadless:
      params.headless &&
      !params.relayReceiver &&
      usesPlainHeadlessPrompt(modelConfig, data.skill),
    systemPromptOverride: params.systemPromptOverride,
    suppressSelfIdentity: params.suppressSelfIdentity,
    relayCallerInstanceId: params.relayCallerInstanceId ?? null,
    subAgentDepth: params.subAgentDepth,
    excludeMemories:
      toolExecutionContext.memoryDisabled || params.excludeMemories,
    answerEndsTurn: modelConfig.features.answerEndsTurn,
    bringsOwnTools: modelConfig.apiProvider === ApiProvider.NATIVE_AGENT,
    toolsDisabled:
      !modelConfig.supportsTools ||
      (params.toolsOverride !== undefined &&
        Object.keys(params.toolsOverride).length === 0),
    memoryLimit: getMemoryBudget({
      memoryLimit: toolExecutionContext.memoryLimit,
      conversationLength,
      model: modelConfig,
    }).usedTokens,
    mediaCapabilities: describeMediaModels(modelConfig, mediaModels),
    threadId: thread.threadId,
    // Incognito threads have no DB row - the client sends the current
    // title/description so the rename prompt fragment can read them.
    incognitoThreadTitle: isIncognito
      ? (data.incognitoThreadTitle ?? null)
      : null,
    incognitoThreadDescription: isIncognito
      ? (data.incognitoThreadDescription ?? null)
      : null,
    streamRunId,
    voiceTranscription: voiceTranscription
      ? {
          wasTranscribed: voiceTranscription.wasTranscribed,
          confidence: voiceTranscription.confidence,
        }
      : null,
  };
  const initialPrompt = await buildSystemPrompt(
    systemPromptParams,
    undefined,
    !params.relayReceiver && data.executionContext.mode !== "relay",
  );
  const { trailingSystemMessage } = initialPrompt;

  // ── REMOTE-FOLDER thread running its loop LOCALLY ──────────────────────────
  // A REMOTE-rooted stream that reaches setup IS a local loop: it must behave
  // AS IF used on the remote, so the system prompt comes from the REMOTE.
  const remotePromptResult = await resolveRemoteFolderPrompt({
    data,
    isIncognito,
    userId,
    relayReceiver: params.relayReceiver,
    effectiveContent,
    localPrompt: initialPrompt.systemPrompt,
    memoryDisabled: toolExecutionContext.memoryDisabled === true,
    memoryLimit: systemPromptParams.memoryLimit,
    user,
    locale,
    logger,
    aiStreamT,
  });
  for (const [stage, elapsedMs] of userEmbedStages) {
    timing.recordSystemPromptStage(stage, elapsedMs);
  }
  if (!remotePromptResult.success) {
    return remotePromptResult;
  }
  // A prompt taken over from the remote instance is not rebuilt from this one.
  const bindProjectRefresh =
    remotePromptResult.data === initialPrompt.systemPrompt
      ? initialPrompt.bindProjectRefresh
      : undefined;

  return success({
    systemPromptParams,
    systemPrompt: remotePromptResult.data,
    trailingSystemMessage,
    bindProjectRefresh,
  });
}
