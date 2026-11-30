/**
 * Fetch & SSE stream timeout guard with one automatic retry.
 *
 * Enforces per-provider budgets at the raw HTTP boundary (before tool-call
 * buffering and garbled-output guards):
 *   1. First-token timeout (`firstTokenMs`): starts when the HTTP POST leaves
 *      and clears only when the first meaningful SSE payload arrives. SSE
 *      keepalive comments (`: OPENROUTER PROCESSING`) and empty role-only
 *      init chunks do NOT clear it.
 *   2. One automatic retry (only where `retryFirstToken`): if attempt 1 hits
 *      `firstTokenMs` (waiting for headers or before the first meaningful
 *      chunk) and the caller has not aborted, attempt 1 is aborted and re-sent
 *      ONCE. Nothing was forwarded yet, so nothing is written or billed twice.
 *   3. Stall timeout (`stallMs`): once meaningful output starts, resets on
 *      every meaningful SSE chunk (text, reasoning, tool-call deltas, usage,
 *      finish, error, [DONE]). Silence past `stallMs` aborts cleanly with
 *      `AbortReason.PROVIDER_STALL_TIMEOUT` so partial output is preserved.
 *
 * Only streaming requests (`"stream": true` body) are guarded: a non-streaming
 * completion sends its headers only when it is done, so a first-token budget
 * would cut legitimate long generations.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  AbortReason,
  StreamAbortError,
  type StreamTimeoutDetail,
} from "../../repository/core/constants";
import type { ProviderStreamTimeouts } from "../../repository/loop/watchdog";

export interface StreamTimeoutFetchOptions {
  readonly provider: string;
  readonly model?: string;
  readonly timeouts: ProviderStreamTimeouts;
  readonly logger: EndpointLogger;
  /** Invoked when a timeout exhausts recovery so the enclosing loop aborts immediately. */
  readonly onTimeout?: (error: StreamAbortError) => void;
}

const sseDeltaSchema = z
  .object({
    content: z.string().nullish(),
    reasoning: z.string().nullish(),
    reasoning_content: z.string().nullish(),
    reasoning_details: z.array(z.json()).nullish(),
    tool_calls: z.array(z.json()).nullish(),
    images: z.array(z.json()).nullish(),
    audio: z.json().nullish(),
  })
  .loose();

const sseChoiceSchema = z
  .object({
    finish_reason: z.string().nullish(),
    delta: sseDeltaSchema.nullish(),
  })
  .loose();

const ssePayloadSchema = z
  .object({
    error: z.json().nullish(),
    usage: z.json().nullish(),
    provider: z.string().nullish(),
    choices: z.array(sseChoiceSchema).optional(),
  })
  .loose();

function hasNonEmptyString(value: string | null | undefined): boolean {
  return typeof value === "string" && value.length > 0;
}

/**
 * True when an SSE event block carries real model progress (content,
 * reasoning, tool-call delta, usage, finish, error, or [DONE]).
 * Keepalive comments (`: ping`, `: OPENROUTER PROCESSING`) and empty
 * role-only framing chunks return false.
 */
export function isMeaningfulSseEvent(rawEvent: string): boolean {
  const dataLines = rawEvent
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim());
  if (dataLines.length === 0) {
    return false;
  }
  const data = dataLines.join("\n").trim();
  if (data === "") {
    return false;
  }
  if (data === "[DONE]") {
    return true;
  }
  let parsedJson: z.infer<typeof ssePayloadSchema> | null = null;
  let hasChoicesField = false;
  try {
    const raw: z.infer<ReturnType<typeof z.json>> = JSON.parse(data);
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      return false;
    }
    hasChoicesField = "choices" in raw;
    const checked = ssePayloadSchema.safeParse(raw);
    if (!checked.success) {
      return true;
    }
    parsedJson = checked.data;
  } catch {
    // Non-JSON data payload (provider-specific text event) counts as activity.
    return true;
  }
  if (parsedJson.error !== undefined && parsedJson.error !== null) {
    return true;
  }
  if (parsedJson.usage !== undefined && parsedJson.usage !== null) {
    return true;
  }
  if (!hasChoicesField) {
    // Non-OpenAI JSON SSE frame (e.g. Anthropic content_block_delta).
    return true;
  }
  const choices = parsedJson.choices ?? [];
  for (const choice of choices) {
    if (hasNonEmptyString(choice.finish_reason)) {
      return true;
    }
    const delta = choice.delta;
    if (!delta) {
      continue;
    }
    if (
      hasNonEmptyString(delta.content) ||
      hasNonEmptyString(delta.reasoning) ||
      hasNonEmptyString(delta.reasoning_content) ||
      (delta.reasoning_details && delta.reasoning_details.length > 0) ||
      (delta.tool_calls && delta.tool_calls.length > 0) ||
      (delta.images && delta.images.length > 0) ||
      (delta.audio !== undefined && delta.audio !== null)
    ) {
      return true;
    }
  }
  return false;
}

