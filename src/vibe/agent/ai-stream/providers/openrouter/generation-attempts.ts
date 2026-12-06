/**
 * OpenRouter generation attempts, observed at the fetch layer.
 *
 * OpenRouter bills every generation it starts. The SDK only sees the
 * generation id of the request it consumes, and only once a step finishes:
 * a stream cut before its usage chunk, a guard resend (garbled output,
 * malformed tool call), a content_filter finish or a failed turn left
 * OpenRouter charges with no id on our side (trace 2026-12-06: ~5% of the
 * weekly OpenRouter bill).
 *
 * Every chat-completion HTTP attempt is recorded the moment its response
 * headers arrive (`x-generation-id`, before the first chunk), and completed
 * when the body ends, is cancelled or fails: id, status, streamed
 * `usage.cost`, last finish reason. The recorder persists each attempt
 * (provider_generation_attempts); attempts without a streamed cost get a
 * deferred generation-stats lookup there. Users are billed as before.
 *
 * The turn also reads from here:
 * - `latestGenerationIdSince`: the in-flight request's id for a cut-off
 *   step's cost lookup, even when no chunk arrived yet.
 * - `takeBilledGenerationIds`: the ids whose usage the step billed. A guard
 *   resend keeps the FIRST attempt's response headers, so the header id the
 *   SDK reports belongs to the aborted attempt, not the billed one.
 */

import "server-only";

import type { JSONValue } from "ai";

import { isJsonRecord } from "./routing";

/** OpenRouter generation ids ("gen-<digits>-<alnum>"). Bounded for logs/URLs. */
const GENERATION_ID = /^gen-[a-z0-9_-]{1,120}$/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOUNDED_NAME = /^[a-z0-9_./:@ -]{1,160}$/i;

/** Attempts kept in memory for the turn's lookups (older ones are persisted). */
const MAX_TRACKED_ATTEMPTS = 64;

export function readGenerationId(
  value: string | null | undefined,
): string | null {
  const trimmed = value?.trim();
  return trimmed && GENERATION_ID.test(trimmed) ? trimmed : null;
}

function boundedName(value: JSONValue | undefined): string | null {
  return typeof value === "string" && BOUNDED_NAME.test(value) ? value : null;
}

/** One HTTP attempt as persisted by the recorder. */
export interface GenerationAttemptRecord {
  id: string;
  generationId: string | null;
  modelId: string | null;
  providerModel: string | null;
  upstreamProvider: string | null;
  threadId: string | null;
  messageId: string | null;
  attempt: number;
  httpStatus: number | null;
  endedBy: "body" | "cancelled" | "body-error" | "http-error" | null;
  finishReason: string | null;
  reportedCostUsd: number | null;
  startedAt: Date;
  endedAt: Date | null;
}

/** Persists attempts. Never rejects (failures are the recorder's to log). */
export interface GenerationAttemptRecorder {
  /** Response headers arrived (the attempt is billed from here on). */
  started(record: Readonly<GenerationAttemptRecord>): Promise<void>;
  /** The body ended, was cancelled or failed. */
  ended(record: Readonly<GenerationAttemptRecord>): Promise<void>;
}

export interface GenerationAttemptContext {
  threadId: string | undefined;
  messageId: string | undefined;
}

interface TrackedAttempt extends GenerationAttemptRecord {
  startedAtMs: number;
  taken: boolean;
  persisted: Promise<void>;
}

function requestModel(body: RequestInit["body"]): string | null {
  if (typeof body !== "string") {
    return null;
  }
  try {
    const parsed: JSONValue = JSON.parse(body);
    return isJsonRecord(parsed) ? boundedName(parsed["model"]) : null;
  } catch {
    return null;
  }
}

function isChatCompletionsRequest(
  input: RequestInfo | URL,
  init: RequestInit | undefined,
): boolean {
  if (init?.method?.toUpperCase() !== "POST") {
    return false;
  }
  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;
  return url.includes("/chat/completions");
}

export class OpenRouterGenerationAttempts {
  private readonly attempts: TrackedAttempt[] = [];

