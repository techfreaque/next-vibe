/**
 * Replacement attempts for OpenRouter chat completions (fetch layer), and the
 * in-band replace marker every provider wrapper uses.
 *
 * The text of an answer is never judged: every event goes out as it arrives.
 * A request is replaced only for a transport or account reason:
 *
 *   - The serving host's response body fails mid-read: re-sent once with
 *     `provider.ignore += [host]` (the display name from the chunk's
 *     `provider` field). If text already went out and the caller consumes the
 *     marker (the chat loop, `replaceAfterRelease`), a marker chunk
 *     ({@link ATTEMPT_REPLACED_MARKER_KEY}) precedes the new answer so the caller
 *     drops the partial one. Otherwise the failure reaches the caller.
 *   - OpenRouter states an affordable max_tokens before any output: re-sent
 *     with that limit.
 *
 * The aborted attempt's usage chunk never reaches the SDK, so only the
 * replacement is billed.
 */

import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { isProviderCapacityRefusal } from "../wire/capacity-refusal";
import {
  isJsonObject,
  isNullishString,
  isOptionalString,
  type JsonObject,
  parseJsonObject,
} from "../wire/sse-events";
import {
  bindProviderRequestBody,
  forwardWireObserver,
} from "../wire/stream-transport";
import {
  VERIFIED_ENDPOINT_HEADER,
  verifiedReservationFits,
} from "./expected-cost";
import {
  fitOpenRouterAffordableMaxTokens,
  isChatCompletionBody,
  isJsonArray,
  isJsonRecord,
  type JsonRecord,
  type OpenRouterAffordableFit,
  recordOpenRouterHostStall,
  withIgnoredProvider,
} from "./routing";

/**
 * Request header a caller sets ("1") to opt in to the replace marker. The
 * OpenRouter fetch wrapper strips it before the request leaves.
 */
export const ATTEMPT_REPLACE_HEADER = "x-unbottled-attempt-replace";

/** Field of the synthetic chunk that tells the chat loop to drop the partial answer. */
export const ATTEMPT_REPLACED_MARKER_KEY = "unbottled_attempt_replaced";
export const UPSTREAM_BODY_READ_RETRY_RULE = "upstream-body-read";
/** Replace-marker rule: NanoGPT re-sent a malformed-tool-call attempt. */
export const MALFORMED_TOOL_CALL_RETRY_RULE = "malformed-tool-call";
/** Replace-marker rule: NanoGPT re-sent an attempt the upstream reported busy. */
export const PROVIDER_BUSY_RETRY_RULE = "provider-busy";
/**
 * Replace-marker rule: the route dropped the stream before any answer text or
 * tool call, and the request went to the model's next route instead.
 */
export const ROUTE_FAILOVER_RULE = "route-failover";

/** Our own header: read by the wire layers, never sent to a provider. */
export function withoutReplaceHeader(
  fetchImpl: typeof globalThis.fetch,
): typeof globalThis.fetch {
  return Object.assign(
    (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const headers = new Headers(init?.headers);
      if (!headers.has(ATTEMPT_REPLACE_HEADER)) {
        return fetchImpl(input, init);
      }
      headers.delete(ATTEMPT_REPLACE_HEADER);
      return fetchImpl(input, { ...init, headers });
    },
    { preconnect: fetchImpl.preconnect },
  );
}

export type FetchFn = (
  url: string | Request | URL,
  init?: RequestInit,
) => Promise<Response>;

export interface ReplacementOptions {
  readonly fetchImpl: FetchFn;
  readonly logger: EndpointLogger;
  /** Body → wire string (stable key order for fixtures). */
  readonly serialize: (body: JsonRecord) => string;
  /** The consumer handles the in-band replace marker (chat loop only). */
  readonly replaceAfterRelease: boolean;
  readonly handlesHttpReservation?: boolean;
}

interface ParsedReasoningDetail {
  readonly text?: string | null;
  readonly summary?: string | null;
  readonly type?: string | null;
}

interface ParsedChunkDelta {
  readonly content?: string | null;
  readonly reasoning?: string | null;
  readonly reasoning_content?: string | null;
  readonly reasoning_details?: ParsedReasoningDetail[] | null;
  readonly tool_calls?: JsonObject[] | null;
}

