/**
 * Streamed tool-call buffer (fetch layer, OpenAI-style SSE).
 *
 * The AI SDK chat providers (OpenRouter, OpenAI-compatible) finalize a tool
 * call the moment its accumulated `arguments` string parses as JSON, and
 * ignore every later delta for that call. Prod 2026-11-26/27: Kimi K3 on the
 * Wafer host (OpenRouter) produced 120+ calls whose recorded arguments were
 * exactly `{"toolName": "<tool>"}`, the nested `input` missing, across
 * rename-thread, cortex-write, cortex-read, cortex-search and web-search.
 * A host that sends a complete JSON object first and the rest afterwards
 * (a prematurely closed object, or the whole call repeated) loses the real
 * arguments that way.
 *
 * This transform holds every `tool_calls` delta back and emits each call
 * ONCE, with its complete accumulated arguments, right before the chunk that
 * carries the finish reason (or at the end of the stream). Text, reasoning,
 * usage and finish chunks pass through unchanged. Chat receives raw preview
 * markers as soon as the call starts and whenever its function name changes.
 *
 * On the way it:
 *   - repairs a prematurely closed object (`{"a":1}, "b":2}`) and a repeated
 *     object (`{...}{...}`), logging which repair was applied,
 *   - sends nameless calls through the SDK's invalid tool path,
 *     logging its argument keys,
 *   - records per-call wire evidence (delta count, where the arguments first
 *     parsed, final size, repair) that the chat loop attaches to an
 *     "Invalid model tool arguments" log for the same call id,
 *   - optionally re-sends the request ONCE when the upstream ends the stream
 *     with a "malformed tool call" error part (NanoGPT: "Partial response
 *     received, but the final tool call was malformed and was not
 *     executed."). Held tool deltas make that safe: the SDK never saw the
 *     broken call. Visible text already forwarded is replaced through the
 *     in-band replace marker the chat loop consumes.
 *   - optionally fails the request over ONCE to the model's next route when
 *     the upstream drops the stream (interrupted part, terminated body, EOF
 *     before the terminal event) before any answer text or tool call went
 *     out (`failover`). Reasoning already forwarded is replaced the same way.
 *     A malformed tool call or a busy answer on both attempts fails over
 *     too; answer text is then replaced like the retry replaces it.
 */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import type {
  LanguageModelV4,
  LanguageModelV4StreamPart,
} from "@ai-sdk/provider";
import { type JSONValue, wrapLanguageModel } from "ai";
import { isToolCallCancelled } from "next-vibe/execute-tool/tool-cancel";
import { loggedFieldName } from "next-vibe/logger/telemetry-privacy";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { z } from "zod";

import { readProviderResponseDate } from "../../../media/shared/provider-job-id";
import { parseRetryAfterMs } from "../../../media/shared/retry-after";
import {
  explicitUpstreamHttpStatus,
  providerErrorTranslationKey,
  upstreamHttpFailureClass,
} from "../../repository/errors/provider-error-key";
import { isAnswerHousekeepingCall } from "../../repository/loop/helpers";
import {
  AbortReason,
  isStreamAbort,
} from "../../repository/run-state/constants";
import { parseGabLowBalanceCredits } from "../gab-ai/gab-credits";
import {
  ATTEMPT_REPLACED_MARKER_KEY,
  attemptReplacedMarkerSchema,
  MALFORMED_TOOL_CALL_RETRY_RULE,
  PROVIDER_BUSY_RETRY_RULE,
  ROUTE_FAILOVER_RULE,
  UPSTREAM_BODY_READ_RETRY_RULE,
} from "../openrouter/replacement-attempts";
import type { RouteStallEvidence } from "../routing/route-stall-breaker";
import { openCancellableStreamReader } from "./cancellable-reader";
import { offeredTools, readMarkupToolCalls } from "./leaked-tool-markup";
import { readProviderFailureDetail } from "./provider-failure-detail";
import {
  markProviderFailureLogged,
  markProviderRequestFailureLogged,
  markStreamFailureReceipt,
  PROVIDER_FAILURE_LOGGED_HEADER,
} from "./provider-failure-receipt";
import { pauseBeforeSameHost } from "./same-host-pause";
import {
  isJsonObject,
  isNullishNumber,
  isNullishString,
  parseJsonObject,
  sseEventData,
  SseEventDecoder,
} from "./sse-events";
import {
  describeProviderTransportError,
  reportWireOutput,
  reportWirePrelude,
  reportWireResponseId,
  reportWireServingHost,
} from "./stream-transport";
import {
  describeJsonFailure,
  parsesAsJson,
  repairToolArguments,
  type ToolArgsJsonFailure,
  type ToolArgsRepair,
} from "./tool-args-repair";
import { readOpenUncensoredReceipt } from "./upstream-cost";
import { recordUpstreamStreamFailure } from "./upstream-failure-window";

export const UPSTREAM_COMPLETION_MISSING =
  "Upstream connection closed before the completion event";

/** Wire facts about one streamed tool call (no argument content). */
export interface ToolCallWireEvidence {
  readonly provider: string;
  readonly host: string | null;
  readonly deltaCount: number;
  /** Length at which the accumulated arguments first parsed as JSON. */
  readonly firstParsableChars: number | null;
  readonly finalChars: number;
  readonly repair: ToolArgsRepair;
  /** Prompt adapters may synthesize a call from text or from gateway deltas. */
  readonly promptSource?: "markup" | "gateway-native";
  readonly gatewayArgumentChars?: number;
  /**
   * Characters of the markup all calls of this answer were read from. Far more
   * than `finalChars` of one call: the reading lost text, not the model.
   */
  readonly markupChars?: number;
  readonly streamBoundary?:
    | "tool-calls"
    | "length"
    | "stop"
    | "content-filter"
    | "other-finish"
    | "done"
    | "eof";
  readonly jsonFailure?: ToolArgsJsonFailure;
  /** Receipt of the upstream response that supplied these arguments. */
  readonly providerRequestId?: string | null;
  /**
   * Shape of each streamed delta for this call (first 12): argument chars,
   * whether it named the function or carried an id, its index and the key
   * names on the delta and its function object. Never argument text.
   */
  readonly deltaShapes?: ToolCallDeltaShape[];
  /** Top-level and nested key paths of the final arguments (no values). */
  readonly argumentKeyPaths?: string[];
  /**
   * Native tool-call markup seen in this attempt's text or reasoning (GLM's
   * <tool_call>/<arg_key>/<arg_value>, generic function tags) and which
   * argument key names appear there. Tells a host that left the arguments in
   * the text from a buffer that lost them (prod 2026-12-19 lx3yVHS6).
   */
  readonly textArgMarkers?: TextArgMarkers;
  /** Unparsable calls: how far the upstream stream got. */
  readonly streamFailureEvidence?: {
    readonly attempt: number;
    readonly selectedToolIndex: number;
    readonly pendingToolCalls: number;
    readonly parsedEvents: number;
    readonly usageEvents: number;
    readonly visibleForwarded: boolean;
  };
}

/** One streamed tool-call delta, without its argument text. */
export type ToolCallDeltaShape = {
  chars: number;
  named: boolean;
  withId: boolean;
  index: number | null;
  keys: string[];
  functionKeys: string[];
};

/** Counts of native tool-call markup in streamed text (never the text). */
export type TextArgMarkers = {
  toolCallTag: number;
  argKeyTag: number;
  argValueTag: number;
  functionTag: number;
  /** Argument key names quoted in the text ("url", "toolName", ...). */
  keyNames: string[];
};

/** Gab's marker for a failure it writes into the text of the answer. */
const GAB_ERROR_LINE = "[gab.ai error]";
const MAX_DELTA_SHAPES = 12;

/**
 * Key names the host sent. Chunk parsing lists absent known fields as
 * undefined, which JSON cannot carry.
 */
function sentKeys(value: ToolCallDelta | ToolCallDeltaFunction): string[] {
  return Object.entries(value)
    .filter(([, field]) => field !== undefined)
    .map(([key]) => key)
    .slice(0, 10);
}

const TEXT_MARKERS: ReadonlyArray<
  readonly [Exclude<keyof TextArgMarkers, "keyNames">, string]
> = [
  ["toolCallTag", "<tool_call>"],
  ["argKeyTag", "<arg_key>"],
  ["argValueTag", "<arg_value>"],
  ["functionTag", "<function"],
];
/** Key names worth spotting in text: the dispatcher's and common targets'. */
const TEXT_KEY_NAMES = [
  "toolName",
  "input",
  "url",
  "query",
  "path",
  "prompt",
  "title",
] as const;
/** Longer than the longest pattern ("<arg_key>toolName</arg_key>"). */
const TEXT_MARKER_TAIL = 40;

function newTextArgMarkers(): TextArgMarkers {
  return {
    toolCallTag: 0,
    argKeyTag: 0,
    argValueTag: 0,
    functionTag: 0,
    keyNames: [],
  };
}

/**
 * Count markers in `text`, using the previous chunk's tail so a tag split
 * across chunks is seen once. Returns the new tail.
 */
export function scanTextArgMarkers(
  markers: TextArgMarkers,
  tail: string,
  text: string,
): string {
  const combined = tail + text;
  for (const [field, marker] of TEXT_MARKERS) {
    let from = 0;
    for (;;) {
      const at = combined.indexOf(marker, from);
      if (at < 0) {
        break;
      }
      if (at + marker.length > tail.length) {
        markers[field] += 1;
      }
      from = at + 1;
    }
  }
  for (const key of TEXT_KEY_NAMES) {
    if (
      !markers.keyNames.includes(key) &&
      (combined.includes(`"${key}"`) ||
        combined.includes(`<arg_key>${key}</arg_key>`))
    ) {
      markers.keyNames.push(key);
    }
  }
  return combined.slice(-TEXT_MARKER_TAIL);
}

/** Key paths of parsed arguments, two levels deep, no values. */
export function argumentKeyPaths(text: string): string[] {
  try {
    const parsed = z.record(z.string(), z.json()).safeParse(JSON.parse(text));
    if (!parsed.success) {
      return [];
    }
    const paths: string[] = [];
    for (const [key, value] of Object.entries(parsed.data)) {
      const name = loggedFieldName(key);
      paths.push(name);
      if (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value)
      ) {
        for (const inner of Object.keys(value).slice(0, 10)) {
          paths.push(`${name}.${loggedFieldName(inner)}`);
        }
      }
    }
    return paths.slice(0, 20);
  } catch {
    return [];
  }
}

const MAX_EVIDENCE_ENTRIES = 500;
/** A busy error part that names a timeout (not overload or rate limit). */
const UPSTREAM_TIMEOUT_PATTERN = /\btimed? ?out\b|\btimeout\b|\b504\b/i;
const wireEvidence = new Map<string, ToolCallWireEvidence>();

const openRouterMalformedInputs = new AsyncLocalStorage<Map<string, string>>();

// Reserved names for rejected provider calls. No tool is registered under
// these names, so the SDK emits a tool error and includes it in the next step.
export const providerToolErrorName = {
  missingName: "provider_tool_call_missing_function_name",
  missingCall: "provider_finished_with_tool_calls_but_sent_none",
  malformedMarkup: "provider_tool_call_markup_could_not_be_parsed",
};

/** A structured finish promised calls, but none reached the SDK. */
export function surfaceMissingToolCall(
  model: LanguageModelV4,
): LanguageModelV4 {
  return wrapLanguageModel({
    model,
    middleware: {
      specificationVersion: "v4",
      async wrapStream({
        doStream,
        params,
      }): Promise<Awaited<ReturnType<LanguageModelV4["doStream"]>>> {
        const result = await doStream();
        if (params.toolChoice?.type === "none" || !params.tools?.length) {
          return result;
        }
        let hasToolCall = false;
        const stream = result.stream.pipeThrough(
          new TransformStream<
            LanguageModelV4StreamPart,
            LanguageModelV4StreamPart
          >({
            transform(part, controller): void {
              if (
                part.type === "raw" &&
                attemptReplacedMarkerSchema.safeParse(part.rawValue).success
              ) {
                hasToolCall = false;
              }
              if (part.type === "tool-call") {
                hasToolCall = true;
              }
              if (
                part.type === "finish" &&
                part.finishReason.unified === "tool-calls" &&
                !hasToolCall
              ) {
                controller.enqueue({
                  type: "tool-call",
                  toolCallId: `call_${crypto.randomUUID()}`,
                  toolName: providerToolErrorName.missingCall,
                  input: "{}",
                });
              }
              controller.enqueue(part);
            },
          }),
        );
        return { ...result, stream };
      },
    },
  });
}

/**
 * OpenRouter's SDK replaces invalid tool input with {} at the end of a
 * tool-calls stream. Pass a valid JSON placeholder through its parser and
 * restore the malformed input before the application SDK validates the call.
 */