  constructor(
    private readonly options: {
      recorder: GenerationAttemptRecorder;
      modelId: string | null;
      context?: () => GenerationAttemptContext;
      now?: () => number;
      newId?: () => string;
    },
  ) {}

  /**
   * Fetch for ONE SDK request: attempts through it are numbered 1, 2, ...
   * (2+ = a resend by the garbled guard or the tool-call buffer).
   */
  scope(fetchImpl: typeof globalThis.fetch): typeof globalThis.fetch {
    let attemptNumber = 0;
    return Object.assign(
      (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        if (!isChatCompletionsRequest(input, init)) {
          return fetchImpl(input, init);
        }
        attemptNumber += 1;
        return this.observe(fetchImpl, input, init, attemptNumber);
      },
      { preconnect: fetchImpl.preconnect },
    );
  }

  /**
   * Id of the newest attempt started at or after `sinceMs` (the step start)
   * that no finished step billed yet: the request in flight.
   */
  latestGenerationIdSince(sinceMs: number | undefined): string | null {
    for (let i = this.attempts.length - 1; i >= 0; i--) {
      const attempt = this.attempts[i];
      if (
        !attempt ||
        (sinceMs !== undefined && attempt.startedAtMs < sinceMs)
      ) {
        break;
      }
      if (attempt.taken) {
        return null;
      }
      if (attempt.generationId) {
        return attempt.generationId;
      }
    }
    return null;
  }

  /**
   * Ids of attempts whose streamed usage reached the SDK since the last call
   * (the ones a finished step bills). Each id is returned once.
   */
  takeBilledGenerationIds(): string[] {
    const ids: string[] = [];
    for (const attempt of this.attempts) {
      if (
        !attempt.taken &&
        attempt.reportedCostUsd !== null &&
        attempt.generationId
      ) {
        attempt.taken = true;
        ids.push(attempt.generationId);
      }
    }
    return ids;
  }

  /** Every write started so far has settled (tests, shutdown). */
  async flush(): Promise<void> {
    await Promise.all(this.attempts.map((attempt) => attempt.persisted));
  }

  private now(): number {
    return this.options.now?.() ?? Date.now();
  }

  private async observe(
    fetchImpl: typeof globalThis.fetch,
    input: RequestInfo | URL,
    init: RequestInit | undefined,
    attemptNumber: number,
  ): Promise<Response> {
    const startedAtMs = this.now();
    const response = await fetchImpl(input, init);
    const context = this.options.context?.();
    const attempt: TrackedAttempt = {
      id: this.options.newId?.() ?? crypto.randomUUID(),
      generationId: readGenerationId(response.headers.get("x-generation-id")),
      modelId: this.options.modelId,
      providerModel: requestModel(init?.body),
      upstreamProvider: null,
      threadId:
        context?.threadId && UUID.test(context.threadId)
          ? context.threadId
          : null,
      messageId:
        context?.messageId && UUID.test(context.messageId)
          ? context.messageId
          : null,
      attempt: attemptNumber,
      httpStatus: response.status,
      endedBy: null,
      finishReason: null,
      reportedCostUsd: null,
      startedAt: new Date(startedAtMs),
      endedAt: null,
      startedAtMs,
      taken: false,
      persisted: Promise.resolve(),
    };
    this.attempts.push(attempt);
    if (this.attempts.length > MAX_TRACKED_ATTEMPTS) {
      this.attempts.splice(0, this.attempts.length - MAX_TRACKED_ATTEMPTS);
    }
    attempt.persisted = this.options.recorder.started(snapshot(attempt));

    if (!response.ok || !response.body) {
      this.finish(attempt, response.ok ? "body" : "http-error");
      return response;
    }
    if (!response.headers.get("content-type")?.includes("text/event-stream")) {
      // Non-streaming completion: read a copy, hand the original on.
      const copy = response.clone();
      void (async (): Promise<void> => {
        try {
          this.readPayload(attempt, decodeJson(await copy.text()));
          this.finish(attempt, "body");
        } catch {
          this.finish(attempt, "body-error");
        }
      })();
      return response;
    }
    return new Response(
      this.observeStream(attempt, response.body, init?.signal),
      {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      },
    );
  }

