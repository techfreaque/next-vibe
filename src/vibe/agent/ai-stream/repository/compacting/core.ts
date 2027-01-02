/**
 * Compacting shared primitives
 * Used by both the pre-stream CompactingHandler and the MidStreamCompactingHandler:
 * the summarization instructions and the summarization LLM stream skeleton.
 * Each handler keeps its own input preparation and failure policy.
 */

import "server-only";

import {
  APICallError,
  type FinishReason,
  type JSONValue,
  type ModelMessage,
  RetryError,
  streamText,
  type TextStreamPart,
  type ToolCallPart,
  type ToolModelMessage,
  type ToolResultPart,
  type ToolSet,
  type UserModelMessage,
  wrapLanguageModel,
} from "ai";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { z } from "zod";

import { ceilLedgerCredits } from "@/credits/precision";
import {
  CREDIT_HOLD_KEEPALIVE_MS,
  CreditRepository,
} from "@/credits/repository";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import type { ChatMessage } from "../../../chat/db";
import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import { THREAD_MEDIA_LIST_ALIAS } from "../../../chat/threads/media/constants";
import { mediaResponseReceipt } from "../../../media/shared/media-tool-timing";
import {
  extractLanguageModelRequestId,
  mergeProviderJobIds,
} from "../../../media/shared/provider-job-id";
import { type Modality, ModelUtility } from "../../../models/enum";
import { ApiProvider } from "../../../models/models";
import type { ChatModelId } from "../../models";
import { type ChatModelOption } from "../../models";
import {
  ATTEMPT_REPLACE_HEADER,
  attemptReplacedMarkerSchema,
} from "../../providers/openrouter/replacement-attempts";
import {
  getOpenUncensoredBudgetModel,
  type OpenUncensoredCharge,
  takeOpenUncensoredCharge,
} from "../../providers/openuncensored/openuncensored";
import type { ProviderFamilyHold } from "../../providers/routing/route-stall-breaker";
import {
  isProviderFailureLogged,
  isProviderRequestFailureLogged,
  markProviderFailureLogged,
} from "../../providers/wire/provider-failure-receipt";
import { withSdkImageFileParts } from "../../providers/wire/sdk-image-parts";
import { RESPONSE_SHAPE_METADATA_KEY } from "../../providers/wire/streaming-tool-call-processor";
import { readNanoGptStreamReceiptId } from "../../providers/wire/upstream-cost";
import { affordableOutputTokens } from "../billing/output-cost-cap";
import { estimatedContextOutputRoom } from "../billing/output-token-limit";
import {
  minAffordableOutputTokens,
  worstCaseInputCredits,
  worstCaseOutputCredits,
} from "../billing/step-price";
import { readCacheUsage, TokenAccumulator } from "../billing/token-accumulator";
import {
  type InlineThinkEvent,
  InlineThinkSplitter,
} from "../context/inline-think-splitter";
import { estimateRequestMessageTokens } from "../context/request-input";
import {
  upstreamConnectionCodes,
  upstreamDisconnectCode,
  upstreamHttpAttempt,
} from "../errors/error-utils";
import { chatSamplingParams } from "../loop/helpers";
import {
  compactingDoneCharge,
  type CompactingDoneParams,
} from "../messages/db-writer/compacting";
import {
  deductAndEmitCredits,
  type DeductAndEmitCreditsParams,
} from "../messages/db-writer/credits";
import { ProviderFactory } from "../model-choice/infra";
import {
  activeFamilyHoldForModel,
  nextRouteAfter,
  withRouteRefusalFailover,
} from "../model-choice/route-refusal-failover";
import { summaryReasoningEffort } from "../reasoning-effort";
import {
  getModelCompactTriggerCap,
  isStreamAbort,
} from "../run-state/constants";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { CompactionProviderTiming } from "../timing/turn-evidence";
import {
  boundCompactingCode,
  compactedCodeBlocks,
  compactedPrompt,
  compactedStoredCodeBlocks,
  publishCompactedCode,
} from "./artifacts";
import { compactedFileActions } from "./file-actions";
import {
  compactedAttachmentsOf,
  compactedIncognitoAttachmentRefs,
  compactedSummaryWithMedia,
} from "./media-recovery";
import type { SaveCompactingState } from "./notice";
import { planCompactingStages, stagedSummaryMessage } from "./staged-summary";
import { describeSummaryShape, type SummaryShape } from "./summary-shape";
import {
  absorbSummaryCharge,
  absorbUnfinishedSummary,
  type SummaryModelCharge,
} from "./unpaid-summary";
import {
  compactedUserMessageIds,
  compactedUserWordsPrompt,
} from "./user-words";

/** Upper bound for one text kept whole in a summarizer input that is over budget. */
const COMPACTING_TEXT_CHAR_CAP = 80_000;

/**
 * The length each text of one message may keep so that together they stay
 * within `budget`: short texts keep all, the long ones share the rest evenly.
 */
function sharedTextCap(
  parts: readonly { type: string; text?: string }[],
  budget: number,
): number {
  const lengths = parts
    .flatMap((part) => (part.type === "text" ? [part.text?.length ?? 0] : []))
    .toSorted((a, b) => a - b);
  let remaining = budget;
  for (const [index, length] of lengths.entries()) {
    const share = Math.floor(remaining / (lengths.length - index));
    if (length > share) {
      return share;
    }
    remaining -= length;
  }
  return budget;
}

/**
 * Cut the text of every message longer than `charCap` to its head and tail.
 * The texts of one message share the cap: a message is never split between
 * stages, and six documents on one turn each within the cap still refused
 * every compaction (prod 2027-01-02, wh-5FzY-3L7jX1qn). A summary cannot
 * carry a text larger than the window anyway, and without the cut one such
 * message makes every later compaction of the thread refuse: prod 2026-12-08
 * 15:38 (D16LfF) a 2.9M-token attachment the main turn had already refused
 * kept a Kimi K3.1 thread (1M window) failing on each new short message.
 * What a tool was given and gave back counts the same: prod 2026-12-28 00:35
 * (yg_GvIFB) a picture stored inside a call's arguments was 3.9M tokens, and
 * the guest's chat could not go on with any model.
 */
export function capOversizedCompactingText(
  messages: ModelMessage[],
  charCap: number,
): { messages: ModelMessage[]; cappedTexts: number; omittedChars: number } {
  let cappedTexts = 0;
  let omittedChars = 0;
  const cap = (text: string, limit = charCap): string => {
    if (text.length <= limit) {
      return text;
    }
    const headChars = Math.floor((limit * 2) / 3);
    const tailChars = limit - headChars;
    const omitted = text.length - headChars - tailChars;
    cappedTexts += 1;
    omittedChars += omitted;
    return `${text.slice(0, headChars)}\n\n[... ${omitted} characters omitted: this text was too large to summarize in full ...]\n\n${text.slice(-tailChars)}`;
  };
  const capJson = (value: JSONValue): JSONValue => {
    if (typeof value === "string") {
      return cap(value);
    }
    if (Array.isArray(value)) {
      return value.map(capJson);
    }
    return value !== null && typeof value === "object"
      ? Object.fromEntries(
          Object.entries(value).map(([key, entry]) => [
            key,
            entry === undefined ? entry : capJson(entry),
          ]),
        )
      : value;
  };
  /** Many small entries can be as large as one long text: cut what is left as text. */
  const capJsonOutput = (value: JSONValue): JSONValue => {
    const shortened = capJson(value);
    const serialized = JSON.stringify(shortened);
    return serialized.length > 2 * charCap ? cap(serialized) : shortened;
  };
  const capCallInput = (
    input: ToolCallPart["input"],
  ): ToolCallPart["input"] => {
    const parsed = z.json().safeParse(input);
    if (!parsed.success) {
      return input;
    }
    const shortened = capJson(parsed.data);
    const serialized = JSON.stringify(shortened);
    // Providers take only an object as a call's arguments.
    return serialized.length > 2 * charCap
      ? { shortened: cap(serialized) }
      : shortened;
  };
  const capToolOutput = (
    output: ToolResultPart["output"],
  ): ToolResultPart["output"] => {
    switch (output.type) {
      case "text":
      case "error-text":
        return { ...output, value: cap(output.value) };
      case "json":
      case "error-json":
        return { ...output, value: capJsonOutput(output.value) };
      case "content":
        return {
          ...output,
          value: output.value.map((part) =>
            part.type === "text" ? { ...part, text: cap(part.text) } : part,
          ),
        };
      default:
        return output;
    }
  };
  const capped = messages.map((message): ModelMessage => {
    if (message.role === "system") {
      return { ...message, content: cap(message.content) };
    }
    if (message.role === "user") {
      if (typeof message.content === "string") {
        return { ...message, content: cap(message.content) };
      }
      const textCap = sharedTextCap(message.content, charCap);
      return {
        ...message,
        content: message.content.map((part) =>
          part.type === "text"
            ? { ...part, text: cap(part.text, textCap) }
            : part,
        ),
      };
    }
    if (message.role === "assistant") {
      if (typeof message.content === "string") {
        return { ...message, content: cap(message.content) };
      }
      const textCap = sharedTextCap(message.content, charCap);
      return {
        ...message,
        content: message.content.map((part) => {
          switch (part.type) {
            case "text":
              return { ...part, text: cap(part.text, textCap) };
            case "tool-call":
              return { ...part, input: capCallInput(part.input) };
            case "tool-result":
              return { ...part, output: capToolOutput(part.output) };
            default:
              return part;
          }
        }),
      };
    }
    return {
      ...message,
      content: message.content.map((part) =>
        part.type === "tool-result"
          ? { ...part, output: capToolOutput(part.output) }
          : part,
      ),
    };
  });
  return { messages: capped, cappedTexts, omittedChars };
}

