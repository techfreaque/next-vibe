/**
 * Shared streaming processor for providers that use tool calling via prompt engineering
 * Handles real-time streaming while detecting and stripping <tool_calls> markup
 *
 * Used by: Venice.ai, FreedomGPT, Gab AI
 */

import "server-only";

import { type JsonValue, parseJsonData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { z } from "zod";

import { readProviderResponseDate } from "../../../media/shared/provider-job-id";
import { providerErrorTranslationKey } from "../../repository/errors/provider-error-key";
import { isStreamAbort } from "../../repository/run-state/constants";
import {
  ATTEMPT_REPLACED_MARKER_KEY,
  attemptReplacedMarkerSchema,
  UPSTREAM_BODY_READ_RETRY_RULE,
} from "../openrouter/replacement-attempts";
import {
  indexPromptTools,
  markupTagNames,
  maskedMarkupShape,
  maskedMarkupTailShape,
  NAMELESS_CALL_DROPPED,
  normalizePromptToolCalls,
  type ParsedToolCall,
  parseToolCalls,
  type PromptToolIndex,
  scanToolCalls,
  stripEchoedToolResults,
  type ToolCallHoldKind,
  unreadCallTags,
} from "./prompt-tool-call-parser";
import {
  hasStreamFailureReceipt,
  markProviderRequestFailureLogged,
  markStreamFailureReceipt,
  PROVIDER_STREAM_RECEIPT_HEADER,
} from "./provider-failure-receipt";
import { pauseBeforeSameHost } from "./same-host-pause";
import {
  isJsonObject as isChunkObject,
  isNullishNumber,
  isNullishString,
  sseEventData,
  SseEventDecoder,
} from "./sse-events";
import {
  reportWireOutput,
  reportWirePrelude,
  reportWireResponseId,
  reportWireTextHold,
} from "./stream-transport";
import { repairToolArguments } from "./tool-args-repair";
import {
  providerToolErrorName,
  rememberToolCallWireEvidence,
} from "./tool-call-delta-buffer";
import type { OpenAITool } from "./tool-calling-prompt-engineering";
import { recordUpstreamStreamFailure } from "./upstream-failure-window";

/**
 * Native tool-call deltas. These providers get no `tools` field (the tool
 * instructions go in the prompt), but a gateway can still parse the model's
 * markup into native tool_calls on its side (Venice, prod 12-19 k1NrodlxFm9We_qS).
 */
const nativeToolCallDeltas = z.array(
  z.looseObject({
    index: z.number().int().nonnegative().nullish(),
    function: z
      .looseObject({
        name: z.string().nullish(),
        arguments: z.string().nullish(),
      })
      .nullish(),
  }),
);

export const streamResponseSchema = z.looseObject({
  id: z.string().nullish(),
  object: z.string().nullish(),
  created: z.number().nullish(),
  model: z.string().nullish(),
  choices: z
    .array(
      z.looseObject({
        index: z.number().nullish(),
        delta: z
          .looseObject({
            role: z.string().nullish(),
            content: z.string().nullish(),
            reasoning_content: z.string().nullish(),
            reasoning: z.string().nullish(),
          })
          .nullish(),
        finish_reason: z.string().nullish(),
      }),
    )
    .nullish(),
  usage: z
    .looseObject({
      prompt_tokens: z.number().nullish(),
      completion_tokens: z.number().nullish(),
      total_tokens: z.number().nullish(),
      prompt_tokens_details: z
        .looseObject({
          cached_tokens: z.number().nullish(),
          cache_creation_input_tokens: z.number().nullish(),
          cache_write_tokens: z.number().nullish(),
        })
        .nullish(),
    })
    .nullish(),
});

const streamedProviderError = z.object({
  message: z.string().optional(),
  code: z
    .union([z.string().regex(/^[a-z0-9_.:-]{1,80}$/i), z.number().int()])
    .optional()
    .catch(undefined),
  type: z
    .string()
    .regex(/^[a-z0-9_.:-]{1,80}$/i)
    .optional()
    .catch(undefined),
});

export type OpenAIResponse = z.infer<typeof streamResponseSchema>;

const READ_DELTA_FIELDS: ReadonlySet<string> = new Set([
  "role",
  "content",
  "reasoning_content",
  "reasoning",
  "tool_calls",
]);

const STREAM_EVENT_YIELD_CHECK_INTERVAL = 32;
const STREAM_EVENT_YIELD_BUDGET_MS = 12;

/**
 * Lightweight structural validator matching {@link streamResponseSchema} without
 * Zod v4's `z.looseObject` catchall cloning on every SSE token chunk (prod
 * [EventLoop] DEMDnNvS 12-20 07:06: 326 ms stall in handleCatchall).
 */
function parseOpenAIStreamChunk(raw: JsonValue): OpenAIResponse | null {
  if (!isChunkObject(raw)) {
    return null;
  }
  const {
    id,
    object,
    created,
    model,
    choices: rawChoices,
    usage: rawUsage,
  } = raw;
  if (
    !isNullishString(id) ||
    !isNullishString(object) ||
    !isNullishNumber(created) ||
    !isNullishString(model)
  ) {
    return null;
  }

  let choices: OpenAIResponse["choices"];
  if (rawChoices === undefined || rawChoices === null) {
    choices = rawChoices;
  } else if (!Array.isArray(rawChoices)) {
    return null;
  } else {
    const parsedChoices: NonNullable<OpenAIResponse["choices"]> = [];
    for (const rawChoice of rawChoices) {
      if (!isChunkObject(rawChoice)) {
        return null;
      }
      const { index, delta: rawDelta, finish_reason: finishReason } = rawChoice;
      if (!isNullishNumber(index) || !isNullishString(finishReason)) {
        return null;
      }
      let delta: NonNullable<OpenAIResponse["choices"]>[number]["delta"];
      if (rawDelta === undefined || rawDelta === null) {
        delta = rawDelta;
      } else if (!isChunkObject(rawDelta)) {
        return null;
      } else {
        const {
          role,
          content,
          reasoning_content: reasoningContent,
          reasoning,
        } = rawDelta;
        if (
          !isNullishString(role) ||
          !isNullishString(content) ||
          !isNullishString(reasoningContent) ||
          !isNullishString(reasoning)
        ) {
          return null;
        }
        delta = {
          ...rawDelta,
          role,
          content,
          reasoning_content: reasoningContent,
          reasoning,
        };
      }
      parsedChoices.push({
        ...rawChoice,
        index,
        delta,
        finish_reason: finishReason,
      });
    }
    choices = parsedChoices;
  }

  let usage: OpenAIResponse["usage"];
  if (rawUsage === undefined || rawUsage === null) {
    usage = rawUsage;
  } else if (!isChunkObject(rawUsage)) {
    return null;
  } else {
    const {
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      total_tokens: totalTokens,
      prompt_tokens_details: rawDetails,
    } = rawUsage;
    if (
      !isNullishNumber(promptTokens) ||
      !isNullishNumber(completionTokens) ||
      !isNullishNumber(totalTokens)
    ) {
      return null;
    }
    let promptTokensDetails: NonNullable<
      OpenAIResponse["usage"]
    >["prompt_tokens_details"];
    if (rawDetails === undefined || rawDetails === null) {
      promptTokensDetails = rawDetails;
    } else if (!isChunkObject(rawDetails)) {
      return null;
    } else {
      const {
        cached_tokens: cachedTokens,
        cache_creation_input_tokens: cacheCreationInputTokens,
        cache_write_tokens: cacheWriteTokens,
      } = rawDetails;
      if (
        !isNullishNumber(cachedTokens) ||
        !isNullishNumber(cacheCreationInputTokens) ||
        !isNullishNumber(cacheWriteTokens)
      ) {
        return null;
      }
      promptTokensDetails = {
        ...rawDetails,
        cached_tokens: cachedTokens,
        cache_creation_input_tokens: cacheCreationInputTokens,
        cache_write_tokens: cacheWriteTokens,
      };
    }
    usage = {
      ...rawUsage,
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      total_tokens: totalTokens,
      prompt_tokens_details: promptTokensDetails,
    };
  }

  return {
    ...raw,
    id,
    object,
    created,
    model,
    choices,
    usage,
  };
}

function yieldStreamTurn(): Promise<void> {
  return new Promise<void>((resolve) => {
    setImmediate(resolve);
  });
}

const TOOL_CALLS_TAG = "<tool_calls>";

/**
 * Cap on the held-back `<tool_calls>` markup of one response. A real call is a
 * few KB (a document-writing call a few tens of KB). Past this the model is
 * looping inside the block: prod 2026-11-16, Venice Uncensored streamed ~110k
 * hidden tokens for 5 minutes until the context ran out, and the user saw
 * nothing but was billed for all of it.
 */
export const MAX_TOOL_CALL_MARKUP_CHARS = 80_000;

/**
 * How far `content` (from `from` on) can be forwarded as visible text.
 * - `confirmed`: a tool-call block (`<tool_calls>`, or with `tools` any
 *   format in prompt-tool-call-parser.ts naming an offered tool) starts at
 *   `end`; everything after it is tool markup and is held back for parsing.
 * - otherwise markup that may still become a call (a trailing `<to`, an
 *   unclosed ```json fence starting with `{"name"`, a "Tool calls:" header)
 *   is held back from `end`; text before it is safe. Anything that can no
 *   longer become a call ("a < b", "<table>", a JSON answer) is plain text.
 */
export function forwardableEnd(
  content: string,
  from: number,
  tools: PromptToolIndex | null = null,
): { end: number; confirmed: boolean; markupKind?: ToolCallHoldKind } {
  const scan = scanToolCalls(content, from, tools, false, null);
  const block = scan.blocks[0];
  if (block) {
    return { end: block.start, confirmed: true };
  }
  return scan.holdFrom === null
    ? { end: content.length, confirmed: false }
    : { end: scan.holdFrom, confirmed: false, markupKind: scan.holdKind };
}

/**
 * A call the model stopped writing inside its arguments: no closing tag and
 * arguments that do not parse (prod 2026-12-07, Uncensored LM ended with
 * finish "stop" 249 characters into `<tool_calls>[{"name": ..., "arguments": {`).
 * Forwarded with its raw arguments, the AI SDK rejects it as invalid tool
 * input and the model reads that error instead of the turn ending silently.
 */
export function unfinishedToolCall(markup: string): ParsedToolCall | null {
  const name = /"name"\s*:\s*"([^"\\\n]{1,128})"/.exec(markup);
  const args = /"arguments"\s*:\s*/.exec(markup);
  if (!name?.[1] || !args || args.index < name.index) {
    return null;
  }
  const rawArguments = markup.slice(args.index + args[0].length).trimEnd();
  if (rawArguments === "") {
    return null;
  }
  // Complete arguments followed only by closing brackets: the call itself is
  // whole and runs, even when the block around it does not parse (prod
  // 2026-12-19 09:01 WbATvnQOaMecl-Su / oez7sc_yO_MxP8Sg: Uncensored LM wrote
  // `<tool_calls>[{"name": ..., "arguments": {...}}]}` with one `}` too many
  // and no closing tag; the turn ended with no answer and no call).
  for (
    let candidate = rawArguments;
    candidate !== "";
    candidate = candidate.slice(0, -1).trimEnd()
  ) {
    let parsed: z.infer<typeof argumentsObjectSchema> | undefined;
    try {
      parsed = argumentsObjectSchema.safeParse(JSON.parse(candidate)).data;
    } catch {
      if (!/[}\]]$/.test(candidate)) {
        break;
      }
      continue;
    }
    const rest = rawArguments.slice(candidate.length);
    return parsed && /^[\s}\]]*$/.test(rest)
      ? { name: name[1], arguments: parsed }
      : null;
  }
  return { name: name[1], arguments: {}, rawArguments };
}

