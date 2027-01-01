/**
 * Module-level pure helpers for the StreamLoop modules.
 */

import "server-only";

import type { LanguageModelV4Prompt } from "@ai-sdk/provider";
import type { JSONValue } from "ai";
import { parseJsonData, type WidgetData } from "next-vibe/core/utils/json";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { z } from "zod";

import type { ToolCall } from "../../../chat/db";
import { THREAD_RENAME_ALIAS } from "../../../chat/threads/rename/constants";
import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
import { AUDIO_GEN_TOOL_NAME } from "../../../media/music-generation/constants";
import { VIDEO_GEN_TOOL_NAME } from "../../../media/video-generation/constants";
import type { ModelFeatures } from "../../../models/models";
import { splitInlineThink } from "../context/inline-think-splitter";

export const DEFAULT_TEMPERATURE = 0.7;

/**
 * Sampling sent with every chat step and summary: the vendor's published
 * settings when it names them (ModelFeatures.sampling), nothing when it does
 * not accept any, else the caller's own temperature. Nothing for models that reject temperature (e.g. gpt-5-image on
 * OpenRouter).
 */
export function chatSamplingParams(
  features: ModelFeatures,
  unpublishedTemperature = DEFAULT_TEMPERATURE,
): {
  temperature?: number;
  topP?: number;
} {
  const { sampling } = features;
  if (features.supportsTemperature === false) {
    return {};
  }
  if (!sampling || "noValue" in sampling) {
    return sampling?.noValue === "notAccepted"
      ? {}
      : { temperature: unpublishedTemperature };
  }
  return {
    temperature: sampling.temperature,
    ...(sampling.topP === undefined ? {} : { topP: sampling.topP }),
  };
}

/**
 * Injected as a system message on the FINAL permitted step (maxToolCalls cap,
 * paired with toolChoice:"none"). Without it a model that still wants a tool
 * emits its tool-call syntax as raw text instead of answering; with it every
 * stream ends on a real assistant answer — the contract ai-run and headless
 * callers rely on.
 */
export const FINAL_STEP_INSTRUCTIONS =
  "Tool-call limit reached: this is your final turn and tools are disabled. " +
  "Provide your final answer now in plain text, based on the results gathered " +
  "so far. If the task could not be completed, state what you found and what " +
  "remains to be done.";

/**
 * Injected on the forced answer step that follows an unanswered endLoop or
 * repeated rejected renames (paired with toolChoice:"none").
 */
export const ANSWER_STEP_INSTRUCTIONS =
  "The tool steps have ended, but you have not written a " +
  "reply yet (thinking is not visible to the user). Tools are disabled now. " +
  "Write your reply to the user's last message in plain text, using the tool " +
  "results above. If a tool failed, say so plainly. Do not mention renaming " +
  "the thread.";

/**
 * Injected on the step after a silent call's endLoop was ignored because the
 * turn still owes its answer (end-loop.ts). Tools stay enabled.
 */
export const TURN_STILL_OPEN_INSTRUCTIONS =
  "The turn is still open: the user has not received your reply to their " +
  "last message (text you wrote before a tool ran does not report its " +
  "result, and thinking is not visible to the user). Finish any work that is " +
  "left, then write your reply using the tool results above. If a tool " +
  "failed, say so plainly. Do not mention renaming the thread.";

/**
 * Injected on the single recovery step when a model finishes with
 * `finishReason: "stop"` but no visible reply and no call (prod 2026-12-23
 * H4g9I5BKynq7WET3: Obliteratus on Venice stopped after reasoning;
 * n2JStfd_lW6WxvB9: GLM 5.3 Flash on Venice stopped with nothing at all).
 * Tools stay on: the lost output may have been the call (bench 2027-01-01:
 * K3.2 Flash told people 11 times that its tools were switched off).
 */
export const EMPTY_STEP_INSTRUCTIONS =
  "Your previous response stopped without a visible reply or a tool call " +
  "(thinking is not visible to the user). Continue now: call the tool you " +
  "need, or write your reply to the user's last message.";