interface ParsedChunkChoice {
  readonly finish_reason?: string | null;
  readonly delta?: ParsedChunkDelta | null;
}

interface ParsedChunk {
  readonly provider?: string;
  readonly usage?: JsonObject | null;
  readonly error?: { readonly message?: string };
  readonly choices?: ParsedChunkChoice[];
}

interface ChunkInfo {
  readonly provider: string | undefined;
  readonly text: string;
  readonly reasoning: string;
  readonly toolCall: boolean;
  /** finish_reason / usage / error / [DONE]. */
  readonly terminal: boolean;
  /** In-band error message when the chunk is an upstream error frame. */
  readonly errorMessage: string | undefined;
}

const EMPTY_INFO: ChunkInfo = {
  provider: undefined,
  text: "",
  reasoning: "",
  toolCall: false,
  terminal: false,
  errorMessage: undefined,
};

function parseJsonChunk(data: string): ParsedChunk | undefined {
  const raw = parseJsonObject(data);
  if (!raw) {
    return undefined;
  }
  const {
    provider,
    usage: rawUsage,
    error: rawError,
    choices: rawChoices,
  } = raw;
  if (!isOptionalString(provider)) {
    return undefined;
  }

  let usage: JsonObject | null | undefined;
  if (rawUsage === undefined || rawUsage === null) {
    usage = rawUsage;
  } else if (!isJsonObject(rawUsage)) {
    return undefined;
  } else {
    usage = rawUsage;
  }

  let error: { readonly message?: string } | undefined;
  if (rawError !== undefined) {
    if (!isJsonObject(rawError) || !isOptionalString(rawError["message"])) {
      return undefined;
    }
    error = { message: rawError["message"] };
  }

  let choices: ParsedChunkChoice[] | undefined;
  if (rawChoices !== undefined) {
    if (!Array.isArray(rawChoices)) {
      return undefined;
    }
    const parsedChoices: ParsedChunkChoice[] = [];
    for (const rawChoice of rawChoices) {
      if (!isJsonObject(rawChoice)) {
        return undefined;
      }
      const { finish_reason: finishReason, delta: rawDelta } = rawChoice;
      if (!isNullishString(finishReason)) {
        return undefined;
      }

      let delta: ParsedChunkDelta | null | undefined;
      if (rawDelta === undefined || rawDelta === null) {
        delta = rawDelta;
      } else if (!isJsonObject(rawDelta)) {
        return undefined;
      } else {
        const {
          content,
          reasoning,
          reasoning_content: reasoningContent,
          reasoning_details: rawDetails,
          tool_calls: rawToolCalls,
        } = rawDelta;
        if (
          !isNullishString(content) ||
          !isNullishString(reasoning) ||
          !isNullishString(reasoningContent)
        ) {
          return undefined;
        }
        let reasoningDetails: ParsedReasoningDetail[] | null | undefined;
        if (rawDetails === undefined || rawDetails === null) {
          reasoningDetails = rawDetails;
        } else if (!Array.isArray(rawDetails)) {
          return undefined;
        } else {
          const parsedDetails: ParsedReasoningDetail[] = [];
          for (const rawDetail of rawDetails) {
            if (
              !isJsonObject(rawDetail) ||
              !isNullishString(rawDetail["text"]) ||
              !isNullishString(rawDetail["summary"]) ||
              !isNullishString(rawDetail["type"])
            ) {
              return undefined;
            }
            parsedDetails.push({
              text: rawDetail["text"],
              summary: rawDetail["summary"],
              type: rawDetail["type"],
            });
          }
          reasoningDetails = parsedDetails;
        }

        let toolCalls: JsonObject[] | null | undefined;
        if (rawToolCalls === undefined || rawToolCalls === null) {
          toolCalls = rawToolCalls;
        } else if (!Array.isArray(rawToolCalls)) {
          return undefined;
        } else {
          const parsedToolCalls: JsonObject[] = [];
          for (const rawCall of rawToolCalls) {
            if (!isJsonObject(rawCall)) {
              return undefined;
            }
            parsedToolCalls.push(rawCall);
          }
          toolCalls = parsedToolCalls;
        }

        delta = {
          content,
          reasoning,
          reasoning_content: reasoningContent,
          reasoning_details: reasoningDetails,
          tool_calls: toolCalls,
        };
      }

      parsedChoices.push({
        finish_reason: finishReason,
        delta,
      });
    }
    choices = parsedChoices;
  }

  return { provider, usage, error, choices };
}

