/**
 * Message context pipeline — budget stage (token estimation, compacting
 * decision/partition, last-resort truncation).
 */

import "server-only";

import type { ModelMessage, streamText } from "ai";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import type { DefaultFolderId } from "../../../../core/execution-context";
import type { ChatMessage, MessageMetadata } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { isSummaryRow } from "../../../chat/threads/[threadId]/messages/live-history";
import { type ChatModelOption, chatModelOptionsPool } from "../../models";
import {
  type TokenCalibration,
  tokenCalibrationForCreator,
} from "../billing/token-calibration";
import {
  isPriorSummary,
  type MidStreamCompactingPlan,
  planMidStreamCompacting,
} from "../compacting/mid-stream-partition";
import {
  COMPACT_TRIGGER,
  COMPACT_TRIGGER_PERCENTAGE,
  getModelCompactTriggerCap,
  getMustFitTokens,
  getSlowRouteCap,
} from "../run-state/constants";
import { toAiSdkMessages } from "./convert";
import { buildCurrentUserChatMessage, fetchBranchMessages } from "./history";
import {
  estimateRequestInputTokens,
  estimateRequestMessageTokens,
  estimateRequestToolTokens,
  type RequestInputRoute,
} from "./request-input";

/**
 * Result of compacting check
 */
interface CompactingCheckResult {
  shouldCompact: boolean;
  /** True when totalTokens already exceeds the model's hard context window (emergency). */
  isEmergencyCompact: boolean;
  totalTokens: number;
  /** Model's hard context window (tokens). */
  modelContextWindow: number;
  branchMessages: ChatMessage[]; // All messages from parent up to (including) last compacting
  messagesToCompact: ChatMessage[]; // Messages after last compacting that need compacting
  currentUserMessage: ChatMessage | null;
  lastCompactingMessage: ChatMessage | null;
  /** Set when the most recent compacting message in the branch failed or was interrupted. */
  failedCompactingMessage: ChatMessage | null;
}

/** Model id -> creator (ModelDefinition.by), which names its tokenizer. */
const creatorByModelId = new Map<string, string>(
  chatModelOptionsPool.map((option) => [option.id, option.provider]),
);

/** Inputs of the pre-stream compacting decision (all token counts estimated). */
export interface PreStreamCompactingInput {
  /** The whole prompt: system prompt + tools + summary + history + current message. */
  totalTokens: number;
  /** The part a summary replaces: the last summary + the messages to compact. */
  summarizableTokens: number;
  /** The last summary alone, part of the above. */
  priorSummaryTokens: number;
  messagesToCompactCount: number;
  /** min(configured trigger, route/window cap). */
  effectiveTrigger: number;
  contextWindow: number;
  /** The route's speed cap (getSlowRouteCap), if it has one. */
  slowRouteCapTokens?: number;
  /** Revival streams and disabled compacting pass MAX_SAFE_INTEGER as the trigger. */
  compactingDisabled: boolean;
  /** Size of a likely follow-up, used only when preparing a background summary. */
  nextUserTokens?: number;
}

/**
 * Should this turn summarize the history before its first token?
 *
 * Nothing to summarize never compacts: system prompt + tools alone can cross
 * a low trigger on a brand-new thread, and compacting then summarized an
 * empty history into a ROOT compacting node above the first user message
 * ("No substantive conversation content...") and billed a pointless call.
 *
 * At or above 85% of the hard context window it always compacts, whatever
 * the user's trigger ("238K tokens to a 131K model" class of API errors).
 *
 * Over the soft trigger, a compacting must also free a real share of the
 * prompt, the same rule as mid-stream (planMidStreamCompacting, T-137). The
 * system prompt, tools and the current message stay whatever happens, so a
 * summary that frees a few thousand tokens only delays the first token:
 * prod 2026-12-19 ppUNMVzoFQKiG50p, glm-5.3-uncensored waited 33 s before
 * its first token for a summary of 12 messages. Deferred, the thread
 * compacts once the history alone is worth it. On a slow route over its cap a
 * smaller summary runs too, if it brings the prompt back under the cap.
 */