const argumentsObjectSchema = z.record(z.string(), z.json());

/**
 * A closed `<tool_calls>` block whose JSON did not parse but that names a
 * call (prod 2026-12-08 9asM3d/Tx3XQ4: Uncensored LM, 157-char body, an
 * unexpected token after structural repair). Dropping it ended the turn
 * without the tool and without telling the model. Like an unfinished call it
 * goes back as invalid tool input, so the model reads why and resends it.
 */
export function unparsedToolCall(
  body: string,
  tools: PromptToolIndex | null,
): ParsedToolCall | null {
  return explainUnparsedToolCall(body, tools).call;
}

/**
 * Same decision as `unparsedToolCall`, plus the structural reason a block was
 * NOT handed back to the model. The reason names a missing field or an
 * unoffered tool, never any of the model's text.
 */
export function explainUnparsedToolCall(
  body: string,
  tools: PromptToolIndex | null,
):
  | { call: ParsedToolCall; reason: null }
  | {
      call: null;
      reason:
        | "no-name"
        | "no-arguments"
        | "arguments-before-name"
        | "tool-not-offered"
        | "empty-arguments";
    } {
  const name = /"name"\s*:\s*"([^"\\\n]{1,128})"/.exec(body);
  const args = /"arguments"\s*:\s*/.exec(body);
  if (!name?.[1]) {
    return { call: null, reason: "no-name" };
  }
  if (!args) {
    return { call: null, reason: "no-arguments" };
  }
  if (args.index < name.index) {
    return { call: null, reason: "arguments-before-name" };
  }
  const callName = name[1].replace(/^functions\./, "");
  if (tools && !tools.has(callName)) {
    // A complete block naming a tool this prompt did not list (prod
    // KrP-SsRX 12-06..12-09, Uncensored LM): dropping it lost the call and
    // the turn ended empty. With execute-tool offered, the call goes through
    // it, which runs the named tool or answers the model that it does not
    // exist, so the model reads the real outcome.
    if (!tools.has(EXECUTE_TOOL_ALIAS)) {
      return { call: null, reason: "tool-not-offered" };
    }
    const wrapped = unofferedCallViaExecuteTool(body, callName);
    if (wrapped) {
      return { call: wrapped, reason: null };
    }
    // Broken JSON naming an unoffered tool (prod KrP-SsRX 2026-12-15:
    // Uncensored LM wrote generate_image with arguments that did not parse;
    // the turn ended as an empty answer). It goes back through execute-tool
    // as invalid input, so the model reads the parse error and resends it.
    const rawUnoffered = body.slice(args.index + args[0].length).trim();
    return rawUnoffered === ""
      ? { call: null, reason: "empty-arguments" }
      : {
          call: {
            name: EXECUTE_TOOL_ALIAS,
            arguments: {},
            rawArguments: `{"toolName": ${JSON.stringify(callName)}, "input": ${rawUnoffered}}`,
          },
          reason: null,
        };
  }
  const rawArguments = body.slice(args.index + args[0].length).trim();
  return rawArguments === ""
    ? { call: null, reason: "empty-arguments" }
    : { call: { name: callName, arguments: {}, rawArguments }, reason: null };
}

const blockJson = z.json();

/**
 * The first entry of a closed `[{"name", "arguments"}]` (or bare object)
 * block as an execute-tool call, when it is valid JSON naming `callName` with
 * object arguments (or a JSON string holding an object).
 */
function unofferedCallViaExecuteTool(
  body: string,
  callName: string,
): ParsedToolCall | null {
  let decoded: ReturnType<typeof blockJson.safeParse>;
  try {
    decoded = blockJson.safeParse(JSON.parse(body));
  } catch {
    return null;
  }
  if (!decoded.success) {
    return null;
  }
  const entry = Array.isArray(decoded.data) ? decoded.data[0] : decoded.data;
  if (!isJsonObject(entry)) {
    return null;
  }
  const entryName = entry["name"];
  if (
    typeof entryName !== "string" ||
    entryName.replace(/^functions\./, "") !== callName
  ) {
    return null;
  }
  let input = entry["arguments"];
  if (typeof input === "string") {
    try {
      const parsed = blockJson.safeParse(JSON.parse(input));
      input = parsed.success ? parsed.data : input;
    } catch {
      return null;
    }
  }
  return isJsonObject(input)
    ? { name: EXECUTE_TOOL_ALIAS, arguments: { toolName: callName, input } }
    : null;
}

function isJsonObject(
  value: z.infer<typeof blockJson> | undefined,
): value is { [key: string]: z.infer<typeof blockJson> } {
  return (
    value !== null &&
    value !== undefined &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

/** The `"name"` of a block, when it reads like a tool name. */
function calledToolName(body: string): string | null {
  const name = /"name"\s*:\s*"([a-z0-9_.:-]{1,64})"/i.exec(body)?.[1];
  return name ?? null;
}

/** Provider-metadata key of the finish part that carries the response shape. */
export const RESPONSE_SHAPE_METADATA_KEY = "promptResponseShape";

interface PromptRequestTokenLimits {
  requestMaxTokens: number | null;
  requestMaxCompletionTokens: number | null;
}

/** Text/reasoning shape of one finished prompt-engineered response (no text). */
export interface PromptResponseShape {
  [key: string]: string | number | boolean | null;
  reasoningFieldChars: number;
  contentChars: number;
  visibleChars: number;
  whitespaceOnlyContent: boolean;
  inlineThinkOpenTags: number;
  inlineThinkCloseTags: number;
  toolMarkupDetected: boolean;
  toolCallCount: number;
  echoedToolResults: number;
  finishReason: string | null;
}

export function promptResponseShape(input: {
  content: string;
  reasoningChars: number;
  visibleChars: number;
  toolMarkupDetected: boolean;
  toolCallCount: number;
  echoedToolResults: number;
  finishReason: string | null;
}): PromptResponseShape {
  const lower = input.content.toLowerCase();
  return {
    reasoningFieldChars: input.reasoningChars,
    contentChars: input.content.length,
    visibleChars: input.visibleChars,
    whitespaceOnlyContent:
      input.content.length > 0 && input.content.trim() === "",
    inlineThinkOpenTags: lower.split("<think>").length - 1,
    inlineThinkCloseTags: lower.split("</think>").length - 1,
    toolMarkupDetected: input.toolMarkupDetected,
    toolCallCount: input.toolCallCount,
    echoedToolResults: input.echoedToolResults,
    finishReason: input.finishReason,
  };
}

function readStreamTraceId(value: string | null): string | null {
  return value && /^[a-zA-Z0-9_.:-]{1,128}$/.test(value) ? value : null;
}

/**
 * Process streaming response from API that uses prompt engineering for tool calls
 * Handles:
 * - Real-time streaming of content
 * - Holding back <tool_calls> markup (and a possible partial tag) from the
 *   visible stream; a false alarm ("a < b") is released as text
 * - Parsing tool calls at the end
 * - Cutting a runaway tool-call block off at MAX_TOOL_CALL_MARKUP_CHARS
 * - Including usage data in final chunk (if available)
 */
function mergeGatewayArgsIfEmpty(
  recovered: ParsedToolCall[],
  call: { name: string; args: string },
  logger: EndpointLogger,
  toolIndex: PromptToolIndex | null,
): ParsedToolCall[] {
  const trimmedArgs = call.args.trim();
  if (
    recovered.length === 1 &&
    Object.keys(recovered[0].arguments).length === 0 &&
    recovered[0].rawArguments === undefined &&
    trimmedArgs.startsWith("{") &&
    trimmedArgs !== "{}"
  ) {
    return (
      normalizePromptToolCalls(
        { name: recovered[0].name, arguments: call.args },
        logger,
        toolIndex,
      ) ?? recovered
    );
  }
  return recovered;
}

/**
 * Extract a call from a gateway-corrupted tool-call tag body that failed full
 * parsing (e.g. Venice truncating `function.name` at 1024 chars mid-JSON, or a
 * `<tool_call>` block naming an unoffered tool while `execute-tool` is offered;
 * prod 2026-12-23 DZWEvd3gIKMqjcpw).
 */
function recoverUnparsedGatewayBody(
  rawBody: string,
  call: { name: string; args: string },
  logger: EndpointLogger,
  toolIndex: PromptToolIndex | null,
): ParsedToolCall[] | null {
  const body = rawBody.trim();
  if (body.length === 0) {
    return null;
  }
  const nameMatch = /"name"\s*:\s*"([^"\\\n]{1,128})"/.exec(body);
  const candidateForUnparsed =
    nameMatch && !body.startsWith("{") && !body.startsWith("[")
      ? ((): string => {
          const objStart = body.lastIndexOf("{", nameMatch.index);
          const arrStart = objStart > 0 ? body.lastIndexOf("[", objStart) : -1;
          const jsonStart =
            arrStart >= 0 && body.slice(arrStart + 1, objStart).trim() === ""
              ? arrStart
              : objStart;
          return jsonStart >= 0 ? body.slice(jsonStart) : body;
        })()
      : body;
  const unparsed = explainUnparsedToolCall(
    candidateForUnparsed,
    toolIndex,
  ).call;
  if (unparsed) {
    if (unparsed.rawArguments === undefined) {
      return [unparsed];
    }
    const finished = unfinishedToolCall(candidateForUnparsed);
    if (finished && finished.rawArguments === undefined) {
      const normalizedFinishedName = finished.name.replace(/^functions\./, "");
      if (!toolIndex || toolIndex.has(normalizedFinishedName)) {
        return [{ ...finished, name: normalizedFinishedName }];
      }
      if (toolIndex.has(EXECUTE_TOOL_ALIAS)) {
        return [
          {
            name: EXECUTE_TOOL_ALIAS,
            arguments: {
              toolName: normalizedFinishedName,
              input: finished.arguments,
            },
          },
        ];
      }
    }
    return [unparsed];
  }
  // Prefix prose/tag before `name>{json}` or unoffered `name>{json}` via
  // execute-tool when the gateway stripped `<tool_call>`/`</tool_call>` (prod
  // 2026-12-23 DZWEvd3gIKMqjcpw on Venice GLM 5.3 Flash).
  const nameAngleMatch =
    /(?:^|[\s>])([a-zA-Z][\w.:-]{1,127})\s*>\s*(\{[\s\S]*)$/.exec(body);
  if (nameAngleMatch) {
    const rawTargetName = nameAngleMatch[1].replace(/^functions\./, "");
    const rawJsonTail = nameAngleMatch[2];
    if (!toolIndex || toolIndex.has(rawTargetName)) {
      const angleWrapped = parseToolCalls(
        `<tool_call>${rawTargetName}>${rawJsonTail}</tool_call>`,
        logger,
        toolIndex,
      ).toolCalls;
      if (angleWrapped && angleWrapped.length > 0) {
        return angleWrapped;
      }
    } else if (toolIndex.has(EXECUTE_TOOL_ALIAS)) {
      const wrappedUnoffered = unofferedCallViaExecuteTool(
        `{"name":${JSON.stringify(rawTargetName)},"arguments":${rawJsonTail}}`,
        rawTargetName,
      );
      if (wrappedUnoffered) {
        return [wrappedUnoffered];
      }
    }
  }
  // Complete or truncated execute-tool shorthand (`{"toolName": "...",
  // "input": ...`) leaked into `function.name` without `<tool_call>` tags or
  // cut off before closing braces so JSON parsing could not complete.
  if (toolIndex?.has(EXECUTE_TOOL_ALIAS)) {
    const toolNameMatch = /"toolName"\s*:\s*"([^"\\\n]{1,128})"/.exec(body);
    const inputMatch = /"input"\s*:\s*/.exec(body);
    if (toolNameMatch && inputMatch && inputMatch.index > toolNameMatch.index) {
      const objStart = body.lastIndexOf("{", toolNameMatch.index);
      if (objStart >= 0) {
        const candidate = body.slice(objStart);
        const parsedShorthand = parseToolCalls(
          candidate,
          logger,
          toolIndex,
        ).toolCalls;
        if (parsedShorthand && parsedShorthand.length > 0) {
          return parsedShorthand;
        }
        return [
          {
            name: EXECUTE_TOOL_ALIAS,
            arguments: {},
            rawArguments: candidate,
          },
        ];
      }
    }
  }
  if (toolIndex && call.args.trimStart().startsWith("{")) {
    const afterTagToken = /^([\w.:-]+)(?:[\s<>{]|$)/.exec(
      body.replace(/^functions\./, ""),
    )?.[1];
    if (afterTagToken && toolIndex.has(afterTagToken)) {
      return (
        normalizePromptToolCalls(
          { name: afterTagToken, arguments: call.args },
          logger,
          toolIndex,
        ) ?? null
      );
    }
  }
  return null;
}