export function preserveMalformedOpenRouterToolInput(
  model: LanguageModelV4,
): LanguageModelV4 {
  return wrapLanguageModel({
    model,
    middleware: {
      specificationVersion: "v4",
      async wrapStream({
        doStream,
      }): Promise<Awaited<ReturnType<LanguageModelV4["doStream"]>>> {
        const malformed = new Map<string, string>();
        const result = await openRouterMalformedInputs.run(malformed, doStream);
        const stream = result.stream.pipeThrough(
          new TransformStream<
            LanguageModelV4StreamPart,
            LanguageModelV4StreamPart
          >({
            transform(part, controller): void {
              if (part.type === "tool-call") {
                const raw = malformed.get(part.input);
                if (raw !== undefined) {
                  malformed.delete(part.input);
                  controller.enqueue({ ...part, input: raw });
                  return;
                }
              }
              if (part.type === "tool-input-delta") {
                const raw = malformed.get(part.delta);
                if (raw !== undefined) {
                  controller.enqueue({ ...part, delta: raw });
                  return;
                }
              }
              controller.enqueue(part);
            },
          }),
        );
        return { ...result, stream };
      },
    },
  });
}

export function rememberToolCallWireEvidence(
  id: string,
  evidence: ToolCallWireEvidence,
): void {
  wireEvidence.delete(id);
  wireEvidence.set(id, evidence);
  while (wireEvidence.size > MAX_EVIDENCE_ENTRIES) {
    const oldest = wireEvidence.keys().next().value;
    if (oldest === undefined) {
      break;
    }
    wireEvidence.delete(oldest);
  }
}

/** Wire evidence for a provider tool-call id (consumed on read). */
export function takeToolCallWireEvidence(
  toolCallId: string,
): ToolCallWireEvidence | undefined {
  const evidence = wireEvidence.get(toolCallId);
  if (evidence) {
    wireEvidence.delete(toolCallId);
  }
  return evidence;
}

type LooseJsonValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | LooseJsonValue[]
  | { [key: string]: LooseJsonValue };

type ToolCallDeltaFunction = {
  [key: string]: LooseJsonValue;
  name?: string | null;
  arguments?: string | null;
};

type ToolCallDelta = {
  [key: string]: LooseJsonValue;
  index?: number | null;
  id?: string | null;
  type?: string | null;
  function?: ToolCallDeltaFunction | null;
};

type ReasoningDetail = {
  [key: string]: LooseJsonValue;
  text?: string | null;
  summary?: string | null;
};

type ChunkDelta = {
  [key: string]: LooseJsonValue;
  content?: string | null;
  reasoning?: string | null;
  reasoning_content?: string | null;
  reasoning_details?: ReasoningDetail[] | null;
  tool_calls?: ToolCallDelta[] | null;
};

type ChunkChoice = {
  [key: string]: LooseJsonValue;
  index?: number | null;
  finish_reason?: string | null;
  delta?: ChunkDelta | null;
};

type ChunkError = {
  [key: string]: LooseJsonValue;
  message?: string | null;
};

type Chunk = {
  [key: string]: LooseJsonValue;
  id?: string | null;
  object?: string | null;
  created?: number | null;
  model?: string | null;
  provider?: string | null;
  error?: ChunkError | null;
  choices?: ChunkChoice[] | null;
};

/**
 * Lightweight structural validator for OpenAI-style SSE chunks without Zod v4's
 * `z.looseObject` catchall cloning on every token (prod [EventLoop] 2kUJ_y6gGsGEaGsz
 * 12-23 02:41: 145 ms stall in handleCatchall from parseEvent).
 */
function parseChunkPayload(data: string): Chunk | null {
  const raw = parseJsonObject(data);
  if (!raw) {
    return null;
  }
  const {
    id,
    object,
    created,
    model,
    provider,
    error: rawError,
    choices: rawChoices,
  } = raw;
  if (
    !isNullishString(id) ||
    !isNullishString(object) ||
    !isNullishNumber(created) ||
    !isNullishString(model) ||
    !isNullishString(provider)
  ) {
    return null;
  }

  let error: ChunkError | null | undefined;
  if (rawError === undefined || rawError === null) {
    error = rawError;
  } else if (!isJsonObject(rawError) || !isNullishString(rawError["message"])) {
    return null;
  } else {
    error = { ...rawError, message: rawError["message"] };
  }

  let choices: ChunkChoice[] | null | undefined;
  if (rawChoices === undefined || rawChoices === null) {
    choices = rawChoices;
  } else if (!Array.isArray(rawChoices)) {
    return null;
  } else {
    const parsedChoices: ChunkChoice[] = [];
    for (const rawChoice of rawChoices) {
      if (!isJsonObject(rawChoice)) {
        return null;
      }
      const { index, finish_reason: finishReason, delta: rawDelta } = rawChoice;
      if (!isNullishNumber(index) || !isNullishString(finishReason)) {
        return null;
      }

      let delta: ChunkDelta | null | undefined;
      if (rawDelta === undefined || rawDelta === null) {
        delta = rawDelta;
      } else if (!isJsonObject(rawDelta)) {
        return null;
      } else {
        const {
          content,
          reasoning,
          reasoning_content: reasoningContent,
          reasoning_details: rawReasoningDetails,
          tool_calls: rawToolCalls,
        } = rawDelta;
        if (
          !isNullishString(content) ||
          !isNullishString(reasoning) ||
          !isNullishString(reasoningContent)
        ) {
          return null;
        }

        let reasoningDetails: ReasoningDetail[] | null | undefined;
        if (rawReasoningDetails === undefined || rawReasoningDetails === null) {
          reasoningDetails = rawReasoningDetails;
        } else if (!Array.isArray(rawReasoningDetails)) {
          return null;
        } else {
          const parsedDetails: ReasoningDetail[] = [];
          for (const rawDetail of rawReasoningDetails) {
            if (
              !isJsonObject(rawDetail) ||
              !isNullishString(rawDetail["text"]) ||
              !isNullishString(rawDetail["summary"])
            ) {
              return null;
            }
            parsedDetails.push({
              ...rawDetail,
              text: rawDetail["text"],
              summary: rawDetail["summary"],
            });
          }
          reasoningDetails = parsedDetails;
        }

        let toolCalls: ToolCallDelta[] | null | undefined;
        if (rawToolCalls === undefined || rawToolCalls === null) {
          toolCalls = rawToolCalls;
        } else if (!Array.isArray(rawToolCalls)) {
          return null;
        } else {
          const parsedToolCalls: ToolCallDelta[] = [];
          for (const rawCall of rawToolCalls) {
            if (!isJsonObject(rawCall)) {
              return null;
            }
            const {
              index: callIndex,
              id: callId,
              type: callType,
              function: rawFn,
            } = rawCall;
            if (
              !isNullishNumber(callIndex) ||
              !isNullishString(callId) ||
              !isNullishString(callType)
            ) {
              return null;
            }
            let fn: ToolCallDeltaFunction | null | undefined;
            if (rawFn === undefined || rawFn === null) {
              fn = rawFn;
            } else if (
              !isJsonObject(rawFn) ||
              !isNullishString(rawFn["name"]) ||
              !isNullishString(rawFn["arguments"])
            ) {
              return null;
            } else {
              fn = {
                ...rawFn,
                name: rawFn["name"],
                arguments: rawFn["arguments"],
              };
            }
            parsedToolCalls.push({
              ...rawCall,
              index: callIndex,
              id: callId,
              type: callType,
              function: fn,
            });
          }
          toolCalls = parsedToolCalls;
        }

        delta = {
          ...rawDelta,
          content,
          reasoning,
          reasoning_content: reasoningContent,
          reasoning_details: reasoningDetails,
          tool_calls: toolCalls,
        };
      }

      parsedChoices.push({
        ...rawChoice,
        index,
        finish_reason: finishReason,
        delta,
      });
    }
    choices = parsedChoices;
  }

  return {
    ...raw,
    id,
    object,
    created,
    model,
    provider,
    error,
    choices,
  };
}

const TOOL_INPUT_PREVIEW_KEY = "vibe_tool_input_preview";

export const toolInputPreviewSchema = z
  .object({
    [TOOL_INPUT_PREVIEW_KEY]: z
      .object({
        index: z.number(),
        id: z.string().nullable(),
        name: z.string().nullable(),
      })
      .nullable(),
  })
  .transform((chunk) => chunk[TOOL_INPUT_PREVIEW_KEY]);

interface PendingCall {
  index: number;
  id: string | null;
  name: string | null;
  arguments: string;
  deltaCount: number;
  deltaShapes: ToolCallDeltaShape[];
  firstParsableChars: number | null;
  /** Provider extras on the first delta (e.g. Gemini thought signatures). */
  extra: { [key: string]: JSONValue };
}

function finishBoundary(
  reason: string | null | undefined,
): NonNullable<ToolCallWireEvidence["streamBoundary"]> {
  switch (reason) {
    case "tool_calls":
    case "function_call":
      return "tool-calls";
    case "length":
      return "length";
    case "stop":
      return "stop";
    case "content_filter":
    case "content-filter":
      return "content-filter";
    default:
      return "other-finish";
  }
}

interface SseEvent {
  readonly raw: string;
  /** JSON payload of the event's data line, when it parsed. */
  readonly chunk: Chunk | null;
  readonly done: boolean;
}

function parseEvent(raw: string): SseEvent {
  const data = sseEventData(raw);
  if (data === "") {
    return { raw, chunk: null, done: false };
  }
  if (data === "[DONE]") {
    return { raw, chunk: null, done: true };
  }
  return { raw, chunk: parseChunkPayload(data), done: false };
}

async function* readSseEvents(
  body: ReadableStream<Uint8Array>,
  signal: AbortSignal,
  countBytes: (bytes: number) => void,
): AsyncGenerator<string> {
  const reader = openCancellableStreamReader(body, signal, () => undefined);
  const events = new SseEventDecoder();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        yield* events.read();
        return;
      }
      countBytes(value.byteLength);
      yield* events.read(value);
    }
  } finally {
    reader.close();
  }
}

