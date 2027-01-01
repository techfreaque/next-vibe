import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import type { JSONValue } from "ai";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { z } from "zod";

import {
  extractHeaderRequestId,
  readProviderResponseDate,
} from "../../../media/shared/provider-job-id";
import { parseRetryAfterMs } from "../../../media/shared/retry-after";
import { ApiProvider } from "../../../models/models";
import {
  type AbortReason,
  isStreamAbort,
  type StreamAbortError,
} from "../../repository/run-state/constants";
import type { TurnTiming } from "../../repository/timing/turn-timing";
import { wireToolValidationReceipts } from "../../repository/tools/tool-validation-delivery";
import { isJsonRecord, type JsonRecord } from "../openrouter/routing";
import type { ToolCallHoldKind } from "./prompt-tool-call-parser";
import { readProviderFailureDetail } from "./provider-failure-detail";
import { wireMediaBytes } from "./request-media";

const streamingRequest = z.looseObject({
  stream: z.literal(true),
  model: z.string().optional().catch(undefined),
});

/**
 * API host -> route provider. A turn's provider wraps other routes' clients
 * for failover (NanoGPT <-> OpenUncensored, content-refusal failover), all
 * through one timed fetch, so the request URL says which route served an
 * attempt; the factory's own provider is the fallback for any other host.
 */
const providerHosts: ReadonlyArray<readonly [string, ApiProvider]> = [
  ["openrouter.ai", ApiProvider.OPENROUTER],
  ["nano-gpt.com", ApiProvider.NANO_GPT],
  ["openuncensored.com", ApiProvider.OPENUNCENSORED],
  ["venice.ai", ApiProvider.VENICE_AI],
  ["gab.ai", ApiProvider.GAB_AI],
  ["freedomgpt.com", ApiProvider.FREEDOMGPT],
  ["aimlapi.com", ApiProvider.AIMLAPI],
  ["compute.cheap", ApiProvider.COMPUTE_CHEAP],
];

export function requestApiProvider(
  input: RequestInfo | URL,
  fallback: ApiProvider | undefined,
): ApiProvider | undefined {
  const raw =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;
  const host = URL.parse(raw)?.hostname.toLowerCase();
  if (!host) {
    return fallback;
  }
  const match = providerHosts.find(
    ([domain]) => host === domain || host.endsWith(`.${domain}`),
  );
  return match?.[1] ?? fallback;
}
export type WireOutputKind = "text" | "reasoning" | "tool-input";
export type WirePreludeKind = "comment" | "control" | "terminal-error";
export type ProviderResponseTiming = {
  edgeRequestId?: string;
  server?: string;
  responseClock: {
    sentAt: string;
    receivedAt: string;
    responseDate: string | null;
  };
  serverTiming?: Array<{ metric: string; duration: number }>;
  /** Wait the provider asked for before the next request. */
  retryAfterMs?: number;
};

function readNativeErrorCode(error: Error): string | null {
  return "code" in error &&
    typeof error.code === "string" &&
    /^[A-Z][A-Z0-9_]{1,63}$/.test(error.code)
    ? error.code
    : null;
}

export function describeProviderTransportError(error: Error | undefined): {
  nativeErrorCode: string | null;
  nativeCauseCode: string | null;
  nativeCauseName: string | null;
} {
  const cause = error?.cause instanceof Error ? error.cause : null;
  return {
    nativeErrorCode: error ? readNativeErrorCode(error) : null,
    nativeCauseCode: cause ? readNativeErrorCode(cause) : null,
    nativeCauseName:
      cause?.name.match(/^[a-z][a-z0-9_.-]{0,63}$/i)?.[0] ?? null,
  };
}

function describeProviderAbort(signal: AbortSignal | null | undefined): {
  aborted: boolean;
  abortReason?: AbortReason | "signal_timeout";
  cancelSource?: StreamAbortError["cancelSource"];
  abortReasonName?: string;
} {
  if (!signal?.aborted) {
    return { aborted: false };
  }
  const reason = z.instanceof(Error).safeParse(signal.reason).data;
  if (reason && isStreamAbort(reason)) {
    return {
      aborted: true,
      abortReason: reason.reason,
      cancelSource: reason.cancelSource,
    };
  }
  if (reason instanceof DOMException && reason.name === "TimeoutError") {
    return { aborted: true, abortReason: "signal_timeout" };
  }
  return {
    aborted: true,
    abortReasonName:
      reason === undefined
        ? "non-error-reason"
        : (`${reason.constructor.name}:${reason.name}`.match(
            /^[a-z0-9_.:-]{1,96}$/i,
          )?.[0] ?? "unnamed"),
  };
}

