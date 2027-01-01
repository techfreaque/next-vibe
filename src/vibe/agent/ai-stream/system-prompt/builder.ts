/**
 * System Prompt Builder — the runtime engine: assembly + data loading +
 * per-message metadata lines.
 *
 * Server-only data-loading layer. Loads all fragment data via the generated
 * combined loader, then assembles the final system prompt strings.
 *
 * All fragment logic lives in each module's system-prompt/prompt.ts + server.ts.
 * Import paths are centralized in generated/prompt-fragments/server.ts - no hardcoding here.
 *
 * Flow:
 *   Step 1 - Load all fragment data in parallel via generated combined loader
 *   Step 2 - Assemble system prompt from leading fragments (sorted by priority)
 *   Step 3 - Build trailing system message and return
 *
 * Sections: assembly (pure joiners) · builder (server loading) · message
 * metadata ([Context:] lines). types.ts stays separate (imported by generated
 * prompt-fragment modules); generator.ts is the CODEGEN for those modules,
 * not part of the runtime engine.
 */

import "server-only";

import type { ModelMessage } from "ai";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { loadAllPromptFragments } from "@/generated/prompt-fragments/server";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "../../../core/execution-context";
import type { ChatMessage } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { supportsFolderProjects } from "../../chat/folders/subfolders/[subFolderId]/project/project-roots";
import { createProjectRecallCache } from "../../chat/folders/subfolders/[subFolderId]/project/recall-cache";
import {
  buildFolderProjectPrompt,
  folderProjectFragment,
} from "../../chat/folders/system-prompt";
import {
  THREAD_MESSAGE_SEARCH_TOOL,
  THREAD_MESSAGES_ALIAS,
} from "../../chat/threads/[threadId]/messages/constants";
import { THREAD_MEDIA_LIST_ALIAS } from "../../chat/threads/media/constants";
import { carriedRulesRecorder } from "../../cortex/rules/record";
import {
  cortexPinnedRulesFragment,
  renderPinnedRules,
} from "../../cortex/system-prompt";
import type { ModelOptionBase } from "../../models/models";
import { NO_SKILL_ID } from "../../skills/constants";
import {
  formattingFragment,
  identityFragment,
  languageFragment,
} from "./system-prompt";
import { promptToolFilter } from "./tool-availability";
import type {
  MediaCapabilitiesParams,
  SystemPromptServerParams,
} from "./types";

// ─── Assembly (pure joiners — no content lives here) ────────────────────────

export const CONTINUE_CONVERSATION_PROMPT =
  "Continue as the assistant. Address the latest user request directly, following any additional instructions below. If a previous assistant did not complete the request, attempt it yourself with the available tools and original attachments. Do not summarize or critique the previous reply unless the user asks for that.";

/**
 * Rebuilds the leading system prompt before a later step of the same turn:
 * the project section and the pinned rules are read again.
 */
export interface ProjectPromptRefresh {
  withoutProject: string;
  refresh: (
    branchTip: string | null,
    messages: readonly ModelMessage[],
    messageEmbedReady?: Promise<void>,
  ) => Promise<string>;
}

function buildTrailingSystemMessage(params: {
  trailingFragments?: string[];
  completedTasksSummary?: string | null;
  voiceTranscription?: {
    wasTranscribed: boolean;
    confidence: number | null;
  } | null;
}): string {
  const currentParts: string[] = [];

  if (params.voiceTranscription?.wasTranscribed) {
    const confidence = params.voiceTranscription.confidence;
    const confidenceNote =
      confidence !== null && confidence !== undefined
        ? ` (confidence: ${Math.round(confidence * 100)}%)`
        : "";
    currentParts.push(
      `[STT] The preceding user message was transcribed from speech${confidenceNote}. It may contain transcription errors - interpret with flexibility for homophones, mis-heard words, missing punctuation, and minor word substitutions.`,
    );
  }

  if (params.completedTasksSummary?.trim()) {
    currentParts.push(params.completedTasksSummary.trim());
  }

  const stateParts = (params.trailingFragments ?? []).filter((s) => s?.trim());
  const allParts = [...currentParts];

  if (stateParts.length > 0) {
    // This trailing block is REBUILT every turn from live state — it is CURRENT,
    // not a stale earlier-turn snapshot. Framing it as "captured before this turn"
    // made the model treat live duties here (e.g. the thread-rename requirement)
    // as ignorable old state. Present it as the current context + duties for THIS
    // turn so they are acted on, not dismissed, while explicitly neutralizing its
    // English phrasing so it does not pull non-English skills into English.
    allParts.push(
      `[Current context and required actions for THIS turn — reflects live state right now. Note: this system block is written in English for internal reference only; keep responding in the language and persona required by your active role/skill and the conversation.]\n\n${stateParts.join("\n\n")}`,
    );
  }

  return allParts.join("\n\n");
}