function sseData(
  payload: Chunk | { [key: string]: JSONValue | undefined },
): string {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

const receiptTokenCount = z
  .number()
  .int()
  .nonnegative()
  .optional()
  .catch(undefined);
const receiptUsageSchema = z.object({
  prompt_tokens: receiptTokenCount,
  completion_tokens: receiptTokenCount,
  prompt_tokens_details: z
    .object({ cached_tokens: receiptTokenCount })
    .optional()
    .catch(undefined),
  completion_tokens_details: z
    .object({ reasoning_tokens: receiptTokenCount })
    .optional()
    .catch(undefined),
});

type StreamFailure =
  | { kind: "provider-error" }
  | ({ kind: "body-error"; errorName: string } & ReturnType<
      typeof describeProviderTransportError
    >);

export type StreamOutcome = {
  recovered: boolean;
  /** Body attempt within this stream wrapper, excluding rejected HTTP opens. */
  attempt: number;
  terminal: StreamFailure | { kind: "completed" | "incomplete" | "cancelled" };
  /** Recovered by a clean empty close the request legitimately allowed. */
  nothingOwed?: true;
  providerRequestId: string | null;
  providerEdgeId: string | null;
  servingHost: string | null;
  finishBoundary: ReturnType<typeof finishBoundary> | null;
  elapsedMs?: number;
  toolInputEvents?: number;
  parsedEvents?: number;
  bodyBytes?: number;
  answerChars?: number;
  reasoningChars?: number;
  usageEvents?: number;
  reportedUsage?: {
    promptTokens?: number;
    completionTokens?: number;
    reasoningTokens?: number;
    cachedPromptTokens?: number;
  };
  cancelled: boolean;
  cancelSource: "caller-abort" | "consumer-cancel" | null;
  abortReason: string | null;
};

function readAbortReason(
  signal: AbortSignal | null | undefined,
): string | null {
  const err = z.instanceof(Error).safeParse(signal?.reason).data;
  if (err && isStreamAbort(err)) {
    return err.reason;
  }
  if (err instanceof DOMException && err.name === "TimeoutError") {
    return "signal_timeout";
  }
  return null;
}

export interface ToolCallBufferOptions {
  /** Provider label for logs and evidence ("openrouter", "nano-gpt"). */
  readonly provider: string;
  /** Requested model, available even when the stream fails before metadata. */
  readonly providerModel?: string;
  /** A bare EOF is incomplete. With "finish-or-done", a lone [DONE] is valid. */
  readonly requiresTerminalEvent?: boolean | "finish-or-done";
  /** Serving host from a provider-specific response header. */
  readonly responseHost?: string;
  readonly providerRequestId?: string;
  /** Expose the active response's receipt id to the SDK metadata extractor. */
  readonly exposeReceiptId?: boolean;
  readonly providerEdgeId?: string;
  readonly providerResponseDate?: string | null;
  readonly onStreamOutcome?: (outcome: StreamOutcome) => void;
  /** Read the serving host of a replacement response independently. */
  readonly readResponseHost?: (response: Response) => string | undefined;
  readonly logger: EndpointLogger;
  /** The request as sent: calls left in the text run for the tools it offers. */
  readonly requestBody?: BodyInit | null;
  /** The caller can abort a request regardless of whether it can be re-sent. */
  readonly callerSignal?: AbortSignal | null;
  /**
   * Re-send the same request once after a malformed-tool-call error part.
   * Absent = no retry. `replaceVisible` = the consumer understands the
   * replace marker (chat loop); without it a retry only happens while no
   * answer text was forwarded. Plain reasoning may stay: the new attempt
   * goes on after it.
   */
  readonly retry?: {
    /** `failedHost`: the upstream host that served the failed attempt, if known. */
    readonly resend: (failedHost: string | null) => Promise<Response>;
    readonly replaceVisible: boolean;
    /**
     * The re-send ended in a broken tool call as well and no other route is
     * left: the request once more, with the model told that its call did not
     * run. An unreadable call that reaches us gets the same answer as a tool
     * result; this one the provider kept, so the turn was lost (prod
     * 2026-12-27, yz7ImLxae7-i-xiD: 2 of 16 on GLM 5.4 Uncensored Promo).
     */
    readonly resendWithBrokenCallNote?: () => Promise<Response>;
    /** Never replay a body read failure after receiving any response bytes. */
    readonly bodyReadBeforeFirstByteOnly?: boolean;
    /** The caller's signal: an aborted request is never re-sent. */
    readonly signal?: AbortSignal | null;
    /**
     * `resend(failedHost)` routes past that host (OpenRouter with fallbacks).
     * Only then is a host-specific context overflow worth one re-send.
     */
    readonly routesPastHost?: boolean;
  };
  /**
   * The upstream stalled: an in-band interrupted/stalled error part, a body
   * the upstream terminated without any abort on our side, or EOF before the
   * terminal event. Fires once per failed attempt (route-stall-breaker.ts).
   */
  readonly onUpstreamStall?: (evidence: RouteStallEvidence) => void;
  /** This route itself completed the answer, `elapsedMs` after the request. */
  readonly onRouteAnswer?: (elapsedMs: number) => void;
  /**
   * The provider reported our account balance cannot cover this request
   * inside an HTTP 200 SSE error part (Gab AI low-balance refusal). The
   * provider wrapper opens an account hold and fires the ops balance alert.
   */
  readonly onLowBalance?: (detail: {
    readonly neededCredits: number;
    readonly availableCredits: number;
    readonly providerRequestId: string | null;
    readonly errorMessage: string;
  }) => void;
  /**
   * The model's next route (prod 2026-12-11, OpenUncensored GLM 5.3: streams
   * dropped mid-reasoning left bubbles with reasoning and no answer). When
   * the upstream drops the stream (interrupted part, terminated body, EOF
   * before the terminal event) while no answer text and no tool call has
   * gone out, the request goes ONCE to this route instead of being re-sent
   * to the route that dropped it. The new body is read like a resend.
   */
  readonly failover?: {
    /** "<apiProvider>:<providerModel>" of the next route, for logs. */
    readonly route: string;
    /** Too dear for a first try: the same host is asked before it. */
    readonly sameHostFirst?: boolean;
    readonly start: () => Promise<Response>;
  };
  /**
   * The request's last message is a tool result: this response is the step
   * that answers it. A clean `stop` with no answer text and no tool call is
   * then an empty answer, failed over like an empty response (prod
   * 2026-12-15: GPT-6.1 Terra and Gemini 4 Argon ended turns on an empty
   * final step after tool calls; the user saw only the earlier step's text).
   */
  readonly answersToolResults?: boolean;
  /**
   * That empty answer is being replaced by the next route: the person got
   * nothing from this request, so the route's own billing must leave it out.
   */
  readonly onUnansweredAttempt?: (providerRequestId: string | null) => void;
  /**
   * The request only follows up on silent renames after the written answer
   * ({@link requestOwesNoAnswer}): a clean `stop` without text and without a
   * tool call is the complete answer, so the outcome counts as recovered.
   */
  readonly owesNoAnswer?: boolean;
}

const lastMessageRoleSchema = z.object({
  messages: z.array(
    z.looseObject({
      role: z.string(),
      content: z
        .union([
          z.string(),
          z.array(z.looseObject({ text: z.string().optional() })),
        ])
        .nullish(),
      tool_calls: z
        .array(
          z.looseObject({
            function: z.looseObject({
              name: z.string(),
              arguments: z.string().optional(),
            }),
          }),
        )
        .nullish(),
    }),
  ),
});

const wrappedToolNameSchema = z.looseObject({ toolName: z.string() });

/** The execute-tool envelope's target tool, read from the wire arguments. */
function wrappedToolName(args: string | undefined): string | undefined {
  if (args === undefined) {
    return undefined;
  }
  try {
    return wrappedToolNameSchema.safeParse(JSON.parse(args)).data?.toolName;
  } catch {
    return undefined;
  }
}

type WireMessage = z.infer<typeof lastMessageRoleSchema>["messages"][number];

function wireMessages(body: BodyInit | null | undefined): WireMessage[] {
  if (typeof body !== "string") {
    return [];
  }
  try {
    return (
      lastMessageRoleSchema.safeParse(JSON.parse(body)).data?.messages ?? []
    );
  } catch {
    return [];
  }
}

function wireAnswerText(message: WireMessage): string {
  const content = message.content;
  return (
    typeof content === "string"
      ? content
      : (content ?? []).map((part) => part.text ?? "").join("")
  ).trim();
}

/**
 * The wire twin of `promptOwesNoAnswer` (loop/helpers.ts): the body's last
 * message is a tool result, and walking back to the user's message the
 * nearest assistant message with text called nothing but the silent
 * rename-thread, with no other tool call after it. A clean close without text
 * is then the model's legitimate answer. Prod 2026-12-18 14:00
 * (w7mYmQaSJtnKOTll + AhlhmdWJJ-r3cgVn, GPT-6.1 Terra): the answer step was
 * followed by a textless rename step; only the last assistant message was
 * read, so the request counted as owing an answer, and the AI/ML API
 * replacement's correct empty close was logged as recovered: false.
 */
function wireOwesNoAnswer(messages: WireMessage[]): boolean {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (!message || message.role === "user" || message.role === "system") {
      return false;
    }
    if (message.role !== "assistant") {
      continue;
    }
    const calls = message.tool_calls ?? [];
    // A tool result always follows a tool call; text without one is no
    // rename follow-up.
    if (calls.length === 0) {
      return false;
    }
    const onlyRenames = calls.every((call) =>
      isAnswerHousekeepingCall(
        call.function.name,
        wrappedToolName(call.function.arguments),
      ),
    );
    if (!onlyRenames) {
      return false;
    }
    if (wireAnswerText(message) !== "") {
      return true;
    }
  }
  return false;
}

/** Both response flags come from the same chat-completions body. */
export function classifyRequestAnswer(body: BodyInit | null | undefined): {
  answersToolResults: boolean;
  owesNoAnswer: boolean;
} {
  const messages = wireMessages(body);
  const followsToolResults = messages.at(-1)?.role === "tool";
  const owesNoAnswer = followsToolResults && wireOwesNoAnswer(messages);
  return {
    answersToolResults: followsToolResults && !owesNoAnswer,
    owesNoAnswer,
  };
}

export function requestOwesNoAnswer(
  body: BodyInit | null | undefined,
): boolean {
  return classifyRequestAnswer(body).owesNoAnswer;
}

export function requestAnswersToolResults(
  body: BodyInit | null | undefined,
): boolean {
  return classifyRequestAnswer(body).answersToolResults;
}

function nonEmpty(text: string | null | undefined): boolean {
  return typeof text === "string" && text !== "";
}

/**
 * Wrap an SSE chat-completion body: hold tool-call deltas until the finish
 * chunk, emit each call once with repaired arguments. See the file header.
 */
export function bufferToolCallDeltas(
  body: ReadableStream<Uint8Array>,
  opts: ToolCallBufferOptions,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const malformedInputs =
    opts.provider === "OpenRouter"
      ? openRouterMalformedInputs.getStore()
      : undefined;
  const cancellation = new AbortController();
  const callerSignal = opts.callerSignal ?? opts.retry?.signal ?? undefined;
  const { signal } = cancellation;
  const events = transformEvents(
    body,
    opts,
    malformedInputs,
    signal,
    callerSignal,
  );
  let started = false;
  return new ReadableStream<Uint8Array>({
    async pull(controller): Promise<void> {
      started = true;
      const next = await events.next();
      if (signal.aborted) {
        return;
      }
      if (next.done) {
        controller.close();
        return;
      }
      controller.enqueue(encoder.encode(next.value));
    },
    async cancel(reason): Promise<void> {
      // Async-generator return is queued behind a pending next(). Cancel the
      // active body read first so a quiet provider cannot block both calls.
      cancellation.abort(reason);
      if (started) {
        await events.return(undefined);
      } else {
        const callerAborted = callerSignal?.aborted === true;
        opts.onStreamOutcome?.({
          recovered: false,
          attempt: 1,
          terminal: { kind: "cancelled" },
          providerRequestId: opts.providerRequestId ?? null,
          providerEdgeId: opts.providerEdgeId ?? null,
          servingHost: opts.responseHost ?? null,
          finishBoundary: null,
          parsedEvents: 0,
          bodyBytes: 0,
          answerChars: 0,
          reasoningChars: 0,
          usageEvents: 0,
          cancelled: true,
          cancelSource: callerAborted ? "caller-abort" : "consumer-cancel",
          abortReason: callerAborted ? readAbortReason(callerSignal) : null,
        });
        await body.cancel(reason);
      }
    },
  });
}

function newReadProgress(attempt: number): {
  attempt: number;
  failure?: StreamFailure;
  lastEventAt: number | null;
  lastOutputAt: number | null;
  bodyBytes: number;
  parsedEvents: number;
  sawDoneMarker: boolean;
  finishBoundary: ReturnType<typeof finishBoundary> | null;
  answerChars: number;
  reasoningChars: number;
  toolInputEvents: number;
  usageEvents: number;
  reportedUsage?: StreamOutcome["reportedUsage"];
} {
  return {
    attempt,
    lastEventAt: null,
    lastOutputAt: null,
    bodyBytes: 0,
    parsedEvents: 0,
    sawDoneMarker: false,
    finishBoundary: null,
    answerChars: 0,
    reasoningChars: 0,
    toolInputEvents: 0,
    usageEvents: 0,
  };
}