/** The same when a limit leaves room for the answer only. */
export const EMPTY_ANSWER_INSTRUCTIONS =
  "Your previous response stopped without any visible reply (thinking is " +
  "not visible to the user). Tools are " +
  "disabled now. Write your final answer to the user's last message in " +
  "plain text now.";

/**
 * Whether this stream must end on visible answer text: interactive turns do.
 * Background task turns (cronTaskId) may legitimately end on a tool call with
 * no prose, so they keep the plain endLoop stop and the normal charge.
 */
export function endLoopNeedsAnswerStep(toolExecutionContext: {
  cronTaskId?: string;
}): boolean {
  return !toolExecutionContext.cronTaskId;
}

/**
 * True when one finished provider request delivered something: visible text
 * (reasoning and inline <think> blocks excluded), a tool call, or a file.
 * A request without any of these (empty stream, reasoning-only, provider
 * error, cut before the first token) is never billed: the user got nothing.
 * Prompt-engineered tool calls arrive as native tool calls (the provider
 * adapter strips the markup), so they count the same way.
 */
export function stepProducedOutput(step: {
  text: string;
  toolCallCount: number;
  fileCount: number;
}): boolean {
  return (
    step.toolCallCount > 0 ||
    step.fileCount > 0 ||
    splitInlineThink(step.text).text.trim().length > 0
  );
}

/** The latest step answered tool results with nothing (see emptyStepAfterTools). */
export interface EmptyStepAfterTools {
  providerRequestId?: string;
  /** Tools of the step whose results this step answered (names only): tells
   *  a silent side-effect call (rename, memory) from a lookup that owed the
   *  answer. */
  answeredToolNames?: readonly string[];
  stepIndex: number;
  finishReason: string | null;
  outputTokens: number;
  apiProvider: string;
  providerModel: string;
}

/**
 * After a finished step: the empty step after tool results it leaves, or
 * null. The step after a tool call owes the answer; one without text, tool
 * call or file leaves it unanswered. A step with output clears it.
 */
export function emptyStepAfterTools(step: {
  stepIndex: number;
  answeredToolResults: boolean;
  text: string;
  toolCallCount: number;
  fileCount: number;
  finishReason: string | null;
  outputTokens: number;
  apiProvider: string;
  providerModel: string;
  answeredToolNames?: readonly string[];
}): EmptyStepAfterTools | null {
  if (!step.answeredToolResults || stepProducedOutput(step)) {
    return null;
  }
  return {
    ...(step.answeredToolNames
      ? { answeredToolNames: step.answeredToolNames }
      : {}),
    stepIndex: step.stepIndex,
    finishReason: step.finishReason,
    outputTokens: step.outputTokens,
    apiProvider: step.apiProvider,
    providerModel: step.providerModel,
  };
}

/**
 * After a finished step: the next step owes an answer to tool results. A step
 * that already wrote its answer and whose only tool calls were the silent
 * rename owes nothing more: the step after it may close with no text (prod
 * 2026-12-15: Gemini 4 Argon and GPT-6.1 Terra wrote the answer, fired
 * rename-thread without endLoop, then closed with 1-4 tokens and no text on
 * NanoGPT and on AI/ML API alike; the turn was flagged as missing its answer).
 * A rename-only step without text still owes the answer.
 */
export function stepLeavesToolResultsToAnswer(step: {
  toolCallCount: number;
  onlyHousekeepingCalls: boolean;
  text: string;
}): boolean {
  return (
    step.toolCallCount > 0 &&
    !(
      step.onlyHousekeepingCalls &&
      splitInlineThink(step.text).text.trim() !== ""
    )
  );
}

const wrappedToolNameSchema = z.object({ toolName: z.string() });

/**
 * The request only follows up on silent renames after the written answer:
 * walking back from the trailing tool results to the user's message, the
 * nearest assistant message with text called nothing but rename-thread, and
 * no assistant message after it called another tool. An empty close is then
 * the model's legitimate answer (same rule as stepLeavesToolResultsToAnswer
 * and the textless rename step in record-model-step.ts), not an empty response.
 */