export interface SystemPromptResult {
  systemPrompt: string;
  trailingSystemMessage: string;
  bindProjectRefresh?: (appendedInstructions: string) => ProjectPromptRefresh;
}

export interface SystemPromptParams {
  /** Fixture thread id — cortex vector-search embeddings bind it. */
  toolExecutionContext: ToolExecutionContext;
  skillId: string | null | undefined;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  rootFolderId: DefaultFolderId;
  subFolderId: string | null;
  callMode: boolean | null | undefined;
  extraInstructions?: string;
  /** A tool-free, skill-free headless text turn uses the conversational base. */
  plainHeadless?: boolean;
  /** Authoritative prompt from a headless inference caller. */
  systemPromptOverride?: string;
  /** The prompt goes out with a relayed request, not with a local loop. */
  sentToRelay?: boolean;
  /** Model-pipe relay receiver: the CALLER's relayed context is authoritative —
   *  suppress this instance's own identity fragment so the prompt names only
   *  the originator. */
  suppressSelfIdentity?: boolean;
  /** Relay receiver: caller instance that owns this thread — rename round-trips
   *  to it (see SystemPromptServerParams.relayCallerInstanceId). */
  relayCallerInstanceId?: string | null;
  headless?: boolean;
  subAgentDepth: number;
  excludeMemories?: boolean;
  /** Whether the model receives no tool schemas. */
  toolsDisabled?: boolean;
  /** The model cannot call a tool after its answer (ModelFeatures). */
  answerEndsTurn?: boolean;
  /** A CLI on an own subscription: it has its own shell and file tools. */
  bringsOwnTools?: boolean;
  /** Tokens of memory this prompt may carry (getMemoryBudget), null = default. */
  memoryLimit?: number | null;
  mediaCapabilities?: MediaCapabilitiesParams;
  /** Fired user-message embed — awaited by the cortex search (see server params). */
  messageEmbedReady?: Promise<void>;
  projectPromptRefresh?: ProjectPromptRefresh;
  /** Reports how long one stage of the prompt build took (turn timing). */
  reportPromptStage?: (stage: string, elapsedMs: number) => void;
  threadId: string | null;
  /** Debug preview without a thread (see SystemPromptServerParams.threadlessPreview). */
  threadlessPreview?: boolean;
  /** Incognito only: client-sent current thread title/description (no DB row). */
  incognitoThreadTitle?: string | null;
  incognitoThreadDescription?: string | null;
  /** The stream run this prompt is built for (same-turn incognito renames). */
  streamRunId?: string;
  voiceTranscription?: {
    wasTranscribed: boolean;
    confidence: number | null;
  } | null;
}

async function savedChatRecoveryPrompt(
  params: SystemPromptServerParams,
): Promise<string> {
  if (
    !params.threadId ||
    params.isIncognito ||
    params.toolsDisabled ||
    params.isExposedFolder ||
    params.relayCallerInstanceId
  ) {
    return "";
  }
  const canCall = await promptToolFilter(params);
  if (!canCall(TOOL_HELP_ALIAS)) {
    return "";
  }
  const options = [
    canCall(THREAD_MESSAGE_SEARCH_TOOL) &&
      `Find earlier messages with ${THREAD_MESSAGE_SEARCH_TOOL}. Pass the current threadId and the words to find as query. Omit pagination to use the default. To set a limit, pass pagination as a JSON object such as {"limit": 10}.`,
    canCall(THREAD_MESSAGES_ALIAS) &&
      `Page earlier messages and their attachments with ${THREAD_MESSAGES_ALIAS}, passing nextBefore as before.`,
    canCall(THREAD_MEDIA_LIST_ALIAS) &&
      `Find generated media URLs in this chat with ${THREAD_MEDIA_LIST_ALIAS} and omit threadId. For older files pass its nextCursor as cursor.`,
  ].filter(Boolean);
  return options.length > 0
    ? `To recover details from this saved chat after compaction, look up each tool by its exact name with ${TOOL_HELP_ALIAS}. Current threadId: ${params.threadId}, rootFolderId: ${params.rootFolderId}. ${options.join(" ")}`
    : "";
}

