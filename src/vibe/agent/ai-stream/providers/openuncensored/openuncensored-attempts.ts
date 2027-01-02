/** Observe OU's actual HTTP attempts before retries or SDK processing. */

import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import type { JSONValue } from "ai";
import { z } from "zod";

import type { UsageProviderRequest } from "@/credits/db";

import type { fetchOpenUncensoredPricedHost } from "../../../models/model-prices/providers/openuncensored";
import {
  explicitUpstreamHttpStatus,
  providerErrorTranslationKey,
} from "../../repository/errors/provider-error-key";
import {
  isStreamAbort,
  type StreamTimeoutDetail,
} from "../../repository/run-state/constants";
import { isJsonRecord, parseJsonValue } from "../openrouter/routing";
import { sseEventData, SseEventDecoder } from "../wire/sse-events";
import {
  forwardWireObserver,
  reportWireServingHost,
} from "../wire/stream-transport";
import { readOpenUncensoredReceipt } from "../wire/upstream-cost";

const RECEIPT_SLICE_MS = 20;

export function boundedHost(host: string | undefined): string | null {
  return host && /^[a-z0-9_.-]{1,64}$/i.test(host) ? host : null;
}

export function readResponseHost(headers: Headers): string | undefined {
  return boundedHost(headers.get("x-ou-provider")?.trim()) ?? undefined;
}

export function servingHost(
  header: string | null | undefined,
  reported: JSONValue | undefined,
): string | null {
  if (header && header.toLowerCase() !== "openuncensored") {
    return header;
  }
  return (
    (typeof reported === "string" ? boundedHost(reported) : null) ??
    header ??
    null
  );
}

function identifier(value: string | null | undefined): string | null {
  return value && /^[a-z0-9_.:-]{1,128}$/i.test(value) ? value : null;
}

function recordOutput(
  attempt: OpenUncensoredAttempt,
  value: JSONValue | undefined,
): void {
  if (!isJsonRecord(value)) {
    return;
  }
  const reasoning = value.reasoning_content ?? value.reasoning;
  const contentBytes =
    typeof value.content === "string" ? Buffer.byteLength(value.content) : 0;
  const reasoningBytes =
    typeof reasoning === "string" ? Buffer.byteLength(reasoning) : 0;
  attempt.contentBytes += contentBytes;
  attempt.reasoningBytes += reasoningBytes;
  attempt.outputBytes += contentBytes + reasoningBytes;
  for (const call of Array.isArray(value.tool_calls) ? value.tool_calls : []) {
    attempt.toolOutput = true;
    if (isJsonRecord(call) && isJsonRecord(call.function)) {
      for (const field of [call.function.name, call.function.arguments]) {
        attempt.outputBytes +=
          typeof field === "string" ? Buffer.byteLength(field) : 0;
      }
    }
  }
}

const requestSchema = z.object({
  messages: z.array(z.json()),
  tools: z.array(z.json()).optional(),
  max_tokens: z.number().int().positive().optional().catch(undefined),
  max_completion_tokens: z
    .number()
    .int()
    .positive()
    .optional()
    .catch(undefined),
  stream_options: z
    .object({ include_usage: z.boolean().optional() })
    .optional()
    .catch(undefined),
  routing: z
    .object({ only: z.array(z.string()), allow_fallbacks: z.boolean() })
    .optional()
    .catch(undefined),
});

function requestInfo(
  body: RequestInit["body"],
): Pick<
  OpenUncensoredAttempt,
  | "estimatedInputTokens"
  | "maxOutputTokens"
  | "pinnedHost"
  | "streamUsageRequested"