/**
 * Build compacting instructions (without conversation text)
 */
/** What the summarizer reads in place of an image. */
export const SUMMARIZER_IMAGE_MARKER =
  "[Image: not shown to the summarizer. Describe it from the conversation text.]";

/**
 * The summarizer reads a user turn's images as text markers. It writes text
 * only, the summarized turns leave the context either way, and each image's
 * fileUrl label stays beside its marker. Sending every image of a long
 * thread at once failed the whole summary: 76 messages on grok-4.7 hit
 * "Downloaded image content cannot exceed 30MB" (HTTP 413, prod 2026-12-20
 * VmZxv6CK), which stopped the turn before the model ran.
 */
export function summarizerUserContent(
  content: Exclude<UserModelMessage["content"], string>,
): Exclude<UserModelMessage["content"], string> {
  return content.map((part) =>
    part.type === "image" ||
    (part.type === "file" && part.mediaType.startsWith("image/"))
      ? { type: "text", text: SUMMARIZER_IMAGE_MARKER }
      : part,
  );
}

/**
 * A tool call or result as the summarizer reads it. Pictures and files in a
 * result become markers: serialized they would be base64 text.
 */
function recordedToolPart(
  part: ToolModelMessage["content"][number] | ToolCallPart,
): string {
  if (part.type !== "tool-result" || part.output.type !== "content") {
    return JSON.stringify(part);
  }
  const value = part.output.value.map((entry) =>
    entry.type === "text"
      ? entry
      : {
          type: "text",
          text:
            "mediaType" in entry && entry.mediaType?.startsWith("image/")
              ? SUMMARIZER_IMAGE_MARKER
              : "[File: not shown to the summarizer]",
        },
  );
  return JSON.stringify({ ...part, output: { ...part.output, value } });
}

/**
 * Preservation rules sent to the summarizer as a SYSTEM message right before
 * the ask (system messages are excluded from the fixture hash, so the ask
 * itself stays byte-stable). The history above carries the user's own standing
 * rules and the state of their persisted files; a summary that drops them
 * makes the next turn rebuild both from memory (T-214: image prompts
 * reconstructed instead of read from the project file). The "omit system
 * instructions" line of the ask means platform/skill prompts, not these.
 */
export const COMPACTING_PRESERVATION_RULES = `Compaction rules (they extend the instructions that follow):
- Standing rules the user gave in the conversation ("always...", "never...", naming, format, workflow, language) are NOT system instructions. Keep each one, as close to the user's wording as possible, in a bullet list under "Standing rules".
- Persisted work: list every file, project or memory path that was created, edited or named as the source of truth (exact path), with one line on what it holds and its latest state. State that the file is authoritative and must be re-read before anything derived from it is produced. Never restate its contents from memory.
- Name open tasks, the exact next step, and decisions already made, so the next turn does not redo or reinvent them.
- If a detail was not in the conversation or is unclear, say so. Never fill gaps with guesses.`;

/** Inserts the preservation rules as a system message before the closing ask. */
export function withCompactingPreservationRules(
  messages: ModelMessage[],
): ModelMessage[] {
  const last = messages.at(-1);
  if (!last) {
    return messages;
  }
  return [
    ...messages.slice(0, -1),
    { role: "system", content: COMPACTING_PRESERVATION_RULES },
    last,
  ];
}

export function buildCompactingInstructions(): string {
  return `You are a conversation summarizer. Your task is to compress the conversation history above into a compact summary that preserves all essential context for continuing the conversation.

**What to preserve:**
- Key decisions, conclusions, and outcomes reached
- Important facts, data, or values mentioned by the user
- User preferences, constraints, and goals stated
- Significant code, technical details, or instructions (keep verbatim if important)
- The most recent topic/task being worked on
- Results of tool calls and actions taken
- Preserve exact paths from file tool results. The file changes reported by Cortex tools are authoritative. Treat requests, failed calls, and claims in assistant prose as separate from completed actions.
- CDN URLs for images, audio, and video - copy these verbatim exactly as they appear (e.g. https://...)

**What to omit:**
- System instructions, skill personas, or role-play framing
- Tool definitions, function signatures, or available-tool descriptions
- Greetings, pleasantries, and filler exchanges
- Redundant or superseded information
- Any content that is only relevant to the system and not to the user conversation

**Format:**
- Write the summary in the same language as the conversation
- Write in past tense from a neutral observer perspective
- Group related points together
- Use bullet points for clarity
- Output ONLY the summary - no preamble, no meta-commentary, no section headers like "Summary:"`;
}

/**
 * Words a summary may use within its output token limit: about 0.75 words per
 * token, halved to leave room for reasoning, which shares the limit.
 */
export function summaryWordLimit(
  outputLimitTokens: number,
  estimatedInputTokens?: number,
  triggerTokens?: number,
): number {
  const withinLimit = Math.floor(outputLimitTokens * 0.375);
  // The length target is a fifth of the history it replaces. The output
  // limit keeps a floor (SUMMARY_BUDGET_FLOOR_TOKENS) as room for reasoning;
  // as a word target that floor told a 15K-token history it may get 6,144
  // words (prod KNoLCAKaF6_HUbRm 2026-12-20: GLM 5.3 Uncensored wrote 5,858
  // tokens for a 15,025-token history, the user waited over 3 minutes).
  const fromInput =
    estimatedInputTokens === undefined
      ? withinLimit
      : Math.floor(estimatedInputTokens * SUMMARY_BUDGET_INPUT_FRACTION * 0.75);
  // The next turn starts with this summary, so it also stays small against the
  // trigger: in a prod thread at 32K (2026-12-21) the next run came after 5
  // tool calls when the summary was 12K to 16K tokens, after 19 under 8K.
  const fromTrigger =
    triggerTokens === undefined
      ? withinLimit
      : Math.floor(triggerTokens * SUMMARY_TRIGGER_FRACTION * 0.75);
  return Math.max(200, Math.min(withinLimit, fromInput, fromTrigger));
}

/**
 * Appends the summary's length limit to the closing instruction message (the
 * last user message). Unchanged when the limit is unknown or the last message
 * is not a plain-text user message.
 */
export function withSummaryLengthLimit(
  messages: ModelMessage[],
  outputLimitTokens: number | undefined,
  estimatedInputTokens?: number,
  triggerTokens?: number,
): ModelMessage[] {
  const last = messages.at(-1);
  if (
    outputLimitTokens === undefined ||
    !last ||
    last.role !== "user" ||
    typeof last.content !== "string"
  ) {
    return messages;
  }
  const words = summaryWordLimit(
    outputLimitTokens,
    estimatedInputTokens,
    triggerTokens,
  );
  return [
    ...messages.slice(0, -1),
    {
      ...last,
      content: `${last.content}

**Length:** at most ${String(words)} words. Reasoning shares the output budget. Spend the words on what the next turn needs, with the most recent work first if space is tight.`,
    },
  ];
}

// "compacting-deadline" is no longer produced: the summarizer has no
// wall-clock cap (see runCompactingLLM). Kept while pre-stream.ts still
// matches it.
type CompactingInterruption =
  | "compacting-deadline"
  | "outer-stream"
  | "stream-abort";

/**
 * Smallest output a summary is started with. A reasoning summarizer thinks
 * first (GLM 5.3 at high effort spent 7,236 reasoning tokens before a
 * 771-char summary): a smaller cap buys only reasoning, billed, no summary.
 */
const COMPACTING_MIN_SUMMARY_TOKENS = 1024;

/**
 * Expected size of one summary, reasoning included: a fifth of the input it
 * replaces, at least SUMMARY_BUDGET_FLOOR_TOKENS. It sizes the word target in
 * the prompt and the credit hold. It is never sent as an output limit: from
 * 2026-12-19 to 12-23 it was, and 39 summaries stopped in mid-text there.
 * The limit is the room the summary has to fit (summaryOutputRoom).
 */
export const SUMMARY_BUDGET_INPUT_FRACTION = 0.2;
/** Largest share of the compaction trigger a summary is asked to fill. */
export const SUMMARY_TRIGGER_FRACTION = 0.1;
export const SUMMARY_BUDGET_FLOOR_TOKENS = 16_384;

export function summaryOutputBudget(estimatedInputTokens: number): number {
  return Math.max(
    SUMMARY_BUDGET_FLOOR_TOKENS,
    Math.ceil(estimatedInputTokens * SUMMARY_BUDGET_INPUT_FRACTION),
  );
}

/**
 * The most a summary may write: the room it has to fit. It takes the place of
 * the history in the next prompt, beside what stays there anyway (system
 * prompt, tools, kept messages), and that prompt has to stay clear of the
 * trigger. The summary may take half of what is free and leaves the other half
 * to the conversation; a longer one would bring the next compaction at once.
 * Thinking shares the limit but not the room, so it gets its own part.
 *
 * Without it the route's own maximum was the only bound: prod 2026-12-27, a
 * summary wrote 131,072 tokens in 15 minutes for a 90K trigger. Of 3,760
 * summaries in the two weeks before, three were longer than 32K.
 */
export function summaryOutputRoom(params: {
  triggerTokens: number;
  /** The whole prompt the compaction ran on. */
  promptTokens: number;
  /** The part of it the summary replaces. */
  historyTokens: number;
  reasoning: boolean;
}): number {
  const stays = Math.max(0, params.promptTokens - params.historyTokens);
  const free = params.triggerTokens - stays;
  return (
    Math.max(SUMMARY_BUDGET_FLOOR_TOKENS, Math.floor(free / 2)) +
    (params.reasoning ? COMPACTING_MIN_REASONING_SUMMARY_TOKENS : 0)
  );
}