export function decidePreStreamCompacting(input: PreStreamCompactingInput): {
  shouldCompact: boolean;
  isEmergencyCompact: boolean;
  plan: MidStreamCompactingPlan | null;
} {
  const {
    totalTokens,
    summarizableTokens,
    messagesToCompactCount,
    effectiveTrigger,
    contextWindow,
    slowRouteCapTokens,
    priorSummaryTokens,
    compactingDisabled,
    nextUserTokens = 0,
  } = input;
  const emergencyThreshold = getMustFitTokens(contextWindow);
  const isEmergencyCompact =
    !compactingDisabled && totalTokens >= emergencyThreshold;
  if (messagesToCompactCount === 0 || compactingDisabled) {
    return { shouldCompact: false, isEmergencyCompact, plan: null };
  }
  if (isEmergencyCompact) {
    return { shouldCompact: true, isEmergencyCompact, plan: null };
  }
  const promptTokens =
    totalTokens < effectiveTrigger
      ? Math.min(totalTokens + nextUserTokens, emergencyThreshold - 1)
      : totalTokens;
  if (promptTokens < effectiveTrigger) {
    return { shouldCompact: false, isEmergencyCompact, plan: null };
  }
  const plan = planMidStreamCompacting({
    promptTokens,
    summarizableTokens,
    threshold: effectiveTrigger,
    priorSummaryTokens,
    hardCapTokens: emergencyThreshold,
    slowRouteCapTokens,
  });
  return { shouldCompact: plan.compact, isEmergencyCompact, plan };
}

/** The tokenizer-family calibration of a model id (factor 1 if unknown). */
export function tokenCalibrationForModel(model: string): TokenCalibration {
  return tokenCalibrationForCreator(creatorByModelId.get(model));
}

/**
 * Output tokens reserved on every call. Providers count the requested output
 * against the window: Parasail rejected 61,441 prompt tokens on a 65,536
 * UncensoredLM window because it adds its default 4,096 output tokens
 * ("a total of at least 65537 tokens", prod 2026-12-08 01:10, kvbl1v).
 */
export const RESERVED_OUTPUT_TOKENS = 4096;

/**
 * Output tokens a request on this route is always given room for: the
 * reserve, or the route's own output limit when that is lower. The pre-call
 * fit check, the per-step output budget (core/output-token-limit.ts) and the
 * context-overflow re-send (providers/wire/context-overflow-retry.ts) all
 * read this one number.
 */
export function minimumOutputTokens(routeLimit: number | undefined): number {
  return routeLimit !== undefined && routeLimit > 0
    ? Math.min(routeLimit, RESERVED_OUTPUT_TOKENS)
    : RESERVED_OUTPUT_TOKENS;
}

/**
 * Whether `promptTokens` (messages + system prompt + tools) plus the reserved
 * output can fit the model's window. A call that does not fit can only be
 * rejected by the provider, so the stream refuses it before the call.
 */
export function promptFitsContextWindow(
  promptTokens: number,
  modelContextWindow: number,
  reservedOutputTokens = RESERVED_OUTPUT_TOKENS,
): boolean {
  return promptTokens + reservedOutputTokens <= modelContextWindow;
}

// ─── Stage: budget (token estimate, compacting decision/partition, truncate) ───
// Token estimation + compacting decision/partition live in shouldTriggerCompacting
// (orchestrator below). This stage owns the last-resort hard truncation.

/**
 * Hard-truncate a ModelMessage[] to fit within modelContextWindow.
 *
 * Strategy:
 * - System messages (role === "system") are always kept.
 * - The most recent user message is always kept.
 * - Oldest non-system messages are dropped first until the estimated
 *   token count fits inside (modelContextWindow - systemTokens - toolsTokens - reservedOutputTokens).
 *
 * systemPrompt and tools are included in the overhead calculation so the
 * message budget is accurate - without them the truncation underestimates
 * how many tokens will actually be sent to the API.
 *
 * This is a last-resort safety net - compacting should have prevented
 * overflow, but a single enormous conversation turn can still exceed limits.
 */