> {
  const request =
    typeof body === "string"
      ? requestSchema.safeParse(decodeJson(body))
      : undefined;
  if (!request?.success) {
    return {
      estimatedInputTokens: 1,
      pinnedHost: undefined,
      streamUsageRequested: null,
    };
  }
  const {
    messages,
    tools,
    max_tokens: maxTokens,
    max_completion_tokens: maxCompletionTokens,
    routing,
    stream_options: streamOptions,
  } = request.data;
  const bytes = messages.reduce<number>((sum, message) => {
    if (!isJsonRecord(message) || !Array.isArray(message.content)) {
      return sum + Buffer.byteLength(JSON.stringify(message));
    }
    return (
      sum +
      message.content.reduce<number>((size, part) => {
        // The serialized base64 length is not the model's media-token count.
        if (
          isJsonRecord(part) &&
          (part.type === "image_url" ||
            part.type === "input_audio" ||
            part.type === "video_url" ||
            part.type === "file")
        ) {
          return size + 1400;
        }
        return size + Buffer.byteLength(JSON.stringify(part));
      }, 64)
    );
  }, 0);
  return {
    estimatedInputTokens: Math.max(
      1,
      Math.ceil(bytes / 3.5) +
        (tools ? Math.ceil(Buffer.byteLength(JSON.stringify(tools)) / 2.5) : 0),
    ),
    maxOutputTokens:
      maxTokens === undefined || maxCompletionTokens === undefined
        ? (maxTokens ?? maxCompletionTokens)
        : Math.min(maxTokens, maxCompletionTokens),
    pinnedHost:
      routing?.allow_fallbacks === false && routing.only.length === 1
        ? routing.only[0]
        : undefined,
    streamUsageRequested: streamOptions?.include_usage ?? false,
  };
}

function decodeJson(text: string): JSONValue | undefined {
  return parseJsonValue(text);
}

function mergeUsageFields(
  target: Record<string, JSONValue>,
  source: Record<string, JSONValue>,
  mergeDetails = true,
): void {
  for (const [field, value] of Object.entries(source)) {
    if (
      field === "__proto__" ||
      value === null ||
      (typeof value === "number" && !Number.isFinite(value))
    ) {
      continue;
    }
    if (
      mergeDetails &&
      (field === "prompt_tokens_details" ||
        field === "completion_tokens_details")
    ) {
      if (isJsonRecord(value)) {
        const previous = target[field];
        const details = isJsonRecord(previous) ? { ...previous } : {};
        mergeUsageFields(details, value, false);
        target[field] = details;
      }
    } else {
      target[field] = value;
    }
  }
}

type HostQuote = Awaited<ReturnType<typeof fetchOpenUncensoredPricedHost>>;

const wireFinishReasonSchema = z.enum([
  "stop",
  "length",
  "tool_calls",
  "function_call",
  "content_filter",
  "error",
]);

export interface OpenUncensoredAttempt {
  headers: Headers;
  status: number | null;
  requestId: string | null;
  responseId: string | null;
  costUsd: number | null;
  reportedHost?: string;
  attempt: number;
  usage: Record<string, JSONValue>;
  usageEstimated: boolean;
  usagePayloadCount: number;
  sawNullUsage: boolean;
  sawNonObjectUsage: boolean;
  wireFinishReason?: z.infer<typeof wireFinishReasonSchema> | "other";
  wireError?: ReturnType<typeof wireErrorEvidence>;
  invalidDataEventCount: number;
  wireBodyBytes: number;
  outputBytes: number;
  contentBytes: number;
  reasoningBytes: number;
  toolOutput: boolean;
  /** Ended without an answer to tool results; another route answered. */
  unanswered?: true;
  estimatedInputTokens: number;
  maxOutputTokens?: number;
  pinnedHost: string | undefined;
  routingQuote?: HostQuote;
  streamUsageRequested: boolean | null;
  endedBy: UsageProviderRequest["endedBy"];
  bodyKind?: "empty" | "non-sse" | "sse";
  sawSseDone?: boolean;
  startedAt: number;
  endedAt?: number;
  signal: AbortSignal | null | undefined;
  abortReason?: string;
  cancelSource?: string;
  timeout?: StreamTimeoutDetail;
  readErrorName?: string;
  transportFailure?: {
    signalAborted: boolean;
    nativeErrorCode: string | null;
    nativeCauseCode: string | null;
  };
}

function wireErrorEvidence(error: JSONValue): {
  shape: "record" | "string" | "other";
  status: number | null;
  category: ReturnType<typeof providerErrorTranslationKey>;
} {
  const record = isJsonRecord(error) ? error : undefined;
  const message =
    typeof error === "string"
      ? error
      : typeof record?.message === "string"
        ? record.message
        : "";
  const text = message.slice(0, 2000);
  const statusField = record?.status ?? record?.code;
  const statusText =
    typeof statusField === "number" || typeof statusField === "string"
      ? String(statusField)
      : "";
  const status = /^[45]\d{2}$/.test(statusText)
    ? Number(statusText)
    : explicitUpstreamHttpStatus(text);
  return {
    shape: record ? "record" : typeof error === "string" ? "string" : "other",
    status: status ?? null,
    category: providerErrorTranslationKey(text, status),
  };
}