const providerTimingMetrics = new Set([
  "queue",
  "upstream",
  "processing",
  "inference",
  "generation",
]);

function readProviderResponseTiming(
  headers: Headers,
  sentAt: string,
): ProviderResponseTiming {
  const edgeRequestId = extractHeaderRequestId(headers, [
    "cf-ray",
    "x-edge-request-id",
  ])?.match(/^[a-z0-9._:-]{1,128}$/i)?.[0];
  const server = headers.get("server")?.match(/^[a-z0-9_./-]{1,64}$/i)?.[0];
  const responseClock = {
    sentAt,
    receivedAt: new Date().toISOString(),
    responseDate: readProviderResponseDate(headers),
  };
  const retryAfterMs = parseRetryAfterMs(headers);
  const serverTiming: NonNullable<ProviderResponseTiming["serverTiming"]> = [];
  const entries =
    headers
      .get("server-timing")
      ?.slice(0, 2048)
      .match(/(?:[^,"]|"(?:[^"\\]|\\.)*")+/g) ?? [];
  for (const entry of entries) {
    const [name, ...parameters] =
      entry.match(/(?:[^;"]|"(?:[^"\\]|\\.)*")+/g) ?? [];
    const metric = name?.trim().toLowerCase();
    if (!metric || !providerTimingMetrics.has(metric)) {
      continue;
    }
    const durationParam = parameters.find((parameter) =>
      /^\s*dur\s*=/i.test(parameter),
    );
    const raw = durationParam?.split("=", 2)[1]?.trim().replace(/^"|"$/g, "");
    if (raw && /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw)) {
      const duration = Number(raw);
      if (Number.isFinite(duration)) {
        serverTiming.push({ metric, duration });
      }
    }
    if (serverTiming.length === 8) {
      break;
    }
  }
  return {
    ...(edgeRequestId && { edgeRequestId }),
    ...(server && { server }),
    responseClock,
    ...(serverTiming.length > 0 && { serverTiming }),
    ...(retryAfterMs !== null && { retryAfterMs }),
  };
}

const wireOutputObservers = new WeakMap<
  ReadableStream<Uint8Array>,
  {
    wireOutput: (kind: WireOutputKind) => void;
    wirePrelude: (kind: WirePreludeKind) => void;
    servingHost: (host: string) => void;
    responseId: (id: string) => void;
    textHold: (hold: WireTextHold) => void;
  }
>();

/**
 * Text the stream processor held back instead of forwarding: it could still
 * become a prompt-format tool call, or it is an echoed tool result still
 * streaming. Reported per chunk; the attempt keeps the largest hold.
 */
export type WireTextHold = {
  reason: "tool-markup-candidate" | "echoed-tool-result";
  heldChars: number;
  markupKind?: ToolCallHoldKind;
};

export function reportWireTextHold(
  body: ReadableStream<Uint8Array>,
  hold: WireTextHold,
): void {
  wireOutputObservers.get(body)?.textHold(hold);
}

export function reportWireOutput(
  body: ReadableStream<Uint8Array>,
  kind: WireOutputKind,
): void {
  wireOutputObservers.get(body)?.wireOutput(kind);
}

export function reportWirePrelude(
  body: ReadableStream<Uint8Array>,
  kind: WirePreludeKind,
): void {
  wireOutputObservers.get(body)?.wirePrelude(kind);
}

export function reportWireServingHost(
  body: ReadableStream<Uint8Array>,
  host: string,
): void {
  wireOutputObservers.get(body)?.servingHost(host);
}

export function reportWireResponseId(
  body: ReadableStream<Uint8Array>,
  id: string,
): void {
  wireOutputObservers.get(body)?.responseId(id);
}

export interface WireObserverHandle {
  setSource: (source: ReadableStream<Uint8Array> | null | undefined) => void;
}

/**
 * Forward wire output/prelude reports from a wrapper stream (such as the
 * OpenRouter replacement guard) to the underlying transport stream's
 * TurnTiming attempt, updating the source if the wrapper switches to a retry.
 */
export function forwardWireObserver(
  source: ReadableStream<Uint8Array> | null | undefined,
  target: ReadableStream<Uint8Array>,
): WireObserverHandle {
  let active = source ? wireOutputObservers.get(source) : undefined;
  wireOutputObservers.set(target, {
    wireOutput: (kind) => active?.wireOutput(kind),
    wirePrelude: (kind) => active?.wirePrelude(kind),
    servingHost: (host) => active?.servingHost(host),
    responseId: (id) => active?.responseId(id),
    textHold: (hold) => active?.textHold(hold),
  });
  return {
    setSource: (next) => {
      active = next ? wireOutputObservers.get(next) : undefined;
    },
  };
}

/**
 * An API caller (v1) holds its own HTTP request open for the whole generation
 * and hangs up through the request signal when it gives up. A non-streaming
 * completion is silent until the provider has the full answer, so Bun's idle
 * deadline (300 s without a byte) cut live reasoning calls (prod 2026-12-15:
 * a 302 s non-streaming call failed with TimeoutError while the caller was
 * still connected). Every provider POST (streaming or not) waits for the
 * transport, the provider's own error or the caller's signal; catalog and
 * price GETs keep Bun's ordinary deadline.
 */
export function waitForProviderResponse(
  fetchImpl: typeof globalThis.fetch,
  bridge?: { progress?: (phase: string) => void; route: string },
): typeof globalThis.fetch {
  return Object.assign(
    (
      input: RequestInfo | URL,
      init?: BunFetchRequestInit,
    ): Promise<Response> => {
      if (
        init?.method?.toUpperCase() !== "POST" ||
        typeof init.body !== "string"
      ) {
        return fetchImpl(input, init);
      }
      const request = { ...init, timeout: false };
      return bridge
        ? observeBridgeResponse(fetchImpl, input, request, bridge)
        : fetchImpl(input, request);
    },
    { preconnect: fetchImpl.preconnect },
  );
}

/** Preserve a media endpoint's transport policy while making its cancellation
 * observable through both headers and body. */
export function observeMediaProviderFetch(
  fetchImpl: typeof globalThis.fetch,
  parentSignal: AbortSignal,
  route: string,
  progress?: (phase: string) => void,
): typeof globalThis.fetch {
  return Object.assign(
    (
      input: RequestInfo | URL,
      init?: BunFetchRequestInit,
    ): Promise<Response> => {
      const requestSignal =
        init?.signal ?? (input instanceof Request ? input.signal : undefined);
      return observeBridgeResponse(
        fetchImpl,
        input,
        {
          ...init,
          signal: requestSignal
            ? combineAbortSignals([requestSignal, parentSignal])
            : parentSignal,
        },
        { route, progress },
      );
    },
    { preconnect: fetchImpl.preconnect },
  );
}

/** Abort the application await even if the underlying fetch or body reader
 * fails to settle on cancellation. Socket errors still come from fetch.
 * A silent, connected JSON provider has no advertised heartbeat interval. */
async function observeBridgeResponse(
  fetchImpl: typeof globalThis.fetch,
  input: RequestInfo | URL,
  init: BunFetchRequestInit,
  bridge: { progress?: (phase: string) => void; route: string },
): Promise<Response> {
  const { signal } = init;
  const { progress, route } = bridge;
  signal?.throwIfAborted();
  progress?.(`provider-headers:${route}`);
  const fetchResponse = fetchImpl(input, init);
  const response = signal
    ? await new Promise<Response>((resolve, reject) => {
        const abort = (): void => reject(signal.reason);
        signal.addEventListener("abort", abort, { once: true });
        if (signal.aborted) {
          abort();
        }
        void fetchResponse.then(
          (received): void => {
            signal.removeEventListener("abort", abort);
            if (signal.aborted) {
              void received.body?.cancel(signal.reason).catch(() => undefined);
            } else {
              resolve(received);
            }
            return undefined;
          },
          (error: Error): void => {
            signal.removeEventListener("abort", abort);
            reject(error);
          },
        );
      })
    : await fetchResponse;
  const requestId = extractHeaderRequestId(response.headers)?.match(
    /^[a-z0-9._:-]{1,128}$/i,
  )?.[0];
  const phase = `provider-body:${route}${requestId ? `:${requestId}` : ""}`;
  progress?.(phase);
  if (!response.body) {
    return response;
  }
  const reader = response.body.getReader();
  const cancel = (reason: Error | undefined): void => {
    void reader.cancel(reason).catch(() => undefined);
    reader.releaseLock();
  };
  let end: (() => void) | undefined;
  const body = new ReadableStream<Uint8Array>({
    start(controller): void {
      const abort = (): void => {
        end?.();
        controller.error(signal?.reason);
        cancel(z.instanceof(Error).safeParse(signal?.reason).data);
      };
      end = (): void => signal?.removeEventListener("abort", abort);
      signal?.addEventListener("abort", abort, { once: true });
      if (signal?.aborted) {
        abort();
      }
    },
    async pull(controller): Promise<void> {
      try {
        const result = await reader.read();
        if (signal?.aborted) {
          return;
        }
        if (result.done) {
          end?.();
          reader.releaseLock();
          controller.close();
        } else {
          if (result.value.byteLength > 0) {
            progress?.(phase);
          }
          controller.enqueue(result.value);
        }
      } catch (error) {
        if (signal?.aborted) {
          return;
        }
        end?.();
        reader.releaseLock();
        controller.error(error);
      }
    },
    cancel(reason): void {
      end?.();
      cancel(z.instanceof(Error).safeParse(reason).data);
    },
  });
  const observed = new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
  return Object.defineProperties(observed, {
    url: { value: response.url },
    redirected: { value: response.redirected },
    type: { value: response.type },
  });
}

/**
 * A quiet chat connection can still be healthy. Leave its lifetime to the
 * transport, provider events and the run's abort signal. Keep Bun's ordinary
 * idle deadline for catalog, polling and other non-streaming requests.
 * `timeout: false` is Bun's fetch option. Every production process that runs
 * the AI loop (the `vibe start` Next.js renderer, TanStack, task runner, CLI)
 * runs on Bun. Only `vibe dev --framework=next` renders on Node, whose fetch
 * ignores the option and ends a stream after 300 s without a byte.
 */
const SSE_DONE_MARKER = /(?:^|\n)data:[ \t]*\[DONE\]/;

/**
 * Watches the bytes passed to the consumer for the OpenAI-style
 * `data: [DONE]` end marker, across chunk boundaries. Stops decoding once
 * seen. Turn timing uses it to tell a finished stream the consumer closed
 * (endReason "completed") from a stop mid-answer ("cancelled"): before
 * 12-19 both read "cancelled" (uncensored-ai 1090 of 1110 attempts a day).
 */
export class SseEndMarkerScanner {
  seen = false;
  private readonly decoder = new TextDecoder();
  private carry = "";

  scan(bytes: Uint8Array): void {
    if (this.seen) {
      return;
    }
    const text = this.carry + this.decoder.decode(bytes, { stream: true });
    if (SSE_DONE_MARKER.test(text)) {
      this.seen = true;
      this.carry = "";
      return;
    }
    // Long enough for "\ndata: [DONE]" split over two chunks.
    this.carry = text.slice(-16);
  }
}

/** Output that arrived together is passed on in pieces of this size. */
const STREAM_PIECE_BYTES = 16 * 1024;
/** Passing on buffered output lets other work run after this long. */
const STREAM_TURN_MS = 10;

/**
 * How long a request waited in our provider concurrency gate before it was
 * sent (provider-concurrency-gate.ts). The gate wraps the timed fetch, so the
 * wait is never counted as the vendor's time; it travels on the request init
 * so the attempt records it as our own wait instead of an unnamed gap.
 */
export const PROVIDER_GATE_WAIT_MS: unique symbol = Symbol(
  "vibe.providerGateWaitMs",
);

export const PROVIDER_GATE_RELEASE: unique symbol = Symbol(
  "vibe.providerGateRelease",
);

export type ProviderGateRelease = {
  model: string | null;
  heldMs: number;
  requestId?: string;
  httpStatus?: number;
  reason:
    | "aborted"
    | "send-failed"
    | "http-error"
    | "no-body"
    | "body-ended"
    | "body-failed"
    | "body-cancelled";
};

/** Request init fields the provider gate adds for the attempt timer. */
export interface ProviderGateWaitInit {
  readonly [PROVIDER_GATE_WAIT_MS]?: number;
  readonly [PROVIDER_GATE_RELEASE]?: ProviderGateRelease;
}

export function providerStreamRequestId(
  headers: Headers,
  provider: string | undefined,
): string | undefined {
  const proxyId =
    provider === ApiProvider.UNCENSORED_AI
      ? headers.get("sb-request-id")?.match(/^[a-z0-9_.:-]{1,128}$/i)?.[0]
      : undefined;
  return (
    proxyId ??
    extractHeaderRequestId(headers, [
      "x-request-id",
      "x-generation-id",
      "request-id",
      "cf-ray",
    ])
  );
}

const PARSED_STREAM_REQUEST_BODY: unique symbol = Symbol(
  "vibe.parsedStreamRequestBody",
);

/** An exact endpoint imposed by our transport, never a caller header. */
export const PINNED_STREAM_ENDPOINT: unique symbol = Symbol(
  "vibe.pinnedStreamEndpoint",
);

type ParsedStreamRequestInit = RequestInit & {
  readonly [PINNED_STREAM_ENDPOINT]?: string;
  readonly [PARSED_STREAM_REQUEST_BODY]?: {
    wire: string;
    body: JsonRecord | undefined;
  };
};

/** Carry the parsed body only as long as it describes these exact wire bytes. */
export function bindProviderRequestBody(
  init: RequestInit | undefined,
  wire: string,
  body: JsonRecord | undefined,
): ParsedStreamRequestInit {
  return { ...init, body: wire, [PARSED_STREAM_REQUEST_BODY]: { wire, body } };
}

const parseWireJson: (body: string) => JSONValue = JSON.parse;

/**
 * Pictures a chat request carries (OpenAI-style `image_url` parts and
 * `image` parts of every message). A count only, never content: with the
 * attempt's byte size it lets a provider's failure rate be read by size.
 */
export function countRequestImages(body: JsonRecord | undefined): number {
  const messages = body?.["messages"];
  if (!Array.isArray(messages)) {
    return 0;
  }
  let images = 0;
  for (const message of messages) {
    const content = isJsonRecord(message) ? message["content"] : undefined;
    if (!Array.isArray(content)) {
      continue;
    }
    for (const part of content) {
      if (
        isJsonRecord(part) &&
        (part["type"] === "image_url" || part["type"] === "image")
      ) {
        images += 1;
      }
    }
  }
  return images;
}

export function readProviderRequestBody(
  init: ParsedStreamRequestInit | undefined,
): JsonRecord | undefined {
  if (typeof init?.body !== "string") {
    return undefined;
  }
  const parsed = init[PARSED_STREAM_REQUEST_BODY];
  if (parsed?.wire === init.body) {
    return parsed.body;
  }
  try {
    const body = parseWireJson(init.body);
    return isJsonRecord(body) ? body : undefined;
  } catch {
    return undefined;
  }
}

export function waitForProviderStream(
  fetchImpl: typeof globalThis.fetch,
  timing?: TurnTiming,
  /** The factory's route: names attempts sent to a host not listed above. */
  apiProvider?: ApiProvider,
): typeof globalThis.fetch {
  return Object.assign(
    (
      input: RequestInfo | URL,
      init?: BunFetchRequestInit &
        ProviderGateWaitInit &
        ParsedStreamRequestInit,
    ): Promise<Response> => {
      if (
        init?.method?.toUpperCase() !== "POST" ||
        typeof init.body !== "string"
      ) {
        return fetchImpl(input, init);
      }
      const parsed = readProviderRequestBody(init);
      const request = streamingRequest.safeParse(parsed);
      if (!request.success) {
        return fetchImpl(input, init);
      }
      const receipts = timing ? wireToolValidationReceipts(request.data) : [];
      const providerModel = request.data.model;
      const timedInit = {
        ...bindProviderRequestBody(init, init.body, parsed),
        timeout: false,
      };
      const servingProvider = requestApiProvider(input, apiProvider);
      const attempt = timing?.startAttempt(receipts, {
        apiProvider: servingProvider,
        providerModel,
        pinnedEndpoint: init[PINNED_STREAM_ENDPOINT],
        gateWaitMs: init[PROVIDER_GATE_WAIT_MS],
        gateRelease: init[PROVIDER_GATE_RELEASE],
        requestBytes: wireMediaBytes(init.body),
        requestImages: countRequestImages(parsed),
      });
      if (!attempt) {
        return fetchImpl(input, timedInit);
      }
      const sentAt = new Date().toISOString();
      return fetchImpl(input, timedInit).then(
        (received) => {
          attempt.headers(
            received.status,
            providerStreamRequestId(received.headers, servingProvider),
            readProviderResponseTiming(received.headers, sentAt),
            readProviderFailureDetail(received.headers),
          );
          if (!received.body) {
            attempt.end("no-body");
            return received;
          }
          const reader = received.body.getReader();
          const endMarker = new SseEndMarkerScanner();
          let rest: Uint8Array | undefined;
          let turnStartedAt = performance.now();
          const pass = (
            controller: ReadableStreamDefaultController<Uint8Array>,
            bytes: Uint8Array,
          ): void => {
            const piece = bytes.subarray(0, STREAM_PIECE_BYTES);
            rest =
              bytes.byteLength > piece.byteLength
                ? bytes.subarray(piece.byteLength)
                : undefined;
            endMarker.scan(piece);
            controller.enqueue(piece);
          };
          const body = new ReadableStream<Uint8Array>(
            {
              async pull(controller): Promise<void> {
                // Everything behind this body runs in microtasks, so output
                // that is already here would hold every other request.
                if (performance.now() - turnStartedAt >= STREAM_TURN_MS) {
                  await yieldToEventLoop();
                  turnStartedAt = performance.now();
                }
                if (rest) {
                  pass(controller, rest);
                  return;
                }
                const readStartedAt = performance.now();
                let result: Awaited<ReturnType<typeof reader.read>>;
                try {
                  result = await reader.read();
                } catch (error) {
                  attempt.observeRead(0, readStartedAt, "failed");
                  attempt.end("body-read-failed", {
                    ...describeProviderTransportError(
                      error instanceof Error ? error : undefined,
                    ),
                    ...describeProviderAbort(init.signal),
                  });
                  controller.error(error);
                  return;
                }
                attempt.observeRead(
                  result.done ? 0 : result.value.byteLength,
                  readStartedAt,
                  result.done ? "eof" : "chunk",
                );
                if (result.done) {
                  attempt.end("eof");
                  controller.close();
                } else {
                  pass(controller, result.value);
                }
              },
              async cancel(reason): Promise<void> {
                // After `data: [DONE]` the completion is over; the consumer
                // only closes a body the gateway left open. Before it, a
                // cancel is a real stop (user, failover, guard).
                attempt.end(
                  endMarker.seen ? "completed" : "cancelled",
                  !endMarker.seen && init.signal?.aborted
                    ? {
                        ...describeProviderTransportError(undefined),
                        ...describeProviderAbort(init.signal),
                      }
                    : undefined,
                );
                await reader.cancel(reason);
              },
            },
            { highWaterMark: 0 },
          );
          wireOutputObservers.set(body, attempt);
          const observed = new Response(body, {
            status: received.status,
            statusText: received.statusText,
            headers: received.headers,
          });
          Object.defineProperties(observed, {
            url: { value: received.url },
            redirected: { value: received.redirected },
            type: { value: received.type },
          });
          return observed;
        },
        (error: Error) => {
          attempt.end("request-failed", {
            ...describeProviderTransportError(error),
            ...describeProviderAbort(init.signal),
          });
          return Promise.reject(error);
        },
      );
    },
    { preconnect: fetchImpl.preconnect },
  );
}