export function promptOwesNoAnswer(prompt: LanguageModelV4Prompt): boolean {
  if (prompt.at(-1)?.role !== "tool") {
    return false;
  }
  for (let index = prompt.length - 1; index >= 0; index -= 1) {
    const message = prompt[index];
    if (!message || message.role === "user" || message.role === "system") {
      return false;
    }
    if (message.role !== "assistant") {
      continue;
    }
    let text = "";
    for (const part of message.content) {
      if (part.type === "text") {
        text += part.text;
      } else if (
        part.type === "tool-call" &&
        !isAnswerHousekeepingCall(
          part.toolName,
          wrappedToolNameSchema.safeParse(part.input).data?.toolName,
        )
      ) {
        return false;
      }
    }
    if (splitInlineThink(text).text.trim() !== "") {
      return true;
    }
  }
  return false;
}

/**
 * The turn showed text from an earlier step but its last step, the one
 * answering tool results, came back empty: it never gave its final answer.
 * An output limit pauses the turn and a content filter shows its own
 * message; media output and background tasks count as answered.
 */
export function missingFinalAnswer(turn: {
  emptyStep: EmptyStepAfterTools | null;
  turnHasAnswerText: boolean;
  producedMedia: boolean;
  needsAnswer: boolean;
}): boolean {
  return (
    turn.emptyStep !== null &&
    turn.turnHasAnswerText &&
    !turn.producedMedia &&
    turn.needsAnswer &&
    turn.emptyStep.finishReason !== "length" &&
    turn.emptyStep.finishReason !== "content-filter"
  );
}

/**
 * True when a turn that owes an answer ended with `finishReason: "stop"` and
 * no visible reply (or no final reply after tool results), so one
 * recovery step should run. Whether the empty step carried reasoning
 * does not matter: GLM 5.3 Flash on Venice stopped with neither text nor
 * reasoning (prod n2JStfd_lW6WxvB9, C3HdvJ8jnPbQXxP8), and the person got an
 * error where a reasoning-only stop was asked again. A text-only step the loop
 * asked for itself (an unanswered rename or spent tool rounds) is asked again
 * only when it brought nothing, not even reasoning, and nobody is charged for
 * it (prod 2026-12-28 Fj49NVqi). The caller runs this once per turn.
 */
export function needsAnswerRetry(input: {
  finishReason: string;
  finalStepToolCallCount: number;
  finalStepFileCount: number;
  turnHasAnswerText: boolean;
  producedMedia: boolean;
  emptyStepAfterTools: EmptyStepAfterTools | null;
  needsAnswer: boolean;
  /** The loop's own text-only step was used, and it brought or cost something. */
  forcedAnswerStepSpent: boolean;
  hasProviderError: boolean;
  isNativeSession: boolean;
  pausedOrStopped: boolean;
}): boolean {
  if (
    input.finishReason !== "stop" ||
    input.finalStepToolCallCount > 0 ||
    input.finalStepFileCount > 0 ||
    input.forcedAnswerStepSpent ||
    input.hasProviderError ||
    input.isNativeSession ||
    input.pausedOrStopped ||
    !input.needsAnswer
  ) {
    return false;
  }
  const finalAnswerMissing = missingFinalAnswer({
    emptyStep: input.emptyStepAfterTools,
    turnHasAnswerText: input.turnHasAnswerText,
    producedMedia: input.producedMedia,
    needsAnswer: input.needsAnswer,
  });
  // Prod 2026-12-23 (AZdBiEUO_IDFrYR7): Obliteratus on Venice ended step 5
  // after run_code with finishReason "stop", 0 content chars, and 0 reported
  // reasoning chars/tokens. Recover once whenever tool results went unanswered.
  if (finalAnswerMissing) {
    return true;
  }
  return !input.turnHasAnswerText && !input.producedMedia;
}

/**
 * The silent per-turn rename (direct, via execute-tool, or relayed as
 * `<caller>__rename-thread`). It is housekeeping that rides the answer with
 * endLoop; whether that endLoop ends the turn is decided in end-loop.ts.
 */
export function isThreadRenameCall(
  toolName: string,
  wrappedToolName: string | undefined,
): boolean {
  const name = toolName === EXECUTE_TOOL_ALIAS ? wrappedToolName : toolName;
  return (
    name !== undefined &&
    (name === THREAD_RENAME_ALIAS || name.endsWith(`__${THREAD_RENAME_ALIAS}`))
  );
}