function readAttemptAbort(
  signal: AbortSignal | null | undefined,
): Pick<OpenUncensoredAttempt, "abortReason" | "cancelSource" | "timeout"> {
  if (signal?.reason instanceof Error && isStreamAbort(signal.reason)) {
    return {
      abortReason: signal.reason.reason,
      cancelSource: signal.reason.cancelSource,
      timeout: signal.reason.detail,
    };
  }
  return signal?.reason instanceof DOMException &&
    signal.reason.name === "TimeoutError"
    ? { abortReason: "signal_timeout" }
    : {};
}

function nativeErrorCode(error: Error | undefined): string | null {
  return error &&
    "code" in error &&
    typeof error.code === "string" &&
    /^[A-Z][A-Z0-9_]{1,63}$/.test(error.code)
    ? error.code
    : null;
}

function finishAttempt(
  attempt: OpenUncensoredAttempt,
  endedBy: Exclude<UsageProviderRequest["endedBy"], "settlement">,
  readError?: Error,
): void {
  attempt.endedBy = endedBy;
  attempt.endedAt = Date.now();
  const abort =
    endedBy === "body" ? undefined : readAttemptAbort(attempt.signal);
  attempt.abortReason = abort?.abortReason;
  attempt.cancelSource = abort?.cancelSource;
  attempt.timeout = abort?.timeout;
  attempt.readErrorName = readError?.name;
  if (endedBy === "transport-error" || endedBy === "body-error") {
    attempt.transportFailure = {
      signalAborted: attempt.signal?.aborted ?? false,
      nativeErrorCode: nativeErrorCode(readError),
      nativeCauseCode: nativeErrorCode(
        readError?.cause instanceof Error ? readError.cause : undefined,
      ),
    };
  }
}

/** One model instance belongs to one inference scope. Drain snapshots once. */
export class OpenUncensoredAttempts {
  private readonly attempts: OpenUncensoredAttempt[] = [];
  private attemptNumber = 0;
  private routingQuote?: HostQuote;

  beginCall(routingQuote?: HostQuote): void {
    this.attemptNumber = 0;
    this.routingQuote = routingQuote;
  }

  /** The attempt with this receipt (else the latest) gave no answer. */
  markUnanswered(requestId: string | null): void {
    const attempt =
      this.attempts.findLast(
        (candidate) => candidate.requestId === requestId,
      ) ?? this.attempts.at(-1);
    if (attempt) {
      attempt.unanswered = true;
    }
  }

  singleStreamAttempt(): Readonly<OpenUncensoredAttempt> | undefined {
    const attempt = this.attempts.at(-1);
    if (
      this.attemptNumber === 1 &&
      attempt?.attempt === 1 &&
      attempt.bodyKind === "sse"
    ) {
      return attempt;
    }
    return undefined;
  }

  lastOpeningReset(): Readonly<OpenUncensoredAttempt> | undefined {
    const attempt = this.attempts.at(-1);
    const failure = attempt?.transportFailure;
    return attempt?.status === null &&
      attempt.endedBy === "transport-error" &&
      failure?.signalAborted === false &&
      (failure.nativeErrorCode === "ECONNRESET" ||
        failure.nativeCauseCode === "ECONNRESET")
      ? attempt
      : undefined;
  }