/** Read the output kinds of one raw SSE event block. */
export function parseSseEvent(raw: string): ChunkInfo {
  let info = EMPTY_INFO;
  for (const line of raw.split(/\r?\n/)) {
    if (!line.startsWith("data:")) {
      continue;
    }
    const data = line.slice(5).trim();
    if (data === "[DONE]") {
      info = { ...info, terminal: true };
      continue;
    }
    const chunk = parseJsonChunk(data);
    if (!chunk) {
      continue;
    }
    const choice = chunk.choices?.[0];
    const delta = choice?.delta;
    const reasoningDetails = (delta?.reasoning_details ?? [])
      .map((d) => d.text ?? d.summary ?? "")
      .join("");
    info = {
      provider: chunk.provider ?? info.provider,
      text: info.text + (delta?.content ?? ""),
      reasoning:
        info.reasoning +
        (reasoningDetails !== ""
          ? reasoningDetails
          : (delta?.reasoning ?? delta?.reasoning_content ?? "")),
      toolCall: info.toolCall || (delta?.tool_calls?.length ?? 0) > 0,
      terminal:
        info.terminal ||
        (choice?.finish_reason ?? null) !== null ||
        (chunk.usage ?? null) !== null ||
        chunk.error !== undefined,
      errorMessage: chunk.error?.message ?? info.errorMessage,
    };
  }
  return info;
}

/** Split an SSE byte stream into raw event blocks (each ends with a blank line). */
async function* readSseEvents(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }
      buffer += decoder.decode(value, { stream: true });
      let boundary = /\r?\n\r?\n/.exec(buffer);
      while (boundary) {
        const end = boundary.index + boundary[0].length;
        yield buffer.slice(0, end);
        buffer = buffer.slice(end);
        boundary = /\r?\n\r?\n/.exec(buffer);
      }
    }
    buffer += decoder.decode();
    if (buffer !== "") {
      yield buffer;
    }
  } finally {
    // Early exit (garbled attempt dropped / consumer cancelled): release the
    // upstream body. Rejects when the attempt was already aborted - harmless.
    reader.cancel().catch(() => undefined);
  }
}