async function* transformEvents(
  first: ReadableStream<Uint8Array>,
  opts: ToolCallBufferOptions,
  malformedInputs: Map<string, string> | undefined,
  signal: AbortSignal,
  callerSignal: AbortSignal | undefined,
): AsyncGenerator<string> {
  let pending = new Map<number, PendingCall>();
  let lastIndex: number | null = null;
  let host: string | null = null;
  let responseHost = opts.responseHost;
  let providerRequestId = opts.providerRequestId;
  let providerEdgeId = opts.providerEdgeId;
  let providerResponseDate = opts.providerResponseDate;
  let firstFailure:
    | {
        kind: string;
        host: string | null;
        elapsedMs: number;
        providerRequestId?: string;
      }
    | undefined;
  let firstBodyReadFailure:
    | (ReturnType<typeof describeProviderTransportError> & {
        providerEdgeId: string | null;
      })
    | undefined;
  let model = opts.providerModel ?? null;
  let template: Chunk | null = null;
  let visibleForwarded = false;
  /** Answer text (not reasoning) went to the consumer. */
  let answerForwarded = false;
  // `reasoning_details` can be signed: an API client sends the block back as
  // it came, so two attempts must never end up in one.
  let signableReasoningForwarded = false;
  /** A complete tool call went to the consumer. */
  let toolCallsForwarded = false;
  let failedOver = false;
  let retried = false;
  let brokenCallNoteSent = false;
  let reportedError = false;
  let heldGabLine: string | null = null;
  let responseCompleted = false;
  const replacementOutcomes: ((
    recovered: boolean,
    endedBy?: string,
  ) => void)[] = [];
  let openedAt = performance.now();
  let readProgress = newReadProgress(1);
  // Native tool-call markup in this attempt's text/reasoning (evidence only).
  let textMarkers = newTextArgMarkers();
  let textMarkerTail = "";
  const countBytes = (bytes: number): void => {
    readProgress.bodyBytes += bytes;
  };
  let activeBody = first;
  let requiresTerminalEvent = opts.requiresTerminalEvent ?? false;
  const tools = offeredTools(opts.requestBody);
  const readEvents = (
    body: ReadableStream<Uint8Array>,
  ): AsyncGenerator<string> =>
    readMarkupToolCalls(
      readSseEvents(body, signal, countBytes),
      tools,
      opts.logger,
    );
  let source = readEvents(activeBody);

  function resetReplacedOutput(): void {
    // All subsequent deltas and synthesized tool chunks belong to the new
    // response. The replacement marker already discarded old visible output.
    template = null;
    visibleForwarded = false;
    answerForwarded = false;
    signableReasoningForwarded = false;
    heldGabLine = null;
  }

  /** Output of this attempt that the consumer can neither keep nor take back. */
  function outputBlocksReplacement(): boolean {
    return (
      opts.retry?.replaceVisible !== true &&
      (answerForwarded || signableReasoningForwarded)
    );
  }

  function* exposeActiveReceipt(): Generator<string> {
    if (opts.exposeReceiptId) {
      // Announce the attempt before any text, usage or buffered tool output.
      yield sseData({
        choices: [],
        nano_gpt_receipt_id: providerRequestId ?? null,
      });
    }
  }

  function reportFailure(
    message: string,
    evidence: Record<string, LoggerMetadata>,
    mayRecover: boolean,
  ): void {
    const failedProgress = readProgress;
    const failedTerminal = failedProgress.failure;
    const failedAfterRequestId = firstFailure?.providerRequestId ?? null;
    const failedEdgeId = providerEdgeId ?? null;
    const report = (recovered: boolean, endedBy?: string): void => {
      if (!recovered && typeof evidence["providerRequestId"] === "string") {
        // This row is the request's error row: the turn's empty-answer line
        // for the same request is info (finalize.ts).
        markProviderRequestFailureLogged(evidence["providerRequestId"]);
      }
      const replacement =
        readProgress === failedProgress ? null : streamOutcome(recovered);
      opts.logger.error(message, {
        ...evidence,
        providerAttempt: failedProgress.attempt,
        ...(failedTerminal && { terminal: failedTerminal }),
        recovered,
        // A group can contain a recovered request and a terminal failure from
        // another model. Preserve each attempt's recovery decision and receipt.
        occurrenceEvidence: {
          model: evidence["model"],
          host: evidence["responseHost"] ?? evidence["host"],
          providerRequestId: evidence["providerRequestId"],
          providerEdgeId: failedEdgeId,
          providerAttempt: failedProgress.attempt,
          attemptElapsedMs: evidence["attemptElapsedMs"],
          previousRequestId: failedAfterRequestId,
          answerChars: failedProgress.answerChars,
          reasoningChars: failedProgress.reasoningChars,
          toolInputEvents: failedProgress.toolInputEvents,
          upstreamFailureKind: evidence["upstreamFailureKind"],
          terminal: failedTerminal?.kind,
          retrying: evidence["retrying"],
          retryBlockedBy: evidence["retryBlockedBy"],
          retriedWithBrokenCallNote: evidence["retriedWithBrokenCallNote"],
          failingOver: evidence["failingOver"],
          failoverBlockedBy: evidence["failoverBlockedBy"],
          replacementRequestId: replacement?.providerRequestId ?? null,
          replacementElapsedMs: replacement?.elapsedMs ?? null,
          replacementAnswerChars: replacement?.answerChars ?? null,
          replacementFinish: replacement?.finishBoundary ?? null,
          replacementTerminal: replacement?.terminal.kind ?? null,
          recovered,
        },
        ...(replacement && {
          // Keep the replacement's terminal cause when the recovery fails.
          replacementReceipt: {
            ...replacement,
            ...(endedBy !== undefined && { endedBy }),
          },
        }),
      });
    };
    if (mayRecover) {
      replacementOutcomes.push(report);
    } else {
      for (const record of replacementOutcomes.splice(0)) {
        record(false, message);
      }
      report(false);
    }
  }

  /** A clean empty close of a request that owed no answer (opts.owesNoAnswer). */
  function closedWithNothingOwed(): boolean {
    return (
      opts.owesNoAnswer === true &&
      readProgress.finishBoundary === "stop" &&
      readProgress.answerChars === 0 &&
      readProgress.toolInputEvents === 0 &&
      !toolCallsForwarded
    );
  }

  function streamOutcome(recovered: boolean): StreamOutcome {
    const callerAborted = callerSignal?.aborted === true;
    const consumerCancelled = !responseCompleted && signal.aborted;
    const cancelled = callerAborted || consumerCancelled;
    return {
      recovered,
      attempt: readProgress.attempt,
      terminal: readProgress.failure ?? {
        kind: cancelled
          ? "cancelled"
          : responseCompleted &&
              (readProgress.finishBoundary !== null ||
                readProgress.sawDoneMarker)
            ? "completed"
            : "incomplete",
      },
      ...(recovered && closedWithNothingOwed() && { nothingOwed: true }),
      providerRequestId: providerRequestId ?? null,
      providerEdgeId: providerEdgeId ?? null,
      servingHost: responseHost ?? host,
      finishBoundary: readProgress.finishBoundary,
      elapsedMs: Math.round(performance.now() - openedAt),
      toolInputEvents: readProgress.toolInputEvents,
      parsedEvents: readProgress.parsedEvents,
      bodyBytes: readProgress.bodyBytes,
      answerChars: readProgress.answerChars,
      reasoningChars: readProgress.reasoningChars,
      usageEvents: readProgress.usageEvents,
      reportedUsage: readProgress.reportedUsage,
      cancelled,
      cancelSource: callerAborted
        ? "caller-abort"
        : consumerCancelled
          ? "consumer-cancel"
          : null,
      abortReason: callerAborted ? readAbortReason(callerSignal) : null,
    };
  }

  function reportRetryOpenFailure(
    response: Response | Error,
    startedAt: number,
  ): void {
    const httpResponse = response instanceof Response ? response : null;
    const retryRequestId = httpResponse
      ? (readResponseRequestId(httpResponse) ?? null)
      : null;
    const refusal = httpResponse
      ? readProviderFailureDetail(httpResponse.headers)
      : undefined;
    const retryEvidence = {
      retryStatus: httpResponse?.status ?? null,
      retryAfterMs: httpResponse
        ? parseRetryAfterMs(httpResponse.headers)
        : null,
      retryUpstreamStatus: refusal?.upstreamStatus ?? null,
      retryUpstreamCode: refusal?.code ?? null,
      retryUpstreamType: refusal?.type ?? null,
      retryOpenMs: Math.round(performance.now() - startedAt),
    };
    opts.logger.error(`[${opts.provider}] Mid-stream retry could not start`, {
      model,
      status: httpResponse?.status ?? null,
      error: response instanceof Error ? response.message : null,
      firstFailure,
      recovered: false,
      occurrenceEvidence: {
        model,
        firstRequestId:
          firstFailure?.providerRequestId?.match(
            /^[a-z0-9._:-]{1,120}$/i,
          )?.[0] ?? null,
        retryRequestId:
          retryRequestId?.match(/^[a-z0-9._:-]{1,120}$/i)?.[0] ?? null,
        ...retryEvidence,
      },
      streamFailureEvidence: {
        ...retryEvidence,
        retryRequestId,
        retryEdgeId: httpResponse ? readResponseEdgeId(httpResponse) : null,
        retryResponseHasBody: Boolean(httpResponse?.body),
        ...(response instanceof Error &&
          describeProviderTransportError(response)),
      },
    });
  }

  function noRetryReason(): string | null {
    if (!opts.retry) {
      return "no-retry-transport";
    }
    if (callerSignal?.aborted || signal.aborted) {
      return "request-aborted";
    }
    if (toolCallsForwarded) {
      return "tool-call-forwarded";
    }
    if (readProgress.finishBoundary !== null) {
      return "terminal-event-forwarded";
    }
    if (reportedError) {
      return "error-event-forwarded";
    }
    if (retried) {
      return "attempt-already-retried";
    }
    // One replacement per answer: what follows is billed to the next route.
    if (failedOver) {
      return "already-failed-over";
    }
    return outputBlocksReplacement() ? "cannot-replace-forwarded-output" : null;
  }

  function bodyRetryBlockedBy(): string | null {
    return (
      noRetryReason() ??
      (opts.retry?.bodyReadBeforeFirstByteOnly && readProgress.bodyBytes > 0
        ? "response-bytes-received"
        : null)
    );
  }

  /**
   * The rule for a broken attempt: the model's next host takes it, and only
   * without one the same host is asked again. A next host that is too dear at
   * the shown price comes after the same host. Shown text is no obstacle when
   * the consumer can take it back (`retry.replaceVisible`).
   */
  const failoverBlockedBy = (canAskSameHost = false): string | null =>
    !opts.failover
      ? "no-failover-route"
      : failedOver
        ? "already-failed-over"
        : callerSignal?.aborted || signal.aborted
          ? "request-aborted"
          : canAskSameHost && opts.failover.sameHostFirst
            ? "same-host-first"
            : answerForwarded && opts.retry?.replaceVisible !== true
              ? "answer-text-forwarded"
              : toolCallsForwarded
                ? "tool-call-forwarded"
                : reportedError
                  ? "error-event-forwarded"
                  : readProgress.finishBoundary !== null
                    ? "terminal-event-forwarded"
                    : null;

  /**
   * Send the request to the next route and read its body from here on.
   * "unavailable": it could not start (logged); the caller keeps the
   * behaviour it had without a failover route.
   */
  async function* failOver(
    kind:
      | "interrupted"
      | "body-terminated"
      | "eof-before-finish"
      | "malformed-tool-call"
      | "upstream-timeout"
      | "billing-uncertain"
      | "busy"
      | "empty-after-retries"
      | "empty-final-step",
    failedAt: number,
    /** The failed attempt's billing receipt (usage / pricing), if it sent one. */
    receipt?: Chunk,
  ): AsyncGenerator<string, "started" | "aborted" | "unavailable"> {
    const failover = opts.failover;
    if (!failover) {
      return "unavailable";
    }
    failedOver = true;
    const droppedRoute = responseHost ?? host ?? opts.provider;
    const attemptElapsedMs = Math.round(failedAt - openedAt);
    // The failed attempt's error is recorded once the replacement ends.
    opts.logger.info(
      kind === "malformed-tool-call"
        ? firstFailure?.kind === "busy"
          ? `[${opts.provider}] Failing over to the next route after a busy attempt and a malformed tool call`
          : firstFailure?.kind === "malformed-tool-call"
            ? `[${opts.provider}] Upstream reported a malformed tool call on both attempts: failing over to the next route`
            : `[${opts.provider}] Failing over after a malformed tool call before forwarding a tool call`
        : kind === "empty-after-retries"
          ? `[${opts.provider}] Upstream returned an empty response after its retries: failing over to the next route`
          : kind === "empty-final-step"
            ? `[${opts.provider}] Final step after tool results returned no answer: failing over to the next route`
            : kind === "busy"
              ? `[${opts.provider}] Upstream reported busy: failing over to the next route`
              : kind === "upstream-timeout"
                ? `[${opts.provider}] Upstream timed out: failing over to the next route`
                : kind === "billing-uncertain"
                  ? `[${opts.provider}] Upstream closed the request without settling it: failing over to the next route`
                  : `[${opts.provider}] Stream dropped: failing over to the next route`,
      {
        model,
        stallKind: kind,
        droppedRoute,
        failoverRoute: failover.route,
        attemptElapsedMs,
        providerRequestId,
        providerEdgeId,
        reasoningForwarded: visibleForwarded,
        answerForwarded,
        heldToolCalls: pending.size,
        streamFailureEvidence: {
          bodyBytes: readProgress.bodyBytes,
          parsedEvents: readProgress.parsedEvents,
          reasoningChars: readProgress.reasoningChars,
          usageEvents: readProgress.usageEvents,
          lastEventAgeMs:
            readProgress.lastEventAt === null
              ? null
              : Math.round(failedAt - readProgress.lastEventAt),
        },
      },
    );
    const failoverStartedAt = performance.now();
    const response = await failover.start().catch((error: Error) => error);
    if (signal.aborted) {
      if (response instanceof Response) {
        void response.body?.cancel(signal.reason).catch(() => undefined);
      }
      return "aborted";
    }
    if (!(response instanceof Response) || !response.ok || !response.body) {
      const httpResponse = response instanceof Response ? response : null;
      const evidence = {
        model,
        stallKind: kind,
        droppedRoute,
        failoverRoute: failover.route,
        attemptElapsedMs,
        status: httpResponse?.status ?? null,
        error: response instanceof Response ? null : response.message,
        recovered: false,
        streamFailureEvidence: {
          failoverOpenMs: Math.round(performance.now() - failoverStartedAt),
          failoverRequestId: httpResponse
            ? (readResponseRequestId(httpResponse) ?? null)
            : null,
          failoverEdgeId: httpResponse
            ? readResponseEdgeId(httpResponse)
            : null,
          failoverResponseHasBody: Boolean(httpResponse?.body),
          ...(response instanceof Error &&
            describeProviderTransportError(response)),
        },
      };
      if (httpResponse?.headers.has(PROVIDER_FAILURE_LOGGED_HEADER)) {
        opts.logger.info(
          `[${opts.provider}] Alternate provider recorded failed failover start`,
          evidence,
        );
      } else {
        opts.logger.error(
          `[${opts.provider}] Route failover could not start`,
          evidence,
        );
      }
      if (response instanceof Response) {
        void response.body?.cancel().catch(() => undefined);
      }
      return "unavailable";
    }
    firstFailure = {
      kind: `route-failover:${kind}`,
      host: droppedRoute,
      elapsedMs: attemptElapsedMs,
      providerRequestId,
    };
    // The next route's body replaces this one; nothing is re-sent to the
    // route that dropped the stream after this.
    retried = true;
    if (pending.size > 0) {
      yield* preview(null);
    }
    pending = new Map();
    lastIndex = null;
    await source.return(undefined);
    responseHost = failover.route;
    // OpenUncensored can send [DONE] when its router closes without a
    // model finish. Keep that guard when NanoGPT switches to it mid-stream.
    if (failover.route.startsWith("openuncensored:")) {
      requiresTerminalEvent = true;
    }
    providerRequestId = readResponseRequestId(response);
    providerEdgeId = readResponseEdgeId(response);
    providerResponseDate = readProviderResponseDate(response.headers);
    host = null;
    activeBody = response.body;
    source = readEvents(activeBody);
    openedAt = performance.now();
    readProgress = newReadProgress(readProgress.attempt + 1);
    textMarkers = newTextArgMarkers();
    textMarkerTail = "";
    if (visibleForwarded && opts.retry?.replaceVisible) {
      yield sseData({
        choices: [],
        [ATTEMPT_REPLACED_MARKER_KEY]: {
          rule: ROUTE_FAILOVER_RULE,
          host: droppedRoute,
        },
      });
    }
    resetReplacedOutput();
    if (receipt) {
      // What the dropped route charged for its attempt stays its own charge.
      yield sseData({ ...receipt, error: undefined, choices: [] });
    }
    // Publish the serving route before replacement output. The SDK model
    // and response headers still name the first route.
    yield sseData({ choices: [], nano_gpt_route_failover: failover.route });
    return "started";
  }

  async function* acceptResentBody(
    response: Response,
    body: ReadableStream<Uint8Array>,
    rule: string,
  ): AsyncGenerator<string> {
    await source.return(undefined);
    if (pending.size > 0) {
      yield* preview(null);
    }
    pending = new Map();
    lastIndex = null;
    responseHost = opts.readResponseHost?.(response);
    providerRequestId = readResponseRequestId(response);
    providerEdgeId = readResponseEdgeId(response);
    providerResponseDate = readProviderResponseDate(response.headers);
    host = null;
    activeBody = body;
    source = readEvents(activeBody);
    openedAt = performance.now();
    readProgress = newReadProgress(readProgress.attempt + 1);
    textMarkers = newTextArgMarkers();
    textMarkerTail = "";
    if (visibleForwarded && opts.retry?.replaceVisible) {
      yield sseData({
        choices: [],
        [ATTEMPT_REPLACED_MARKER_KEY]: {
          rule,
          host: firstFailure?.host ?? opts.provider,
        },
      });
    }
    resetReplacedOutput();
    yield* exposeActiveReceipt();
  }

  function absorb(delta: ToolCallDelta): PendingCall {
    const index =
      typeof delta.index === "number" ? delta.index : (lastIndex ?? 0);
    lastIndex = index;
    const current = pending.get(index) ?? {
      index,
      id: null,
      name: null,
      arguments: "",
      deltaCount: 0,
      deltaShapes: [],
      firstParsableChars: null,
      extra: {},
    };
    if (current.deltaShapes.length < MAX_DELTA_SHAPES) {
      current.deltaShapes.push({
        chars: delta.function?.arguments?.length ?? 0,
        named: nonEmpty(delta.function?.name),
        withId: nonEmpty(delta.id),
        index: typeof delta.index === "number" ? delta.index : null,
        keys: sentKeys(delta),
        functionKeys: delta.function ? sentKeys(delta.function) : [],
      });
    }
    if (current.deltaCount === 0) {
      for (const [key, value] of Object.entries(delta)) {
        if (!["index", "id", "type", "function"].includes(key)) {
          const json = z.json().safeParse(value);
          if (json.success) {
            current.extra[key] = json.data;
          }
        }
      }
    }
    current.deltaCount += 1;
    current.id ??= nonEmpty(delta.id) ? (delta.id ?? null) : null;
    const name = delta.function?.name;
    if (nonEmpty(name) && name && name !== current.name) {
      current.name =
        current.name && !name.startsWith(current.name)
          ? current.name + name
          : name;
    }
    current.arguments += delta.function?.arguments ?? "";
    if (
      current.firstParsableChars === null &&
      current.arguments.trimEnd().endsWith("}") &&
      parsesAsJson(current.arguments)
    ) {
      current.firstParsableChars = current.arguments.length;
    }
    pending.set(index, current);
    return current;
  }

  // Raw parts give chat a preview without feeding incomplete calls to the SDK.
  function* preview(call: PendingCall | null): Generator<string> {
    if (opts.retry?.replaceVisible) {
      yield sseData({
        choices: [],
        [TOOL_INPUT_PREVIEW_KEY]: call && {
          index: call.index,
          id: call.id,
          name: call.name,
        },
      });
    }
  }

  function* flush(
    streamBoundary: NonNullable<ToolCallWireEvidence["streamBoundary"]>,
  ): Generator<string> {
    if (pending.size === 0) {
      return;
    }
    const calls = [...pending.values()].toSorted((a, b) => a.index - b.index);
    pending = new Map();
    lastIndex = null;
    const toolCalls: Array<{
      [key: string]: JSONValue;
    }> = [];
    for (const call of calls) {
      if (!call.name) {
        call.name = providerToolErrorName.missingName;
        // The rejected attempt needs a result, but there is no function that
        // could accept its arguments. Keep only the structural evidence.
        opts.logger.warn(
          `[${opts.provider}] Streamed tool call arrived without a function name`,
          {
            model,
            providerRequestId,
            streamBoundary,
            deltaShapes: call.deltaShapes,
            finalChars: call.arguments.length,
          },
        );
        if (!call.id) {
          call.id = `call_${crypto.randomUUID()}`;
        }
        yield* preview(call);
        toolCalls.push({
          index: toolCalls.length,
          id: call.id,
          type: "function",
          function: { name: call.name, arguments: "{}" },
        });
        continue;
      }
      const { text, repair } = repairToolArguments(call.arguments);
      const evidence: ToolCallWireEvidence = {
        provider: opts.provider,
        host: responseHost ?? host,
        deltaCount: call.deltaCount,
        firstParsableChars: call.firstParsableChars,
        finalChars: call.arguments.length,
        repair,
        providerRequestId,
        deltaShapes: call.deltaShapes,
        argumentKeyPaths: argumentKeyPaths(text),
        textArgMarkers: {
          ...textMarkers,
          keyNames: [...textMarkers.keyNames],
        },
        ...(repair === "unparsable" && {
          streamBoundary,
          jsonFailure: describeJsonFailure(text, call.firstParsableChars),
          streamFailureEvidence: {
            attempt: retried ? 2 : 1,
            selectedToolIndex: call.index,
            pendingToolCalls: calls.length,
            parsedEvents: readProgress.parsedEvents,
            usageEvents: readProgress.usageEvents,
            visibleForwarded,
          },
        }),
      };
      if (call.id) {
        rememberToolCallWireEvidence(call.id, evidence);
      }
      if (
        repair === "premature-close" ||
        repair === "repeated-object" ||
        repair === "surplus-close" ||
        repair === "trailing-comma"
      ) {
        opts.logger.warn(
          `[${opts.provider}] Repaired streamed tool-call arguments`,
          {
            ...evidence,
            model,
            toolName: call.name,
          },
        );
      } else if (
        repair === "none" &&
        call.firstParsableChars !== null &&
        call.firstParsableChars < call.arguments.trimEnd().length
      ) {
        opts.logger.info(
          `[${opts.provider}] Tool-call arguments parsed before the call finished streaming`,
          { ...evidence, model, toolName: call.name },
        );
      } else if (repair === "unparsable") {
        // The SDK answers the call with its JSON parse error. With an id, the
        // chat loop joins this evidence to the call and reports it once:
        // as an outcome if the model's next request carried that error,
        // otherwise as "[AI Stream] Invalid model tool arguments"
        // (validation-failure.ts).
        const message = `[${opts.provider}] Streamed tool-call arguments are not valid JSON`;
        const details = {
          ...evidence,
          model,
          toolName: call.name,
          providerEdgeId,
        };
        if (call.id) {
          opts.logger.info(message, details);
        } else {
          opts.logger.warn(message, details);
        }
      }
      let args = text;
      if (repair === "unparsable" && malformedInputs) {
        args = JSON.stringify(crypto.randomUUID());
        malformedInputs.set(args, text);
      }
      if (!call.id) {
        call.id = `call_${crypto.randomUUID()}`;
        yield* preview(call);
      }
      toolCalls.push({
        ...call.extra,
        index: toolCalls.length,
        id: call.id,
        type: "function",
        function: { name: call.name, arguments: args },
      });
    }
    if (toolCalls.length === 0) {
      return;
    }
    toolCallsForwarded = true;
    // Only fields the upstream sent: provider schemas reject nulls here.
    yield sseData({
      ...(template?.id ? { id: template.id } : {}),
      object: template?.object ?? "chat.completion.chunk",
      ...(typeof template?.created === "number"
        ? { created: template.created }
        : {}),
      ...(template?.model ? { model: template.model } : {}),
      ...(host ? { provider: host } : {}),
      choices: [
        {
          index: 0,
          delta: { role: "assistant", tool_calls: toolCalls },
          finish_reason: null,
        },
      ],
    });
  }

  try {
    yield* exposeActiveReceipt();
    while (true) {
      const next = await source.next().catch((error: Error) => error);
      if (signal.aborted) {
        return;
      }
      if (next instanceof Error) {
        // The upstream closed the socket mid-body ("terminated", "other side
        // closed": prod 2026-11-26/27 NanoGPT GLM 5.3, the turn failed with
        // "Failed to process successful response"). Re-send once.
        const retry = opts.retry;
        const upstreamAborted = callerSignal?.aborted ?? false;
        const reason = z.instanceof(Error).safeParse(callerSignal?.reason).data;
        const abort =
          reason instanceof Error && isStreamAbort(reason) ? reason : null;
        const abortReason =
          abort?.reason ??
          (reason instanceof DOMException && reason.name === "TimeoutError"
            ? "signal_timeout"
            : null);
        const failedAt = performance.now();
        const bodyReadCause = describeProviderTransportError(next);
        const retryBlockedBy = bodyRetryBlockedBy();
        const canRetry =
          retry !== undefined &&
          retryBlockedBy === null &&
          next.name !== "AbortError";
        const userCancelled =
          upstreamAborted &&
          next.name === "AbortError" &&
          abortReason === AbortReason.USER_CANCELLED;
        // A new run in the same thread replaced this one (the user sent
        // again while it streamed): a deliberate stop like a cancel.
        const replaced =
          upstreamAborted &&
          next.name === "AbortError" &&
          abortReason === AbortReason.SUPERSEDED;
        const clientDisconnected =
          upstreamAborted &&
          next.name === "AbortError" &&
          abortReason === AbortReason.CLIENT_DISCONNECTED &&
          abort?.cancelSource === "request-signal";
        // The tool call that made this request was stopped through its
        // control channel (the user's per-call Stop, or a remote caller):
        // the read ends with that reason itself. Prod 2026-12-18 03:48
        // (OH2iRakSWveyWugG): OpenRouter Kimi K3 read ended "tool_cancelled"
        // and was reported as an upstream body-read failure.
        const toolCancelled =
          upstreamAborted &&
          isToolCallCancelled(next, callerSignal ?? undefined);
        const upstreamFailure =
          !upstreamAborted && !signal.aborted && next.name !== "AbortError";
        if (upstreamFailure) {
          readProgress.failure ??= {
            kind: "body-error",
            errorName: next.name,
            ...bodyReadCause,
          };
        }
        // After a failover the body is the next route's: its own provider
        // wrapper records its stalls, never this route.
        if (upstreamFailure && !failedOver) {
          opts.onUpstreamStall?.({
            kind: "body-terminated",
            providerRequestId: providerRequestId ?? null,
            attemptElapsedMs: Math.round(failedAt - openedAt),
            lastEventAgeMs:
              readProgress.lastEventAt === null
                ? null
                : Math.round(failedAt - readProgress.lastEventAt),
          });
        }
        const failoverBlocked = upstreamFailure
          ? failoverBlockedBy(canRetry)
          : null;
        const canFailOver = upstreamFailure && failoverBlocked === null;
        // Only a failure nobody on our side caused counts as an upstream
        // event; the snapshot says who else failed on this node meanwhile.
        const concurrentFailures =
          !upstreamAborted && !signal.aborted && next.name !== "AbortError"
            ? recordUpstreamStreamFailure(opts.provider)
            : null;
        const message = userCancelled
          ? `[${opts.provider}] User cancelled upstream response body read`
          : replaced
            ? `[${opts.provider}] Replacement run ended upstream response body read`
            : clientDisconnected
              ? `[${opts.provider}] Client disconnected during upstream response body read`
              : toolCancelled
                ? `[${opts.provider}] Tool call stop ended upstream response body read`
                : `[${opts.provider}] Upstream response body read failed`;
        const evidence = {
          model,
          host,
          errorName: next.name,
          errorMessage: next.message.slice(0, 200),
          visibleForwarded,
          heldToolCalls: pending.size,
          retrying: canRetry,
          alreadyRetried: retried,
          retryBlockedBy,
          failingOver: canFailOver,
          failoverBlockedBy: failoverBlocked,
          attemptElapsedMs: Math.round(failedAt - openedAt),
          responseHost,
          providerRequestId,
          upstreamFailureKind: upstreamFailure ? "body-terminated" : undefined,
          firstFailure,
          streamFailureEvidence: {
            enabled: retry !== undefined,
            upstreamAborted,
            abortReason,
            transportSignalAborted: signal.aborted,
            callerSignalAborted: callerSignal?.aborted ?? null,
            mayReplaceVisible: retry?.replaceVisible ?? false,
            timeout: abort?.detail ? { ...abort.detail } : null,
            cancelSource: abort?.cancelSource ?? null,
            providerEdgeId: providerEdgeId ?? null,
            ...bodyReadCause,
            firstBodyReadFailure,
            concurrentFailures,
            bodyBytes: readProgress.bodyBytes,
            parsedEvents: readProgress.parsedEvents,
            finishBoundary: readProgress.finishBoundary,
            answerChars: readProgress.answerChars,
            reasoningChars: readProgress.reasoningChars,
            usageEvents: readProgress.usageEvents,
            reportedUsage: readProgress.reportedUsage,
            lastEventAgeMs:
              readProgress.lastEventAt === null
                ? null
                : Math.round(failedAt - readProgress.lastEventAt),
            lastOutputAgeMs:
              readProgress.lastOutputAt === null
                ? null
                : Math.round(failedAt - readProgress.lastOutputAt),
          },
        };
        if (upstreamFailure) {
          reportFailure(message, evidence, canFailOver || canRetry);
        } else if (
          userCancelled ||
          replaced ||
          clientDisconnected ||
          toolCancelled
        ) {
          opts.logger.info(message, evidence);
        } else {
          const receipt = evidence.streamFailureEvidence;
          opts.logger.warn(message, {
            ...evidence,
            occurrenceEvidence: {
              model,
              providerRequestId: providerRequestId?.match(
                /^[a-z0-9._:-]{1,128}$/i,
              )?.[0],
              providerEdgeId: providerEdgeId?.match(
                /^[a-z0-9._:-]{1,128}$/i,
              )?.[0],
              errorName: next.name.match(/^[a-z][a-z0-9_.-]{0,63}$/i)?.[0],
              attemptElapsedMs: evidence.attemptElapsedMs,
              hasRetryTransport: receipt.enabled,
              transportSignalAborted: receipt.transportSignalAborted,
              callerSignalAborted: receipt.callerSignalAborted,
              abortReason,
              cancelSource: receipt.cancelSource,
              nativeErrorCode: bodyReadCause.nativeErrorCode,
              nativeCauseCode: bodyReadCause.nativeCauseCode,
              bodyBytes: receipt.bodyBytes,
              parsedEvents: receipt.parsedEvents,
              finishBoundary: receipt.finishBoundary,
              answerChars: receipt.answerChars,
              reasoningChars: receipt.reasoningChars,
            },
          });
        }
        if (canFailOver) {
          const outcome = yield* failOver("body-terminated", failedAt);
          if (outcome === "aborted") {
            return;
          }
          if (outcome === "started") {
            continue;
          }
        }
        if (!canRetry || !retry) {
          // An upstream failure is logged above as this request's error row:
          // the chat loop and the summarizer log their detail at info.
          await Promise.reject(
            upstreamFailure ? markProviderFailureLogged(next) : next,
          );
          return;
        }
        retried = true;
        firstFailure = {
          kind: "body-read",
          host: responseHost ?? host,
          elapsedMs: Math.round(failedAt - openedAt),
          providerRequestId,
        };
        firstBodyReadFailure = {
          providerEdgeId: providerEdgeId ?? null,
          ...bodyReadCause,
        };
        if (!(await pauseBeforeSameHost(signal, callerSignal))) {
          return;
        }
        const retryStartedAt = performance.now();
        const response = await retry
          .resend(host)
          .catch((error: Error) => error);
        if (signal.aborted) {
          if (response instanceof Response) {
            void response.body?.cancel(signal.reason).catch(() => undefined);
          }
          return;
        }
        if (!(response instanceof Response) || !response.ok || !response.body) {
          reportRetryOpenFailure(response, retryStartedAt);
          if (response instanceof Response) {
            void response.body?.cancel().catch(() => undefined);
          }
          const outcome =
            failoverBlockedBy() === null
              ? yield* failOver("body-terminated", performance.now())
              : "unavailable";
          if (outcome === "aborted") {
            return;
          }
          if (outcome === "started") {
            continue;
          }
          await Promise.reject(next);
          return;
        }
        yield* acceptResentBody(
          response,
          response.body,
          UPSTREAM_BODY_READ_RETRY_RULE,
        );
        continue;
      }
      const event = next.done ? null : parseEvent(next.value);
      readProgress.sawDoneMarker ||= event?.done === true;
      if (
        event === null ||
        (event.done &&
          requiresTerminalEvent === true &&
          !readProgress.finishBoundary &&
          !reportedError)
      ) {
        if (
          requiresTerminalEvent &&
          !readProgress.finishBoundary &&
          !reportedError &&
          !callerSignal?.aborted
        ) {
          const failedAt = performance.now();
          const attemptElapsedMs = Math.round(failedAt - openedAt);
          // A clean transport close is still a failed attempt when its
          // completion event is missing. Honor the same replacement opt-in
          // as an abruptly closed body.
          const retry = opts.retry;
          const retryBlocked = bodyRetryBlockedBy();
          const canRetry = retry !== undefined && retryBlocked === null;
          const failoverBlocked = failoverBlockedBy(canRetry);
          if (!failedOver) {
            opts.onUpstreamStall?.({
              kind: "eof-before-finish",
              providerRequestId: providerRequestId ?? null,
              attemptElapsedMs,
            });
          }
          reportFailure(
            `[${opts.provider}] Upstream stream ended before the completion event`,
            {
              model,
              host,
              responseHost,
              providerRequestId,
              upstreamFailureKind: "eof-before-finish",
              attemptElapsedMs,
              retrying: canRetry && failoverBlocked !== null,
              retryBlockedBy: retryBlocked,
              failingOver: failoverBlocked === null,
              failoverBlockedBy: failoverBlocked,
              streamFailureEvidence: {
                providerEdgeId,
                parsedEvents: readProgress.parsedEvents,
                usageEvents: readProgress.usageEvents,
                answerChars: readProgress.answerChars,
                reasoningChars: readProgress.reasoningChars,
                doneMarker: event?.done ?? false,
              },
            },
            failoverBlocked === null || canRetry,
          );
          if (failoverBlocked === null) {
            const outcome = yield* failOver("eof-before-finish", failedAt);
            if (outcome === "aborted") {
              return;
            }
            if (outcome === "started") {
              continue;
            }
          }
          if (canRetry) {
            retried = true;
            firstFailure = {
              kind: "eof-before-finish",
              host: responseHost ?? host,
              elapsedMs: attemptElapsedMs,
              providerRequestId,
            };
            if (!(await pauseBeforeSameHost(signal, callerSignal))) {
              return;
            }
            const retryStartedAt = performance.now();
            const response = await retry
              .resend(host)
              .catch((error: Error) => error);
            if (signal.aborted || callerSignal?.aborted) {
              if (response instanceof Response) {
                void response.body?.cancel().catch(() => undefined);
              }
              return;
            }
            if (
              response instanceof Response &&
              response.ok &&
              response.body &&
              response.headers
                .get("content-type")
                ?.includes("text/event-stream")
            ) {
              yield* acceptResentBody(
                response,
                response.body,
                UPSTREAM_BODY_READ_RETRY_RULE,
              );
              continue;
            }
            reportRetryOpenFailure(response, retryStartedAt);
            if (response instanceof Response) {
              void response.body?.cancel().catch(() => undefined);
            }
            if (failoverBlockedBy() === null) {
              const outcome = yield* failOver(
                "eof-before-finish",
                performance.now(),
              );
              if (outcome === "aborted") {
                return;
              }
              if (outcome === "started") {
                continue;
              }
            }
          }
        }
        break;
      }
      const previousWireEventAt = readProgress.lastEventAt;
      const wireEventAt = performance.now();
      readProgress.lastEventAt = wireEventAt;
      if (event.done) {
        yield* flush("done");
        if (
          requiresTerminalEvent === "finish-or-done" &&
          !readProgress.finishBoundary &&
          !reportedError &&
          heldGabLine === null
        ) {
          // Without a finish reason the layers above take the answer for cut.
          const reason = toolCallsForwarded ? "tool_calls" : "stop";
          readProgress.finishBoundary = finishBoundary(reason);
          yield sseData({
            choices: [{ index: 0, delta: {}, finish_reason: reason }],
          });
        }
        if (heldGabLine !== null && !reportedError) {
          reportedError = true;
          yield sseData({
            ...markStreamFailureReceipt(crypto.randomUUID()),
            error: { message: heldGabLine },
          });
        }
        responseCompleted = true;
        yield event.raw;
        // [DONE] closes the completion. Reading again ties delivery to the
        // lifetime of the transport after the provider finished the turn.
        return;
      }
      const chunk = event.chunk;
      if (!chunk) {
        if (/^(?::[^\r\n]*(?:\r\n|\r|\n|$))+\s*$/.test(event.raw)) {
          reportWirePrelude(activeBody, "comment");
        }
        yield event.raw;
        continue;
      }
      readProgress.parsedEvents++;
      if (chunk.id) {
        reportWireResponseId(activeBody, chunk.id);
      }
      const onOpenUncensored = responseHost?.includes(":")
        ? responseHost.startsWith("openuncensored:")
        : opts.provider === "OpenUncensored";
      if (onOpenUncensored) {
        providerRequestId ??= readOpenUncensoredReceipt(chunk).requestId;
      }
      if (chunk.usage !== undefined && chunk.usage !== null) {
        readProgress.usageEvents++;
        const usage = receiptUsageSchema.safeParse(chunk.usage).data;
        if (usage) {
          readProgress.reportedUsage = {
            ...readProgress.reportedUsage,
            promptTokens:
              usage.prompt_tokens ?? readProgress.reportedUsage?.promptTokens,
            completionTokens:
              usage.completion_tokens ??
              readProgress.reportedUsage?.completionTokens,
            reasoningTokens:
              usage.completion_tokens_details?.reasoning_tokens ??
              readProgress.reportedUsage?.reasoningTokens,
            ...(usage.prompt_tokens_details?.cached_tokens !== undefined && {
              cachedPromptTokens: usage.prompt_tokens_details.cached_tokens,
            }),
          };
        }
      }
      const hasReceipt =
        (chunk.usage !== undefined && chunk.usage !== null) ||
        (chunk.x_nanogpt_pricing !== undefined &&
          chunk.x_nanogpt_pricing !== null);
      if (reportedError && !chunk.error) {
        // A proxy can keep sending queued choices after its terminal error.
        // Preserve the receipt, but never let a late stop claim success.
        if (hasReceipt) {
          yield sseData({ ...chunk, choices: [] });
        }
        continue;
      }
      if (hasReceipt && !chunk.choices && !chunk.error) {
        // The SDK expects a choices array even on standalone receipts.
        yield sseData({ ...chunk, choices: [] });
        continue;
      }
      template ??= chunk;
      if (chunk.provider) {
        host = chunk.provider;
        reportWireServingHost(activeBody, chunk.provider);
      }
      model = chunk.model ?? model;

      const code = chunk.error?.code;
      const choice = chunk.choices?.[0];
      const failedFinish = choice?.finish_reason === "error";
      // Gab confirmed that this exact in-band denial after visible output
      // is an output filter. HTTP auth failures still pass through unchanged.
      const gabContentRefusal =
        opts.provider === "GabAI" &&
        (choice?.finish_reason === "content_filter" ||
          code === "content_filter" ||
          code === "content_policy_violation" ||
          (answerForwarded &&
            chunk.error?.message ===
              "The selected model provider denied access. Automatic retries cannot resolve this. Please contact Gab AI support."));
      if (gabContentRefusal && readProgress.finishBoundary === null) {
        pending = new Map();
        lastIndex = null;
        reportedError = true;
        readProgress.finishBoundary = finishBoundary("content_filter");
        opts.logger.error("[GabAI] Provider content filter ended the stream", {
          model,
          providerRequestId: providerRequestId ?? null,
          providerEdgeId: providerEdgeId ?? null,
          upstreamFailureKind: "content-refusal",
          recovered: false,
          partialAnswerChars: readProgress.answerChars,
          attemptElapsedMs: Math.round(performance.now() - openedAt),
        });
        yield sseData({
          id: chunk.id ?? template?.id,
          object: chunk.object ?? template?.object,
          created: chunk.created ?? template?.created,
          model: chunk.model ?? template?.model,
          choices: [{ index: 0, delta: {}, finish_reason: "content_filter" }],
          usage: chunk.usage,
        });
        continue;
      }
      // Gab writes its own failure into the answer before (or instead of) an
      // error event. It is held back here, so it is never saved as the answer.
      const gabLine =
        opts.provider === "GabAI" &&
        choice?.delta?.content?.startsWith(GAB_ERROR_LINE)
          ? choice.delta.content
          : null;
      if (gabLine !== null && choice?.delta) {
        heldGabLine = gabLine;
        choice.delta.content = "";
        if (
          !nonEmpty(choice.finish_reason) &&
          !chunk.error &&
          !nonEmpty(choice.delta.reasoning) &&
          !nonEmpty(choice.delta.reasoning_content)
        ) {
          continue;
        }
      }
      // No error event followed: the line is the only report of the failure.
      const unreportedGabLine = nonEmpty(choice?.finish_reason)
        ? heldGabLine
        : null;
      const codedMalformedToolCall = code === "malformed_tool_call";
      const ouGatewayCode =
        onOpenUncensored &&
        (code === "router_restarting" ||
          code === "upstream_unavailable" ||
          code === "no_provider_available")
          ? code
          : null;
      const knownErrorCode = codedMalformedToolCall ? code : ouGatewayCode;
      const errorMessage =
        chunk.error?.message ??
        knownErrorCode ??
        unreportedGabLine ??
        (failedFinish ? "Upstream returned finish_reason=error" : null);
      if (errorMessage !== null) {
        heldGabLine = null;
        readProgress.failure ??= { kind: "provider-error" };
        const errorKey = providerErrorTranslationKey(
          knownErrorCode ?? errorMessage,
        );
        if (
          !failedFinish &&
          opts.provider === "NanoGPT" &&
          errorKey === "errors.noResponse" &&
          !reportedError &&
          !visibleForwarded &&
          !toolCallsForwarded &&
          errorMessage.startsWith(
            "The model returned an empty response despite retries across available sources.",
          )
        ) {
          const failedAt = performance.now();
          // The supplier already exhausted its sources: new turns take the
          // model's next route (hold) ...
          if (!failedOver) {
            opts.onUpstreamStall?.({
              kind: "upstream-empty-after-retries",
              providerRequestId: providerRequestId ?? null,
              attemptElapsedMs: Math.round(failedAt - openedAt),
            });
          }
          // ... and so does this request, before any output, exactly like
          // a repeated HTTP 502 empty_response (route refusal failover).
          // Prod 2026-12-15 04:16 (AhlhmdWJJ-r3cgVn + kSQ2OBn3-16twMf9,
          // GPT-6.1 Terra, 1 image + 1 tool): the SDK retry after a 502
          // empty_response opened a stream that only carried this error, and
          // the turn ended in an error bubble while the model had other
          // routes; the 502-only variant failed over (Fkut8MvzpsmBTnBy).
          const emptyFailoverBlocked = failoverBlockedBy();
          if (emptyFailoverBlocked === null) {
            reportFailure(
              `[${opts.provider}] Upstream reported an empty response after its retries`,
              {
                model,
                host,
                visibleForwarded,
                alreadyRetried: retried,
                failingOver: true,
                failoverBlockedBy: null,
                providerRequestId,
                upstreamReason: errorKey,
                upstreamFailureKind: "empty-after-retries",
                attemptElapsedMs: Math.round(failedAt - openedAt),
                responseHost,
                firstFailure,
                streamFailureEvidence: {
                  providerEdgeId,
                  parsedEvents: readProgress.parsedEvents,
                  usageEvents: readProgress.usageEvents,
                  receiptOnErrorFrame: hasReceipt,
                  finishBoundary: readProgress.finishBoundary,
                  answerChars: readProgress.answerChars,
                  reasoningChars: readProgress.reasoningChars,
                  toolInputEvents: readProgress.toolInputEvents,
                },
              },
              true,
            );
            const outcome = yield* failOver(
              "empty-after-retries",
              failedAt,
              hasReceipt ? chunk : undefined,
            );
            if (outcome === "aborted") {
              return;
            }
            if (outcome === "started") {
              continue;
            }
            // The next route could not start (logged by failOver): this
            // error part reaches the turn as before, which records it.
            replacementOutcomes.pop();
          }
        }
        // Gab AI reports plan-credit exhaustion ("This request can use up to N
        // credits based on its maximum output setting, but only M credits are
        // available") as an in-band HTTP 200 SSE error part (prod 2026-12-14
        // B2E1JMUQW7gKpLYP, 18bkjLZPHx4mYSo9, _5QoCLW5OsFNykwN). Surface it
        // through the provider's account low-balance hold + ops alert path so
        // new turns take the model's next route.
        const gabLowBalance =
          opts.provider === "GabAI" && !failedOver && !reportedError
            ? parseGabLowBalanceCredits(errorMessage)
            : null;
        if (gabLowBalance) {
          if (opts.onLowBalance) {
            opts.onLowBalance({
              ...gabLowBalance,
              providerRequestId: providerRequestId ?? null,
              errorMessage,
            });
          } else {
            opts.onUpstreamStall?.({
              kind: "plan-route-refused",
              providerRequestId: providerRequestId ?? null,
              attemptElapsedMs: Math.round(performance.now() - openedAt),
            });
          }
        }
        const malformed = errorKey === "errors.malformedToolCall";
        const busy = errorKey === "errors.providerBusy";
        const nanoGptRetryableCause =
          opts.provider === "NanoGPT" && (codedMalformedToolCall || busy);
        // NanoGPT closed the request without settling it, usually after 60 s
        // without output (prod 2026-12-21 00:45-02:15: eight turns of one
        // thread on its DealignAI DeepSeek route, 62-67 s each). The model's
        // next route answers instead and an unsettled cost is absorbed there.
        const billingUncertain =
          opts.provider === "NanoGPT" &&
          errorKey === "errors.providerBillingUncertain";
        // NanoGPT can attach the same assembly or availability failure to
        // an error finish or send it on its own. Both can take existing
        // recovery before any tool call or finish boundary reaches the caller
        // (and after visible text when the consumer supports replacing it).
        // The router says no host took the request, also as an error finish.
        const noProvider = ouGatewayCode === "no_provider_available";
        const terminalErrorFinish =
          failedFinish &&
          !(
            (nanoGptRetryableCause || billingUncertain || noProvider) &&
            !outputBlocksReplacement() &&
            !toolCallsForwarded &&
            readProgress.finishBoundary === null
          );
        // Busy/overloaded/timed out mid-stream: the AI SDK only retries the
        // initial request, so without this the turn ended in an error
        // bubble (prod 2026-11-25..27: NanoGPT GLM 5.3, DeepSeek V4.1,
        // Artemis 31B). One delayed re-send, same rules as malformed.
        const retry = opts.retry;
        const interrupted = errorKey === "errors.upstreamConnectionClosed";
        // One host rejecting a prompt that fits the model's listed window
        // (prod 2026-11-29: Grok 4.7 on Amazon Bedrock refused a prompt whose
        // tool result held a 1.2 MB screenshot, "Your input exceeds the
        // context window"; the xAI endpoints list the same 500k window).
        // Re-sent once past that host, before any output; a prompt that is
        // really too long fails the same way there and surfaces as before.
        const hostOverflow =
          errorKey === "errors.contextTooLong" &&
          host !== null &&
          retry?.routesPastHost === true &&
          !visibleForwarded;
        if (errorKey === "errors.contextTooLong") {
          opts.logger.info(
            `[${opts.provider}] Upstream host rejected the prompt as over its context window`,
            {
              model,
              host,
              retryingPastHost: hostOverflow && !retried,
              alreadyRetried: retried,
              visibleForwarded,
              upstreamMessage: errorMessage.slice(0, 200),
            },
          );
        }
        const retryBlockedBy = noRetryReason();
        // Without another route the same one is asked once more, but only when
        // it had produced nothing: then at most the prompt is billed twice,
        // never a long thought. Prod 2026-12-27 23:32 and 23:49 (GLM 5.3
        // Abliterated, one route): cut after 60.3 s of silence, and the same
        // question asked again by the person was answered.
        const askSilentRouteAgain =
          billingUncertain &&
          failoverBlockedBy() !== null &&
          readProgress.answerChars === 0 &&
          readProgress.reasoningChars === 0 &&
          readProgress.toolInputEvents === 0;
        const canRetry =
          !terminalErrorFinish &&
          (malformed ||
            busy ||
            hostOverflow ||
            interrupted ||
            askSilentRouteAgain) &&
          retryBlockedBy === null;
        const upstreamTimedOut =
          busy && UPSTREAM_TIMEOUT_PATTERN.test(errorMessage);
        const nanoGptAssemblyFailure =
          opts.provider === "NanoGPT" &&
          (codedMalformedToolCall ||
            (malformed &&
              /final tool call was malformed and was not executed/i.test(
                errorMessage,
              )));
        // A second malformed reply or NanoGPT's explicit assembly failure
        // can take the alternate, including after a transport retry.
        const malformedOnRetry =
          malformed &&
          retried &&
          (firstFailure?.kind === "malformed-tool-call" ||
            nanoGptAssemblyFailure);
        const failoverEligible =
          interrupted || malformed || busy || billingUncertain;
        const failoverBlocked = failoverEligible
          ? failoverBlockedBy(canRetry)
          : null;
        const canFailOver =
          !terminalErrorFinish && failoverEligible && failoverBlocked === null;
        // Buffered deltas are previews. Discarding them here cannot duplicate
        // a tool call that the SDK has already received. When the same host is
        // asked again its answer decides: a second failure reports its own
        // stall, a good answer keeps the route.
        const malformedBeforeOutput =
          nanoGptAssemblyFailure &&
          !retried &&
          !reportedError &&
          !toolCallsForwarded &&
          readProgress.finishBoundary === null &&
          (canFailOver || !canRetry);
        const stall = interrupted
          ? "interrupted"
          : upstreamTimedOut
            ? "upstream-timeout"
            : billingUncertain
              ? "billing-uncertain"
              : malformedOnRetry
                ? "malformed-on-retry"
                : malformedBeforeOutput
                  ? "malformed-before-output"
                  : busy && retried
                    ? "busy-on-retry"
                    : busy && canFailOver
                      ? "busy-failover"
                      : null;
        if (!failedOver && stall !== null) {
          opts.onUpstreamStall?.({
            kind: stall,
            providerRequestId: providerRequestId ?? null,
            attemptElapsedMs: Math.round(performance.now() - openedAt),
          });
        }
        const tellModel: (() => Promise<Response>) | undefined =
          malformedOnRetry &&
          nanoGptAssemblyFailure &&
          !terminalErrorFinish &&
          !canFailOver &&
          !failedOver &&
          !brokenCallNoteSent &&
          retryBlockedBy === "attempt-already-retried" &&
          !outputBlocksReplacement()
            ? retry?.resendWithBrokenCallNote
            : undefined;
        if (
          failedFinish ||
          malformed ||
          busy ||
          interrupted ||
          hostOverflow ||
          (askSilentRouteAgain && canRetry)
        ) {
          reportWirePrelude(activeBody, "terminal-error");
          const upstreamStatus =
            explicitUpstreamHttpStatus(errorMessage) ??
            (typeof code === "number" &&
            Number.isInteger(code) &&
            code >= 400 &&
            code < 600
              ? code
              : undefined);
          // Recovery eligibility does not change the provider failure kind.
          const genericErrorFinish =
            (failedFinish || billingUncertain) &&
            !nanoGptRetryableCause &&
            !noProvider &&
            !interrupted;
          const upstreamFailureKind = genericErrorFinish
            ? "error-finish"
            : malformed
              ? "malformed-tool-call"
              : interrupted
                ? "interrupted"
                : hostOverflow
                  ? "context-overflow"
                  : upstreamTimedOut
                    ? "upstream-timeout"
                    : (upstreamHttpFailureClass(upstreamStatus) ??
                      "upstream-busy");
          const failureMessage = genericErrorFinish
            ? `[${opts.provider}] Upstream ended the stream with an error finish`
            : malformed
              ? `[${opts.provider}] Upstream reported a malformed tool call`
              : busy
                ? `[${opts.provider}] Upstream reported busy mid-stream`
                : interrupted
                  ? `[${opts.provider}] Upstream reported an interrupted stream`
                  : `[${opts.provider}] Upstream rejected the route's context window`;
          const failureEvidence = {
            model,
            host,
            heldToolCalls: pending.size,
            heldArgumentChars: [...pending.values()].reduce(
              (sum, call) => sum + call.arguments.length,
              0,
            ),
            visibleForwarded,
            retrying: (canRetry && !canFailOver) || tellModel !== undefined,
            ...(tellModel && { retriedWithBrokenCallNote: true }),
            alreadyRetried: retried,
            retryBlockedBy: terminalErrorFinish
              ? "provider-error-finish"
              : retryBlockedBy,
            ...(failoverEligible && {
              failingOver: canFailOver,
              failoverBlockedBy: failoverBlocked,
            }),
            providerRequestId,
            upstreamReason: errorKey,
            upstreamErrorCode: knownErrorCode ?? undefined,
            upstreamFailureKind,
            upstreamStatus,
            attemptElapsedMs: Math.round(performance.now() - openedAt),
            responseHost,
            firstFailure,
            streamFailureEvidence: {
              providerEdgeId,
              providerResponseDate,
              parsedEvents: readProgress.parsedEvents,
              usageEvents: readProgress.usageEvents,
              reportedUsage: readProgress.reportedUsage,
              receiptOnErrorFrame: hasReceipt,
              usageOnErrorFrame:
                chunk.usage !== undefined && chunk.usage !== null,
              pricingOnErrorFrame:
                chunk.x_nanogpt_pricing !== undefined &&
                chunk.x_nanogpt_pricing !== null,
              bodyBytes: readProgress.bodyBytes,
              msSincePreviousWireEvent:
                previousWireEventAt === null
                  ? null
                  : Math.round(wireEventAt - previousWireEventAt),
              msSinceLastOutput:
                readProgress.lastOutputAt === null
                  ? null
                  : Math.round(wireEventAt - readProgress.lastOutputAt),
              finishBoundary: readProgress.finishBoundary,
              answerChars: readProgress.answerChars,
              reasoningChars: readProgress.reasoningChars,
              toolInputEvents: readProgress.toolInputEvents,
            },
          };
          reportFailure(
            failureMessage,
            failureEvidence,
            canRetry || canFailOver || tellModel !== undefined,
          );
        }
        const failoverKind = malformed
          ? "malformed-tool-call"
          : upstreamTimedOut
            ? "upstream-timeout"
            : busy
              ? "busy"
              : billingUncertain
                ? "billing-uncertain"
                : "interrupted";
        const failoverReceipt = !interrupted && hasReceipt ? chunk : undefined;
        if (canFailOver) {
          const outcome = yield* failOver(
            failoverKind,
            performance.now(),
            failoverReceipt,
          );
          if (outcome === "aborted") {
            return;
          }
          if (outcome === "started") {
            continue;
          }
        }
        if ((canRetry || tellModel) && retry) {
          retried = true;
          brokenCallNoteSent ||= tellModel !== undefined;
          firstFailure = {
            kind: malformed
              ? "malformed-tool-call"
              : busy
                ? "busy"
                : interrupted
                  ? "upstream-interruption"
                  : billingUncertain
                    ? "billing-uncertain"
                    : "context-overflow",
            host: responseHost ?? host,
            elapsedMs: Math.round(performance.now() - openedAt),
            providerRequestId,
          };
          if (!(await pauseBeforeSameHost(signal, callerSignal))) {
            return;
          }
          const retryStartedAt = performance.now();
          const response = await (tellModel?.() ?? retry.resend(host)).catch(
            (error: Error) => error,
          );
          if (signal.aborted) {
            if (response instanceof Response) {
              void response.body?.cancel(signal.reason).catch(() => undefined);
            }
            return;
          }
          if (response instanceof Response && response.ok && response.body) {
            yield* acceptResentBody(
              response,
              response.body,
              malformed
                ? MALFORMED_TOOL_CALL_RETRY_RULE
                : interrupted
                  ? UPSTREAM_BODY_READ_RETRY_RULE
                  : PROVIDER_BUSY_RETRY_RULE,
            );
            continue;
          }
          if (response instanceof Response) {
            void response.body?.cancel().catch(() => undefined);
          }
          reportRetryOpenFailure(response, retryStartedAt);
          if (failoverEligible && failoverBlockedBy() === null) {
            const outcome = yield* failOver(
              failoverKind,
              performance.now(),
              failoverReceipt,
            );
            if (outcome === "aborted") {
              return;
            }
            if (outcome === "started") {
              continue;
            }
          }
        }
        // The SDK never executes a call after an error part; partial calls
        // the error interrupted are dropped with it.
        pending = new Map();
        lastIndex = null;
        reportedError = true;
        if (hasReceipt) {
          // The SDK handles an error envelope before reading its usage.
          // Deliver the receipt independently and leave the error terminal.
          yield sseData({ ...chunk, error: undefined, choices: [] });
        }
        if (
          failedFinish ||
          unreportedGabLine !== null ||
          ouGatewayCode !== null ||
          (codedMalformedToolCall && !chunk.error?.message)
        ) {
          yield sseData({
            ...chunk,
            ...((failedFinish || unreportedGabLine !== null) && {
              choices: [],
            }),
            error: {
              ...chunk.error,
              message:
                ouGatewayCode !== null && chunk.error?.message
                  ? `${ouGatewayCode}: ${errorMessage}`
                  : errorMessage,
            },
          });
        } else {
          yield event.raw;
        }
        continue;
      }

      const reasoningDetailsText = (choice?.delta?.reasoning_details ?? [])
        .map((part) => part.text ?? part.summary ?? "")
        .join("");
      const reasoningText =
        reasoningDetailsText !== ""
          ? reasoningDetailsText
          : choice?.delta?.reasoning || choice?.delta?.reasoning_content || "";
      if (
        opts.answersToolResults === true &&
        choice?.finish_reason === "stop" &&
        (choice.delta?.tool_calls ?? []).length === 0 &&
        (choice.delta?.content ?? "").trim() === "" &&
        readProgress.answerChars === 0 &&
        readProgress.toolInputEvents === 0 &&
        pending.size === 0 &&
        failoverBlockedBy() === null
      ) {
        // The step that answers tool results ended cleanly with nothing to
        // show. The finish has not gone out: the next route answers instead.
        const failedAt = performance.now();
        reportFailure(
          `[${opts.provider}] Upstream returned no answer to tool results`,
          {
            model,
            host,
            visibleForwarded,
            alreadyRetried: retried,
            failingOver: true,
            failoverBlockedBy: null,
            providerRequestId,
            upstreamFailureKind: "empty-final-step",
            finishReason: choice.finish_reason,
            receiptOnFinishChunk: hasReceipt,
            attemptElapsedMs: Math.round(failedAt - openedAt),
            responseHost,
            firstFailure,
            streamFailureEvidence: {
              providerEdgeId,
              parsedEvents: readProgress.parsedEvents,
              usageEvents: readProgress.usageEvents,
              answerChars: readProgress.answerChars,
              reasoningChars:
                readProgress.reasoningChars + reasoningText.length,
              toolInputEvents: readProgress.toolInputEvents,
            },
          },
          true,
        );
        opts.onUnansweredAttempt?.(providerRequestId ?? null);
        const outcome = yield* failOver("empty-final-step", failedAt);
        if (outcome === "aborted") {
          return;
        }
        if (outcome === "started") {
          continue;
        }
        // The next route could not start (logged by failOver): the empty
        // finish reaches the turn, which shows and logs the missing answer.
        replacementOutcomes.pop();
      }
      readProgress.answerChars += choice?.delta?.content?.length ?? 0;
      readProgress.reasoningChars += reasoningText.length;
      const markerText = (choice?.delta?.content ?? "") + reasoningText;
      if (markerText !== "") {
        textMarkerTail = scanTextArgMarkers(
          textMarkers,
          textMarkerTail,
          markerText,
        );
      }
      if (nonEmpty(choice?.finish_reason)) {
        readProgress.finishBoundary = finishBoundary(choice?.finish_reason);
      }
      const toolDeltas = choice?.delta?.tool_calls ?? [];
      if (toolDeltas.length > 0) {
        readProgress.toolInputEvents++;
      }
      const outputKind = nonEmpty(choice?.delta?.content)
        ? "text"
        : nonEmpty(reasoningText)
          ? "reasoning"
          : toolDeltas.length > 0
            ? "tool-input"
            : null;
      if (outputKind) {
        readProgress.lastOutputAt = wireEventAt;
        reportWireOutput(activeBody, outputKind);
      } else if (!choice?.finish_reason) {
        reportWirePrelude(activeBody, "control");
      }
      if (
        choice?.delta &&
        (nonEmpty(choice.delta.content) || nonEmpty(reasoningText))
      ) {
        visibleForwarded = true;
      }
      if (nonEmpty(choice?.delta?.content)) {
        answerForwarded = true;
      }
      if ((choice?.delta?.reasoning_details ?? []).length > 0) {
        signableReasoningForwarded = true;
      }
      if (toolDeltas.length === 0) {
        if (nonEmpty(choice?.finish_reason)) {
          yield* flush(finishBoundary(choice?.finish_reason));
        }
        yield gabLine === null ? event.raw : sseData(chunk);
        continue;
      }
      for (const delta of toolDeltas) {
        const previous = pending.get(delta.index ?? lastIndex ?? 0);
        const previousId = previous?.id;
        const previousName = previous?.name;
        const call = absorb(delta);
        if (!previous || call.id !== previousId || call.name !== previousName) {
          yield* preview(call);
        }
      }
      // Same delta without its tool calls (undefined keys are not serialized).
      const restDelta = { ...choice?.delta, tool_calls: undefined };
      const finishing = nonEmpty(choice?.finish_reason);
      const keepsContent =
        nonEmpty(restDelta.content) ||
        nonEmpty(restDelta.reasoning) ||
        nonEmpty(restDelta.reasoning_content) ||
        chunk.usage !== undefined;
      if (finishing) {
        // Content in the finish chunk goes first, then the calls, then finish.
        if (keepsContent) {
          yield sseData({
            ...chunk,
            choices: [{ ...choice, delta: restDelta, finish_reason: null }],
            usage: undefined,
          });
        }
        yield* flush(finishBoundary(choice?.finish_reason));
        yield sseData({
          ...chunk,
          choices: [{ ...choice, delta: {} }],
        });
        continue;
      }
      if (keepsContent) {
        yield sseData({
          ...chunk,
          choices: [{ ...choice, delta: restDelta }],
        });
      }
    }
    if (heldGabLine !== null && !reportedError && !callerSignal?.aborted) {
      reportedError = true;
      yield sseData({
        ...markStreamFailureReceipt(crypto.randomUUID()),
        error: { message: heldGabLine },
      });
      return;
    }
    if (requiresTerminalEvent && !readProgress.finishBoundary) {
      if (!reportedError && !callerSignal?.aborted) {
        yield sseData({
          ...markStreamFailureReceipt(crypto.randomUUID()),
          error: {
            message: UPSTREAM_COMPLETION_MISSING,
          },
        });
      }
      return;
    }
    yield* flush("eof");
    responseCompleted = true;
  } finally {
    // Once [DONE] has been yielded (responseCompleted), the consumer cancelling
    // the underlying stream is normal teardown, not a mid-stream cancellation.
    const recovered =
      responseCompleted &&
      !callerSignal?.aborted &&
      !reportedError &&
      ((readProgress.finishBoundary === "tool-calls" && toolCallsForwarded) ||
        ((readProgress.finishBoundary === "stop" ||
          readProgress.finishBoundary === "length") &&
          readProgress.answerChars > 0) ||
        closedWithNothingOwed());
    for (const report of replacementOutcomes) {
      report(recovered);
    }
    if (recovered && !failedOver) {
      opts.onRouteAnswer?.(performance.now() - openedAt);
    }
    opts.onStreamOutcome?.(streamOutcome(recovered));
    await source.return(undefined);
  }
}

function readResponseRequestId(response: Response): string | undefined {
  const id =
    response.headers.get("x-generation-id") ??
    response.headers.get("x-request-id") ??
    response.headers.get("sb-request-id");
  return id && /^[a-z0-9_.:-]{1,128}$/i.test(id) ? id : undefined;
}

function readResponseEdgeId(response: Response): string | undefined {
  return response.headers
    .get("cf-ray")
    ?.match(/^[0-9a-f]{16,32}-[a-z]{3}$/i)?.[0];
}

/**
 * Apply {@link bufferToolCallDeltas} to a streamed chat-completion response.
 * Errors, JSON bodies and non-SSE responses pass through untouched.
 */
export function withBufferedToolCalls(
  response: Response,
  opts: ToolCallBufferOptions,
): Response {
  const contentType = response.headers.get("content-type") ?? "";
  if (
    !response.ok ||
    !response.body ||
    !contentType.includes("text/event-stream")
  ) {
    return response;
  }
  return new Response(
    bufferToolCallDeltas(response.body, {
      ...opts,
      providerRequestId: readResponseRequestId(response),
      providerEdgeId: readResponseEdgeId(response),
      providerResponseDate: readProviderResponseDate(response.headers),
    }),
    {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    },
  );
}