function isPostRequest(input: RequestInfo | URL, init?: RequestInit): boolean {
  const method =
    init?.method ?? (input instanceof Request ? input.method : "GET");
  return method.toUpperCase() === "POST";
}

const streamingRequestSchema = z.object({ stream: z.literal(true) }).loose();

/** True for a JSON request body asking for an SSE stream (`"stream": true`). */
function isStreamingRequest(init?: RequestInit): boolean {
  if (typeof init?.body !== "string") {
    return false;
  }
  try {
    const parsed: z.infer<ReturnType<typeof z.json>> = JSON.parse(init.body);
    return streamingRequestSchema.safeParse(parsed).success;
  } catch {
    return false;
  }
}

interface LinkedController {
  readonly controller: AbortController;
  readonly detach: () => void;
}

function createLinkedController(
  callerSignal: AbortSignal | null | undefined,
): LinkedController {
  const controller = new AbortController();
  if (!callerSignal) {
    return { controller, detach: (): void => undefined };
  }
  if (callerSignal.aborted) {
    controller.abort(callerSignal.reason);
    return { controller, detach: (): void => undefined };
  }
  const onAbort = (): void => {
    controller.abort(callerSignal.reason);
  };
  callerSignal.addEventListener("abort", onAbort, { once: true });
  return {
    controller,
    detach: (): void => {
      callerSignal.removeEventListener("abort", onAbort);
    },
  };
}

function buildTimeoutError(detail: StreamTimeoutDetail): StreamAbortError {
  return new StreamAbortError(
    detail.kind === "first-token"
      ? AbortReason.PROVIDER_FIRST_TOKEN_TIMEOUT
      : AbortReason.PROVIDER_STALL_TIMEOUT,
    detail,
  );
}

type RaceResult<T> =
  | { readonly kind: "value"; readonly value: T }
  | { readonly kind: "timeout" };

async function raceWithTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  onExpire: () => void,
): Promise<RaceResult<T>> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const timeoutPromise = new Promise<RaceResult<T>>((resolve) => {
    timer = setTimeout(
      () => {
        onExpire();
        resolve({ kind: "timeout" });
      },
      Math.max(1, timeoutMs),
    );
  });
  const valuePromise = promise.then((value): RaceResult<T> => ({
    kind: "value",
    value,
  }));
  // Suppress late rejections on the losing branch after a timeout wins.
  valuePromise.catch(() => undefined);
  try {
    return await Promise.race([valuePromise, timeoutPromise]);
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
    }
  }
}

interface AttemptFetchOutcome {
  readonly kind: "response" | "timeout";
  readonly response?: Response;
  readonly attemptController: AbortController;
  readonly detach: () => void;
  readonly startedAt: number;
}