function sseData(payload: JsonRecord): string {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

function markerEvent(rule: string, host: string): string {
  return sseData({
    choices: [],
    [ATTEMPT_REPLACED_MARKER_KEY]: { rule, host },
  });
}

/**
 * The synthetic replace-marker chunk, as it arrives in the AI SDK's `raw`
 * stream part (`includeRawChunks`). `safeParse(part.rawValue).success`.
 */
export const attemptReplacedMarkerSchema = z.looseObject({
  [ATTEMPT_REPLACED_MARKER_KEY]: z.object({
    rule: z.string(),
    host: z.string(),
  }),
});

function linkedAbort(signal: AbortSignal | null | undefined): AbortController {
  const controller = new AbortController();
  if (signal) {
    if (signal.aborted) {
      controller.abort(signal.reason);
    } else {
      signal.addEventListener("abort", () => controller.abort(signal.reason), {
        once: true,
      });
    }
  }
  return controller;
}

function allowsOtherHost(body: JsonRecord): boolean {
  const provider = body["provider"];
  if (!isJsonRecord(provider)) {
    return true;
  }
  const only = provider["only"];
  // Excluding the serving host would leave a single-host allowlist empty.
  return (
    provider["allow_fallbacks"] !== false &&
    (!isJsonArray(only) || only.length !== 1)
  );
}

async function retryOnOtherHost(
  url: string | Request | URL,
  init: RequestInit | undefined,
  body: JsonRecord,
  host: string,
  opts: ReplacementOptions,
): Promise<Response> {
  const startedAt = performance.now();
  const replacement = withIgnoredProvider(body, host);
  const response = await opts.fetchImpl(
    url,
    bindProviderRequestBody(init, opts.serialize(replacement), replacement),
  );
  const requestId = response.headers.get("x-request-id");
  opts.logger.info("[OpenRouter] Replacement request returned headers", {
    excludedHost: host,
    status: response.status,
    elapsedMs: Math.round(performance.now() - startedAt),
    providerRequestId:
      requestId && /^[a-z0-9_.:-]{1,128}$/i.test(requestId) ? requestId : null,
  });
  return response;
}

/** Stream the replacement's events, or its failure as an in-band error. */
async function* retryEvents(
  response: Response,
  failurePrefix: string,
): AsyncGenerator<string> {
  if (!response.ok || !response.body) {
    const detail = await response.text().catch(() => "");
    yield sseData({
      error: {
        code: response.status,
        message: `${failurePrefix}: ${detail.slice(0, 500)}`,
      },
    });
    return;
  }
  yield* readSseEvents(response.body);
}

/** Strip a fully echoed prefix while keeping the replacement's SSE metadata. */
async function* withoutEchoedPrefix(
  events: AsyncGenerator<string>,
  prefix: string,
): AsyncGenerator<string> {
  const pending: string[] = [];
  let echoed = "";
  let comparing = prefix.length > 0;
  for await (const event of events) {
    if (!comparing) {
      yield event;
      continue;
    }
    const info = parseSseEvent(event);
    if (!info.text && !info.terminal && !info.toolCall) {
      yield event;
      continue;
    }
    const combined = echoed + info.text;
    if (
      combined.length < prefix.length &&
      prefix.startsWith(combined) &&
      !info.terminal &&
      !info.toolCall
    ) {
      pending.push(event);
      echoed = combined;
      continue;
    }
    if (combined.startsWith(prefix)) {
      for (const saved of pending) {
        yield replaceEventText(saved, "");
      }
      yield replaceEventText(event, combined.slice(prefix.length));
    } else {
      yield* pending;
      yield event;
    }
    pending.length = 0;
    comparing = false;
  }
  yield* pending;
}

function replaceEventText(event: string, text: string): string {
  return event
    .split("\n")
    .map((line) => {
      if (!line.startsWith("data:")) {
        return line;
      }
      const value = parseJsonObject(line.slice(5).trim());
      const choices = value?.["choices"];
      const first = Array.isArray(choices) ? choices[0] : undefined;
      if (
        !isJsonObject(first) ||
        !isJsonObject(first["delta"]) ||
        typeof first["delta"]["content"] !== "string"
      ) {
        return line;
      }
      first["delta"]["content"] = text;
      return `data: ${JSON.stringify(value)}`;
    })
    .join("\n");
}

/**
 * Longest stretch of back-to-back event handling before the stream yields to
 * the event loop. Buffered SSE events resolve through microtasks only, so a
 * large burst ran as one task (prod 5UNrcYvCAyAOhAvx 2026-12-18 08:26: 161 ms
 * of CPU in this loop, an event-loop lag warning for every request on the
 * node).
 */
const EVENT_SLICE_MS = 20;

function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => {
    setImmediate(resolve);
  });
}

/** An answer that ended at a length only our balance set is a failure. */
async function* reportCutShort(
  events: AsyncGenerator<string>,
  fitted: OpenRouterAffordableFit,
  model: string,
  logger: EndpointLogger,
): AsyncGenerator<string> {
  for await (const raw of events) {
    if (/"finish_reason"\s*:\s*"length"/.test(raw)) {
      logger.error("[OpenRouter] Answer cut short by the account balance", {
        model,
        affordableTokens: fitted.affordableTokens,
        maxTokens: fitted.nextMaxTokens,
      });
    }
    yield raw;
  }
}