  /** Show the wire state of each recent attempt without combining its usage. */
  streamAttemptEvidence(): {
    count: number;
    samples: {
      number: number;
      requestId: string | null;
      status: number | null;
      servingHost: string | null;
      endedBy: OpenUncensoredAttempt["endedBy"];
      sawSseDone: boolean;
      streamUsageRequested: boolean | null;
      usagePayloadCount: number;
      sawNullUsage: boolean;
      sawNonObjectUsage: boolean;
      wireFinishReason: NonNullable<
        OpenUncensoredAttempt["wireFinishReason"]
      > | null;
      wireError: NonNullable<OpenUncensoredAttempt["wireError"]> | null;
      invalidDataEventCount: number;
      readErrorName: string | null;
    }[];
  } {
    const sampleSize = Math.min(this.attemptNumber, 4);
    return {
      count: this.attemptNumber,
      samples:
        sampleSize === 0
          ? []
          : this.attempts.slice(-sampleSize).map((attempt) => ({
              number: attempt.attempt,
              requestId: attempt.requestId,
              status: attempt.status,
              servingHost: identifier(attempt.headers.get("x-ou-provider")),
              endedBy: attempt.endedBy,
              sawSseDone: attempt.sawSseDone ?? false,
              streamUsageRequested: attempt.streamUsageRequested,
              usagePayloadCount: attempt.usagePayloadCount,
              sawNullUsage: attempt.sawNullUsage,
              sawNonObjectUsage: attempt.sawNonObjectUsage,
              wireFinishReason: attempt.wireFinishReason ?? null,
              wireError: attempt.wireError ?? null,
              invalidDataEventCount: attempt.invalidDataEventCount,
              readErrorName: attempt.readErrorName ?? null,
            })),
    };
  }

  take(): OpenUncensoredAttempt[] {
    return this.attempts.splice(0).map((attempt) => ({
      ...attempt,
      usage: { ...attempt.usage },
      ...(attempt.endedBy === "settlement"
        ? readAttemptAbort(attempt.signal)
        : {}),
    }));
  }