async function fetchAttemptWithDeadline(
  fetchImpl: typeof globalThis.fetch,
  input: RequestInfo | URL,
  init: RequestInit | undefined,
  timeoutMs: number,
  provider: string,
  model: string | undefined,
  retryAttempted: boolean,
): Promise<AttemptFetchOutcome> {
  const startedAt = Date.now();
  const { controller, detach } = createLinkedController(init?.signal);
  const fetchPromise = fetchImpl(input, {
    ...init,
    signal: controller.signal,
  });
  const outcome = await raceWithTimeout(fetchPromise, timeoutMs, () => {
    if (!controller.signal.aborted) {
      controller.abort(
        buildTimeoutError({
          kind: "first-token",
          timeoutMs,
          elapsedMs: Date.now() - startedAt,
          retryAttempted,
          provider,
          model,
        }),
      );
    }
  });
  if (outcome.kind === "timeout") {
    detach();
    return {
      kind: "timeout",
      attemptController: controller,
      detach,
      startedAt,
    };
  }
  return {
    kind: "response",
    response: outcome.value,
    attemptController: controller,
    detach,
    startedAt,
  };
}

interface SseChunkBatch {
  readonly events: string[];
  readonly remaining: string;
}

function splitSseBlocks(buffer: string): SseChunkBatch {
  const events: string[] = [];
  let rest = buffer;
  let boundary = /\r?\n\r?\n/.exec(rest);
  while (boundary) {
    const end = boundary.index + boundary[0].length;
    events.push(rest.slice(0, end));
    rest = rest.slice(end);
    boundary = /\r?\n\r?\n/.exec(rest);
  }
  return { events, remaining: rest };
}