/**
 * Interval of the "summarizer still running" diagnostic log. A healthy
 * summary of this user's prompts took 50-80 s; three minutes without a finish
 * is worth one line per interval. Diagnostic only: nothing is aborted.
 */
export const SUMMARIZER_PROGRESS_LOG_MS = 180_000;

/** Never keeps the process alive on its own (credit-holds.ts unrefTimer). */
function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}

const COMPACTING_MIN_REASONING_SUMMARY_TOKENS = 8192;

type CompactingFailureEvidence = {
  model: ChatModelId;
  apiProvider: ApiProvider;
  providerModel: string;
  upstreamStatus: number | null;
  providerRequestId: string | null;
  upstreamConnectionCodes: string[];
  upstreamDisconnectCode: string | null;
  /**
   * How much summary the failed request had streamed and its shape. Prod
   * LcN3GFJrMkHohPcD 2026-12-19 06:45: NanoGPT reset a DeepSeek summary
   * twice (472 s, then 898 s into the retry) at 230,336 chars, where stored
   * summaries reach 69k.
   */
  summaryChars: number;
  summaryRetries: number;
  summaryShape: SummaryShape | null;
};

/**
 * Outcome of the shared summarization stream. The caller decides the failure
 * policy per status:
 * - "input-context-exceeded": the summarizer input exceeds its context window.
 * - "done": finish part received, non-empty summary, emitCompactingDone emitted.
 * - "no-finish": stream ended or was interrupted before a finish part; no
 *   emitCompactingDone was emitted.
 * - "empty": finish part received but the summary was blank; nothing emitted.
 * - "stream-error": the fullStream yielded an error part; nothing emitted.
 * - "exception": streamText / iteration threw; nothing emitted.
 */
export type CompactingLLMOutcome =
  | { status: "done"; compactedSummary: string }
  | { status: "snapshot-failed" }
  | { status: "input-unaffordable" }
  | { status: "input-context-exceeded"; inputTokens: number }
  | {
      status: "no-finish";
      compactedSummary: string;
      interruption: CompactingInterruption | null;
      diagnostics: {
        model: ChatModelId;
        apiProvider: ApiProvider;
        providerModel: string;
        streamFailureEvidence: {
          compactingMessageId: string;
          elapsedMs: number;
          lastPartType: TextStreamPart<ToolSet>["type"] | null;
          sdkProvider: string | null;
          sdkModelId: string;
          reasoningDeltaCount: number;
          reasoningChars: number;
          summaryChars: number;
          summaryShape: SummaryShape;
        };
      };
    }
  | {
      status: "empty";
      inputTokens: number;
      outputTokens: number;
      reasoningTokens: number | null;
      reasoningChars: number;
      finishReason: FinishReason;
      apiProvider: ApiProvider;
      providerModel: string;
      providerRequestId?: string;
      toolCallCount: number;
      /** Text the route sent, blank or inside think tags: did paid output reach us? */
      textDeltaChars: number;
      /** Attempts a provider wrapper dropped; their text left the summary. */
      summaryRetries: number;
    }
  | {
      status: "stream-error";
      error: Error;
      evidence: CompactingFailureEvidence;
    }
  | { status: "exception"; error: Error; evidence?: CompactingFailureEvidence }
  /**
   * The provider paused the model's family for our account and no other
   * route took the summary (route-refusal failover logged it); nothing ran.
   */
  | { status: "route-paused"; hold: ProviderFamilyHold; error: Error };

/**
 * Run the summarization LLM stream shared by pre-stream and mid-stream
 * compacting: no system prompt, no tools, the model's own sampling,
 * hard timeout, text-delta accumulation with emitCompactingDelta, and on a
 * successful finish: usage-based credit accounting + emitCompactingDone.
 * All error/empty handling (emitCompactingFailed, emitError, aborts) stays
 * with the caller - policies differ between the two handlers.
 */
/**
 * Whether the summary may point the model at thread-media-list: the same
 * cascade execute-tool's preflight resolves (guards.ts), so the summary never
 * names a tool the next turn's call would be refused.
 */