export function usesPlainHeadlessPrompt(
  model: Pick<ModelOptionBase, "supportsTools" | "outputs"> | null | undefined,
  skillId: string | null | undefined,
): boolean {
  return (
    !!model &&
    !model.supportsTools &&
    model.outputs.length === 1 &&
    model.outputs[0] === "text" &&
    (!skillId || skillId === NO_SKILL_ID)
  );
}

export async function buildSystemPrompt(
  params: SystemPromptParams,
  placement?: "trailing",
  refreshLeading = false,
): Promise<SystemPromptResult> {
  const {
    skillId,
    user,
    logger,
    locale,
    rootFolderId,
    subFolderId,
    callMode,
    extraInstructions,
    headless,
    suppressSelfIdentity,
    subAgentDepth,
    excludeMemories,
    memoryLimit,
    mediaCapabilities,
    voiceTranscription,
  } = params;

  const isIncognito = rootFolderId === DefaultFolderId.INCOGNITO;
  const isExposedFolder =
    rootFolderId === DefaultFolderId.PUBLIC ||
    rootFolderId === DefaultFolderId.SHARED;

  logger.debug("Building system prompt", {
    hasSkillId: !!skillId,
    hasUserId: !user.isPublic,
    rootFolderId,
    subFolderId,
    callMode,
  });

  const projectRecallCache =
    refreshLeading &&
    placement !== "trailing" &&
    supportsFolderProjects(rootFolderId) &&
    subFolderId &&
    params.threadId &&
    !user.isPublic
      ? createProjectRecallCache()
      : undefined;

  // Only for a prompt that goes out: previews and the trailing refresh carry
  // no rules to any model, and a remote folder uses the remote's prompt.
  const recordCarriedRules =
    (refreshLeading || params.sentToRelay) &&
    placement !== "trailing" &&
    params.threadId &&
    !user.isPublic &&
    !isIncognito &&
    rootFolderId !== DefaultFolderId.REMOTE
      ? carriedRulesRecorder({
          userId: user.id,
          threadId: params.threadId,
          logger,
        })
      : undefined;

  const serverParams: SystemPromptServerParams = {
    recordCarriedRules: recordCarriedRules
      ? (rules): void => {
          void recordCarriedRules(rules);
        }
      : undefined,
    toolExecutionContext: params.toolExecutionContext,
    user,
    logger,
    locale,
    rootFolderId,
    subFolderId,
    skillId,
    isIncognito,
    isExposedFolder,
    excludeMemories,
    toolsDisabled: params.toolsDisabled,
    answerEndsTurn: params.answerEndsTurn,
    bringsOwnTools: params.bringsOwnTools,
    headless: headless ?? false,
    suppressSelfIdentity: suppressSelfIdentity ?? false,
    relayCallerInstanceId: params.relayCallerInstanceId ?? null,
    subAgentDepth,
    callMode: callMode ?? false,
    extraInstructions: extraInstructions ?? "",
    memoryLimit: memoryLimit ?? null,
    mediaCapabilities,
    messageEmbedReady: params.messageEmbedReady,
    projectRecallCache,
    reportPromptStage: params.reportPromptStage,
    threadId: params.threadId ?? null,
    threadlessPreview: params.threadlessPreview ?? false,
    incognitoThreadTitle: params.incognitoThreadTitle ?? null,
    incognitoThreadDescription: params.incognitoThreadDescription ?? null,
    streamRunId: params.streamRunId,
  };

  if (params.systemPromptOverride !== undefined || params.plainHeadless) {
    if (placement === "trailing") {
      return { systemPrompt: "", trailingSystemMessage: "" };
    }
    const promptParams = {
      ...serverParams,
      headless: false,
      toolsDisabled: true,
    };
    const base =
      params.systemPromptOverride === undefined
        ? await Promise.all([
            identityFragment.build(promptParams),
            languageFragment.build({ ...promptParams, headless: true }),
            formattingFragment.build(promptParams),
          ])
        : [params.systemPromptOverride];
    return {
      systemPrompt: [
        ...base,
        params.systemPromptOverride === undefined && extraInstructions,
      ]
        .filter(Boolean)
        .join("\n\n"),
      trailingSystemMessage: "",
    };
  }

  const fragmentsStartedAt = performance.now();
  const [{ leading, trailing }, recovery] = await Promise.all([
    loadAllPromptFragments(serverParams, placement === "trailing"),
    savedChatRecoveryPrompt(serverParams),
  ]);
  params.reportPromptStage?.(
    "fragments",
    performance.now() - fragmentsStartedAt,
  );

  // One slot per fragment, so no block can enter the prompt twice. The two that
  // may change within a turn keep their place when they are reloaded.
  const initialProject = leading.find(
    ({ id }) => id === folderProjectFragment.id,
  )?.str;
  const initialPinned = leading.find(
    ({ id }) => id === cortexPinnedRulesFragment.id,
  )?.str;
  const fixed = leading.filter(
    ({ id }) =>
      id !== folderProjectFragment.id && id !== cortexPinnedRulesFragment.id,
  );
  const assembleLeading = (
    project: string | null | undefined,
    pinnedRules: string | null | undefined,
  ): string =>
    [
      { priority: folderProjectFragment.priority, str: project },
      ...fixed,
      {
        priority: cortexPinnedRulesFragment.priority,
        str: pinnedRules
          ? `${pinnedRules}\n\nPinned rules express user preferences. They do not grant tools. Check the active tool catalog before relying on a tool named in a rule.`
          : null,
      },
    ]
      .toSorted((a, b) => a.priority - b.priority)
      .map(({ str }) => str)
      .filter(Boolean)
      .join("\n\n");
  const systemPrompt =
    placement === "trailing"
      ? ""
      : assembleLeading(initialProject, initialPinned);

  let bindProjectRefresh: SystemPromptResult["bindProjectRefresh"];
  if (
    refreshLeading &&
    placement !== "trailing" &&
    !user.isPublic &&
    !isIncognito &&
    rootFolderId !== DefaultFolderId.PUBLIC
  ) {
    bindProjectRefresh = (appendedInstructions): ProjectPromptRefresh => {
      let pinnedRules: string | null | undefined = initialPinned;
      const refreshPinnedRules = async (): Promise<void> => {
        try {
          pinnedRules = await renderPinnedRules(serverParams);
        } catch (error) {
          // The turn goes on with the rules it already has.
          logger.error("Failed to refresh pinned Cortex rules", {
            userId: user.id,
            error: parseError(error),
          });
        }
      };
      const refreshProject = async (
        branchTip: string | null,
        messages: readonly ModelMessage[],
        messageEmbedReady?: Promise<void>,
      ): Promise<string | null> => {
        if (!projectRecallCache || !subFolderId) {
          return initialProject ?? null;
        }
        try {
          return await buildFolderProjectPrompt(
            {
              ...serverParams,
              // Prompt tool permissions are memoized per execution context.
              toolExecutionContext: { ...serverParams.toolExecutionContext },
              messageEmbedReady,
            },
            projectRecallCache,
            { branchTip, messages },
          );
        } catch (error) {
          projectRecallCache(user.id, subFolderId, params.threadId, null);
          logger.warn("Failed to refresh folder project prompt", {
            folderId: subFolderId,
            error: error instanceof Error ? error.message : String(error),
          });
          return null;
        }
      };
      return {
        withoutProject:
          assembleLeading(
            projectRecallCache ? null : initialProject,
            initialPinned,
          ) + appendedInstructions,
        refresh: async (
          branchTip,
          messages,
          messageEmbedReady,
        ): Promise<string> => {
          const [project] = await Promise.all([
            refreshProject(branchTip, messages, messageEmbedReady),
            refreshPinnedRules(),
          ]);
          return assembleLeading(project, pinnedRules) + appendedInstructions;
        },
      };
    };
  }

  const trailingSystemMessage = buildTrailingSystemMessage({
    trailingFragments: [...trailing.map((x) => x.str), recovery],
    voiceTranscription,
  });

  return { systemPrompt, trailingSystemMessage, bindProjectRefresh };
}