/**
 * Read-only housekeeping or lookup tools that may ride a written answer: the
 * silent rename and the tool catalog. When a step wrote answer text and
 * called only these, the step after them owes nothing and may close empty
 * (prod 2026-12-18 14:50 ptDY3XYRJ_OQMmjF / XWzs9e8mACe9ARgP: GPT-6.1 Terra
 * wrote the answer and called tool-help + rename-thread; NanoGPT and AI/ML
 * API both closed the next step empty and the user saw an error bubble under
 * the answer). Any tool that acts (fetch, generate, execute, memory write)
 * keeps its obligation.
 */
const ANSWER_HOUSEKEEPING_ALIASES: readonly string[] = [
  THREAD_RENAME_ALIAS,
  TOOL_HELP_ALIAS,
];

export function isAnswerHousekeepingCall(
  toolName: string,
  wrappedToolName: string | undefined,
): boolean {
  const name = toolName === EXECUTE_TOOL_ALIAS ? wrappedToolName : toolName;
  return (
    name !== undefined &&
    ANSWER_HOUSEKEEPING_ALIASES.some(
      (alias) => name === alias || name.endsWith(`__${alias}`),
    )
  );
}

// AI SDK arrays are readonly - Array.isArray alone does not narrow them out.
function isJSONArray(value: JSONValue): value is readonly JSONValue[] {
  return Array.isArray(value);
}

/**
 * Recursively sort object keys for stable serialization (cache-friendly).
 * TWO string semantics exist and they are NOT interchangeable:
 *   - sortObjectKeys: strings are left exactly as they are. Tool results go
 *     through it before they are stored and shown: a tool field that holds
 *     JSON text (user-export / thread-export `json`) must stay text, or the
 *     download widget writes "[object Object]" (prod 2026-12-05).
 *   - sortObjectKeysPreservingStrings: a string containing JSON is parsed,
 *     key-sorted, and RE-STRINGIFIED — the value's TYPE never changes. This is
 *     the wire-normalization semantics: provider payloads require e.g. tool
 *     message content to STAY a string (an object gets a 400 "Invalid input").
 */
function sortWalk(obj: JSONValue, restringify: boolean): JSONValue {
  if (obj === null) {
    return obj;
  }

  // Handle strings that might contain JSON
  if (typeof obj === "string") {
    if (
      restringify &&
      ((obj.startsWith("{") && obj.endsWith("}")) ||
        (obj.startsWith("[") && obj.endsWith("]")))
    ) {
      try {
        const parsed = parseJsonData(obj);
        return JSON.stringify(sortWalk(parsed, restringify));
      } catch {
        return obj;
      }
    }
    return obj;
  }

  if (typeof obj !== "object") {
    return obj;
  }

  if (isJSONArray(obj)) {
    let changed = false;
    const walked = obj.map((item) => {
      const next = sortWalk(item, restringify);
      if (next !== item) {
        changed = true;
      }
      return next;
    });
    return changed ? walked : obj;
  }

  const keys = Object.keys(obj);
  let alreadySorted = true;
  for (let i = 1; i < keys.length; i++) {
    const prev = keys[i - 1];
    const curr = keys[i];
    if (prev !== undefined && curr !== undefined && prev > curr) {
      alreadySorted = false;
      break;
    }
  }
  const orderedKeys = alreadySorted ? keys : keys.toSorted();
  let changed = !alreadySorted;
  const sorted: Record<string, JSONValue> = {};
  for (const key of orderedKeys) {
    const value = obj[key];
    if (value !== undefined) {
      const next = sortWalk(value, restringify);
      if (next !== value) {
        changed = true;
      }
      sorted[key] = next;
    } else {
      changed = true;
    }
  }
  return changed ? sorted : obj;
}

export function sortObjectKeys(obj: JSONValue): JSONValue {
  return sortWalk(obj, false);
}

export function sortObjectKeysPreservingStrings(obj: JSONValue): JSONValue {
  return sortWalk(obj, true);
}

/**
 * Type guard for tool result values
 */