export async function threadMediaListCallable(params: {
  isIncognito: boolean;
  toolExecutionContext: ToolExecutionContext;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): Promise<boolean> {
  if (params.isIncognito) {
    return false;
  }
  const { ExecuteToolGuards } =
    await import("next-vibe/execute-tool/repository/guards");
  const permissions = await ExecuteToolGuards.permissionsIn(
    params.toolExecutionContext,
    { user: params.user, logger: params.logger, applyAiPreferences: true },
  );
  return (
    ExecuteToolGuards.checkToolPermission(
      THREAD_MEDIA_LIST_ALIAS,
      permissions,
    ) === null
  );
}

interface RunCompactingParams {
  saveCompactingState?: SaveCompactingState;
  compactingMessages: ModelMessage[];
  providerModel: Parameters<typeof streamText>[0]["model"];
  modelConfig: ChatModelOption;
  remainingCredits: number;
  model: ChatModelId;
  compactingMessageId: string;
  threadId: string;
  isIncognito: boolean;
  /** Forwarded verbatim into emitCompactingDone (mid-stream passes []). */
  messagesToCompact: ChatMessage[];
  /** A mid-turn partition excludes the current request and verbatim tail. */
  artifactMessages?: ModelMessage[];
  /** Attachment provenance from the active branch, separate from archived rows. */
  attachmentMessages?: ChatMessage[];
  user: JwtPayloadType;
  abortSignal: AbortSignal;
  ctx: ToolExecutionContextImpl;
  logger: EndpointLogger;
  midStreamPartition?: CompactionProviderTiming["midStreamPartition"];
  /** Trigger of a compaction before or after a turn; mid-turn it is in midStreamPartition. */
  triggerTokens?: number;
  /** The whole prompt the compaction ran on: what stays beside the summary. */
  promptTokens?: number;
  /** Interval of the "still running" log; tests pass a short one. */
  progressLogMs?: number;
  /**
   * The execution chain's context: a NanoGPT refusal before any output
   * (paused model family, content policy) moves the summary to the model's
   * next route (core/route-refusal-failover.ts, shared with chat turns).
   */
  toolExecutionContext?: ToolExecutionContext;
  /**
   * One stage of a summary over history larger than the window
   * (staged-summary.ts): its text feeds the next stage, so nothing streams to
   * the client and no compacting message is written. Its charge waits in
   * stageCharges and is billed under its own meter key with the final summary.
   */
  stage?: { index: number; count: number; targetTokens: number };
  /**
   * A summary made after a reply, for the next turn (background-summary.ts):
   * nothing streams and no message is written. The finished summary goes to
   * onDone; its debit (and every stage's) lands in the writer's deferred
   * charges and is billed only by the turn that uses it.
   */
  background?: {
    onDone: (done: CompactingDoneParams, codeBlocks: string[]) => void;
  };
}

/** Charges of finished stages, unpaid until the final summary is written. */
type StageCharge = Extract<DeductAndEmitCreditsParams, { type: "model" }>;

/**
 * The summary, on the model's next host when the first one failed it. Only a
 * delivered summary is charged: what the failed host billed is absorbed
 * (unpaid-summary.ts), so the person pays once at most.
 */
export async function runCompactingLLM(
  params: RunCompactingParams,
): Promise<CompactingLLMOutcome> {
  const outcome = await summarizeOnRoute(params);
  const next = await nextSummaryRoute(params, outcome);
  if (!next) {
    return outcome;
  }
  if (!params.background) {
    params.ctx.dbWriter.emitContentReplaced(params.compactingMessageId, "");
  }
  const nextOutcome = await summarizeOnRoute({ ...params, ...next });
  // The caller only sees the second outcome, so the first host's failure gets
  // its row here, recovered or not.
  const error = "error" in outcome ? outcome.error : null;
  const message = "[Compacting] Host failed the summary, next host asked";
  const evidence = {
    apiProvider: params.modelConfig.apiProvider,
    providerModel: params.modelConfig.providerModel,
    failedStatus: outcome.status,
    recovered: nextOutcome.status === "done",
    streamFailureEvidence: {
      threadId: params.threadId,
      compactingMessageId: params.compactingMessageId,
      model: params.model,
      errorMessage: error?.message.slice(0, 300) ?? null,
      nextProvider: next.modelConfig.apiProvider,
      nextStatus: nextOutcome.status,
    },
  };
  if (error) {
    logCompactingFailure(params.logger, message, error, evidence);
  } else {
    params.logger.error(message, evidence);
  }
  return nextOutcome;
}

/** Keep compaction evidence on a provider failure the wrapper already logged. */
export function logCompactingFailure(
  logger: EndpointLogger,
  message: string,
  error: Error,
  evidence?: Record<string, LoggerMetadata>,
): void {
  if (isProviderFailureLogged(error)) {
    logger.info(message, {
      ...evidence,
      providerFailureLogged: true,
      errorName: error.name,
    });
  } else {
    logger.error(message, error, evidence);
  }
}

/** Another host of the same model that may still write this summary. */
async function nextSummaryRoute(
  params: RunCompactingParams,
  outcome: CompactingLLMOutcome,
): Promise<Pick<RunCompactingParams, "modelConfig" | "providerModel"> | null> {
  const { modelConfig, toolExecutionContext } = params;
  const failedOn =
    outcome.status === "empty"
      ? outcome.apiProvider
      : outcome.status === "stream-error" || outcome.status === "exception"
        ? outcome.evidence?.apiProvider
        : outcome.status === "no-finish" &&
            (outcome.interruption !== null || !outcome.compactedSummary.trim())
          ? outcome.diagnostics.apiProvider
          : undefined;
  // Another provider in the outcome: the refusal failover already moved it.
  if (
    failedOn !== modelConfig.apiProvider ||
    !toolExecutionContext ||
    params.abortSignal.aborted
  ) {
    return null;
  }
  const requiredInputs = new Set<Modality>();
  for (const message of params.compactingMessages) {
    for (const part of Array.isArray(message.content) ? message.content : []) {
      if (part.type === "image") {
        requiredInputs.add("image");
      } else if (part.type === "file") {
        const kind = part.mediaType.split("/", 1)[0]?.toLowerCase();
        if (kind === "image" || kind === "audio" || kind === "video") {
          requiredInputs.add(kind);
        }
      }
    }
  }
  const next = await nextRouteAfter(modelConfig, params.user, params.threadId, [
    ...requiredInputs,
  ]);
  return next
    ? {
        modelConfig: next,
        providerModel: ProviderFactory.getProviderForModel(
          next,
          params.logger,
          toolExecutionContext,
        ).chat(next.providerModel),
      }
    : null;
}

async function summarizeOnRoute(
  params: RunCompactingParams,
): Promise<CompactingLLMOutcome> {
  const stageCharges: StageCharge[] = [];
  const startedAt = new Date();
  try {
    return await runSummary({ ...params, stageCharges });
  } finally {
    // The final summary took its stages' charges. What is left belongs to a
    // summary that never came.
    for (const charge of stageCharges) {
      await absorbSummaryCharge(
        charge,
        {
          threadId: params.threadId,
          messageId: params.compactingMessageId,
          startedAt,
        },
        params.logger,
      );
    }
  }
}

async function runSummary(
  params: RunCompactingParams & { stageCharges: StageCharge[] },
): Promise<CompactingLLMOutcome> {
  const {
    compactingMessages: sourceMessages,
    providerModel,
    modelConfig,
    model,
    compactingMessageId,
    threadId,
    messagesToCompact,
    user,
    abortSignal,
    ctx,
    logger,
  } = params;
  const preparationStartedAt = performance.now();
  const stage = params.stage;
  const background = params.background;
  const modelCodeBlocks = stage
    ? []
    : compactedCodeBlocks(
        params.artifactMessages ?? sourceMessages.slice(0, -1),
      );
  const codeBlocks =
    !stage && messagesToCompact.length > 0
      ? compactedStoredCodeBlocks(
          params.attachmentMessages ?? messagesToCompact,
        )
      : modelCodeBlocks;
  const compactedAttachments = stage
    ? []
    : compactedAttachmentsOf([
        ...(params.attachmentMessages ?? messagesToCompact),
        {
          metadata: {
            compactedAttachments:
              params.isIncognito && params.artifactMessages
                ? compactedIncognitoAttachmentRefs(
                    params.artifactMessages,
                    threadId,
                    chatMediaNames(params.toolExecutionContext),
                  )
                : [],
          },
        },
      ]);
  // Incognito messages are not on the server, and nothing keeps them here.
  const userMessageIds =
    stage || params.isIncognito
      ? []
      : await compactedUserMessageIds({
          messages: params.attachmentMessages ?? messagesToCompact,
          threadId,
          contextWindow: modelConfig.contextWindow,
          logger,
        });
  const fileActions = stage
    ? ""
    : compactedFileActions(sourceMessages, messagesToCompact);
  // Tool history goes in as text: a summarizer that sees real tool calls can
  // imitate them and return another call instead of a summary, even without
  // tool definitions in the request (MiniMax; Subq Savant, prod 2027-01-01).
  const summarySources = stage
    ? sourceMessages
    : boundCompactingCode(sourceMessages, modelCodeBlocks);
  let compactingMessages = summarySources.flatMap((message): ModelMessage[] => {
    if (message.role === "tool") {
      return [
        {
          role: "user",
          content: message.content.map((part) => ({
            type: "text",
            text: `Recorded tool response: ${recordedToolPart(part)}`,
          })),
        },
      ];
    }
    if (message.role === "user" && Array.isArray(message.content)) {
      return [{ ...message, content: summarizerUserContent(message.content) }];
    }
    if (message.role !== "assistant" || !Array.isArray(message.content)) {
      return [message];
    }
    const content = message.content
      .filter((part) => part.type !== "reasoning")
      .map((part): typeof part =>
        part.type === "tool-call" || part.type === "tool-result"
          ? {
              type: "text",
              text: `Recorded tool activity: ${recordedToolPart(part)}`,
            }
          : part,
      );
    return content.length > 0 ? [{ ...message, content }] : [];
  });
  if (fileActions) {
    compactingMessages.splice(-1, 0, { role: "user", content: fileActions });
  }

  const minimumSummaryTokens = Math.max(
    minAffordableOutputTokens(modelConfig),
    modelConfig.utilities.includes(ModelUtility.REASONING)
      ? COMPACTING_MIN_REASONING_SUMMARY_TOKENS
      : COMPACTING_MIN_SUMMARY_TOKENS,
  );
  const prepareSummaryInput = (
    messages: ModelMessage[],
  ): {
    finalizedMessages: ModelMessage[];
    inputTokens: number;
  } => {
    const historyTokens = estimateRequestMessageTokens(messages, modelConfig);
    const targetOutput = Math.min(
      Math.max(minimumSummaryTokens, summaryOutputBudget(historyTokens)),
      modelConfig.maxOutputTokens || modelConfig.contextWindow,
      stage?.targetTokens ?? Number.POSITIVE_INFINITY,
    );
    const finalizedMessages = withSdkImageFileParts(
      withSummaryLengthLimit(
        messages,
        targetOutput,
        historyTokens,
        // A stage feeds the next stage, not a turn: its plan sets its length.
        stage
          ? undefined
          : (params.triggerTokens ?? params.midStreamPartition?.triggerTokens),
      ),
    );
    return {
      finalizedMessages,
      inputTokens: estimateRequestMessageTokens(finalizedMessages, modelConfig),
    };
  };
  let preparedInput = prepareSummaryInput(compactingMessages);
  let estimatedInputTokens = preparedInput.inputTokens;
  const replacedTokens = estimatedInputTokens;
  let contextOutputRoom = estimatedContextOutputRoom(
    modelConfig.contextWindow,
    estimatedInputTokens,
  );
  if (contextOutputRoom < minimumSummaryTokens) {
    // ~2.5 characters per estimated token; a quarter of the window per text
    // leaves room for the rest of the thread and the summary.
    const capped = capOversizedCompactingText(
      compactingMessages,
      Math.min(
        COMPACTING_TEXT_CHAR_CAP,
        Math.floor((modelConfig.contextWindow * 2.5) / 4),
      ),
    );
    if (capped.cappedTexts > 0) {
      const uncappedInputTokens = estimatedInputTokens;
      compactingMessages = capped.messages;
      preparedInput = prepareSummaryInput(compactingMessages);
      estimatedInputTokens = preparedInput.inputTokens;
      contextOutputRoom = estimatedContextOutputRoom(
        modelConfig.contextWindow,
        estimatedInputTokens,
      );
      logger.info(OperationalOutcome.COMPACTING_OVERSIZED_TEXT_CAPPED, {
        model,
        apiProvider: modelConfig.apiProvider,
        modelContextWindow: modelConfig.contextWindow,
        uncappedInputTokens,
        inputTokens: estimatedInputTokens,
        cappedTexts: capped.cappedTexts,
        omittedChars: capped.omittedChars,
        threadId,
        compactingMessageId,
      });
    }
  }
  // History larger than the window: summarize its oldest part in stages
  // with the same model, then the newest part with the last stage summary.
  if (contextOutputRoom < minimumSummaryTokens && !stage) {
    const staged = await runCompactingStages({
      params,
      messages: compactingMessages,
      inputTokens: estimatedInputTokens,
      minimumSummaryTokens,
      estimateSummaryInput: (messages) =>
        prepareSummaryInput(messages).inputTokens,
    });
    if (staged.status !== "staged") {
      return staged;
    }
    compactingMessages = staged.messages;
    preparedInput = prepareSummaryInput(compactingMessages);
    estimatedInputTokens = preparedInput.inputTokens;
    contextOutputRoom = estimatedContextOutputRoom(
      modelConfig.contextWindow,
      estimatedInputTokens,
    );
  }
  // The summarizer runs before the main conversation's context guard. It
  // needs its own admission check after conversion and reasoning removal.
  if (contextOutputRoom < minimumSummaryTokens) {
    return {
      status: "input-context-exceeded",
      inputTokens: estimatedInputTokens,
    };
  }

  // Price the input at the tariff this request will pin (OpenUncensored host
  // quote), not the listed route: prod 2026-12-07 (dHV_OwP9TesU-Fdp) a GLM 5.3
  // summary listed at $0.39/M input was pinned to a $1/M host and its input
  // alone cost more than the 4.8 credits the wallet held.
  const budgetModel = await getOpenUncensoredBudgetModel(
    providerModel,
    modelConfig,
    abortSignal,
  );
  const ownerMetered =
    ctx.dbWriter.toolExecutionContext.ownerUsageRun?.actorId === user.id &&
    user.id !== undefined;
  // Finished stages are charged with the final summary: their credits are
  // spent for every check and hold until then.
  const stageCredits = ownerMetered
    ? 0
    : params.stageCharges.reduce((sum, charge) => sum + charge.amount, 0);
  const inputCredits = ownerMetered
    ? 0
    : stageCredits + worstCaseInputCredits(budgetModel, estimatedInputTokens);
  // The summary's output (reasoning included) is billed too. Prod 2026-12-09
  // (U72o8f8E): a mid-turn GLM 5.3 summary admitted on its input alone cost
  // 3.5 credits with 3.29 left, so the turn's own model charge came up short.
  // A wallet that cannot pay the input and the smallest useful output gets no
  // summary; one that can is never cut short.
  const affordableSummaryTokens = ownerMetered
    ? modelConfig.contextWindow
    : affordableOutputTokens(
        budgetModel,
        Math.max(0, params.remainingCredits) - inputCredits,
        estimatedInputTokens,
      );
  if (
    inputCredits > Math.max(0, params.remainingCredits) ||
    affordableSummaryTokens < minimumSummaryTokens
  ) {
    logger.info(OperationalOutcome.COMPACTING_INPUT_UNAFFORDABLE, {
      model,
      apiProvider: modelConfig.apiProvider,
      providerModel: modelConfig.providerModel,
      inputTokens: estimatedInputTokens,
      inputCredits,
      affordableSummaryTokens: Number.isFinite(affordableSummaryTokens)
        ? affordableSummaryTokens
        : null,
      minimumSummaryTokens,
      remainingCredits: params.remainingCredits,
      streamFailureEvidence: {
        threadId,
        compactingMessageId,
        streamRunId: ctx.streamRunId ?? null,
        parentStep: ctx.tokenStepCount,
        inputMessageCount: compactingMessages.length,
        messagesToCompact: messagesToCompact.length,
        providerDispatched: false,
      },
    });
    return { status: "input-unaffordable" };
  }

  // The room the summary has to fit, within the route's own maximum. Neither
  // the expected size nor the balance cuts text. A stage has the size its plan
  // reserved for it in every later stage.
  const reasons = modelConfig.utilities.includes(ModelUtility.REASONING);
  const triggerTokens =
    params.triggerTokens ?? params.midStreamPartition?.triggerTokens;
  const summaryRoom = stage
    ? stage.targetTokens +
      (reasons ? COMPACTING_MIN_REASONING_SUMMARY_TOKENS : 0)
    : triggerTokens === undefined || params.promptTokens === undefined
      ? Number.POSITIVE_INFINITY
      : summaryOutputRoom({
          triggerTokens: Math.min(
            triggerTokens,
            getModelCompactTriggerCap(modelConfig),
          ),
          promptTokens: params.promptTokens,
          historyTokens: replacedTokens,
          reasoning: reasons,
        });
  const compactingOutputLimit = Math.min(
    modelConfig.maxOutputTokens || contextOutputRoom,
    contextOutputRoom,
    summaryRoom,
  );
  const expectedOutputTokens = Math.min(
    compactingOutputLimit,
    affordableSummaryTokens,
    Math.max(minimumSummaryTokens, summaryOutputBudget(estimatedInputTokens)),
    stage?.targetTokens ?? Number.POSITIVE_INFINITY,
  );

  // Reserve the summary's expected cost pool-wide before it is sent, like every
  // request of a turn (loop/credit-holds.ts). The balance check above sees
  // only this turn: a parallel turn, sub-agent or second tab of the same pool
  // could spend the same credits while the summary streams (U72o8f8E).
  const desiredHold = ceilLedgerCredits(
    inputCredits +
      worstCaseOutputCredits(
        budgetModel,
        expectedOutputTokens,
        estimatedInputTokens,
      ),
  );
  const minimumHold = ceilLedgerCredits(
    inputCredits +
      worstCaseOutputCredits(
        budgetModel,
        minimumSummaryTokens,
        estimatedInputTokens,
      ),
  );
  let summaryHoldId: string | null = null;
  if (!ownerMetered && desiredHold > 0) {
    const reserved = await CreditRepository.reserveModelRequest(
      {
        user,
        model,
        apiProvider: modelConfig.apiProvider,
        desired: desiredHold,
        minimum: minimumHold,
        keepAlive: [...ctx.dbWriter.creditHoldIds],
        runId: ctx.dbWriter.engine.recordedRunId,
      },
      logger,
      ctx.dbWriter.deps.creditsT,
      ctx.dbWriter.deps.locale,
    );
    if (!reserved.success) {
      // Fail closed: an unheld summary could spend credits another request holds.
      return {
        status: "exception",
        error: new Error(
          `Compaction credit hold unavailable: ${reserved.message}`,
        ),
      };
    }
    const { holdId, available, spendable, reserved: held } = reserved.data;
    if (holdId === null) {
      logger.info(OperationalOutcome.COMPACTING_INPUT_UNAFFORDABLE, {
        model,
        apiProvider: modelConfig.apiProvider,
        providerModel: modelConfig.providerModel,
        inputTokens: estimatedInputTokens,
        inputCredits,
        minimumSummaryTokens,
        remainingCredits: params.remainingCredits,
        poolRefusal: {
          requiredCredits: minimumHold,
          poolAvailableCredits: available,
          poolSpendableCredits: spendable,
          poolReservedCredits: held,
          activeHolderCount: reserved.data.activeHolderCount ?? null,
        },
        streamFailureEvidence: {
          threadId,
          compactingMessageId,
          streamRunId: ctx.streamRunId ?? null,
          parentStep: ctx.tokenStepCount,
          inputMessageCount: compactingMessages.length,
          messagesToCompact: messagesToCompact.length,
          providerDispatched: false,
        },
      });
      return { status: "input-unaffordable" };
    }
    summaryHoldId = holdId;
  }
  const summaryHolds: readonly string[] = summaryHoldId ? [summaryHoldId] : [];
  // A summary may stream longer than a hold's TTL; keep it alive meanwhile.
  const holdKeepAlive = summaryHoldId
    ? setInterval(() => {
        void CreditRepository.extendCreditHolds(summaryHolds, logger);
      }, CREDIT_HOLD_KEEPALIVE_MS)
    : null;
  if (holdKeepAlive) {
    unrefTimer(holdKeepAlive);
  }

  const temperatureParam = modelConfig
    ? chatSamplingParams(modelConfig.features, 0.3)
    : { temperature: 0.3 };

  const mediaListCallable = await threadMediaListCallable({
    isIncognito: params.isIncognito,
    toolExecutionContext:
      params.toolExecutionContext ?? ctx.dbWriter.toolExecutionContext,
    user,
    logger,
  });
  let compactedSummary = "";
  const completedSummary = (): string => {
    if (stage) {
      return compactedSummary;
    }
    const summary = compactedSummaryWithMedia({
      summary: compactedSummary,
      mediaListCallable,
      storedMessages: messagesToCompact,
      modelMessages: sourceMessages,
    });
    return fileActions && summary.trim()
      ? `${summary.trimEnd()}\n\n${fileActions}`
      : summary;
  };
  let finishHandled = false;
  let lastPartType: TextStreamPart<ToolSet>["type"] | null = null;
  let reasoningDeltaCount = 0;
  let reasoningChars = 0;
  let droppedSummaryChars = 0;
  let toolCallCount = 0;
  let textDeltaChars = 0;
  const requestStartedAt = Date.now();
  const monotonicStartedAt = performance.now();
  const reasoning = summaryReasoningEffort(modelConfig);
  const providerTiming: CompactionProviderTiming = {
    apiProvider: modelConfig.apiProvider,
    providerModel: modelConfig.providerModel,
    estimatedInputTokens,
    inputMessageCount: compactingMessages.length,
    requestedReasoningEffort: reasoning?.effort ?? null,
    elapsedMs: 0,
    preparationMs: Math.round(monotonicStartedAt - preparationStartedAt),
    summaryChars: 0,
    midStreamPartition: params.midStreamPartition,
  };
  const elapsedMs = (): number =>
    Math.round(performance.now() - monotonicStartedAt);
  // No wall-clock cap: a summarizer that is still writing is healthy. Its
  // lifetime belongs to the transport, the provider's own error and the
  // run's signal, as for the chat stream (waitForProviderStream). Prod
  // 2026-12-18 YnImNMAQ-tHi9myL: a 600 s cap cut GLM 5.3 180 ms after its
  // last reasoning delta (24,059 chars in 1,561 deltas), the turn failed.
  const compactingSignal = abortSignal;
  const meterChargeKey = stage
    ? `compacting:${compactingMessageId}:stage-${stage.index + 1}`
    : `compacting:${compactingMessageId}`;
  /**
   * A finished summary: the compacting message is written and billed, or a
   * stage is billed alone (its text goes into the next stage).
   */
  let publishedPrompt: string | undefined;
  const finishSummary = async (
    done: Parameters<typeof ctx.dbWriter.emitCompactingDone>[0],
  ): Promise<void> => {
    if (!stage) {
      for (const charge of params.stageCharges.splice(0)) {
        await ctx.dbWriter.deductAndEmitCredits(charge);
      }
    }
    if (background && !stage) {
      // No message yet: the turn that uses the summary writes it.
      background.onDone(done, codeBlocks);
      if (done.settledCreditCost === undefined) {
        await ctx.dbWriter.deductAndEmitCredits(compactingDoneCharge(done));
      }
      return;
    }
    if (!stage) {
      const published = await publishCompactedCode(
        done,
        codeBlocks,
        params.isIncognito,
        user,
        logger,
      );
      await ctx.dbWriter.emitCompactingDone(published);
      const prompt = compactedPrompt(
        published,
        codeBlocks,
        await compactedUserWordsPrompt(
          threadId,
          published.compactedUserMessageIds,
          logger,
        ),
      );
      const names = chatMediaNames(params.toolExecutionContext);
      publishedPrompt = names ? await names.modelText(prompt) : prompt;
      return;
    }
    if (done.settledCreditCost !== undefined) {
      return;
    }
    params.stageCharges.push({
      user: done.user,
      amount: done.creditCost,
      feature: `compacting-${done.model}`,
      type: "model",
      model: done.model,
      apiProvider: done.apiProvider,
      tokenUsage: done.tokenUsage,
      upstreamCost: done.upstreamCost,
      providerJob: done.providerJob,
      meterChargeKey,
      meterMessageId: compactingMessageId,
      meterTokens: {
        inputTokens: done.inputTokens,
        outputTokens: done.outputTokens,
        cachedInputTokens: done.tokenUsage?.cachedInputTokens ?? 0,
        cacheWriteTokens: done.tokenUsage?.cacheWriteTokens ?? 0,
      },
    });
  };
  // Set once the finished summary has text: only then does anybody pay.
  let summaryDelivered = false;
  let providerAccepted = false;
  /** A finished request without a summary, measured by the provider. */
  let emptyCharge: SummaryModelCharge | null = null;
  const unpaidContext = {
    threadId,
    messageId: compactingMessageId,
    startedAt: new Date(requestStartedAt),
  };
  let settledWireCredits: number | null = 0;
  let wireSettlement: Promise<OpenUncensoredCharge | null> | undefined;
  const settleWireCharge = (): Promise<OpenUncensoredCharge | null> => {
    wireSettlement ??= (async (): Promise<OpenUncensoredCharge | null> => {
      const settlementStartedAt = performance.now();
      const charge = await takeOpenUncensoredCharge(
        providerModel,
        "compacting",
        null,
        [],
        modelConfig,
      );
      if (charge && !summaryDelivered) {
        await absorbSummaryCharge(
          { model, apiProvider: ApiProvider.OPENUNCENSORED, ...charge },
          unpaidContext,
          logger,
        );
      } else if (charge && charge.credits > 0) {
        const debit: StageCharge = {
          user,
          amount: charge.credits,
          feature: `compacting-${model}`,
          type: "model",
          model,
          apiProvider: ApiProvider.OPENUNCENSORED,
          upstreamCost: charge.upstreamCost,
          tokenUsage: charge.tokenUsage,
          providerJob: charge.providerJob,
          meterChargeKey,
          meterMessageId: compactingMessageId,
        };
        if (stage) {
          params.stageCharges.push(debit);
        } else {
          settledWireCredits = await deductAndEmitCredits(ctx.dbWriter, {
            ...debit,
            settlesHoldIds: summaryHolds,
          });
        }
      }
      providerTiming.settlementMs = Math.round(
        performance.now() - settlementStartedAt,
      );
      return charge;
    })();
    return wireSettlement;
  };

  const withoutFinish = (): CompactingLLMOutcome => {
    let interruption: CompactingInterruption | null = null;
    if (compactingSignal.aborted) {
      interruption = "outer-stream";
      const reason: Error | undefined =
        compactingSignal.reason instanceof Error
          ? compactingSignal.reason
          : undefined;
      if (reason && isStreamAbort(reason)) {
        providerTiming.outerAbortReason = reason.reason;
      }
    } else if (lastPartType === "abort") {
      interruption = "stream-abort";
    }
    providerTiming.interruption = interruption;
    return {
      status: "no-finish",
      compactedSummary:
        interruption === null ? completedSummary() : compactedSummary,
      interruption,
      diagnostics: {
        model,
        apiProvider: modelConfig.apiProvider,
        providerModel: modelConfig.providerModel,
        streamFailureEvidence: {
          compactingMessageId,
          elapsedMs: elapsedMs(),
          lastPartType,
          sdkProvider:
            typeof providerModel === "string" ? null : providerModel.provider,
          sdkModelId:
            typeof providerModel === "string"
              ? providerModel
              : providerModel.modelId,
          reasoningDeltaCount,
          reasoningChars,
          summaryChars: compactedSummary.length,
          summaryShape: describeSummaryShape(compactedSummary),
        },
      },
    };
  };

  // The route that serves the summary: the setup route, or the model's next
  // route after a refusal before any output. Billing follows it.
  let servingConfig = modelConfig;
  const routedModel =
    params.toolExecutionContext &&
    typeof providerModel !== "string" &&
    providerModel.specificationVersion === "v4"
      ? withRouteRefusalFailover(
          providerModel,
          modelConfig,
          {
            user,
            logger,
            toolExecutionContext: params.toolExecutionContext,
            threadId,
            source: "compaction",
          },
          (next) => {
            servingConfig = next;
            providerTiming.apiProvider = next.apiProvider;
            providerTiming.providerModel = next.providerModel;
            providerTiming.providerRequestId = undefined;
          },
        )
      : providerModel;
  const summarizerModel =
    typeof routedModel !== "string" && routedModel.specificationVersion === "v4"
      ? wrapLanguageModel({
          model: routedModel,
          middleware: {
            specificationVersion: "v4",
            wrapStream: async ({ doStream }) => {
              const response = await doStream();
              // A stop before this is recorded by the fetch layer
              // (cancelled-before-headers.ts).
              providerAccepted = true;
              providerTiming.providerRequestId = extractLanguageModelRequestId(
                response.response,
              );
              return response;
            },
          },
        })
      : routedModel;
  /**
   * A summary that failed before any text while the provider paused this
   * model's family (no other route took it, or the next route failed too).
   */
  const routePaused = (error: Error): CompactingLLMOutcome | null => {
    const hold =
      compactedSummary === "" ? activeFamilyHoldForModel(model) : undefined;
    return hold ? { status: "route-paused", hold, error } : null;
  };
  const failureEvidence = (error: Error): CompactingFailureEvidence => {
    const lastAttempt = RetryError.isInstance(error) ? error.lastError : error;
    const upstream = APICallError.isInstance(lastAttempt) ? lastAttempt : null;
    const providerRequestId =
      (upstream ? upstreamHttpAttempt(upstream).providerRequestId : null) ??
      providerTiming.providerRequestId ??
      null;
    if (isProviderRequestFailureLogged(providerRequestId)) {
      markProviderFailureLogged(error);
    }
    return {
      model,
      apiProvider: servingConfig.apiProvider,
      providerModel: servingConfig.providerModel,
      upstreamStatus: upstream?.statusCode ?? null,
      providerRequestId,
      upstreamConnectionCodes: upstreamConnectionCodes(upstream),
      upstreamDisconnectCode: upstream
        ? upstreamDisconnectCode(upstream)
        : null,
      summaryChars: compactedSummary.length,
      summaryRetries: providerTiming.summaryRetries ?? 0,
      summaryShape:
        compactedSummary === "" ? null : describeSummaryShape(compactedSummary),
    };
  };

  // The provider wrappers that re-send a broken attempt (body read reset,
  // busy, malformed tool call) do so after summary text was
  // already streamed only when the caller handles their replace marker. Prod
  // 2026-12-18 LcN3GFJrMkHohPcD / oMan7v4V3BRLsjJZ: NanoGPT reset the socket
  // 3,862 summary chars into a DeepSeek summary; the retry was refused as
  // "cannot-replace-forwarded-output" and the user's turn failed. A summary
  // restarts from nothing, so it always can take the replacement.
  const replaceMarkerParams =
    modelConfig.apiProvider === ApiProvider.OPENROUTER ||
    modelConfig.apiProvider === ApiProvider.NANO_GPT ||
    modelConfig.apiProvider === ApiProvider.OPENUNCENSORED ||
    modelConfig.apiProvider === ApiProvider.GAB_AI
      ? {
          includeRawChunks: true,
          headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
        }
      : {};

  // A summary still running after SUMMARIZER_PROGRESS_LOG_MS is logged (and
  // again every interval) with what the provider has sent so far, never
  // stopped: the log tells provider queueing (no request start or no output
  // yet), long reasoning (reasoning chars growing, no summary) and a
  // long summary apart. Support report 2026-12-19: a DeepSeek summary of
  // three messages ran 20+ minutes on prod with nothing in the logs.
  // Who waits on it and how fast it writes: prod sxB-sP4OL6Mb1Gh1
  // 2026-12-19 showed 30,521 summary chars still streaming at 180 s with no
  // way to tell a user-blocking turn summary from a background one, a slow
  // route from a stall, or whether it ever finished.
  const summaryKind = background ? "background" : stage ? "stage" : "turn";
  let progressPhase:
    | "stream"
    | "read-receipt"
    | "save-snapshot"
    | "settle-usage"
    | "publish-summary"
    | "close-stream" = "stream";
  let phaseStartedMs = elapsedMs();
  const startProgressPhase = (phase: typeof progressPhase): void => {
    progressPhase = phase;
    phaseStartedMs = elapsedMs();
  };
  const progressEvidence = (): {
    progressPhase: typeof progressPhase;
    phaseElapsedMs: number;
    finishPartMs: number | null;
  } => ({
    progressPhase,
    phaseElapsedMs: elapsedMs() - phaseStartedMs,
    finishPartMs: providerTiming.finishPartMs ?? null,
  });
  let progressLogCount = 0;
  const summaryCharsPerSecond = (): number | null => {
    const first = providerTiming.firstSummaryMs;
    const last = providerTiming.lastSummaryMs;
    return first === undefined || last === undefined || last <= first
      ? null
      : Math.round((compactedSummary.length * 1000) / (last - first));
  };
  const summarizerProgressLog = setInterval(() => {
    progressLogCount += 1;
    logger.warn("[Compacting] Summarizer still running", {
      summaryKind,
      isIncognito: params.isIncognito,
      stage: stage ? `${String(stage.index + 1)}/${String(stage.count)}` : null,
      summaryCharsPerSecond: summaryCharsPerSecond(),
      model,
      apiProvider: servingConfig.apiProvider,
      providerModel: servingConfig.providerModel,
      providerRequestId: providerTiming.providerRequestId ?? null,
      threadId,
      compactingMessageId,
      elapsedMs: elapsedMs(),
      ...progressEvidence(),
      estimatedInputTokens,
      sdkRequestCount: providerTiming.sdkRequestCount ?? 0,
      lastSdkRequestStartMs: providerTiming.lastSdkRequestStartMs ?? null,
      firstReasoningMs: providerTiming.firstReasoningMs ?? null,
      firstSummaryMs: providerTiming.firstSummaryMs ?? null,
      lastSummaryMs: providerTiming.lastSummaryMs ?? null,
      reasoningDeltaCount,
      reasoningChars,
      summaryChars: compactedSummary.length,
      summaryRetries: providerTiming.summaryRetries ?? 0,
      lastPartType,
      outputLimit: compactingOutputLimit ?? null,
    });
  }, params.progressLogMs ?? SUMMARIZER_PROGRESS_LOG_MS);
  unrefTimer(summarizerProgressLog);

  try {
    const streamResult = streamText({
      model: summarizerModel,
      ...replaceMarkerParams,
      // Do NOT pass system prompt or tools - compacting is a pure summarization
      // task that should not be influenced by skill personas, tool definitions,
      // or other system-level instructions that would bloat the context.
      messages: preparedInput.finalizedMessages,
      allowSystemInMessages: true,
      ...temperatureParam,
      // Explicit, or the host applies its own lower default
      // (output-token-limit.ts).
      maxOutputTokens: compactingOutputLimit,
      // Use the shared `@ai-sdk/openai-compatible` key (or `openrouter`) rather
      // than the raw ApiProvider string: hyphenated provider names (e.g.
      // `nano-gpt`) trigger AI SDK deprecation warnings (`Use 'nanoGpt'
      // instead`) and camelCase keys shift `providerMetadata` off the
      // ApiProvider key.
      providerOptions: reasoning?.providerOptions,
      // Hard cap: a stalled provider must fail the compacting call quickly
      // (the caller aborts the stream cleanly) instead of holding the
      // thread until a network-level timeout minutes later.
      abortSignal: compactingSignal,
      onLanguageModelCallStart: (): void => {
        providerTiming.sdkRequestCount =
          (providerTiming.sdkRequestCount ?? 0) + 1;
        providerTiming.lastSdkRequestStartMs = elapsedMs();
        providerTiming.requestStartedAt = new Date().toISOString();
      },
      onStepEnd: (step): void => {
        providerTiming.sdkStepEndMs = elapsedMs();
        providerTiming.sdkProviderMs = Math.round(
          step.performance.responseTimeMs,
        );
        providerTiming.sdkTimeToFirstOutputMs =
          step.performance.timeToFirstOutputMs === undefined
            ? undefined
            : Math.round(step.performance.timeToFirstOutputMs);
        providerTiming.sdkLongestOutputGapMs =
          step.performance.timeBetweenOutputChunksMs === undefined
            ? undefined
            : Math.round(step.performance.timeBetweenOutputChunksMs.max);
        providerTiming.finishReason = step.finishReason;
        providerTiming.inputTokens = step.usage.inputTokens;
        providerTiming.outputTokens = step.usage.outputTokens;
        providerTiming.reasoningTokens =
          step.usage.outputTokenDetails.reasoningTokens;
      },
    });

    const noteReasoning = (text: string): void => {
      providerTiming.firstReasoningMs ??= elapsedMs();
      reasoningChars += text.length;
    };

    // Inline <think>…</think> reasoning never belongs in the summary.
    let inlineThink = new InlineThinkSplitter();
    const appendSummary = (events: InlineThinkEvent[]): void => {
      for (const event of events) {
        if (event.type === "text") {
          if (event.text.trim() !== "") {
            const summaryAtMs = elapsedMs();
            providerTiming.firstSummaryMs ??= summaryAtMs;
            if (providerTiming.lastSummaryMs !== undefined) {
              providerTiming.longestSummaryGapMs = Math.max(
                providerTiming.longestSummaryGapMs ?? 0,
                summaryAtMs - providerTiming.lastSummaryMs,
              );
            }
            providerTiming.lastSummaryMs = summaryAtMs;
            providerTiming.summaryDeltaCount =
              (providerTiming.summaryDeltaCount ?? 0) + 1;
          }
          compactedSummary += event.text;
          if (!stage && !background) {
            ctx.dbWriter.emitCompactingDelta(compactingMessageId, event.text);
          }
        } else if (event.type === "reasoning-delta") {
          noteReasoning(event.text);
        }
      }
    };
    for await (const part of streamResult.fullStream) {
      if (part.type === "raw") {
        // The dropped attempt's text and receipt must leave the summary.
        if (attemptReplacedMarkerSchema.safeParse(part.rawValue).success) {
          droppedSummaryChars += compactedSummary.length;
          compactedSummary = "";
          providerTiming.providerRequestId = undefined;
          inlineThink = new InlineThinkSplitter();
          providerTiming.summaryRetries =
            (providerTiming.summaryRetries ?? 0) + 1;
          if (!background) {
            ctx.dbWriter.emitContentReplaced(compactingMessageId, "");
          }
        }
        if (servingConfig.apiProvider === ApiProvider.NANO_GPT) {
          // On an SSE error the SDK may never emit response metadata or a
          // finish. The wrapper's attempt receipt still names its error row.
          const receipt = readNanoGptStreamReceiptId(part.rawValue);
          if (receipt !== undefined) {
            providerTiming.providerRequestId = receipt ?? undefined;
          }
        }
        continue;
      }
      lastPartType = part.type;
      ctx.reportRunProgress();
      if (part.type === "abort") {
        break;
      }
      if (part.type === "reasoning-delta") {
        reasoningDeltaCount++;
        noteReasoning(part.text);
      }
      if (part.type === "tool-call") {
        toolCallCount++;
      }
      if (part.type === "text-delta") {
        textDeltaChars += part.text.length;
        appendSummary(inlineThink.push(part.text));
      } else if (part.type !== "text-start") {
        appendSummary(inlineThink.flush());
      }

      if (part.type === "finish") {
        providerTiming.finishPartMs = elapsedMs();
        finishHandled = true;
        startProgressPhase("read-receipt");
        const [usageData, metadata, responseMeta] = await Promise.all([
          streamResult.usage,
          streamResult.providerMetadata,
          streamResult.response,
        ]);
        const inputTokens = usageData.inputTokens ?? 0;
        const outputTokens = usageData.outputTokens ?? 0;
        const totalTokens = usageData.totalTokens ?? 0;
        providerTiming.providerRequestId = extractLanguageModelRequestId(
          responseMeta,
          metadata,
        );
        Object.assign(
          providerTiming,
          mediaResponseReceipt(responseMeta.headers),
        );
        const providerJob = mergeProviderJobIds([
          providerTiming.providerRequestId,
        ]);
        const { cachedInputTokens, cacheWriteTokens, hourWriteTokens } =
          readCacheUsage(
            usageData,
            metadata,
            servingConfig.providerModel.startsWith("anthropic/"),
          );
        const uncachedInputTokens = inputTokens - cachedInputTokens;

        // Empty summary is worse than no compacting — it would erase context.
        // The caller decides whether that fails the stream or is skipped.
        if (compactedSummary.trim() === "") {
          if (servingConfig.apiProvider !== ApiProvider.OPENUNCENSORED) {
            emptyCharge = {
              model,
              apiProvider: servingConfig.apiProvider,
              upstreamCost: TokenAccumulator.chargeSingleCall(
                servingConfig,
                {
                  inputTokens,
                  outputTokens,
                  cachedInputTokens,
                  cacheWriteTokens,
                  hourWriteTokens,
                  requestStartedAt,
                  promptCountKnown: inputTokens > 0,
                },
                metadata,
                logger,
                undefined,
                modelConfig,
              ).upstreamCost,
              providerJob,
            };
          }
          return {
            status: "empty",
            inputTokens,
            outputTokens,
            reasoningTokens:
              usageData.outputTokenDetails?.reasoningTokens ?? null,
            reasoningChars,
            finishReason: part.finishReason,
            apiProvider: servingConfig.apiProvider,
            providerModel: servingConfig.providerModel,
            providerRequestId: providerTiming.providerRequestId,
            toolCallCount,
            textDeltaChars,
            summaryRetries: providerTiming.summaryRetries ?? 0,
          };
        }

        // The summary filled its room (or the model's maximum): kept as written
        // (the newest history it covers is the part it got to), never cut
        // silently.
        if (part.finishReason === "length") {
          logger.warn("[Compacting] Summary reached its output budget", {
            model,
            apiProvider: servingConfig.apiProvider,
            providerModel: servingConfig.providerModel,
            threadId,
            compactingMessageId,
            outputLimit: compactingOutputLimit,
            responseShape: metadata?.[RESPONSE_SHAPE_METADATA_KEY] ?? null,
            outputTokens,
            reasoningTokens:
              usageData.outputTokenDetails?.reasoningTokens ?? null,
            summaryChars: compactedSummary.length,
            estimatedInputTokens,
            elapsedMs: elapsedMs(),
            providerRequestId: providerTiming.providerRequestId ?? null,
          });
        }

        if (params.saveCompactingState) {
          startProgressPhase("save-snapshot");
          if (
            !(await params.saveCompactingState(
              compactingMessageId,
              completedSummary(),
            ))
          ) {
            return { status: "snapshot-failed" };
          }
        }

        // Full input + cached split: passing only the uncached count left
        // every cache-hit token of the compacting call unbilled.
        // Actual-cost models (OpenRouter) bill the call's real upstream cost.
        summaryDelivered = true;
        startProgressPhase("settle-usage");
        const wireCharge = await settleWireCharge();
        const { credits: creditCost, upstreamCost } =
          wireCharge ??
          TokenAccumulator.chargeSingleCall(
            servingConfig,
            {
              inputTokens,
              outputTokens,
              cachedInputTokens,
              cacheWriteTokens,
              hourWriteTokens,
              requestStartedAt,
              promptCountKnown: inputTokens > 0,
            },
            metadata,
            params.logger,
            undefined,
            modelConfig,
          );

        // DB update + TOKENS_UPDATED + CREDITS_DEDUCTED + COMPACTING_DONE
        startProgressPhase("publish-summary");
        const persistenceStartedAt = performance.now();
        await finishSummary({
          messageId: compactingMessageId,
          threadId,
          content: completedSummary(),
          inputTokens,
          outputTokens,
          totalTokens,
          uncachedInputTokens,
          tokenUsage: { cachedInputTokens, cacheWriteTokens },
          model,
          apiProvider: servingConfig.apiProvider,
          messagesToCompact,
          user,
          creditCost,
          upstreamCost,
          providerJob,
          settledCreditCost: wireCharge ? settledWireCredits : undefined,
          settlesHoldIds: summaryHolds,
          compactedAttachments,
          compactedUserMessageIds: userMessageIds,
        });
        providerTiming.persistenceMs = Math.round(
          performance.now() - persistenceStartedAt,
        );
        startProgressPhase("close-stream");
      }

      if (part.type === "error") {
        if (!finishHandled && compactingSignal.aborted) {
          return withoutFinish();
        }
        const errorObj =
          part.error instanceof Error ? part.error : parseError(part.error);
        return (
          routePaused(errorObj) ?? {
            status: "stream-error",
            error: errorObj,
            evidence: failureEvidence(errorObj),
          }
        );
      }
    }
  } catch (error) {
    if (!finishHandled && compactingSignal.aborted) {
      return withoutFinish();
    }
    const errorObj = error instanceof Error ? error : new Error(String(error));
    return (
      routePaused(errorObj) ?? {
        status: "exception",
        error: errorObj,
        evidence: failureEvidence(errorObj),
      }
    );
  } finally {
    clearInterval(summarizerProgressLog);
    providerTiming.elapsedMs = elapsedMs();
    if (progressLogCount > 0) {
      // Closes the "still running" row: it finished, how long it took and
      // why it ended (a slow route vs a stall that never finished).
      logger.info("[Compacting] Slow summary ended", {
        summaryKind,
        isIncognito: params.isIncognito,
        model,
        apiProvider: servingConfig.apiProvider,
        providerModel: servingConfig.providerModel,
        threadId,
        compactingMessageId,
        elapsedMs: providerTiming.elapsedMs,
        ...progressEvidence(),
        progressLogCount,
        finishReason: providerTiming.finishReason ?? null,
        lastPartType,
        aborted: compactingSignal.aborted,
        summaryFinishMs: providerTiming.persistenceMs ?? null,
        outputTokens: providerTiming.outputTokens ?? null,
        summaryChars: compactedSummary.length,
        summaryCharsPerSecond: summaryCharsPerSecond(),
        outputLimit: compactingOutputLimit ?? null,
      });
    }
    // A summary that never finished (deadline, abort, stream error) gets no
    // SDK step timing, so its whole provider request read as our own slow
    // step-compaction (prod 2xZyifKa 12-15: nano-gpt GLM streamed a 521k-char
    // looping summary until the 600 s deadline). The request is the vendor's.
    providerTiming.sdkProviderMs ??= providerTiming.elapsedMs;
    providerTiming.summaryChars = compactedSummary.length;
    if (providerTiming.summaryRetries !== undefined) {
      providerTiming.resentWrittenChars =
        droppedSummaryChars + compactedSummary.length + reasoningChars;
    }
    try {
      await settleWireCharge();
      if (emptyCharge) {
        await absorbSummaryCharge(emptyCharge, unpaidContext, logger);
      } else if (!summaryDelivered && providerAccepted) {
        await absorbUnfinishedSummary(
          servingConfig,
          {
            stopped: compactingSignal.aborted,
            promptTokens: estimatedInputTokens,
            outputChars: compactedSummary.length + reasoningChars,
            providerRequestId: providerTiming.providerRequestId ?? null,
          },
          unpaidContext,
          logger,
        );
      }
    } finally {
      if (holdKeepAlive) {
        clearInterval(holdKeepAlive);
      }
      // The summary's debit deleted its hold. A summary that never billed
      // frees the hold here. Deleting a settled hold is a no-op.
      const releaseStartedAt = performance.now();
      await CreditRepository.releaseCreditHolds(summaryHolds, logger);
      providerTiming.releaseHoldMs = Math.round(
        performance.now() - releaseStartedAt,
      );
      ctx.turnTiming?.recordCompactionProvider(providerTiming);
    }
  }

  if (!finishHandled) {
    const incomplete = withoutFinish();
    if (
      incomplete.status !== "no-finish" ||
      incomplete.interruption !== null ||
      !incomplete.compactedSummary.trim() ||
      stage
    ) {
      return incomplete;
    }
    if (
      params.saveCompactingState &&
      !(await params.saveCompactingState(
        compactingMessageId,
        incomplete.compactedSummary,
      ))
    ) {
      return { status: "snapshot-failed" };
    }
    await finishSummary({
      messageId: compactingMessageId,
      threadId,
      content: incomplete.compactedSummary,
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      uncachedInputTokens: 0,
      model,
      messagesToCompact,
      user,
      creditCost: 0,
      compactedAttachments,
      compactedUserMessageIds: userMessageIds,
    });
  }
  return {
    status: "done",
    compactedSummary: publishedPrompt ?? completedSummary(),
  };
}

/**
 * Summarize the oldest history in stages (staged-summary.ts) and return the
 * final summarizer input: the last stage summary, the newest history and the
 * request. A plan that does not fit dispatches nothing; a failed stage ends
 * the compaction with that stage's outcome.
 */
async function runCompactingStages(args: {
  params: Parameters<typeof runSummary>[0];
  messages: ModelMessage[];
  inputTokens: number;
  minimumSummaryTokens: number;
  estimateSummaryInput: (messages: ModelMessage[]) => number;
}): Promise<
  | { status: "staged"; messages: ModelMessage[] }
  | Exclude<CompactingLLMOutcome, { status: "done" }>
> {
  const { params, messages, minimumSummaryTokens } = args;
  const { modelConfig, logger } = params;
  // A stage summary is carried into every later stage: an eighth of the
  // window keeps most of each stage for new history.
  const stageSummaryTokens = Math.max(
    minimumSummaryTokens,
    Math.min(
      SUMMARY_BUDGET_FLOOR_TOKENS,
      Math.floor(modelConfig.contextWindow / 8),
    ),
  );
  const stageInstruction: ModelMessage = {
    role: "user",
    content: buildCompactingInstructions(),
  };
  const plan = planCompactingStages({
    messages,
    estimate: args.estimateSummaryInput,
    fits: (inputTokens, outputTokens) =>
      estimatedContextOutputRoom(modelConfig.contextWindow, inputTokens) >=
      outputTokens,
    stageSummaryTokens,
    finalSummaryTokens: minimumSummaryTokens,
    stageInstruction,
  });
  if (!plan) {
    return { status: "input-context-exceeded", inputTokens: args.inputTokens };
  }
  logger.info(
    "[Compacting] History larger than the summarizer window, summarizing in stages",
    {
      model: params.model,
      apiProvider: modelConfig.apiProvider,
      modelContextWindow: modelConfig.contextWindow,
      inputTokens: args.inputTokens,
      inputMessageCount: messages.length,
      stageCount: plan.stages.length,
      stageMessageCounts: plan.stages.map((stage) => stage.length),
      keptMessageCount: plan.rest.length,
      stageSummaryTokens,
      threadId: params.threadId,
      compactingMessageId: params.compactingMessageId,
    },
  );
  let summary = "";
  for (const [index, chunk] of plan.stages.entries()) {
    const outcome = await runSummary({
      ...params,
      compactingMessages: [
        ...(summary ? [stagedSummaryMessage(summary)] : []),
        ...chunk,
        stageInstruction,
      ],
      messagesToCompact: [],
      stage: {
        index,
        count: plan.stages.length,
        targetTokens: stageSummaryTokens,
      },
    });
    const stageText =
      outcome.status === "done" ||
      (outcome.status === "no-finish" && outcome.interruption === null)
        ? outcome.compactedSummary.trim()
        : "";
    if (!stageText) {
      if (outcome.status === "done") {
        return {
          status: "exception",
          error: new Error("Compaction stage returned no summary"),
        };
      }
      // A partial stage is never the thread's summary: the caller reads a
      // no-finish without text as the failure it is.
      return outcome.status === "no-finish"
        ? { ...outcome, compactedSummary: "" }
        : outcome;
    }
    summary = stageText;
  }
  return {
    status: "staged",
    messages: [stagedSummaryMessage(summary), ...plan.rest, ...plan.tail],
  };
}