async function* streamWithReplacement(
  first: ReadableStream<Uint8Array>,
  attempt: AbortController,
  url: string | Request | URL,
  init: RequestInit | undefined,
  body: JsonRecord,
  opts: ReplacementOptions,
  endpoint: string | null,
  onRetryBody?: (next: ReadableStream<Uint8Array> | null) => void,
): AsyncGenerator<string> {
  const model = typeof body["model"] === "string" ? body["model"] : "";
  let textForwarded = false;
  const visibleText: string[] = [];
  let toolCallForwarded = false;
  let terminalForwarded = false;
  const allowFallback = allowsOtherHost(body);
  let host: string | undefined;

  const events = readSseEvents(first);
  let sliceStartedAt = performance.now();
  try {
    while (true) {
      if (performance.now() - sliceStartedAt >= EVENT_SLICE_MS) {
        await yieldToEventLoop();
        sliceStartedAt = performance.now();
      }
      const next = await events.next().catch((error) => ({
        error: error instanceof Error ? error : parseError(error),
      }));
      if ("error" in next) {
        if (attempt.signal.aborted) {
          await Promise.reject(next.error);
          return;
        }
        const canRetry =
          allowFallback &&
          host !== undefined &&
          !toolCallForwarded &&
          !terminalForwarded &&
          (!textForwarded || opts.replaceAfterRelease);
        opts.logger.error("[OpenRouter] Upstream response body read failed", {
          model,
          host,
          errorName: next.error.name,
          errorCode:
            "code" in next.error && typeof next.error.code === "string"
              ? next.error.code
              : null,
          textForwarded,
          toolCallForwarded,
          terminalForwarded,
          retrying: canRetry,
          streamFailureEvidence: {
            fallbackEnabled: allowFallback,
            servingHostKnown: host !== undefined,
            mayReplaceVisible: opts.replaceAfterRelease,
          },
        });
        if (host !== undefined && canRetry) {
          attempt.abort();
          if (textForwarded) {
            yield markerEvent(UPSTREAM_BODY_READ_RETRY_RULE, host);
          }
          const retry = await retryOnOtherHost(url, init, body, host, opts);
          onRetryBody?.(retry.body);
          yield* retryEvents(
            retry,
            "Retry after a failed response body read failed",
          );
          return;
        }
        await Promise.reject(next.error);
        return;
      }
      if (next.done) {
        break;
      }
      const raw = next.value;
      const info = parseSseEvent(raw);
      host = endpoint ?? info.provider ?? host;
      if (
        host !== undefined &&
        info.errorMessage &&
        isProviderCapacityRefusal(info.errorMessage)
      ) {
        recordOpenRouterHostStall(model, host);
        const canContinue =
          endpoint !== null &&
          allowFallback &&
          !toolCallForwarded &&
          !terminalForwarded &&
          !attempt.signal.aborted;
        opts.logger.error(
          "[OpenRouter] Serving endpoint reported insufficient capacity",
          {
            model,
            host,
            continued: canContinue,
            textForwarded,
            toolCallForwarded,
          },
        );
        if (canContinue) {
          const messages = body["messages"];
          const partial = visibleText.join("");
          const continuation =
            partial && isJsonArray(messages)
              ? {
                  ...body,
                  messages: [
                    ...messages,
                    { role: "assistant", content: partial },
                    {
                      role: "user",
                      content:
                        "Continue the preceding answer from exactly where it stopped. Give only the continuation, without repeating any of the text already sent.",
                    },
                  ],
                }
              : body;
          attempt.abort();
          const retry = await retryOnOtherHost(
            url,
            init,
            continuation,
            host,
            opts,
          );
          onRetryBody?.(retry.body);
          const retryEndpoint = retry.headers.get(VERIFIED_ENDPOINT_HEADER);
          for await (const event of withoutEchoedPrefix(
            retryEvents(
              retry,
              "Continuation after an upstream capacity refusal failed",
            ),
            partial,
          )) {
            const failure = parseSseEvent(event).errorMessage;
            if (
              retryEndpoint &&
              failure &&
              isProviderCapacityRefusal(failure)
            ) {
              recordOpenRouterHostStall(model, retryEndpoint);
            }
            yield event;
          }
          return;
        }
      }
      if (
        info.errorMessage !== undefined &&
        !textForwarded &&
        !toolCallForwarded &&
        !terminalForwarded
      ) {
        const fitted = fitOpenRouterAffordableMaxTokens(
          body,
          info.errorMessage,
        );
        if (fitted) {
          opts.logger.info(
            "[OpenRouter] Retrying with provider-stated affordable max_tokens",
            {
              model,
              requestedTokens: fitted.requestedTokens,
              affordableTokens: fitted.affordableTokens,
              previousMaxTokens: fitted.previousMaxTokens,
              nextMaxTokens: fitted.nextMaxTokens,
              stage: "sse-error",
            },
          );
          attempt.abort();
          const retry = await opts.fetchImpl(
            url,
            bindProviderRequestBody(
              init,
              opts.serialize(fitted.body),
              fitted.body,
            ),
          );
          onRetryBody?.(retry.body);
          yield* reportCutShort(
            retryEvents(retry, "Retry with affordable max_tokens failed"),
            fitted,
            model,
            opts.logger,
          );
          return;
        }
      }
      if (endpoint && info.text) {
        visibleText.push(info.text);
      }
      textForwarded ||= info.text !== "" || info.reasoning !== "";
      toolCallForwarded ||= info.toolCall;
      terminalForwarded ||= info.terminal;
      yield raw;
    }
  } finally {
    await events.return(undefined);
  }
}