function recoverGatewayNativeToolCall(
  call: { name: string; args: string },
  logger: EndpointLogger,
  toolIndex: PromptToolIndex | null,
): ParsedToolCall[] {
  const normalizedName = call.name.replace(/^functions\./, "");
  const isKnownTool = toolIndex?.has(normalizedName) ?? false;
  if (!isKnownTool) {
    const lastThinkClose = call.name.lastIndexOf("</think>");
    const afterThink =
      lastThinkClose >= 0
        ? call.name.slice(lastThinkClose + "</think>".length).trim()
        : "";
    if (
      call.name.includes("<") ||
      call.name.includes(">") ||
      call.name.includes("{")
    ) {
      const embedded = parseToolCalls(call.name, logger, toolIndex).toolCalls;
      if (embedded && embedded.length > 0) {
        return mergeGatewayArgsIfEmpty(embedded, call, logger, toolIndex);
      }
      // Same-line JSON or unwrapped GLM XML after `</think>` (no newline, so
      // scanToolCalls's line-start matcher could not see `{`/`[` inside the
      // full string; prod 2026-12-22 DZWEvd3gIKMqjcpw on Venice GLM 5.3 Flash).
      if (afterThink.length > 0) {
        const postThink = parseToolCalls(
          afterThink,
          logger,
          toolIndex,
        ).toolCalls;
        if (postThink && postThink.length > 0) {
          return mergeGatewayArgsIfEmpty(postThink, call, logger, toolIndex);
        }
        if (afterThink.includes("<") || afterThink.includes(">")) {
          const wrappedPostThink = parseToolCalls(
            `<tool_call>${afterThink}</tool_call>`,
            logger,
            toolIndex,
          ).toolCalls;
          if (wrappedPostThink && wrappedPostThink.length > 0) {
            return mergeGatewayArgsIfEmpty(
              wrappedPostThink,
              call,
              logger,
              toolIndex,
            );
          }
        }
      }
      // Gateway stripped `<tool_call>` and placed GLM `<arg_key>`/`<arg_value>`
      // or `name>{json}` directly into `function.name`.
      const wrapped = parseToolCalls(
        `<tool_call>${call.name}</tool_call>`,
        logger,
        toolIndex,
      ).toolCalls;
      if (wrapped && wrapped.length > 0) {
        return mergeGatewayArgsIfEmpty(wrapped, call, logger, toolIndex);
      }
      // Gateway truncated `<tool_calls>`/`<tool_call>` at 1024 chars mid-JSON,
      // wrapped an unoffered tool in `<tool_call>` while `execute-tool` is
      // offered, or stripped the opening tag leaving only `</tool_call>` (prod
      // 2026-12-23 DZWEvd3gIKMqjcpw on Venice GLM 5.3 Flash).
      let lastOpenEnd = -1;
      for (const match of call.name.matchAll(
        /<\|?(?:tool_calls?|function_calls?)(?:_start|_begin|_section_begin)?\|?>/gi,
      )) {
        lastOpenEnd = match.index + match[0].length;
      }
      if (lastOpenEnd >= 0) {
        const bodyAfterTag = call.name
          .slice(lastOpenEnd)
          .replace(/<\/(?:tool_calls?|function_calls?)\s*[>\]]\s*$/i, "");
        const recovered = recoverUnparsedGatewayBody(
          bodyAfterTag,
          call,
          logger,
          toolIndex,
        );
        if (recovered && recovered.length > 0) {
          return recovered;
        }
      } else {
        let lastCloseStart = -1;
        for (const match of call.name.matchAll(
          /<\/(?:tool_calls?|function_calls?)\s*[>\]]/gi,
        )) {
          lastCloseStart = match.index;
        }
        if (lastCloseStart > 0) {
          const recovered = recoverUnparsedGatewayBody(
            call.name.slice(0, lastCloseStart),
            call,
            logger,
            toolIndex,
          );
          if (recovered && recovered.length > 0) {
            return recovered;
          }
        }
      }
      // Gateway stripped both `<tool_call>` and `</tool_call>` leaving prose
      // or non-tool tags before `{...}` or `name>{...}` on a single line.
      if (call.name.includes("{")) {
        const recovered = recoverUnparsedGatewayBody(
          call.name,
          call,
          logger,
          toolIndex,
        );
        if (recovered && recovered.length > 0) {
          return mergeGatewayArgsIfEmpty(recovered, call, logger, toolIndex);
        }
      }
    }
    // Gateway already parsed JSON arguments into `function.arguments`, while
    // `function.name` has stray reasoning glued onto a known tool name (either
    // before or after `</think>`).
    if (toolIndex && call.args.trimStart().startsWith("{")) {
      const leadingToken = /^([\w.:-]+)(?:[\s<>{]|$)/.exec(
        normalizedName.trimStart(),
      )?.[1];
      if (leadingToken && toolIndex.has(leadingToken)) {
        return (
          normalizePromptToolCalls(
            { name: leadingToken, arguments: call.args },
            logger,
            toolIndex,
          ) ?? []
        );
      }
      if (afterThink.length > 0) {
        const postThinkToken = /^([\w.:-]+)(?:[\s<>{]|$)/.exec(
          afterThink.replace(/^functions\./, ""),
        )?.[1];
        if (postThinkToken && toolIndex.has(postThinkToken)) {
          return (
            normalizePromptToolCalls(
              { name: postThinkToken, arguments: call.args },
              logger,
              toolIndex,
            ) ?? []
          );
        }
      }
    }
  }
  return (
    normalizePromptToolCalls(
      { name: call.name, arguments: call.args },
      logger,
      toolIndex,
    ) ?? []
  );
}