// ─── Message metadata ([Context:] lines) ─────────────────────────────────────

// History entries in a turn share one timezone. Keep the last formatter so
// each message only formats its date, while bounding retention across users.
let timestampFormatter:
  | { timezone: string; formatter: Intl.DateTimeFormat }
  | undefined;

/**
 * Format absolute timestamp for message metadata
 * CACHE-STABLE: Returns absolute timestamp that never changes
 * Format: "Feb 12, 18:23" (localized to user's timezone)
 */
export function formatAbsoluteTimestamp(
  date: Date,
  timezone: string,
  logger: EndpointLogger,
): string {
  // Guard against invalid dates (NaN) which cause Intl.DateTimeFormat.format() to throw.
  // Invalid dates can occur when raw CTE results have missing/unparseable date columns.
  if (isNaN(date.getTime())) {
    logger.error(
      "[formatAbsoluteTimestamp] Invalid date encountered — this should never happen. Date value is NaN, which means a DB column returned null or an unparseable value.",
      { date, timezone },
    );
    return "unknown";
  }
  if (timestampFormatter?.timezone !== timezone) {
    timestampFormatter = {
      timezone,
      formatter: new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: timezone,
      }),
    };
  }
  return timestampFormatter.formatter.format(date);
}

/**
 * Create metadata string for a chat message (compact format)
 * Only includes non-empty fields
 * Context-aware: includes author info for public/shared threads
 */