/**
 * Fetch an OpenRouter chat completion with its replacement attempts.
 * Non-chat bodies pass straight through.
 */
export async function fetchWithReplacement(
  url: string | Request | URL,
  init: RequestInit | undefined,
  body: JsonRecord,
  opts: ReplacementOptions,
): Promise<Response> {
  if (!isChatCompletionBody(body)) {
    return opts.fetchImpl(
      url,
      bindProviderRequestBody(init, opts.serialize(body), body),
    );
  }
  let activeBody = body;
  let cutTo: OpenRouterAffordableFit | null = null;
  let attempt = linkedAbort(init?.signal);
  let first = await opts.fetchImpl(url, {
    ...bindProviderRequestBody(init, opts.serialize(activeBody), activeBody),
    signal: attempt.signal,
  });
  if (first.status === 402 && !opts.handlesHttpReservation) {
    const errorText = await first.text();
    const fitted = fitOpenRouterAffordableMaxTokens(activeBody, errorText);
    if (fitted) {
      const model =
        typeof activeBody["model"] === "string" ? activeBody["model"] : "";
      opts.logger.info(
        "[OpenRouter] Retrying with provider-stated affordable max_tokens",
        {
          model,
          requestedTokens: fitted.requestedTokens,
          affordableTokens: fitted.affordableTokens,
          previousMaxTokens: fitted.previousMaxTokens,
          nextMaxTokens: fitted.nextMaxTokens,
          stage: "http-402",
        },
      );
      activeBody = fitted.body;
      cutTo = fitted;
      attempt = linkedAbort(init?.signal);
      first = await opts.fetchImpl(url, {
        ...bindProviderRequestBody(
          init,
          opts.serialize(activeBody),
          activeBody,
        ),
        signal: attempt.signal,
      });
    } else {
      return new Response(errorText, {
        status: first.status,
        statusText: first.statusText,
        headers: first.headers,
      });
    }
  }
  cutTo ??= verifiedReservationFits.get(first) ?? null;
  if (!first.ok || !first.body) {
    return first;
  }

  if (activeBody["stream"] !== true) {
    return first;
  }

  let observer: ReturnType<typeof forwardWireObserver> | undefined;
  const replaced = streamWithReplacement(
    first.body,
    attempt,
    url,
    init,
    activeBody,
    opts,
    first.headers.get(VERIFIED_ENDPOINT_HEADER),
    (next) => {
      observer?.setSource(next);
    },
  );
  const events = cutTo
    ? reportCutShort(
        replaced,
        cutTo,
        typeof body["model"] === "string" ? body["model"] : "",
        opts.logger,
      )
    : replaced;
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>(
    {
      async pull(controller): Promise<void> {
        const next = await events.next();
        if (next.done) {
          controller.close();
          return;
        }
        controller.enqueue(encoder.encode(next.value));
      },
      async cancel(): Promise<void> {
        attempt.abort();
        await events.return(undefined);
      },
    },
    { highWaterMark: 0 },
  );
  observer = forwardWireObserver(first.body, stream);
  return new Response(stream, {
    status: first.status,
    statusText: first.statusText,
    headers: first.headers,
  });
}