export async function truncateToContextWindow(
  messages: ModelMessage[],
  modelContextWindow: number,
  logger: EndpointLogger,
  systemPrompt: string,
  tools: Parameters<typeof streamText>[0]["tools"],
  /** Model id, logged so an over-budget call can be matched to its provider. */
  model: string,
  /** Tokens to reserve for model output (the providers' default request). */
  reservedOutputTokens = RESERVED_OUTPUT_TOKENS,
  route?: RequestInputRoute,
): Promise<ModelMessage[]> {
  const result = await planContextTruncation(
    messages,
    modelContextWindow,
    systemPrompt,
    tools,
    model,
    reservedOutputTokens,
    route,
  );
  if (result.report) {
    if (result.report.stillOverLimit) {
      logger.warn(result.report.message, result.report.detail);
    } else {
      logger.info(result.report.message, result.report.detail);
    }
  }
  return result.messages;
}

/** What one truncation did, for the caller's log row. */
export interface ContextTruncationReport {
  /** Protected messages alone still overflow the window. */
  stillOverLimit: boolean;
  message: string;
  detail: Parameters<EndpointLogger["info"]>[1];
}

/**
 * truncateToContextWindow without logging: the pre-call stage logs the
 * overflow inside its own refusal row (one row per refused turn, not a
 * truncation warn plus a refusal warn for the same event).
 */
export async function planContextTruncation(
  messages: ModelMessage[],
  modelContextWindow: number,
  systemPrompt: string,
  tools: Parameters<typeof streamText>[0]["tools"],
  model: string,
  reservedOutputTokens = RESERVED_OUTPUT_TOKENS,
  route?: RequestInputRoute,
  preserveLatestTurn = false,
): Promise<{
  messages: ModelMessage[];
  report: ContextTruncationReport | null;
}> {
  const systemTokens = estimateRequestMessageTokens(
    systemPrompt ? [{ role: "system", content: systemPrompt }] : [],
    route,
  );
  const toolsTokens = await estimateRequestToolTokens(tools);
  const overhead = systemTokens + toolsTokens + reservedOutputTokens;
  const limit = Math.max(modelContextWindow - overhead, 0);

  const messageTokens = messages.map((message) =>
    estimateRequestMessageTokens([message], route),
  );
  const currentTokens = messageTokens.reduce((sum, tokens) => sum + tokens, 0);
  if (currentTokens <= limit) {
    return { messages, report: null };
  }

  // Which message is the big one (a pasted document / file text in the last
  // user turn cannot be dropped and decides whether the call can fit at all).
  let largestIndex = -1;
  let largestTokens = 0;
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    if (!msg) {
      continue;
    }
    const msgTokens = messageTokens[i] ?? 0;
    if (msgTokens > largestTokens) {
      largestTokens = msgTokens;
      largestIndex = i;
    }
  }

  const protectedIndices = new Set<number>();
  let lastUserIndex = -1;
  for (let i = 0; i < messages.length; i++) {
    if (messages[i]?.role === "system") {
      protectedIndices.add(i);
    } else if (messages[i]?.role === "user") {
      lastUserIndex = i;
    }
  }
  if (lastUserIndex >= 0) {
    protectedIndices.add(lastUserIndex);
  }
  // A continuation answers the stored user turn and its completed work.
  // If that turn alone cannot fit, refuse before calling the provider.
  if (preserveLatestTurn) {
    for (let i = Math.max(lastUserIndex, 0); i < messages.length; i++) {
      protectedIndices.add(i);
    }
  }

  // Build mutable list of droppable indices (oldest non-system first)
  const droppable: number[] = [];
  for (let i = 0; i < messages.length; i++) {
    if (!protectedIndices.has(i)) {
      droppable.push(i);
    }
  }

  const dropped = new Set<number>();
  let tokens = currentTokens;

  for (const idx of droppable) {
    const msg = messages[idx];
    if (!msg) {
      continue;
    }
    // Drop whole older turns on continuation, so the cut cannot leave a
    // tool result whose assistant tool call was removed.
    if (tokens <= limit && (!preserveLatestTurn || msg.role === "user")) {
      break;
    }
    const msgTokens = messageTokens[idx] ?? 0;
    dropped.add(idx);
    tokens -= msgTokens;
  }

  const truncated: ModelMessage[] = [];
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    if (!dropped.has(i) && msg) {
      truncated.push(msg);
    }
  }

  // One row per truncation, carrying the input and the outcome. It used to
  // be two warns ("... - truncating" and "Truncation complete"), so a single
  // over-budget turn produced two error-log rows and the outcome sat under a
  // message that read like success (prod 2026-11-27 19:42: a 3.5 MB text
  // attachment, ~743k estimated tokens for a 32k model, 0 droppable).
  const stillOverLimit = tokens > limit;
  const largestContent = messages[largestIndex]?.content;
  const latestUserIsLargest =
    lastUserIndex >= 0 && lastUserIndex === largestIndex;
  const latestUserTextLengths =
    stillOverLimit && latestUserIsLargest
      ? typeof largestContent === "string"
        ? [largestContent.length]
        : largestContent?.flatMap((part) =>
            part.type === "text" ? [part.text.length] : [],
          )
      : undefined;
  // Dropping the oldest messages until the estimate fits is the designed
  // context management and the turn proceeds with a fitting prompt: a counted
  // outcome. Only a prompt that still overflows after every droppable message
  // is gone stays a warning (the provider decides, or the pre-call refusal).
  const report: ContextTruncationReport = {
    stillOverLimit,
    message: stillOverLimit
      ? "[Truncation] Protected messages still exceed the context window"
      : OperationalOutcome.CONTEXT_OLDER_MESSAGES_DROPPED,
    detail: {
      model,
      largestMessageRole: messages[largestIndex]?.role ?? null,
      largestMessageTokens: largestTokens,
      estimatedTokens: currentTokens,
      systemTokens,
      toolsTokens,
      overhead,
      limit,
      modelContextWindow,
      reservedOutputTokens,
      messageCount: messages.length,
      droppedCount: dropped.size,
      remainingCount: truncated.length,
      estimatedTokensAfter: tokens,
      // Only system messages + the last user message left (they are never
      // dropped) and the estimate still exceeds the limit. Predispatch
      // admission checks it again after message preparation.
      protectedCount: protectedIndices.size,
      stillOverLimit,
      refusalDetail: {
        overBudgetTokens: Math.max(0, tokens - limit),
        largestMessageProtected: protectedIndices.has(largestIndex),
        largestContentTypes: Array.isArray(largestContent)
          ? [...new Set(largestContent.map((part) => part.type))]
          : typeof largestContent,
        latestUserIsLargest,
        ...(latestUserTextLengths
          ? {
              latestUserTextChars: latestUserTextLengths.reduce(
                (total, length) => total + length,
                0,
              ),
              latestUserTextPartCount: latestUserTextLengths.length,
            }
          : {}),
      },
    },
  };

  return { messages: truncated, report };
}