  private observeStream(
    attempt: TrackedAttempt,
    source: ReadableStream<Uint8Array>,
    signal: AbortSignal | null | undefined,
  ): ReadableStream<Uint8Array> {
    const reader = source.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    const readLines = (chunk: string): void => {
      const text = buffer + chunk;
      let start = 0;
      let newline = text.indexOf("\n");
      while (newline >= 0) {
        const line = text.slice(start, newline).trimEnd();
        start = newline + 1;
        if (line.startsWith("data:")) {
          const data = line.slice(5).trim();
          if (data.length > 0 && data !== "[DONE]") {
            this.readPayload(attempt, decodeJson(data));
          }
        }
        newline = text.indexOf("\n", start);
      }
      buffer = text.slice(start);
    };
    let cancelled = false;
    return new ReadableStream<Uint8Array>({
      pull: async (controller): Promise<void> => {
        try {
          const { done, value } = await reader.read();
          if (cancelled) {
            return;
          }
          if (done) {
            readLines(`${decoder.decode()}\n`);
            this.finish(attempt, "body");
            controller.close();
            return;
          }
          readLines(decoder.decode(value, { stream: true }));
          controller.enqueue(value);
        } catch (error) {
          if (!cancelled) {
            // An aborted request signal (stop, guard resend) is a cancel.
            this.finish(attempt, signal?.aborted ? "cancelled" : "body-error");
            controller.error(error);
          }
        }
      },
      cancel: async (reason): Promise<void> => {
        cancelled = true;
        this.finish(attempt, "cancelled");
        await reader.cancel(reason);
      },
    });
  }

  private readPayload(
    attempt: TrackedAttempt,
    payload: JSONValue | undefined,
  ): void {
    if (!isJsonRecord(payload)) {
      return;
    }
    if (typeof payload["id"] === "string") {
      attempt.generationId ??= readGenerationId(payload["id"]);
    }
    attempt.upstreamProvider =
      boundedName(payload["provider"]) ?? attempt.upstreamProvider;
    const usage = payload["usage"];
    if (isJsonRecord(usage)) {
      const cost = usage["cost"];
      if (typeof cost === "number" && Number.isFinite(cost) && cost >= 0) {
        attempt.reportedCostUsd = cost;
      }
    }
    const choices = payload["choices"];
    for (const choice of Array.isArray(choices) ? choices : []) {
      if (isJsonRecord(choice)) {
        attempt.finishReason =
          boundedName(choice["finish_reason"]) ?? attempt.finishReason;
      }
    }
  }

  private finish(
    attempt: TrackedAttempt,
    endedBy: NonNullable<GenerationAttemptRecord["endedBy"]>,
  ): void {
    if (attempt.endedBy !== null) {
      return;
    }
    attempt.endedBy = endedBy;
    attempt.endedAt = new Date(this.now());
    const ended = snapshot(attempt);
    // The end write follows the start write, so it can never be overwritten.
    attempt.persisted = attempt.persisted.then(() =>
      this.options.recorder.ended(ended),
    );
  }
}

function snapshot(attempt: TrackedAttempt): GenerationAttemptRecord {
  return {
    id: attempt.id,
    generationId: attempt.generationId,
    modelId: attempt.modelId,
    providerModel: attempt.providerModel,
    upstreamProvider: attempt.upstreamProvider,
    threadId: attempt.threadId,
    messageId: attempt.messageId,
    attempt: attempt.attempt,
    httpStatus: attempt.httpStatus,
    endedBy: attempt.endedBy,
    finishReason: attempt.finishReason,
    reportedCostUsd: attempt.reportedCostUsd,
    startedAt: attempt.startedAt,
    endedAt: attempt.endedAt,
  };
}

function decodeJson(text: string): JSONValue | undefined {
  try {
    const value: JSONValue = JSON.parse(text);
    return value;
  } catch {
    return undefined;
  }
}