export function isValidToolResult(
  value: JSONValue,
): value is JSONValue & WidgetData {
  if (value === null) {
    return true;
  }
  if (value === undefined) {
    return false;
  }
  if (typeof value === "string") {
    return true;
  }
  if (typeof value === "number") {
    return true;
  }
  if (typeof value === "boolean") {
    return true;
  }
  if (Array.isArray(value)) {
    return value.every((item) => isValidToolResult(item));
  }
  if (typeof value === "object") {
    return Object.values(value).every((v) =>
      v !== undefined ? isValidToolResult(v) : false,
    );
  }
  return false;
}

/**
 * Build a typed ToolCall for a natively-generated media file.
 * The tool call name follows the pattern `image_gen`, `audio_gen`, `video_gen`
 * so the LLM recognises the origin on subsequent turns.
 */
export function buildSyntheticToolCall(
  generatedType: "image" | "audio" | "video",
  mediaType: string,
  mediaUrl: string,
  creditCost: number,
  model: string,
): ToolCall {
  const toolCallId = crypto.randomUUID();
  // args.prompt is intentionally empty for natively-generated media (Gemini file parts).
  // An empty prompt signals to gap-fill that the content is unknown - so on the next turn
  // with a model that cannot see the media natively, the vision bridge kicks in to produce
  // a text description before the AI run starts.
  // args.model IS the resolved chat model — for native gen the chat model AND the
  // image model are the same (e.g. gemini-3.1-flash-image-preview). The real
  // generate_image tool records `model` as an input; the synthetic call must match
  // so the media-gen widget + assertions see the model that actually produced it.
  const args: ToolCall["args"] = { prompt: "", model };
  // The synthetic tool call is rendered by the REAL media-gen widget (toolName =
  // generate_image / generate_video / generate_music). Each of those widgets reads
  // the URL from its OWN typed field — imageUrl / videoUrl / audioUrl — NOT `file`.
  // Emitting only `file` left the widget with nothing to render → "no image in
  // chat". So expose the URL under the tool's canonical field too. `file` stays
  // for gap-fill's empty-text/native-gen signal (gap-fill reads file ∪ *Url).
  const urlField: "imageUrl" | "videoUrl" | "audioUrl" =
    generatedType === "image"
      ? "imageUrl"
      : generatedType === "video"
        ? "videoUrl"
        : "audioUrl";
  const result: ToolCall["result"] = {
    file: mediaUrl,
    [urlField]: mediaUrl,
    // text is intentionally empty for natively-generated media (Gemini file parts).
    // Gap-fill Pass 2 (bridgeMediaUrl) uses vision bridge to populate it on the first
    // non-image-capable turn. An empty text here signals that the bridge is needed.
    text: "",
    mediaType,
    creditCost,
  };
  const toolName =
    generatedType === "image"
      ? IMAGE_GEN_ALIAS
      : generatedType === "video"
        ? VIDEO_GEN_TOOL_NAME
        : AUDIO_GEN_TOOL_NAME;
  return {
    toolCallId,
    toolName,
    args,
    result,
    callbackMode: "wait",
  };
}

/**
 * Classifies an AI SDK stream chunk for turn-timing output-gap attribution.
 * Returns `null` for non-output chunks, `true` for native tool output chunks
 * (`tool-call` or non-empty `tool-input-delta`), and `false` for other visible
 * output (`text-delta`, `reasoning-delta`, `file`).
 *
 * Buffered native tool calls flush `tool-input-delta` immediately before
 * `tool-call`; counting both as tool output ensures the preceding SDK gap is
 * attributed to the observed wire `tool-input` tail rather than `held-output`
 * (prod 2026-12-22 Qrep9CwCN3rTtskA).
 */
export function classifySdkOutputChunk(chunk: {
  type: string;
  delta?: string;
  text?: string;
}): boolean | null {
  if (chunk.type === "tool-call") {
    return true;
  }
  if (chunk.type === "tool-input-delta") {
    return chunk.delta && chunk.delta.length > 0 ? true : null;
  }
  if (chunk.type === "file") {
    return false;
  }
  if (chunk.type === "text-delta" || chunk.type === "reasoning-delta") {
    return chunk.text && chunk.text.length > 0 ? false : null;
  }
  return null;
}