interface ShouldTriggerCompactingParams {
  threadId: string;
  currentUserMessageId: string | null;
  currentUserContent?: string; // Content of the current user message
  currentUserRole?: ChatMessageRole; // Role of the current user message
  currentUserMetadata?: MessageMetadata | null; // Metadata of the current user message
  userId?: string; // User ID for the current message
  parentMessageId: string | null | undefined;
  isIncognito: boolean;
  messageHistory?: ChatMessage[]; // For incognito mode
  systemPrompt: string;
  tools: Parameters<typeof streamText>[0]["tools"];
  modelConfig: ChatModelOption;
  timezone: string;
  rootFolderId: DefaultFolderId;
  locale: CountryLanguage;
  logger: EndpointLogger;
  /** Per-user compact trigger override (cascade resolved in stream-setup). Falls back to COMPACT_TRIGGER. */
  compactTrigger?: number;
  /** Existing user turn with no new user row to attach to a pre-stream summary. */
  continuingExistingTurn?: boolean;
  /** Estimate one follow-up when checking a finished branch for background work. */
  anticipateNextUser?: boolean;
  /** Fixture chain of the stream — the estimation pass converts messages
   *  (attachment downloads) and must record/replay like every other call. */
  toolExecutionContext: ToolExecutionContext;
  /** Receives where the check spent its time (slow-turn evidence). */
  reportTiming?: (timing: CompactionDecisionTiming) => void;
}

/**
 * Where a compacting check spent its time. The decision phase of a turn is
 * only these three steps (prod 2026-12-26 8HalJ9ZzSJj7o0aD: 72.8 s with no
 * breakdown of what the person waited for).
 */