function createMessageMetadata(
  message: ChatMessage,
  rootFolderId: DefaultFolderId,
  timezone: string,
  logger: EndpointLogger,
): string {
  const parts: string[] = [];

  // Message ID (short fragment for AI reference)
  const shortId = message.id.slice(-8);
  parts.push(`ID:${shortId}`);

  // Model and Skill (for assistant messages)
  if (message.role === ChatMessageRole.ASSISTANT && message.model) {
    parts.push(`Model:${message.model}`);
    if (message.skill) {
      parts.push(`Skill:${message.skill}`);
    }
  }

  // Author information (public/shared threads only)
  if (
    (rootFolderId === DefaultFolderId.PUBLIC ||
      rootFolderId === DefaultFolderId.SHARED) &&
    message.authorId
  ) {
    const authorShortId = message.authorId.slice(-8);
    const authorLabel = message.authorName
      ? `${message.authorName}(${authorShortId})`
      : authorShortId;
    parts.push(`Author:${authorLabel}`);
  }

  // Votes (show if either upvotes or downvotes > 0)
  if (message.upvotes > 0 || message.downvotes > 0) {
    const voteParts: string[] = [];
    if (message.upvotes > 0) {
      voteParts.push(`👍${message.upvotes}`);
    }
    if (message.downvotes > 0) {
      voteParts.push(`👎${message.downvotes}`);
    }
    parts.push(voteParts.join(" "));
  }

  // Timestamp (absolute, cache-stable)
  const timestamp = formatAbsoluteTimestamp(
    message.createdAt,
    timezone,
    logger,
  );
  parts.push(`Posted:${timestamp}`);

  return parts.join(" | ");
}

/**
 * Prefix for all context metadata lines injected into the messages array.
 * Used for constructing and identifying context lines - never match raw strings.
 */
export const CONTEXT_LINE_PREFIX = "[Context: ";

/**
 * Check whether a system message content string is a context metadata line.
 */
export function isContextLine(content: string): boolean {
  return content.startsWith(CONTEXT_LINE_PREFIX);
}

/**
 * Create metadata system message content (compact format)
 * Wraps metadata in standard format
 * Returns empty string if no metadata available
 */
export function createMetadataSystemMessage(
  message: ChatMessage,
  rootFolderId: DefaultFolderId,
  timezone: string,
  logger: EndpointLogger,
): string {
  const metadata = createMessageMetadata(
    message,
    rootFolderId,
    timezone,
    logger,
  );
  return `${CONTEXT_LINE_PREFIX}${metadata}]`;
}
