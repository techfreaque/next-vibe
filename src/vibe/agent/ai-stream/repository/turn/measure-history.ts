/** How long the history is, and whether it has to be summarised first. */

import "server-only";

import { ChatMessageRole } from "../../../chat/enum";
import { sentParentId } from "../../../chat/threads/[threadId]/messages/live-history";
import { estimateRequestInputTokens } from "../context/request-input";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
  shouldTriggerCompacting,
  tokenCalibrationForModel,
} from "../context/token-budget";
import { measuredPromptOfHistory } from "../loop/cut-off-prompt";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import { cliKeepsHistory } from "./native-turn";
import type { Turn } from "./turn";

export interface HistorySize {
  compactingCheck: Awaited<ReturnType<typeof shouldTriggerCompacting>>;
  shouldCompact: boolean;
  continuingExistingTurn: boolean;
  currentUserCannotFit: boolean;
  /** The newest message alone is too long, whatever is summarised. */
  latestUserFarOverBudget: boolean;
  latestUserTokens: number;
  reservedOutputTokens: number;
  tokenCalibration: ReturnType<typeof tokenCalibrationForModel>;
}

export async function measureHistory(
  turn: Turn,
  ctx: ToolExecutionContextImpl,
  { lastConfirmedId }: { lastConfirmedId: string | undefined },
): Promise<HistorySize> {
  const { userId, timing, data } = turn;
  const { locale, logger, isRevival } = turn.asked;
  const {
    isIncognito,
    effectiveParentMessageId,
    effectiveContent,
    effectiveRole,
    threadId,
    userMessageId,
    messages,
    systemPrompt,
    userMessageMetadata,
    modelConfig,
    tools,
    effectiveCompactTrigger,
    toolExecutionContext,
  } = turn.ready;
  // Pre-stream compaction replaces everything before a newly inserted
  // user message. A continuation has no such row, so preserve its user
  // prompt and completed tool results as the active turn.
  const continuingExistingTurn =
    lastConfirmedId !== undefined || userMessageId === null;
  const endDecision = timing.phase("compactionDecision");
  const compactingCheck = await shouldTriggerCompacting({
    threadId,
    currentUserMessageId: userMessageId,
    currentUserContent: effectiveContent,
    currentUserRole: effectiveRole,
    currentUserMetadata: userMessageMetadata,
    userId,
    parentMessageId:
      lastConfirmedId ??
      (isIncognito
        ? sentParentId(data.messageHistory ?? [], effectiveParentMessageId)
        : effectiveParentMessageId),
    isIncognito,
    messageHistory: data.messageHistory ?? undefined,
    systemPrompt,
    tools,
    modelConfig,
    timezone: data.timezone,
    rootFolderId: data.rootFolderId,
    locale,
    logger,
    compactTrigger:
      isRevival || (await cliKeepsHistory(turn))
        ? Number.MAX_SAFE_INTEGER
        : effectiveCompactTrigger,
    continuingExistingTurn,
    toolExecutionContext: toolExecutionContext,
    reportTiming: (decision) => timing.recordCompactionDecision(decision),
  });
  endDecision();
  // Compacting can shorten older turns, never the protected newest
  // user input. Skip the provider compaction call if that input alone
  // will still trigger the hard refusal below.
  // The model's tokenizer family scales the estimate
  // (core/token-calibration.ts, measured per family).
  const tokenCalibration = tokenCalibrationForModel(modelConfig.id);
  const latestUser = messages.findLast((message) => message.role === "user");
  const reservedOutputTokens = minimumOutputTokens(modelConfig.maxOutputTokens);
  const latestUserTokens = await estimateRequestInputTokens({
    messages: latestUser ? [latestUser] : [],
    route: modelConfig,
  });
  const promptOverheadTokens = await estimateRequestInputTokens({
    messages: messages.filter((message) => message.role === "system"),
    systemPrompt,
    tools,
    route: modelConfig,
  });
  const latestUserFarOverBudget = !promptFitsContextWindow(
    latestUserTokens + promptOverheadTokens,
    compactingCheck.modelContextWindow,
    reservedOutputTokens,
  );
  const currentUserCannotFit =
    compactingCheck.currentUserMessage?.role === ChatMessageRole.USER &&
    latestUserFarOverBudget;
  const shouldCompact = compactingCheck.shouldCompact && !currentUserCannotFit;

  logger.debug("[Compacting] Check result", {
    shouldCompact,
    totalTokens: compactingCheck.totalTokens,
    messagesToCompactCount: compactingCheck.messagesToCompact.length,
    lastCompactingMessage: compactingCheck.lastCompactingMessage?.id,
  });
  // Store estimated input tokens from compacting check so streaming token
  // pushes include promptTokens without recalculating.
  ctx.estimatedInputTokens = compactingCheck.totalTokens;
  // An incognito history comes from the client: never a price input.
  ctx.measuredPrompt =
    isIncognito || shouldCompact
      ? null
      : measuredPromptOfHistory(compactingCheck.branchMessages, modelConfig.id);
  return {
    compactingCheck,
    shouldCompact,
    continuingExistingTurn,
    currentUserCannotFit,
    latestUserFarOverBudget,
    latestUserTokens,
    reservedOutputTokens,
    tokenCalibration,
  };
}