export type CompactionDecisionTiming = {
  /** Reading the branch from the database or the client history. */
  branchReadMs: number;
  branchMessageCount: number;
  /** Converting the messages for the token estimate (no media reads). */
  conversionMs: number;
  convertedMessageCount: number;
  /** Counting the tokens of the converted prompt. */
  estimateMs: number;
};

/**
 * Check if history compacting should be triggered
 * Fetches ONLY the branch messages (server DB or incognito storage)
 */
export async function shouldTriggerCompacting(
  params: ShouldTriggerCompactingParams,
): Promise<CompactingCheckResult> {
  const {
    threadId,
    currentUserMessageId,
    currentUserContent,
    currentUserRole,
    currentUserMetadata,
    userId,
    parentMessageId,
    isIncognito,
    messageHistory,
    systemPrompt,
    tools,
    modelConfig,
    timezone,
    rootFolderId,
    locale,
    logger,
    compactTrigger,
    anticipateNextUser,
    continuingExistingTurn,
    toolExecutionContext,
    reportTiming,
  } = params;

  // Step 1: Get branch messages (server DB or incognito storage)
  const branchReadStartedAt = performance.now();
  const branchMessages = await fetchBranchMessages({
    threadId,
    parentMessageId,
    isIncognito,
    messageHistory,
    rootFolderId,
    userId,
    logger,
  });

  const branchReadMs = Math.round(performance.now() - branchReadStartedAt);
  logger.debug("[Compacting] Fetched branch messages", {
    branchMessageCount: branchMessages.length,
    isIncognito,
  });

  // Step 2: A failed compacting at the end of the branch is retried in its
  // place. One with messages below it (a mid-stream summary that failed while
  // the turn went on) stays where it is: a new summary beside it would cut
  // everything below it off the chat.
  const lastMessage = branchMessages.findLast(
    (m) => m.id !== currentUserMessageId,
  );
  const failedCompactingMessage =
    lastMessage?.metadata?.isCompacting === true &&
    lastMessage.metadata.compactingFailed === true
      ? lastMessage
      : null;

  // Step 3: Get messages to compact (everything after last SUCCESSFUL compacting, excluding current user message).
  const lastSuccessfulCompactingMessage =
    branchMessages.findLast(isSummaryRow) ?? null;

  // The branch is already cut to its live part (chat/threads/[threadId]/messages/live-history.ts): kept
  // messages are older than the summary but not in it.
  const messagesToCompact = branchMessages.filter(
    (m) => !m.metadata?.isCompacting && m.id !== currentUserMessageId,
  );

  // Step 4: Create current user message from provided data
  // The user message hasn't been created in DB yet, so we construct it from the data
  const currentUserMessage =
    currentUserMessageId &&
    (currentUserContent || (currentUserMetadata?.attachments?.length ?? 0) > 0)
      ? buildCurrentUserChatMessage({
          id: currentUserMessageId,
          threadId,
          parentId: parentMessageId || null,
          role: currentUserRole ?? ChatMessageRole.USER,
          content: currentUserContent ?? "",
          metadata: currentUserMetadata || null,
          authorId: userId || null,
        })
      : null;

  logger.debug("[Compacting] Created current user message", {
    hasCurrentUserMessage: !!currentUserMessage,
    currentUserMessageId,
    currentUserContentLength: currentUserContent?.length ?? 0,
    currentUserRole,
  });

  // Step 5: Calculate tokens for FULL context that would be sent to API
  // This includes: system prompt + tools + last compacting message + messages to compact + current user message.
  // The summarizable part (last summary + messages to compact) is converted
  // apart from the current user message so the decision below knows how much
  // a compacting can free. Each message is still converted once.
  const summarizableMessages: ChatMessage[] = [
    ...(lastSuccessfulCompactingMessage
      ? [lastSuccessfulCompactingMessage]
      : []),
    ...messagesToCompact,
  ];

  // Convert DB ChatMessage[] → ModelMessage[] (same transformation MessageConverter
  // performs before sending to the AI) so token estimation matches actual API usage.
  const toModelMessages = (
    chatMessages: ChatMessage[],
  ): Promise<ModelMessage[]> =>
    chatMessages.length === 0
      ? Promise.resolve([])
      : toAiSdkMessages(
          chatMessages,
          logger,
          timezone,
          rootFolderId,
          modelConfig,
          undefined,
          toolExecutionContext,
          locale,
          "estimate",
        );
  const conversionStartedAt = performance.now();
  const [summarizableSdkMessages, currentUserSdkMessages] = await Promise.all([
    toModelMessages(summarizableMessages),
    toModelMessages(currentUserMessage ? [currentUserMessage] : []),
  ]);
  const conversionMs = Math.round(performance.now() - conversionStartedAt);
  const estimateStartedAt = performance.now();
  const summarizableTokens = estimateRequestMessageTokens(
    summarizableSdkMessages,
    modelConfig,
  );
  const totalTokens = await estimateRequestInputTokens({
    messages: [...summarizableSdkMessages, ...currentUserSdkMessages],
    systemPrompt,
    tools,
    route: modelConfig,
  });
  reportTiming?.({
    branchReadMs,
    branchMessageCount: branchMessages.length,
    conversionMs,
    convertedMessageCount:
      summarizableSdkMessages.length + currentUserSdkMessages.length,
    estimateMs: Math.round(performance.now() - estimateStartedAt),
  });

  // Calculate dynamic trigger based on model's context window and route speed cap
  const modelContextLimit = getModelCompactTriggerCap(modelConfig);
  const absoluteTrigger = compactTrigger ?? COMPACT_TRIGGER;
  // MAX_SAFE_INTEGER is the sentinel for "compacting disabled" (revival streams,
  // disableCompacting flag). Skip both the regular trigger and the emergency threshold.
  const compactingDisabled =
    continuingExistingTurn === true ||
    absoluteTrigger === Number.MAX_SAFE_INTEGER;
  const effectiveTrigger = compactingDisabled
    ? Number.MAX_SAFE_INTEGER
    : Math.min(absoluteTrigger, modelContextLimit);
  const lastUser = anticipateNextUser
    ? summarizableSdkMessages.findLast((message) => message.role === "user")
    : undefined;

  const { shouldCompact, isEmergencyCompact, plan } = decidePreStreamCompacting(
    {
      totalTokens,
      summarizableTokens,
      priorSummaryTokens: estimateRequestMessageTokens(
        summarizableSdkMessages.filter(isPriorSummary),
        modelConfig,
      ),
      messagesToCompactCount: messagesToCompact.length,
      effectiveTrigger,
      nextUserTokens: lastUser
        ? estimateRequestMessageTokens([lastUser], modelConfig)
        : undefined,
      contextWindow: modelConfig.contextWindow,
      slowRouteCapTokens: getSlowRouteCap(modelConfig),
      compactingDisabled,
    },
  );

  logger.debug("[Compacting] Token calculation", {
    totalTokens,
    compactTriggerAbsolute: absoluteTrigger,
    compactTriggerPercentage: COMPACT_TRIGGER_PERCENTAGE,
    modelContextWindow: modelConfig.contextWindow,
    modelContextLimit,
    effectiveTrigger,
    emergencyThreshold: getMustFitTokens(modelConfig.contextWindow),
    isEmergencyCompact,
    shouldCompact,
    summarizableTokens,
    compactingPlan: plan,
    messagesToCompactCount: messagesToCompact.length,
    lastCompactingMessageId: lastSuccessfulCompactingMessage?.id ?? null,
    lastCompactingTokens: lastSuccessfulCompactingMessage?.content?.length
      ? Math.ceil(lastSuccessfulCompactingMessage.content.length / 4)
      : 0,
    currentUserMessageTokens: currentUserMessage?.content?.length
      ? Math.ceil(currentUserMessage.content.length / 4)
      : 0,
    systemPromptTokens: Math.ceil(systemPrompt.length / 4),
    toolsTokens: tools ? Math.ceil(JSON.stringify(tools).length / 4) : 0,
  });

  return {
    shouldCompact,
    isEmergencyCompact,
    totalTokens,
    modelContextWindow: modelConfig.contextWindow,
    branchMessages,
    messagesToCompact,
    currentUserMessage,
    lastCompactingMessage: lastSuccessfulCompactingMessage,
    failedCompactingMessage,
  };
}