  wrap(fetchImpl: typeof globalThis.fetch): typeof globalThis.fetch {
    return Object.assign(
      async (
        input: RequestInfo | URL,
        init?: RequestInit,
      ): Promise<Response> => {
        if (init?.signal?.aborted || init?.method?.toUpperCase() !== "POST") {
          return fetchImpl(input, init);
        }
        const attempt: OpenUncensoredAttempt = {
          ...requestInfo(init.body),
          routingQuote: this.routingQuote,
          headers: new Headers(),
          status: null,
          requestId: null,
          responseId: null,
          costUsd: null,
          attempt: ++this.attemptNumber,
          usage: {},
          usageEstimated: false,
          usagePayloadCount: 0,
          sawNullUsage: false,
          sawNonObjectUsage: false,
          invalidDataEventCount: 0,
          wireBodyBytes: 0,
          outputBytes: 0,
          contentBytes: 0,
          reasoningBytes: 0,
          toolOutput: false,
          endedBy: "settlement",
          startedAt: Date.now(),
          signal: init.signal,
        };
        this.attempts.push(attempt);
        const read = (payload: JSONValue | undefined): void => {
          if (!isJsonRecord(payload)) {
            return;
          }
          const { usage, ou, choices, error } = payload;
          if (typeof payload.id === "string") {
            attempt.responseId ??= identifier(payload.id);
          }
          if (isJsonRecord(usage)) {
            attempt.usagePayloadCount++;
            mergeUsageFields(attempt.usage, usage);
          } else if (usage === null) {
            attempt.sawNullUsage = true;
          } else if (usage !== undefined) {
            attempt.sawNonObjectUsage = true;
          }
          if (
            attempt.bodyKind === "sse" &&
            error !== undefined &&
            error !== null
          ) {
            attempt.wireError ??= wireErrorEvidence(error);
          }
          if (
            isJsonRecord(usage) ||
            isJsonRecord(ou) ||
            attempt.requestId === null
          ) {
            const receipt = readOpenUncensoredReceipt(payload);
            attempt.costUsd = receipt.cost ?? attempt.costUsd;
            attempt.reportedHost = receipt.host ?? attempt.reportedHost;
            attempt.requestId ??= receipt.requestId ?? null;
          }
          if (isJsonRecord(ou)) {
            attempt.usageEstimated ||= ou.usage_estimated === true;
          }
          for (const choice of Array.isArray(choices) ? choices : []) {
            if (!isJsonRecord(choice)) {
              continue;
            }
            const finishReason = choice.finish_reason;
            if (
              attempt.bodyKind === "sse" &&
              finishReason !== undefined &&
              finishReason !== null
            ) {
              attempt.wireFinishReason ??=
                wireFinishReasonSchema.safeParse(finishReason).data ?? "other";
            }
            recordOutput(attempt, choice.delta ?? choice.message);
          }
        };

        return fetchImpl(input, init).then(
          async (response) => {
            attempt.headers = response.headers;
            attempt.status = response.status;
            attempt.requestId = identifier(
              response.headers.get("x-request-id"),
            );
            const source = response.body;
            if (!source) {
              attempt.bodyKind = "empty";
              finishAttempt(attempt, "body");
              return response;
            }
            const headerHost = readResponseHost(response.headers);
            let hostObserved = false;
            const observeHost = (): void => {
              if (hostObserved) {
                return;
              }
              const host = servingHost(headerHost, attempt.reportedHost);
              if (host && host.toLowerCase() !== "openuncensored") {
                hostObserved = true;
                reportWireServingHost(source, host);
              }
            };
            observeHost();
            if (
              !response.headers
                .get("content-type")
                ?.includes("text/event-stream")
            ) {
              attempt.bodyKind = "non-sse";
              try {
                const bytes = await response.arrayBuffer();
                read(decodeJson(new TextDecoder().decode(bytes)));
                observeHost();
                finishAttempt(attempt, "body");
                return new Response(bytes, {
                  status: response.status,
                  statusText: response.statusText,
                  headers: response.headers,
                });
              } catch (error) {
                finishAttempt(
                  attempt,
                  "body-error",
                  error instanceof Error ? error : undefined,
                );
                if (!response.ok && !init.signal?.aborted) {
                  // The outer HTTP adapter still needs the rejection status
                  // and receipt. Preserve the body error separately.
                  return new Response(
                    new ReadableStream<Uint8Array>({
                      pull(controller) {
                        controller.error(error);
                      },
                    }),
                    response,
                  );
                }
                return Promise.reject(error);
              }
            }
            attempt.bodyKind = "sse";
            attempt.sawSseDone = false;
            const reader = source.getReader();
            const events = new SseEventDecoder();
            let cancelled = false;
            let sliceStartedAt = performance.now();
            const readEvents = async (bytes?: Uint8Array): Promise<void> => {
              for (const event of events.read(bytes)) {
                // Buffered body reads can resolve continuously through microtasks.
                if (performance.now() - sliceStartedAt >= RECEIPT_SLICE_MS) {
                  await yieldToEventLoop();
                  if (cancelled) {
                    return;
                  }
                  sliceStartedAt = performance.now();
                }
                const data = sseEventData(event);
                if (data === "[DONE]") {
                  attempt.sawSseDone = true;
                  if (attempt.endedBy === "settlement") {
                    finishAttempt(attempt, "body");
                  }
                } else if (data.length > 0) {
                  const payload = decodeJson(data);
                  if (payload === undefined) {
                    attempt.invalidDataEventCount++;
                  }
                  read(payload);
                  observeHost();
                }
              }
            };
            const body = new ReadableStream<Uint8Array>(
              {
                async pull(controller): Promise<void> {
                  try {
                    const { done, value } = await reader.read();
                    if (cancelled) {
                      return;
                    }
                    if (done) {
                      await readEvents();
                      if (cancelled) {
                        return;
                      }
                      if (attempt.endedBy === "settlement") {
                        finishAttempt(
                          attempt,
                          attempt.signal?.aborted ? "cancelled" : "body",
                        );
                      }
                      controller.close();
                      return;
                    }
                    attempt.wireBodyBytes += value.byteLength;
                    await readEvents(value);
                    if (!cancelled) {
                      controller.enqueue(value);
                    }
                  } catch (error) {
                    if (!cancelled) {
                      if (attempt.endedBy !== "body") {
                        finishAttempt(
                          attempt,
                          "body-error",
                          error instanceof Error ? error : undefined,
                        );
                      }
                      // A reset can arrive between a complete usage payload and
                      // its blank SSE separator. Keep the receipt if it parses
                      // without changing the transport failure seen by callers.
                      await readEvents();
                      if (!cancelled) {
                        controller.error(error);
                      }
                    }
                  }
                },
                async cancel(reason): Promise<void> {
                  cancelled = true;
                  if (attempt.endedBy === "settlement") {
                    finishAttempt(attempt, "cancelled");
                  }
                  await reader.cancel(reason);
                },
              },
              { highWaterMark: 0 },
            );
            forwardWireObserver(source, body);
            return new Response(body, {
              status: response.status,
              statusText: response.statusText,
              headers: response.headers,
            });
          },
          (error) => {
            finishAttempt(
              attempt,
              "transport-error",
              error instanceof Error ? error : undefined,
            );
            return Promise.reject(error);
          },
        );
      },
      { preconnect: fetchImpl.preconnect },
    );
  }
}