export async function processStreamingResponseWithToolCalls(
  response: Response,
  logger: EndpointLogger,
  providerName: string,
  waitForUsage = false,
  /** Observe the original chunk for billing. A replacement is forwarded when
   * an adapter needs to normalize its provider's response. */
  onUpstreamChunk?: (chunk: OpenAIResponse) => OpenAIResponse | void,
  /** When false (e.g. tool_choice: "none"), strip any `<tool_calls>` markup
   *  the model echoed from history instead of emitting tool_calls chunks that
   *  would violate toolChoice="none" in the AI SDK. */
  allowToolCalls = true,
  /** Tools offered on this request: non-canonical call formats only count
   *  when they name one of these (no false positives on JSON answers). */
  tools?: readonly OpenAITool[],
  requestedModel?: string,
  /** Optional single retry when the upstream closes an HTTP 200 stream before
   *  emitting any output or error frame (prod 2026-12-14 ndO5A98IfI5vyAVb). */
  retryEmptyStream?: {
    readonly signal?: AbortSignal | null;
    readonly resend: () => Promise<Response>;
    readonly onAccepted?: (
      response: Response,
      completedFirstAttempt: boolean,
    ) => void;
    /**
     * The consumer understands the in-band replace marker
     * (ATTEMPT_REPLACED_MARKER_KEY): an attempt that closed without a finish
     * after visible text is re-sent once too, and the marker drops the cut
     * text before the replacement streams (prod lpitc5DpkV0qd6eI 2026-12-18:
     * UncensoredLM closed the connection 4 chars into the answer, 72 turns
     * failed with partial text).
     */
    readonly replaceVisible?: boolean;
  },
  /** The finished response's text/reasoning shape, without its text. The
   *  turn's "ended without answer text" row carries it (prod 2026-12-14
   *  H4g9I5BKynq7WET3: a Venice step ended "stop" after 312 reasoning tokens
   *  with no visible text and nothing said where the other output went). */
  onResponseShape?: (shape: PromptResponseShape) => void,
  /** The limits serialized on the provider wire, without prompt content. */
  requestTokenLimits?: PromptRequestTokenLimits,
  /** The request's signal: a stopped answer is no broken one. */
  signal: AbortSignal | null | undefined = retryEmptyStream?.signal,
): Promise<Response> {
  const toolIndex = indexPromptTools(tools);
  const streamReceipt = crypto.randomUUID();
  const encoder = new TextEncoder();

  let accumulatedContent = "";
  let baseId = "";
  let created = 0;
  let model = "";
  let usage: OpenAIResponse["usage"] | undefined;
  let finishReason: string | null = null;
  let hasFinished = false;
  let hasSentFinalChunks = false;
  let completedWithOutput = false;
  let upstreamToolCallChunks = 0;
  /** Names of delta fields with a value that nothing here reads. */
  const unreadDeltaFields = new Set<string>();
  /** Native tool calls the gateway parsed itself, by delta index. */
  const nativeCalls = new Map<
    number,
    { name: string; args: string; deltaCount: number }
  >();
  let activeResponse = response;
  /** A `<tool_calls>` tag was seen: the rest of the response is tool markup. */
  let hasDetectedToolCalls = false;
  /** accumulatedContent[0, forwardedUpTo) has been streamed as visible text. */
  let forwardedUpTo = 0;
  let forwardedReasoningChars = 0;
  /** The reasoning text of this attempt (wire `reasoning_content`/`reasoning`). */
  let accumulatedReasoning = "";
  /** Index of the `<tool_calls>` tag once detected. */
  let toolMarkupStart = 0;
  /** Set when the markup cap cut the upstream read short. */
  let runawayCutOff = false;
  /** Content length at the last scan (bounds rescans of a long held block). */
  let lastScanLength = 0;
  // Keep the scanner's category for chunks that cannot resolve its candidate.
  let markupKind: ToolCallHoldKind | undefined;
  /** Echoed "[Tool Result for ...]" blocks dropped from the visible text. */
  let echoedToolResults = 0;
  /**
   * The finished reply was nothing but echoed tool results: the final chunks
   * wait while the request is re-sent once (prod BkNCGxl8eoqxY01u
   * 2026-12-18: UncensoredLM answered a tool step with 49 tokens that were
   * all an echoed tool result, finish "stop", and the user got an empty
   * answer error; RROHPowmZFZ7nQR2 12-16 was the same).
   */
  let echoOnlyRetryRequested = false;
  let echoOnlyRetried = false;

  const activeResponseReceipt = (): {
    providerRequestId: string | null;
    providerEdgeRequestId: string | null;
    providerResponseDate: string | null;
  } => ({
    providerRequestId:
      readStreamTraceId(activeResponse.headers.get("x-request-id")) ??
      readStreamTraceId(activeResponse.headers.get("request-id")) ??
      readStreamTraceId(baseId),
    providerEdgeRequestId: readStreamTraceId(
      activeResponse.headers.get("cf-ray"),
    ),
    providerResponseDate: readProviderResponseDate(activeResponse.headers),
  });

  const enqueueContent = (
    controller: ReadableStreamDefaultController,
    content: string,
  ): void => {
    const chunk: OpenAIResponse = {
      id: baseId,
      object: "chat.completion.chunk",
      created,
      model,
      choices: [{ index: 0, delta: { content } }],
    };
    controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
  };

  const sendFinalChunks = (
    controller: ReadableStreamDefaultController,
  ): void => {
    if (hasSentFinalChunks) {
      return;
    }
    hasSentFinalChunks = true;
    if (finishReason === "content_filter") {
      // The refusal terminates the step. Its held-back text and tool markup
      // must never become executable tool calls.
      accumulatedContent = accumulatedContent.slice(0, forwardedUpTo);
      hasDetectedToolCalls = false;
    }

    logger.debug(`[${providerName}] Sending final chunks`, {
      hasContent: !!accumulatedContent,
      contentLength: accumulatedContent.length,
      hasUsage: !!usage,
      usage: {
        promptTokens: usage?.prompt_tokens,
        completionTokens: usage?.completion_tokens,
        totalTokens: usage?.total_tokens,
      },
      hasDetectedToolCalls,
    });

    if (!hasDetectedToolCalls) {
      const echo = stripEchoedToolResults(
        accumulatedContent,
        forwardedUpTo,
        true,
      );
      echoedToolResults += echo.stripped;
      accumulatedContent = echo.content;
    }
    if (
      !echoOnlyRetried &&
      retryEmptyStream !== undefined &&
      !retryEmptyStream.signal?.aborted &&
      finishReason === "stop" &&
      echoedToolResults > 0 &&
      !hasDetectedToolCalls &&
      accumulatedContent.trim() === "" &&
      forwardedReasoningChars === 0
    ) {
      echoOnlyRetryRequested = true;
      hasSentFinalChunks = false;
      return;
    }
    if (echoedToolResults > 0) {
      logger.info(`[${providerName}] Dropped echoed tool-result blocks`, {
        model,
        blocks: echoedToolResults,
      });
    }

    // Decide everything still held back (a block that only closed in the
    // finish chunk, or a candidate that turned out to be text). A parser
    // failure is held: it is only an error when the call cannot go back to
    // the model (see unparsedToolCall).
    const held: {
      parseFailure: {
        message: string;
        evidence: LoggerMetadata | undefined;
      } | null;
      namelessCalls: boolean;
    } = { parseFailure: null, namelessCalls: false };
    const scanLogger: EndpointLogger = {
      info: (message, ...metadata) => logger.info(message, ...metadata),
      warn: (message, ...metadata) => {
        held.namelessCalls ||= message === NAMELESS_CALL_DROPPED;
        logger.warn(message, ...metadata, {
          provider: providerName,
          model,
          ...activeResponseReceipt(),
        });
      },
      vibe: (message, ...metadata) => logger.vibe(message, ...metadata),
      debug: (message, ...metadata) => logger.debug(message, ...metadata),
      error: (message, evidence) => {
        held.parseFailure = { message, evidence };
      },
      isDebugEnabled: logger.isDebugEnabled,
    };
    const finalScan = scanToolCalls(
      accumulatedContent,
      hasDetectedToolCalls ? toolMarkupStart : forwardedUpTo,
      toolIndex,
      true,
      allowToolCalls ? scanLogger : null,
    );
    let returnedUnparsed = false;
    // Set when the markup row above already carries the parser evidence.
    let parseFailureReported = false;
    const firstBlock = finalScan.blocks[0];
    if (!hasDetectedToolCalls && firstBlock) {
      hasDetectedToolCalls = true;
      toolMarkupStart = firstBlock.start;
    }
    const parsedToolCalls = finalScan.blocks.flatMap((block) => block.calls);
    let toolCalls =
      allowToolCalls && parsedToolCalls.length > 0
        ? [
            ...parsedToolCalls,
            // A call lost next to one that parsed goes back as a tool error
            // too: the turn ran half of what the model asked for and never
            // told it (prod 2026-12-25 Tb6wjlQH, 2026-12-26 lWwFcJP1).
            ...(held.namelessCalls
              ? [{ name: providerToolErrorName.missingName, arguments: {} }]
              : []),
            ...(held.parseFailure
              ? [{ name: providerToolErrorName.malformedMarkup, arguments: {} }]
              : []),
          ]
        : undefined;

    // A new call format shows up here before a customer has to report it.
    const unread =
      allowToolCalls && toolIndex && !hasDetectedToolCalls
        ? unreadCallTags(accumulatedContent, toolIndex)
        : null;
    if (unread) {
      logger.warn("[PromptTools] Tool-call markup was shown as text", {
        provider: providerName,
        model,
        tags: unread,
      });
    }

    // Release visible text not streamed yet: a held-back partial tag that
    // never became `<tool_calls>` ("... <" at the very end), or text that
    // arrived in the finish chunk itself.
    const releaseEnd = hasDetectedToolCalls
      ? toolMarkupStart
      : accumulatedContent.length;
    if (releaseEnd > forwardedUpTo) {
      enqueueContent(
        controller,
        accumulatedContent.slice(forwardedUpTo, releaseEnd),
      );
      forwardedUpTo = releaseEnd;
    }
    if (!allowToolCalls && hasDetectedToolCalls) {
      logger.info(
        `[${providerName}] Dropped tool-call markup while toolChoice=none`,
        {
          model,
          visibleOutputChars: toolMarkupStart,
          markupChars: accumulatedContent.length - toolMarkupStart,
          finishReason,
        },
      );
    } else if (hasDetectedToolCalls && !toolCalls) {
      // Markup that never parsed: nothing reaches the user from it, so make
      // the turn diagnosable (the loop reports it as an empty answer).
      const markup = accumulatedContent.slice(toolMarkupStart);
      // Same closing forms the parser accepts, including `</tool_calls]`.
      const hasClosingTag = /<\/tool_calls?\s*[>\]]/.test(markup);
      const closingTagAt = markup.search(/<\/tool_calls?\s*[>\]]/);
      const body = markup
        .slice(
          TOOL_CALLS_TAG.length,
          closingTagAt < 0 ? undefined : closingTagAt,
        )
        .trim();
      const firstBodyChar = /^<tool_calls>\s*(\S)/.exec(markup)?.[1];
      // Venice Uncensored 1.2 can end a visible answer with a complete
      // empty JSON array and finish_reason=stop. It requested zero calls.
      // Leave empty answers, contradictory finishes and malformed markup
      // on the diagnostic path.
      const emptyToolListAfterAnswer =
        finishReason === "stop" &&
        /^<tool_calls>[\t\n\r ]*\[[\t\n\r ]*\][\t\n\r ]*<\/tool_calls>[\t\n\r ]*$/.test(
          markup,
        ) &&
        accumulatedContent.slice(0, toolMarkupStart).trim() !== "";
      if ((hasClosingTag && body === "") || emptyToolListAfterAnswer) {
        // `<tool_calls></tool_calls>`: the model asked for nothing (prod
        // 2026-11-27, Uncensored LM after a full answer). Nothing was lost.
        logger.info(`[${providerName}] Empty tool-call block ignored`, {
          model,
          visibleOutputChars: toolMarkupStart,
          finishReason,
        });
      } else {
        const unfinished =
          allowToolCalls && !hasClosingTag && !runawayCutOff
            ? unfinishedToolCall(markup)
            : null;
        const unparsedDecision =
          !unfinished && allowToolCalls && hasClosingTag && !runawayCutOff
            ? explainUnparsedToolCall(body, toolIndex)
            : null;
        const unparsed = unparsedDecision?.call ?? null;
        if (unfinished) {
          toolCalls = [unfinished];
        } else if (unparsed) {
          toolCalls = [unparsed];
          returnedUnparsed = true;
          // The chat loop reports whether the model's next request carried
          // the invalid-input error (validation-failure.ts).
          logger.info(
            `[${providerName}] Returned an unparsed tool call to the model`,
            {
              model,
              markupChars: markup.length,
              bodyChars: body.length,
              // Which format failed, without the model's text.
              markupBodyShape: maskedMarkupShape(body),
              markupBodyTailShape: maskedMarkupTailShape(body),
              markupTagNames: markupTagNames(body),
              // Set when the call went back through execute-tool.
              unofferedToolName:
                unparsed.name === EXECUTE_TOOL_ALIAS &&
                calledToolName(body) !== EXECUTE_TOOL_ALIAS
                  ? calledToolName(body)
                  : null,
              visibleOutputChars: toolMarkupStart,
              finishReason,
              parserEvidence: held.parseFailure?.evidence ?? null,
            },
          );
        }
        // An unfinished call goes back to the model as invalid tool input, so
        // it can resend it in this turn; the chat loop reports whether its
        // next request carried that error (validation-failure.ts).
        if (!unparsed) {
          parseFailureReported = true;
          const evidence = {
            markupBoundary: {
              endsWithArray: body.endsWith("]"),
              endsWithObject: body.endsWith("}"),
              endsWithCodeFence: body.endsWith("```"),
            },
            markupBodyKind:
              firstBodyChar === "["
                ? "array"
                : firstBodyChar === "{"
                  ? "object"
                  : firstBodyChar === "<"
                    ? "tag"
                    : "text-or-empty",
            hasJsonNameField: /"name"\s*:/.test(markup),
            // Structure of the body without its text (prod 2026-12-11
            // IgLNNzBK: a 209-char body that is neither JSON nor a tag).
            markupBodyShape: maskedMarkupShape(body),
            markupBodyTailShape: maskedMarkupTailShape(body),
            markupTagNames: markupTagNames(body),
            // The tool a closed block named when it is not offered.
            unofferedToolName:
              unparsedDecision?.reason === "tool-not-offered"
                ? calledToolName(body)
                : null,
            executeToolOffered: toolIndex?.has(EXECUTE_TOOL_ALIAS) ?? false,
            offeredToolCount: toolIndex?.size ?? 0,
            hasJsonArgumentsField: /"arguments"\s*:/.test(markup),
            // Why the block could not go back to the model as invalid input.
            notReturnedBecause: unparsedDecision?.reason ?? null,
            model,
            markupChars: markup.length,
            hasClosingTag,
            parseStage: runawayCutOff
              ? "markup-limit"
              : hasClosingTag
                ? "closed-block-rejected"
                : "incomplete-block",
            containsNamedCall: /<tool_call(?:\s|>)|<function(?:\s|>)/i.test(
              markup,
            ),
            visibleOutputChars: toolMarkupStart,
            finishReason,
            runawayCutOff,
            ...activeResponseReceipt(),
            providerResponseId: readStreamTraceId(baseId),
            // The parser's own failure evidence for this same block: one
            // row per event instead of a second "Failed to parse tool
            // calls JSON" error (prod 2026-12-09 a7960ba8).
            parserEvidence: held.parseFailure?.evidence ?? null,
            upstreamUsageReceived: usage !== undefined,
            hasCodeFence: body.includes("```"),
          };
          if (unfinished) {
            logger.info(
              `[${providerName}] Returned an unfinished tool call to the model`,
              evidence,
            );
          } else {
            logger.warn(
              `[${providerName}] Tool-call markup did not parse`,
              evidence,
            );
            // The format reminder itself contains the opening tag. An
            // isolated tag in prose does not establish a tool attempt.
            const hasProtocolPayload =
              firstBodyChar === "[" ||
              firstBodyChar === "{" ||
              evidence.containsNamedCall;
            if (
              allowToolCalls &&
              finishReason !== "content_filter" &&
              (hasClosingTag || hasProtocolPayload) &&
              !/^\[\s*\]$/.test(body) &&
              nativeCalls.size === 0
            ) {
              toolCalls = [
                {
                  name:
                    unparsedDecision?.reason === "no-name"
                      ? providerToolErrorName.missingName
                      : providerToolErrorName.malformedMarkup,
                  arguments: {},
                },
              ];
            }
          }
        }
      }
    }
    if (held.parseFailure && !returnedUnparsed && !parseFailureReported) {
      // One block failed while another parsed (or no block was detected):
      // the row names the vendor and model like the markup row does (prod
      // 2026-12-14 9asM3d0mk-pvD0N7 carried only parser evidence).
      logger.error(held.parseFailure.message, held.parseFailure.evidence, {
        provider: providerName,
        model,
        ...activeResponseReceipt(),
        parsedToolCalls: parsedToolCalls.length,
        toolMarkupDetected: hasDetectedToolCalls,
        finishReason,
      });
    }

    // The gateway parsed the call into native tool_calls itself: run those
    // instead of dropping them (the turn ended with no answer and no call).
    const gatewayInputs = new Map<
      ParsedToolCall,
      { chars: number; deltaCount: number }
    >();
    if (!toolCalls && allowToolCalls && finishReason !== "content_filter") {
      // Same normalization as prompt markup: tool-name aliases, unoffered
      // tools through execute-tool, string arguments that are not JSON.
      // When a gateway leaks stray reasoning + a complete `<tool_calls>` block
      // into `function.name` (prod 2026-12-22 de6d8c8e, GLM 5.3 Flash on
      // Venice), extract the embedded block instead of passing the garbled
      // string as an unknown tool name.
      const native = [...nativeCalls.entries()]
        .toSorted(([a], [b]) => a - b)
        .flatMap(([, call]) => {
          const parsed = recoverGatewayNativeToolCall(call, logger, toolIndex);
          const recovered =
            parsed.length > 0
              ? parsed
              : [
                  {
                    name: call.name.trim()
                      ? providerToolErrorName.malformedMarkup
                      : providerToolErrorName.missingName,
                    arguments: {},
                  },
                ];
          for (const entry of recovered) {
            gatewayInputs.set(entry, {
              chars: call.args.length,
              deltaCount: call.deltaCount,
            });
          }
          return recovered;
        });
      if (native.length > 0) {
        toolCalls = native;
        logger.info(`[${providerName}] Ran gateway-parsed native tool calls`, {
          model,
          calls: native.length,
          toolNames: native.map((call) => call.name),
        });
      }
    }

    // When we detect tool calls, we've already forwarded the content chunks
    // from the API (which includes role and text content before the <)
    // So we should NOT re-send the text content here - it's already been streamed
    // We only need to send tool calls and finish chunk

    // Send tool calls chunk if present (always send these, they're new)
    if (toolCalls && toolCalls.length > 0) {
      // Send each tool call in a separate chunk with proper index
      const { providerRequestId } = activeResponseReceipt();
      toolCalls.forEach((tc, idx) => {
        const id = `call_${baseId}_${idx}`;
        const { text: argumentsText, repair } = repairToolArguments(
          tc.rawArguments ?? JSON.stringify(tc.arguments),
          finishReason === "stop" || finishReason === "tool_calls",
        );
        const gatewayInput = gatewayInputs.get(tc);
        // The loop can tell whether an empty synthesized object came from
        // prompt markup or from a gateway delta with no arguments.
        rememberToolCallWireEvidence(id, {
          provider: providerName,
          host: null,
          providerRequestId,
          promptSource: gatewayInput ? "gateway-native" : "markup",
          gatewayArgumentChars: gatewayInput?.chars,
          markupChars: gatewayInput
            ? undefined
            : accumulatedContent.length - toolMarkupStart,
          deltaCount: gatewayInput?.deltaCount ?? 0,
          firstParsableChars: null,
          finalChars: argumentsText.length,
          // An unparsable text is reported by the loop with its own evidence.
          repair: repair === "unparsable" ? "none" : repair,
        });
        const toolCallChunk: OpenAIResponse = {
          id: baseId,
          object: "chat.completion.chunk",
          created,
          model,
          choices: [
            {
              index: 0,
              delta: {
                tool_calls: [
                  {
                    index: idx,
                    id,
                    type: "function",
                    function: {
                      name: tc.name,
                      // Unparseable string arguments go through as-is: the
                      // AI SDK reports invalid tool input and the model retries.
                      arguments: argumentsText,
                    },
                  },
                ],
              },
              finish_reason: undefined,
            },
          ],
        };
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(toolCallChunk)}\n\n`),
        );
      });
    }

    onResponseShape?.({
      ...promptResponseShape({
        content: accumulatedContent,
        reasoningChars: forwardedReasoningChars,
        visibleChars: forwardedUpTo,
        toolMarkupDetected: hasDetectedToolCalls,
        toolCallCount: toolCalls?.length ?? 0,
        echoedToolResults,
        finishReason,
      }),
      // Join empty answers to a supplier request, including clean finish
      // frames that only delivered reasoning or whitespace.
      ...(!toolCalls?.length &&
      (finishReason === "tool_calls" || accumulatedContent.trim() === "")
        ? {
            ...activeResponseReceipt(),
            // Billed output that reached no field we read: native tool deltas
            // on this prompt route, or fields we do not know (names only;
            // prod C3HdvJ8jnPbQXxP8: 6 output tokens, no text, finish "stop").
            upstreamToolCallChunks,
            unreadDeltaFields:
              [...unreadDeltaFields].toSorted().join(",") || null,
          }
        : {}),
    });

    // Send finish chunk with usage data
    // Use "tool_calls" if we have tool calls, otherwise use "stop"
    const effectiveFinishReason = runawayCutOff
      ? "length"
      : toolCalls && toolCalls.length > 0
        ? "tool_calls"
        : finishReason || "stop";

    completedWithOutput =
      effectiveFinishReason === "tool_calls"
        ? (toolCalls?.length ?? 0) > 0
        : (effectiveFinishReason === "stop" ||
            effectiveFinishReason === "length") &&
          !runawayCutOff &&
          accumulatedContent.trim() !== "";

    const finishChunk: OpenAIResponse = {
      id: baseId,
      object: "chat.completion.chunk",
      created,
      model,
      choices: [
        {
          index: 0,
          delta: {},
          finish_reason: effectiveFinishReason,
        },
      ],
      usage,
    };
    controller.enqueue(
      encoder.encode(`data: ${JSON.stringify(finishChunk)}\n\n`),
    );

    // Send [DONE]
    controller.enqueue(encoder.encode("data: [DONE]\n\n"));
  };

  let activeReader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  let cancelled = false;
  const logIncompleteStream = (
    evidence: Record<string, LoggerMetadata>,
    recovered: boolean,
    replacementRequestId: string | null = null,
  ): void => {
    logger.error(
      `[${providerName}] Upstream stream ended before the completion event`,
      {
        ...evidence,
        recovered,
        occurrenceEvidence: {
          model: evidence["model"],
          providerRequestId: evidence["providerRequestId"],
          proxyRequestId: evidence["proxyRequestId"],
          answerChars: evidence["forwardedChars"],
          upstreamFailureKind: evidence["upstreamFailureKind"],
          replacementRequestId,
          recovered,
        },
      },
    );
  };

  const stream = new ReadableStream({
    cancel(reason): void {
      cancelled = true;
      void activeReader?.cancel(reason).catch(() => undefined);
    },
    async start(controller): Promise<void> {
      if (!response.body) {
        controller.close();
        return;
      }

      let reader = response.body.getReader();
      let events = new SseEventDecoder();
      activeReader = reader;
      let openedAt = performance.now();
      let firstChunkAt: number | null = null;
      let lastChunkAt: number | null = null;
      let receivedChunks = 0;
      let sawDoneMarker = false;
      let nativeToolCallsForwarded = false;
      let dataAfterDone = false;
      let upstreamErrorReceived = false;
      let upstreamErrorCode: string | number | undefined;
      // The vendor's own words: a bare 403 does not say what was refused.
      let upstreamErrorMessage: string | undefined;
      let upstreamReason: ReturnType<typeof providerErrorTranslationKey> = null;
      let malformedEvents = 0;
      let missingChoiceIndexEvents = 0;
      let retriedEmptyStream = false;
      let firstIncomplete: Record<string, LoggerMetadata> | undefined;
      let replacedEcho: Record<string, LoggerMetadata> | undefined;
      let echoOnlyResend = false;
      const buildIncompleteEvidence = ({
        recovered = false,
        emittedIncompleteError = false,
        retryBlockedBy,
        retryFailure = null,
        retrying,
        bufferedTailChars = 0,
        closedAt = performance.now(),
      }: {
        recovered?: boolean;
        emittedIncompleteError?: boolean;
        retryBlockedBy: string | null;
        retryFailure?: Record<string, LoggerMetadata> | null;
        retrying?: boolean;
        bufferedTailChars?: number;
        closedAt?: number;
      }): Record<string, LoggerMetadata> => ({
        providerName,
        model: requestedModel ?? model,
        providerModel: model || undefined,
        responseHost: URL.parse(activeResponse.url)?.hostname,
        providerRequestId: readStreamTraceId(baseId),
        proxyRequestId:
          readStreamTraceId(activeResponse.headers.get("sb-request-id")) ??
          readStreamTraceId(activeResponse.headers.get("x-request-id")),
        upstreamFailureKind: upstreamErrorReceived
          ? "wire-error"
          : "missing-finish",
        upstreamErrorCode,
        upstreamErrorMessage,
        upstreamReason,
        recovered,
        ...(retrying !== undefined ? { retrying } : {}),
        retryBlockedBy,
        ...(retryFailure ? { retryFailure } : {}),
        accumulatedChars: accumulatedContent.length,
        forwardedChars: forwardedUpTo,
        toolMarkupDetected: hasDetectedToolCalls,
        usageReceived: usage !== undefined,
        bufferedTailChars,
        sawDoneMarker,
        streamFailureEvidence: {
          ...requestTokenLimits,
          forwardedReasoningChars,
          malformedEvents,
          missingChoiceIndexEvents,
          recoveredTextOnly: recovered,
          dataAfterDone,
          sentFinalChunks: hasSentFinalChunks,
          finishReason,
          upstreamErrorReceived,
          emittedIncompleteError,
          httpStatus: activeResponse.status,
          providerModelReported: model !== "",
          requestedModel,
          responseId: readStreamTraceId(baseId),
          proxyRequestId:
            readStreamTraceId(activeResponse.headers.get("sb-request-id")) ??
            readStreamTraceId(activeResponse.headers.get("x-request-id")),
          edgeRayId: readStreamTraceId(activeResponse.headers.get("cf-ray")),
          receivedChunks,
          streamElapsedMs: Math.round(closedAt - openedAt),
          firstChunkMs:
            firstChunkAt === null ? null : Math.round(firstChunkAt - openedAt),
          lastChunkAgoMs:
            lastChunkAt === null ? null : Math.round(closedAt - lastChunkAt),
          concurrentFailures: recordUpstreamStreamFailure(providerName),
        },
      });
      /** What follows is a new attempt: nothing of the last one counts. */
      const forgetAttempt = (): void => {
        openedAt = performance.now();
        firstChunkAt = null;
        lastChunkAt = null;
        receivedChunks = 0;
        sawDoneMarker = false;
        nativeToolCallsForwarded = false;
        dataAfterDone = false;
        malformedEvents = 0;
        missingChoiceIndexEvents = 0;
        upstreamToolCallChunks = 0;
        unreadDeltaFields.clear();
        nativeCalls.clear();
        baseId = "";
        created = 0;
        model = "";
        usage = undefined;
        accumulatedContent = "";
        accumulatedReasoning = "";
        forwardedUpTo = 0;
        forwardedReasoningChars = 0;
        echoedToolResults = 0;
        finishReason = null;
        hasFinished = false;
        hasSentFinalChunks = false;
        hasDetectedToolCalls = false;
        toolMarkupStart = 0;
        lastScanLength = 0;
        markupKind = undefined;
      };
      const readFrom = (
        nextResponse: Response,
        body: NonNullable<Response["body"]>,
      ): void => {
        activeResponse = nextResponse;
        reader.releaseLock();
        reader = body.getReader();
        activeReader = reader;
        events = new SseEventDecoder();
        forgetAttempt();
      };
      const resendEchoOnlyReply = async (): Promise<boolean> => {
        if (retryEmptyStream === undefined || retriedEmptyStream) {
          return false;
        }
        retriedEmptyStream = true;
        const echoEvidence = {
          model: requestedModel ?? model,
          providerModel: model || undefined,
          echoedBlocks: echoedToolResults,
          outputTokens: usage?.completion_tokens,
          responseId: readStreamTraceId(baseId),
        };
        const retryResponse = await retryEmptyStream.resend().catch(() => null);
        if (cancelled) {
          void retryResponse?.body?.cancel().catch(() => undefined);
          return true;
        }
        if (
          !retryResponse ||
          !retryResponse.ok ||
          !retryResponse.body ||
          !retryResponse.headers
            .get("content-type")
            ?.includes("text/event-stream") ||
          retryEmptyStream.signal?.aborted
        ) {
          void retryResponse?.body?.cancel().catch(() => undefined);
          logger.warn(
            `[${providerName}] Reply was only an echoed tool result; the re-send failed`,
            { ...echoEvidence, resendStatus: retryResponse?.status ?? null },
          );
          return false;
        }
        replacedEcho = {
          ...echoEvidence,
          proxyRequestId:
            readStreamTraceId(activeResponse.headers.get("sb-request-id")) ??
            readStreamTraceId(activeResponse.headers.get("x-request-id")),
        };
        retryEmptyStream.onAccepted?.(retryResponse, true);
        readFrom(retryResponse, retryResponse.body);
        return true;
      };

      const logInvalidEvent = (
        failureKind: "invalid-shape" | "invalid-json" | "processing-error",
        eventChars: number,
        endedWithoutLineBreak: boolean,
      ): void => {
        malformedEvents += 1;
        const evidence = {
          failureKind,
          lineChars: eventChars,
          endedWithoutLineBreak,
          receivedChunks,
          responseId: readStreamTraceId(baseId),
          requestId:
            readStreamTraceId(activeResponse.headers.get("sb-request-id")) ??
            readStreamTraceId(activeResponse.headers.get("x-request-id")),
          edgeRayId: readStreamTraceId(activeResponse.headers.get("cf-ray")),
          sawDoneMarker,
        };
        logger.error(`[${providerName}] Failed to parse SSE chunk`, {
          ...evidence,
          occurrenceEvidence: evidence,
        });
      };

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (cancelled) {
            return;
          }
          if (!done) {
            lastChunkAt = performance.now();
            firstChunkAt ??= lastChunkAt;
            receivedChunks += 1;
          }
          const bufferedTailChars = done ? events.pendingChars : 0;

          let eventsSinceYield = 0;
          let burstSliceStartedAt = performance.now();
          for (const event of events.read(value)) {
            eventsSinceYield += 1;
            if (
              eventsSinceYield >= STREAM_EVENT_YIELD_CHECK_INTERVAL &&
              performance.now() - burstSliceStartedAt >=
                STREAM_EVENT_YIELD_BUDGET_MS
            ) {
              eventsSinceYield = 0;
              await yieldStreamTurn();
              if (cancelled) {
                return;
              }
              burstSliceStartedAt = performance.now();
            }
            if (activeResponse.body && /(?:^|\n):/.test(event)) {
              reportWirePrelude(activeResponse.body, "comment");
            }
            const jsonStr = sseEventData(event);
            if (jsonStr === "") {
              continue;
            }
            if (jsonStr === "[DONE]") {
              sawDoneMarker = true;
              if (hasFinished && finishReason && !upstreamErrorReceived) {
                if (!hasSentFinalChunks) {
                  sendFinalChunks(controller);
                }
                if (echoOnlyRetryRequested) {
                  if (!done) {
                    void reader.cancel().catch(() => undefined);
                  }
                  echoOnlyResend = true;
                  break;
                }
                // The completion has terminated. A gateway can leave its HTTP
                // body open after DONE, so waiting for EOF stalls the SDK.
                if (!done) {
                  void reader.cancel().catch(() => undefined);
                }
                controller.close();
                return;
              }
              continue;
            }
            dataAfterDone ||= sawDoneMarker;
            const eventChars = event.length - 2;
            const endedWithoutLineBreak = done && !event.endsWith("\n\n\n");
            let parsingJson = true;

            try {
              const rawData = parseJsonData(jsonStr);
              if (attemptReplacedMarkerSchema.safeParse(rawData).success) {
                // The layer below (Gab's fetch) has asked again.
                forgetAttempt();
                controller.enqueue(encoder.encode(`data: ${jsonStr}\n\n`));
                continue;
              }
              const parsedData = parseOpenAIStreamChunk(rawData);
              parsingJson = false;
              if (!parsedData) {
                logInvalidEvent(
                  "invalid-shape",
                  eventChars,
                  endedWithoutLineBreak,
                );
                continue;
              }
              const normalized = onUpstreamChunk?.(parsedData);
              const data = normalized ?? parsedData;

              // Store metadata
              if (data.id) {
                baseId = data.id;
                if (activeResponse.body) {
                  reportWireResponseId(activeResponse.body, data.id);
                }
              }
              if (data.created) {
                created = data.created;
              }
              if (data.model) {
                model = data.model;
              }
              if (data.usage) {
                usage = data.usage;
              }
              if (upstreamErrorReceived) {
                continue;
              }
              if (
                "error" in data &&
                data.error !== undefined &&
                data.error !== null
              ) {
                // Let the SDK surface an explicit upstream failure. A later
                // finish frame must not turn it into a successful answer.
                upstreamErrorReceived = true;
                const error = streamedProviderError.safeParse(data.error).data;
                upstreamErrorCode = error?.code;
                upstreamErrorMessage = error?.message?.slice(0, 300);
                // A refusal names itself in `type` beside a bare 403 code.
                upstreamReason = providerErrorTranslationKey(
                  [error?.code, error?.message].filter(Boolean).join(" "),
                  undefined,
                  { type: error?.type },
                );
                const alreadyLogged = hasStreamFailureReceipt(rawData);
                if (!alreadyLogged) {
                  logger.error(
                    providerName === "GabAI" &&
                      upstreamErrorCode === "insufficient_credit_authorization"
                      ? "[GabAI] Upstream refused the stream credit authorization"
                      : `[${providerName}] Upstream stream ended before the completion event`,
                    buildIncompleteEvidence({
                      retryBlockedBy: "error-event-received",
                      bufferedTailChars,
                    }),
                  );
                }
                // The SDK can handle the error before the supplier sends DONE
                // or closes its body. Mark the receipt before exposing the frame.
                markProviderRequestFailureLogged(readStreamTraceId(baseId));
                const errorFrame = JSON.stringify({
                  ...(isChunkObject(rawData) ? rawData : data),
                  ...(!alreadyLogged &&
                    markStreamFailureReceipt(streamReceipt)),
                });
                controller.enqueue(encoder.encode(`data: ${errorFrame}\n\n`));
                continue;
              }

              // Check if this is a usage-only chunk (comes after finish in some providers)
              if (data.usage && waitForUsage && hasFinished && finishReason) {
                sendFinalChunks(controller);
              }

              // Accumulate content and check for tool calls
              const choice = data.choices?.[0];
              // A singleton choice has an unambiguous index even when the
              // provider omits it. The OpenAI SDK requires that field.
              const missingChoiceIndex =
                choice &&
                (choice.index === undefined || choice.index === null) &&
                data.choices?.length === 1;
              if (missingChoiceIndex) {
                choice.index = 0;
                missingChoiceIndexEvents += 1;
              }
              const delta = choice?.delta;
              const nativeToolCalls = delta?.["tool_calls"];
              for (const [field, sent] of Object.entries(delta ?? {})) {
                if (
                  !READ_DELTA_FIELDS.has(field) &&
                  sent !== null &&
                  sent !== undefined &&
                  sent !== "" &&
                  unreadDeltaFields.size < 8 &&
                  /^[a-z0-9_]{1,40}$/i.test(field)
                ) {
                  unreadDeltaFields.add(field);
                }
              }
              if (
                Array.isArray(nativeToolCalls) &&
                nativeToolCalls.length > 0
              ) {
                upstreamToolCallChunks += 1;
                for (const call of nativeToolCallDeltas.safeParse(
                  nativeToolCalls,
                ).data ?? []) {
                  const index = call.index ?? 0;
                  const known = nativeCalls.get(index);
                  nativeCalls.set(index, {
                    name: known?.name || (call.function?.name ?? ""),
                    args:
                      (known?.args ?? "") + (call.function?.arguments ?? ""),
                    deltaCount: (known?.deltaCount ?? 0) + 1,
                  });
                }
              }
              const hasContentInThisChunk = !!delta?.content;
              const reasoningDelta =
                delta?.reasoning_content || delta?.reasoning || "";
              const hasReasoningInThisChunk = reasoningDelta.length > 0;
              accumulatedReasoning += reasoningDelta;
              const wireBody = activeResponse.body;

              // Visible text of this chunk: forwarded below unless this is the
              // finish chunk (then sendFinalChunks releases it).
              let visibleEnd = forwardedUpTo;
              /** An echoed tool result was cut from the unforwarded text. */
              let echoEdited = false;
              /** Start of an echoed tool result that is still streaming. */
              let echoHoldFrom: number | null = null;
              if (delta?.content) {
                accumulatedContent += delta.content;
                if (!hasDetectedToolCalls) {
                  const echo = stripEchoedToolResults(
                    accumulatedContent,
                    forwardedUpTo,
                    false,
                  );
                  if (echo.stripped > 0) {
                    echoEdited = true;
                    echoedToolResults += echo.stripped;
                    accumulatedContent = echo.content;
                  }
                  echoHoldFrom = echo.holdFrom;
                }
                // A long undecided block (e.g. a fenced call still streaming)
                // only needs a rescan when a chunk could close it; rescanning
                // it on every token is quadratic.
                const heldChars =
                  accumulatedContent.length -
                  delta.content.length -
                  forwardedUpTo;
                const skipRescan =
                  heldChars > 200 &&
                  !/[>`}\]\n]/.test(delta.content) &&
                  accumulatedContent.length - lastScanLength < 2_000;
                if (!hasDetectedToolCalls && !skipRescan) {
                  lastScanLength = accumulatedContent.length;
                  const scan = forwardableEnd(
                    accumulatedContent,
                    forwardedUpTo,
                    toolIndex,
                  );
                  const { end, confirmed } = scan;
                  markupKind = scan.markupKind;
                  visibleEnd =
                    echoHoldFrom === null || confirmed
                      ? end
                      : Math.min(end, echoHoldFrom);
                  if (confirmed) {
                    hasDetectedToolCalls = true;
                    toolMarkupStart = end;
                    logger.info(
                      `[${providerName}] Tool calls detected, stopping forward`,
                      {
                        accumulatedLength: accumulatedContent.length,
                        visibleLength: end,
                      },
                    );
                  }
                }
              }

              if (wireBody) {
                if (hasContentInThisChunk) {
                  // Confirmed prompt-format tool-call markup streams inside
                  // delta.content until the closing tag arrives; report those
                  // tail chunks as "tool-input" so TurnTiming attributes the
                  // generation span to tool-call assembly instead of a false
                  // held-output warning (prod 2026-12-23 Qrep9CwCN3rTtskA).
                  const isToolMarkupTail =
                    hasDetectedToolCalls && visibleEnd <= forwardedUpTo;
                  reportWireOutput(
                    wireBody,
                    isToolMarkupTail ? "tool-input" : "text",
                  );
                } else if (hasReasoningInThisChunk) {
                  reportWireOutput(wireBody, "reasoning");
                } else if (
                  Array.isArray(nativeToolCalls) &&
                  nativeToolCalls.length > 0
                ) {
                  reportWireOutput(wireBody, "tool-input");
                } else if (!choice?.finish_reason && !data.usage) {
                  reportWirePrelude(wireBody, "control");
                }
              }

              // Check for finish but don't send finish chunk yet (wait for usage if needed)
              const currentFinishReason = choice?.finish_reason;
              if (currentFinishReason && !hasFinished) {
                finishReason = currentFinishReason;
                hasFinished = true;

                // If we already have usage (or don't need to wait), send final chunks immediately
                // Otherwise, we'll wait for the usage chunk
                if (
                  usage ||
                  (!waitForUsage && finishReason !== "content_filter")
                ) {
                  sendFinalChunks(controller);
                }
              } else if (!hasFinished && !data.usage && hasContentInThisChunk) {
                // Forward only visible text; tool markup and a partial tag
                // that may still become one stay held back. A chunk that is
                // all visible goes out raw (keeps any extra delta fields).
                const chunkStart =
                  accumulatedContent.length - (delta?.content?.length ?? 0);
                if (
                  !echoEdited &&
                  forwardedUpTo === chunkStart &&
                  visibleEnd === accumulatedContent.length
                ) {
                  const forwarded =
                    normalized || missingChoiceIndex
                      ? JSON.stringify(data)
                      : jsonStr;
                  controller.enqueue(encoder.encode(`data: ${forwarded}\n\n`));
                  nativeToolCallsForwarded ||=
                    Array.isArray(nativeToolCalls) &&
                    nativeToolCalls.length > 0;
                  if (hasReasoningInThisChunk) {
                    forwardedReasoningChars += reasoningDelta.length;
                  }
                } else {
                  if (hasReasoningInThisChunk) {
                    // Forward reasoning even while content is held back for
                    // tool-markup inspection so reasoning models keep streaming.
                    const reasoningOnlyDelta: Record<string, string> = {};
                    if (delta?.reasoning_content) {
                      reasoningOnlyDelta["reasoning_content"] =
                        delta.reasoning_content;
                    } else if (delta?.reasoning) {
                      reasoningOnlyDelta["reasoning"] = delta.reasoning;
                    }
                    const reasoningChunk = JSON.stringify({
                      id: baseId || `chatcmpl-${Date.now()}`,
                      object: "chat.completion.chunk",
                      created: created || Math.floor(Date.now() / 1000),
                      model: model || "unknown",
                      choices: [
                        {
                          index: 0,
                          delta: reasoningOnlyDelta,
                          finish_reason: null,
                        },
                      ],
                    });
                    controller.enqueue(
                      encoder.encode(`data: ${reasoningChunk}\n\n`),
                    );
                    forwardedReasoningChars += reasoningDelta.length;
                  }
                  if (visibleEnd > forwardedUpTo) {
                    enqueueContent(
                      controller,
                      accumulatedContent.slice(forwardedUpTo, visibleEnd),
                    );
                  }
                }
                forwardedUpTo = Math.max(forwardedUpTo, visibleEnd);
                const heldChars = accumulatedContent.length - forwardedUpTo;
                if (heldChars > 0 && !hasDetectedToolCalls && wireBody) {
                  const echoHeld =
                    echoHoldFrom !== null && echoHoldFrom <= visibleEnd;
                  reportWireTextHold(wireBody, {
                    reason: echoHeld
                      ? "echoed-tool-result"
                      : "tool-markup-candidate",
                    heldChars,
                    ...(!echoHeld && markupKind && { markupKind }),
                  });
                }
              } else if (
                !hasFinished &&
                !data.usage &&
                hasReasoningInThisChunk
              ) {
                // Forward reasoning-only chunks (e.g. Venice qwen-3-6-plus
                // streaming delta.reasoning_content before content) so the user
                // sees live thinking and the loop records real streaming progress.
                const forwarded =
                  normalized || missingChoiceIndex
                    ? JSON.stringify(data)
                    : jsonStr;
                controller.enqueue(encoder.encode(`data: ${forwarded}\n\n`));
                nativeToolCallsForwarded ||=
                  Array.isArray(nativeToolCalls) && nativeToolCalls.length > 0;
                forwardedReasoningChars += reasoningDelta.length;
              }

              // Runaway tool-call block: stop reading (closing the upstream
              // stops the generation and its cost) and finish with what we
              // have. A complete call already in the markup still runs.
              if (
                hasDetectedToolCalls &&
                !hasFinished &&
                accumulatedContent.length - toolMarkupStart >
                  MAX_TOOL_CALL_MARKUP_CHARS
              ) {
                runawayCutOff = true;
                hasFinished = true;
                logger.warn(
                  `[${providerName}] Tool-call markup exceeded cap, cutting the stream`,
                  {
                    markupChars: accumulatedContent.length - toolMarkupStart,
                    cap: MAX_TOOL_CALL_MARKUP_CHARS,
                    head: accumulatedContent.slice(
                      toolMarkupStart,
                      toolMarkupStart + 300,
                    ),
                  },
                );
                sendFinalChunks(controller);
                await reader.cancel();
                break;
              }
            } catch (error) {
              logInvalidEvent(
                parsingJson && error instanceof SyntaxError
                  ? "invalid-json"
                  : "processing-error",
                eventChars,
                endedWithoutLineBreak,
              );
            }
          }
          if (runawayCutOff) {
            break;
          }
          if (!echoOnlyResend && done && echoOnlyRetryRequested) {
            echoOnlyResend = true;
          }
          if (!echoOnlyResend && done && hasFinished && finishReason) {
            // EOF without DONE: the final chunks decide the echo-only case.
            if (!hasSentFinalChunks && !upstreamErrorReceived) {
              sendFinalChunks(controller);
            }
            echoOnlyResend = echoOnlyRetryRequested;
          }
          if (echoOnlyResend) {
            echoOnlyResend = false;
            echoOnlyRetryRequested = false;
            echoOnlyRetried = true;
            if (await resendEchoOnlyReply()) {
              continue;
            }
            // The re-send failed: finish with what the first reply left.
            sendFinalChunks(controller);
            controller.close();
            return;
          }
          if (done || (upstreamErrorReceived && sawDoneMarker)) {
            if (!done) {
              // An explicit error followed by DONE also ends the completion.
              void reader.cancel().catch(() => undefined);
            }
            if (upstreamErrorReceived && usage) {
              const usageChunk = JSON.stringify({ choices: [], usage });
              controller.enqueue(encoder.encode(`data: ${usageChunk}\n\n`));
            }
            if (
              hasFinished &&
              finishReason &&
              !hasSentFinalChunks &&
              !upstreamErrorReceived
            ) {
              sendFinalChunks(controller);
            }
            if (!hasFinished && !upstreamErrorReceived && !signal?.aborted) {
              // FreedomGPT can end its short refusal text with [DONE] alone.
              // Accept its clean text-only reply when every character already
              // reached the SDK. A bare EOF or held tool markup is incomplete.
              const recoveredTextOnly =
                missingChoiceIndexEvents > 0 &&
                sawDoneMarker &&
                !dataAfterDone &&
                malformedEvents === 0 &&
                accumulatedContent.length > 0 &&
                forwardedUpTo === accumulatedContent.length &&
                !hasDetectedToolCalls;
              const retryAllowed =
                !retriedEmptyStream &&
                retryEmptyStream !== undefined &&
                !retryEmptyStream.signal?.aborted &&
                !recoveredTextOnly &&
                !nativeToolCallsForwarded;
              // Prompt-format calls stay buffered until a finish frame. EOF
              // during their assembly leaves no tool call for the SDK to run.
              const outputStreamed =
                forwardedUpTo > 0 || forwardedReasoningChars > 0;
              const canRetryEmpty =
                retryAllowed &&
                (!outputStreamed || retryEmptyStream?.replaceVisible === true);
              // Why a cut stream was not re-sent, or why the re-send did not
              // take over. Prod 2026-12-19 t7VBNRDnrryYMjiu: an UncensoredLM
              // reply stopped after 1,081 chars with no retry and no reason
              // on record.
              const retryBlockedBy = canRetryEmpty
                ? null
                : retryEmptyStream === undefined
                  ? "no-retry-transport"
                  : retriedEmptyStream
                    ? "attempt-already-retried"
                    : retryEmptyStream.signal?.aborted
                      ? "request-aborted"
                      : recoveredTextOnly
                        ? "text-recovered"
                        : nativeToolCallsForwarded
                          ? "tool-deltas-forwarded"
                          : "cannot-replace-forwarded-output";
              let retryFailure: Record<string, LoggerMetadata> | null = null;
              const closedAt = performance.now();
              if (canRetryEmpty) {
                retriedEmptyStream = true;
                if (
                  !(await pauseBeforeSameHost(retryEmptyStream.signal)) ||
                  cancelled
                ) {
                  return;
                }
                const retryStartedAt = performance.now();
                const retryResponse = await retryEmptyStream
                  .resend()
                  .catch((error: Error) => {
                    retryFailure = {
                      stage: "open",
                      errorName: error.name,
                      errorMessage: error.message.slice(0, 200),
                    };
                    return null;
                  });
                if (cancelled) {
                  void retryResponse?.body?.cancel().catch(() => undefined);
                  return;
                }
                if (
                  retryResponse &&
                  retryResponse.ok &&
                  retryResponse.body &&
                  retryResponse.headers
                    .get("content-type")
                    ?.includes("text/event-stream") &&
                  !retryEmptyStream.signal?.aborted
                ) {
                  retryEmptyStream.onAccepted?.(retryResponse, false);
                  firstIncomplete = buildIncompleteEvidence({
                    retryBlockedBy,
                    retrying: true,
                    bufferedTailChars,
                    closedAt,
                  });
                  if (forwardedUpTo > 0 || forwardedReasoningChars > 0) {
                    // The consumer drops the cut attempt's text (and
                    // reasoning) before the replacement streams.
                    const marker = JSON.stringify({
                      choices: [],
                      [ATTEMPT_REPLACED_MARKER_KEY]: {
                        rule: UPSTREAM_BODY_READ_RETRY_RULE,
                        host: providerName,
                      },
                    });
                    controller.enqueue(encoder.encode(`data: ${marker}\n\n`));
                  }
                  readFrom(retryResponse, retryResponse.body);
                  continue;
                }
                if (retryResponse) {
                  retryFailure = {
                    stage: "response",
                    status: retryResponse.status,
                    contentType:
                      retryResponse.headers.get("content-type")?.slice(0, 60) ??
                      null,
                    hasBody: retryResponse.body !== null,
                  };
                  void retryResponse.body?.cancel().catch(() => undefined);
                }
                if (retryFailure) {
                  retryFailure.retryOpenMs = Math.round(
                    performance.now() - retryStartedAt,
                  );
                }
              }
              const signalIncomplete = !recoveredTextOnly;
              const evidence = buildIncompleteEvidence({
                recovered: recoveredTextOnly,
                emittedIncompleteError: signalIncomplete,
                retryBlockedBy,
                retryFailure,
                retrying: canRetryEmpty ? true : undefined,
                bufferedTailChars,
                closedAt,
              });
              logIncompleteStream(evidence, recoveredTextOnly);
              if (signalIncomplete) {
                // Preserve genuine usage frames even when the vendor never
                // sends a finish. Put the logged receipt on the SDK's raw
                // error frame so it can attribute the failure even if no
                // earlier answer frame exposed the response id.
                const responseId = readStreamTraceId(baseId);
                markProviderRequestFailureLogged(responseId);
                const errorChunk = JSON.stringify({
                  ...(responseId ? { id: responseId } : {}),
                  ...markStreamFailureReceipt(streamReceipt),
                  error: {
                    message:
                      "Upstream connection closed before the completion event",
                    type: "server_error",
                    code: "upstream_incomplete_stream",
                  },
                });
                controller.enqueue(encoder.encode(`data: ${errorChunk}\n\n`));
                if (usage) {
                  const usageChunk = JSON.stringify({ choices: [], usage });
                  controller.enqueue(encoder.encode(`data: ${usageChunk}\n\n`));
                }
              }
              if (recoveredTextOnly) {
                logger.info(
                  OperationalOutcome.AI_TEXT_REPLY_ENDED_BY_DONE,
                  evidence,
                );
                sendFinalChunks(controller);
              }
            }
            break;
          }
        }
      } catch (error) {
        if (cancelled) {
          return;
        }
        // StreamAbortError (superseded, user_cancelled, loop_stop, ...) is
        // the app's own graceful-abort signal - it never matches the raw
        // DOM AbortError check below, so it was falling through to
        // logger.error for perfectly normal control flow.
        if (
          error instanceof Error &&
          (error.name === "AbortError" || isStreamAbort(error))
        ) {
          logger.debug(`[${providerName}] Stream closed by client`, {
            reason: isStreamAbort(error) ? error.reason : undefined,
          });
        } else {
          logger.error(
            `[${providerName}] Error processing stream`,
            parseError(error),
          );
          controller.error(error);
          return;
        }
      } finally {
        if (replacedEcho || firstIncomplete) {
          const replacementCancelled =
            cancelled || retryEmptyStream?.signal?.aborted === true;
          const replacementOutcome = {
            recovered:
              completedWithOutput &&
              !upstreamErrorReceived &&
              !replacementCancelled,
            replacementReceipt: {
              responseId: readStreamTraceId(baseId),
              proxyRequestId:
                readStreamTraceId(
                  activeResponse.headers.get("sb-request-id"),
                ) ??
                readStreamTraceId(activeResponse.headers.get("x-request-id")),
              httpStatus: activeResponse.status,
              finishReason,
              cancelled: replacementCancelled,
              sawDoneMarker,
              upstreamErrorReceived,
              echoedBlocks: echoedToolResults,
            },
          };
          if (replacedEcho) {
            logger.warn(
              `[${providerName}] Reply was only an echoed tool result, re-sent once`,
              {
                ...replacedEcho,
                ...replacementOutcome,
              },
            );
          }
          if (firstIncomplete) {
            logIncompleteStream(
              { ...firstIncomplete, ...replacementOutcome },
              replacementOutcome.recovered,
              replacementOutcome.replacementReceipt.responseId ??
                replacementOutcome.replacementReceipt.proxyRequestId,
            );
          }
        }
        reader.releaseLock();
        activeReader = undefined;
      }
      controller.close();
    },
  });

  const proxyRequestId = readStreamTraceId(
    response.headers.get("sb-request-id"),
  );
  const requestId = readStreamTraceId(response.headers.get("x-request-id"));
  const edgeRayId = readStreamTraceId(response.headers.get("cf-ray"));
  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      [PROVIDER_STREAM_RECEIPT_HEADER]: streamReceipt,
      ...(proxyRequestId ? { "sb-request-id": proxyRequestId } : {}),
      ...(requestId ? { "x-request-id": requestId } : {}),
      ...(edgeRayId ? { "cf-ray": edgeRayId } : {}),
    },
  });
}