function createGuardedSseBody(params: {
  initialResponse: Response;
  initialController: AbortController;
  initialDetach: () => void;
  initialStartedAt: number;
  initialAttempt: 1 | 2;
  fetchImpl: typeof globalThis.fetch;
  input: RequestInfo | URL;
  init: RequestInit | undefined;
  options: StreamTimeoutFetchOptions;
}): ReadableStream<Uint8Array> {
  const { fetchImpl, input, init, options } = params;
  const { firstTokenMs, stallMs } = options.timeouts;
  const encoder = new TextEncoder();

  let activeController: AbortController = params.initialController;
  let activeDetach: () => void = params.initialDetach;
  let activeReader: ReadableStreamDefaultReader<Uint8Array> | null =
    params.initialResponse.body?.getReader() ?? null;
  let cancelled = false;
  const isCancelled = (): boolean => cancelled;

  async function* generateChunks(): AsyncGenerator<Uint8Array> {
    let attempt: 1 | 2 = params.initialAttempt;
    let attemptStartedAt = params.initialStartedAt;
    let sawMeaningful = false;
    let lastActivityAt = Date.now();
    let decoder = new TextDecoder();
    let buffer = "";
    let heldBeforeFirstToken: string[] = [];

    const switchToRetry = async (stage: "first-chunk"): Promise<boolean> => {
      if (
        attempt !== 1 ||
        !options.timeouts.retryFirstToken ||
        init?.signal?.aborted ||
        isCancelled()
      ) {
        return false;
      }
      const elapsedMs = Date.now() - attemptStartedAt;
      // Recovered unless the retry fails too; that outcome is logged as a
      // warning by the abort handler ("Provider timeout ended turn").
      options.logger.info(
        "[AI Stream] Provider first-token timeout - retrying once",
        {
          apiProvider: options.provider,
          model: options.model ?? null,
          timeoutMs: firstTokenMs,
          elapsedMs,
          stage,
        },
      );
      if (!activeController.signal.aborted) {
        activeController.abort(
          buildTimeoutError({
            kind: "first-token",
            timeoutMs: firstTokenMs,
            elapsedMs,
            retryAttempted: false,
            provider: options.provider,
            model: options.model,
          }),
        );
      }
      await activeReader?.cancel().catch(() => undefined);
      activeReader = null;
      activeDetach();

      attempt = 2;
      heldBeforeFirstToken = [];
      buffer = "";
      decoder = new TextDecoder();

      const retryOutcome = await fetchAttemptWithDeadline(
        fetchImpl,
        input,
        init,
        firstTokenMs,
        options.provider,
        options.model,
        true,
      );
      if (retryOutcome.kind === "timeout") {
        const timeoutErr = buildTimeoutError({
          kind: "first-token",
          timeoutMs: firstTokenMs,
          elapsedMs: Date.now() - retryOutcome.startedAt,
          retryAttempted: true,
          provider: options.provider,
          model: options.model,
        });
        options.onTimeout?.(timeoutErr);
        return Promise.reject(timeoutErr);
      }
      const retryResponse = retryOutcome.response;
      activeController = retryOutcome.attemptController;
      activeDetach = retryOutcome.detach;
      attemptStartedAt = retryOutcome.startedAt;
      lastActivityAt = Date.now();

      if (!retryResponse || !retryResponse.ok || !retryResponse.body) {
        const detail = retryResponse
          ? await retryResponse.text().catch(() => "")
          : "";
        const status = retryResponse?.status ?? 502;
        // The error chunk below goes through the provider-error path, which
        // reports it; this line only adds the retry context.
        options.logger.info(
          "[AI Stream] First-token timeout retry returned non-OK response",
          {
            apiProvider: options.provider,
            model: options.model ?? null,
            status,
            detail: detail.slice(0, 300),
          },
        );
        // Surface an SSE error chunk so the AI SDK classifies it cleanly
        // through the existing provider-error path.
        heldBeforeFirstToken = [
          `data: ${JSON.stringify({
            error: {
              code: status,
              message:
                detail.slice(0, 300) ||
                `HTTP ${status} after first-token retry`,
            },
          })}\n\n`,
        ];
        activeReader = null;
        return true;
      }
      activeReader = retryResponse.body.getReader();
      return true;
    };

    try {
      while (!isCancelled()) {
        if (!activeReader) {
          for (const raw of heldBeforeFirstToken) {
            yield encoder.encode(raw);
          }
          heldBeforeFirstToken = [];
          break;
        }
        const now = Date.now();
        const remainingMs = sawMeaningful
          ? stallMs - (now - lastActivityAt)
          : firstTokenMs - (now - attemptStartedAt);

        const readResult =
          remainingMs <= 0
            ? ({ kind: "timeout" } as const)
            : await raceWithTimeout(activeReader.read(), remainingMs, () => {
                if (!activeController.signal.aborted) {
                  const kind = sawMeaningful ? "stall" : "first-token";
                  const timeoutMs = sawMeaningful ? stallMs : firstTokenMs;
                  activeController.abort(
                    buildTimeoutError({
                      kind,
                      timeoutMs,
                      elapsedMs: Date.now() - attemptStartedAt,
                      retryAttempted: attempt > 1,
                      provider: options.provider,
                      model: options.model,
                    }),
                  );
                }
              });

        if (readResult.kind === "timeout") {
          if (init?.signal?.aborted || isCancelled()) {
            break;
          }
          if (!sawMeaningful && attempt === 1) {
            const retried = await switchToRetry("first-chunk");
            if (retried) {
              continue;
            }
          }
          const kind = sawMeaningful ? "stall" : "first-token";
          const timeoutMs = sawMeaningful ? stallMs : firstTokenMs;
          const timeoutErr = buildTimeoutError({
            kind,
            timeoutMs,
            elapsedMs: Date.now() - attemptStartedAt,
            retryAttempted: attempt > 1,
            provider: options.provider,
            model: options.model,
          });
          if (!activeController.signal.aborted) {
            activeController.abort(timeoutErr);
          }
          options.onTimeout?.(timeoutErr);
          return Promise.reject(timeoutErr);
        }

        const { value, done } = readResult.value;
        if (done) {
          buffer += decoder.decode();
          if (buffer !== "") {
            if (!sawMeaningful) {
              for (const raw of heldBeforeFirstToken) {
                yield encoder.encode(raw);
              }
              heldBeforeFirstToken = [];
            }
            yield encoder.encode(buffer);
          } else if (!sawMeaningful && heldBeforeFirstToken.length > 0) {
            for (const raw of heldBeforeFirstToken) {
              yield encoder.encode(raw);
            }
            heldBeforeFirstToken = [];
          }
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const { events, remaining } = splitSseBlocks(buffer);
        buffer = remaining;

        for (const event of events) {
          const meaningful = isMeaningfulSseEvent(event);
          if (!sawMeaningful) {
            if (meaningful) {
              sawMeaningful = true;
              lastActivityAt = Date.now();
              for (const held of heldBeforeFirstToken) {
                yield encoder.encode(held);
              }
              heldBeforeFirstToken = [];
              yield encoder.encode(event);
            } else {
              heldBeforeFirstToken.push(event);
            }
          } else {
            if (meaningful) {
              lastActivityAt = Date.now();
            }
            yield encoder.encode(event);
          }
        }
      }
    } finally {
      await activeReader?.cancel().catch(() => undefined);
      activeReader = null;
      activeDetach();
    }
  }

  const iterator = generateChunks();
  return new ReadableStream<Uint8Array>({
    async pull(controller): Promise<void> {
      const next = await iterator.next();
      if (next.done) {
        controller.close();
        return;
      }
      controller.enqueue(next.value);
    },
    async cancel(): Promise<void> {
      cancelled = true;
      if (!activeController.signal.aborted) {
        activeController.abort(init?.signal?.reason);
      }
      await activeReader?.cancel().catch(() => undefined);
      activeReader = null;
      activeDetach();
      await iterator.return(undefined).catch(() => undefined);
    },
  });
}

/**
 * Wrap a provider's fetch function with per-provider first-token + stall
 * timeouts and 1 automatic retry on first-token timeout.
 */
export function createStreamTimeoutFetch(
  fetchImpl: typeof globalThis.fetch,
  options: StreamTimeoutFetchOptions,
): typeof globalThis.fetch {
  const wrapped = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    if (!isPostRequest(input, init) || !isStreamingRequest(init)) {
      return fetchImpl(input, init);
    }

    const { firstTokenMs } = options.timeouts;
    let attempt: 1 | 2 = 1;
    let outcome = await fetchAttemptWithDeadline(
      fetchImpl,
      input,
      init,
      firstTokenMs,
      options.provider,
      options.model,
      false,
    );

    if (outcome.kind === "timeout") {
      if (init?.signal?.aborted) {
        const reason = init.signal.reason;
        return Promise.reject(
          reason instanceof Error
            ? reason
            : new DOMException("Aborted", "AbortError"),
        );
      }
      if (!options.timeouts.retryFirstToken) {
        const timeoutErr = buildTimeoutError({
          kind: "first-token",
          timeoutMs: firstTokenMs,
          elapsedMs: Date.now() - outcome.startedAt,
          retryAttempted: false,
          provider: options.provider,
          model: options.model,
        });
        options.onTimeout?.(timeoutErr);
        return Promise.reject(timeoutErr);
      }
      options.logger.info(
        "[AI Stream] Provider first-token timeout - retrying once",
        {
          apiProvider: options.provider,
          model: options.model ?? null,
          timeoutMs: firstTokenMs,
          elapsedMs: Date.now() - outcome.startedAt,
          stage: "headers",
        },
      );
      attempt = 2;
      outcome = await fetchAttemptWithDeadline(
        fetchImpl,
        input,
        init,
        firstTokenMs,
        options.provider,
        options.model,
        true,
      );
      if (outcome.kind === "timeout") {
        const timeoutErr = buildTimeoutError({
          kind: "first-token",
          timeoutMs: firstTokenMs,
          elapsedMs: Date.now() - outcome.startedAt,
          retryAttempted: true,
          provider: options.provider,
          model: options.model,
        });
        options.onTimeout?.(timeoutErr);
        return Promise.reject(timeoutErr);
      }
    }

    const response = outcome.response;
    if (!response) {
      outcome.detach();
      return Promise.reject(new Error("Missing upstream response"));
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (
      !response.ok ||
      !response.body ||
      !contentType.includes("text/event-stream")
    ) {
      outcome.detach();
      return response;
    }

    const guardedBody = createGuardedSseBody({
      initialResponse: response,
      initialController: outcome.attemptController,
      initialDetach: outcome.detach,
      initialStartedAt: outcome.startedAt,
      initialAttempt: attempt,
      fetchImpl,
      input,
      init,
      options,
    });

    return new Response(guardedBody, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  };

  return Object.assign(wrapped, {
    preconnect: fetchImpl.preconnect,
  });
}
