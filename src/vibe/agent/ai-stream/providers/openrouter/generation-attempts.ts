/**
 * OpenRouter generation attempts, observed at the fetch layer.
 *
 * OpenRouter bills every generation it starts. The SDK only sees the
 * generation id of the request it consumes, and only once a step finishes:
 * a stream cut before its usage chunk, a guard resend (failed body read,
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
 * Media and embedding calls (POST /api/v1/images, /videos, /embeddings) go
 * through the same scope: the id comes from the `x-generation-id` header or
 * the JSON body (`generation_id`, `id`), the cost from the body's
 * `usage.cost`. A video job is submitted, then polled: its attempt stays open
 * until a poll (GET /api/v1/videos/<job>) reports a terminal status with the
 * cost. Its id is stored when the job is accepted, because another worker can
 * finish it: such a job gets the deferred lookup like a cut-off chat stream.
 *
 * The turn also reads from here:
 * - `latestGenerationIdSince`: the in-flight request's id for a cut-off
 *   step's cost lookup, even when no chunk arrived yet.
 * - `takeResponseGenerationId`: the attempt whose response the SDK used.
 *   Stream guards keep the first attempt's headers on a resend, so the
 *   original response links the step to its tracked request.
 */

import "server-only";

import type { JSONValue } from "ai";
import { readBoundedRequestBody } from "next-vibe/core/route/body-limit";

import {
  classifyImageProviderError,
  ImageProviderFailureKind,
  isOpenRouterMetaPolicyRefusal,
  isUndecodableImageReference,
} from "../../../media/image-generation/provider-error";
import { mediaResponseReceipt } from "../../../media/shared/media-tool-timing";
import { closedBodyEnd } from "../../provider-costs/body-end";
import { isModerationError } from "../../repository/attachments/vision-refusal";
import {
  formatProviderFailureDetail,
  readProviderFailureDetail,
} from "../wire/provider-failure-detail";
import { readProviderRequestBody } from "../wire/stream-transport";
import type { EndpointUsage, ExpectedCostRoute } from "./expected-cost";
import {
  isJsonArray,
  isJsonRecord,
  type JsonRecord,
  parseJsonValue,
} from "./routing";

/** OpenRouter generation ids ("gen-<digits>-<alnum>"). Bounded for logs/URLs. */
const GENERATION_ID = /^gen-[a-z0-9_-]{1,120}$/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOUNDED_NAME = /^[a-z0-9_./:@ -]{1,160}$/i;

/** Attempts kept in memory for the turn's lookups (older ones are persisted). */
const MAX_TRACKED_ATTEMPTS = 64;
const MAX_REJECTION_BYTES = 16 * 1024;
const TRACKED_ATTEMPT_HEADER = "x-unbottled-openrouter-attempt-id";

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
  receiptUnavailableReason?: string;
  startedAt: Date;
  endedAt: Date | null;
}

/** Persists attempts. Never rejects (failures are the recorder's to log). */
export interface GenerationAttemptRecorder {
  /**
   * Response headers arrived (the attempt is billed from here on). Called
   * again for an accepted video job, once its body named the id.
   */
  started(record: Readonly<GenerationAttemptRecord>): Promise<void>;
  /** The body ended, was cancelled or failed. */
  ended(record: Readonly<GenerationAttemptRecord>): Promise<void>;
}

export interface GenerationAttemptContext {
  threadId: string | undefined;
  messageId: string | undefined;
}

interface TrackedResponseMetadata {
  id?: string;
  headers?: Readonly<Record<string, string>>;
}

interface TrackedAttempt extends GenerationAttemptRecord {
  chatRequest: ChatRequest | null;
  isEventStream: boolean;
  startedAtMs: number;
  taken: boolean;
  persisted: Promise<void>;
  endpointUsage?: EndpointUsage;
}

function readEndpointUsage(usage: JsonRecord): EndpointUsage | undefined {
  const input = usage["prompt_tokens"];
  const output = usage["completion_tokens"];
  const usd = usage["cost"];
  const details = usage["prompt_tokens_details"];
  const cached = isJsonRecord(details) ? (details["cached_tokens"] ?? 0) : 0;
  if (
    typeof input !== "number" ||
    !Number.isSafeInteger(input) ||
    input < 0 ||
    typeof output !== "number" ||
    !Number.isSafeInteger(output) ||
    output < 0 ||
    typeof cached !== "number" ||
    !Number.isSafeInteger(cached) ||
    cached < 0 ||
    cached > input ||
    typeof usd !== "number" ||
    !Number.isFinite(usd) ||
    usd < 0
  ) {
    return undefined;
  }
  return { input, output, cached, usd };
}

/** What a refused request's error envelope says, its upstream part included. */
function rejectionText(error: JsonRecord): string {
  const metadata = error["metadata"];
  const raw = isJsonRecord(metadata) ? metadata["raw"] : undefined;
  return [error["message"], raw]
    .map((part) => (typeof part === "string" ? part : JSON.stringify(part)))
    .join(" ");
}

/**
 * A chat request can also fail on its parameters, so only the wording of a
 * moderation block counts here, not the wider picture patterns below.
 */
function chatRejectionReason(error: JsonRecord): string {
  return isModerationError(rejectionText(error))
    ? ImageProviderFailureKind.CONTENT_POLICY
    : "unclassified rejection";
}

function mediaRejectionReason(error: JsonRecord): string {
  const message = rejectionText(error);
  const dimensions =
    /requires input_references of at least (\d{1,5})x(\d{1,5}) pixels; input_references\[\d+\] is (\d{1,5})x(\d{1,5})/i.exec(
      message,
    );
  const kind = classifyImageProviderError(message);
  // Provider text may contain the request. Retain only fixed labels and dimensions.
  return dimensions
    ? `reference image too small (${dimensions[3]}×${dimensions[4]}; minimum ${dimensions[1]}×${dimensions[2]})`
    : isUndecodableImageReference(message)
      ? "reference image could not be decoded"
      : /(?:input|reference|image)[^"\n]{0,40}url fetch failed/i.test(message)
        ? "provider could not fetch the reference image"
        : /aspect[_ ]?ratio/i.test(message)
          ? "aspect ratio rejected"
          : kind === ImageProviderFailureKind.OTHER
            ? "unclassified rejection"
            : kind;
}

interface ChatRequest {
  latestAttempt: number;
  expectedCostRoute: ExpectedCostRoute | undefined;
}

function isSuperseded(attempt: TrackedAttempt): boolean {
  return (
    attempt.chatRequest !== null &&
    attempt.attempt < attempt.chatRequest.latestAttempt
  );
}

function skipJsonString(text: string, startQuote: number): number {
  let i = startQuote + 1;
  while (i < text.length) {
    const quote = text.indexOf('"', i);
    if (quote === -1) {
      return -1;
    }
    let backslashes = 0;
    let j = quote - 1;
    while (j >= i && text.charCodeAt(j) === 92) {
      backslashes++;
      j--;
    }
    if ((backslashes & 1) === 0) {
      return quote + 1;
    }
    i = quote + 1;
  }
  return -1;
}

/**
 * Extract a top-level string field from a serialized JSON object without
 * allocating a full parsed tree (prod J7KEREngvI0OlaQF: parsing large chat
 * request bodies on response arrival showed up in event-loop lag profiles).
 */
function extractTopLevelStringField(
  body: string,
  fieldName: string,
): string | null {
  const n = body.length;
  let i = 0;
  while (i < n && body.charCodeAt(i) <= 32) {
    i++;
  }
  if (i >= n || body.charCodeAt(i) !== 123) {
    return null;
  }
  i++;
  let depth = 1;
  let expectingKey = true;
  while (i < n) {
    const ch = body.charCodeAt(i);
    if (ch <= 32) {
      i++;
      continue;
    }
    if (ch === 34) {
      const end = skipJsonString(body, i);
      if (end === -1) {
        return null;
      }
      if (depth === 1 && expectingKey) {
        const isTarget =
          end - i - 2 === fieldName.length && body.startsWith(fieldName, i + 1);
        i = end;
        while (i < n && body.charCodeAt(i) <= 32) {
          i++;
        }
        if (i >= n || body.charCodeAt(i) !== 58) {
          return null;
        }
        i++;
        while (i < n && body.charCodeAt(i) <= 32) {
          i++;
        }
        if (isTarget) {
          if (i >= n || body.charCodeAt(i) !== 34) {
            return null;
          }
          const valueEnd = skipJsonString(body, i);
          if (valueEnd === -1) {
            return null;
          }
          const raw = body.slice(i, valueEnd);
          if (!raw.includes("\\")) {
            return raw.slice(1, -1);
          }
          const unescaped = parseJsonValue(raw);
          return typeof unescaped === "string" ? unescaped : null;
        }
        expectingKey = false;
        continue;
      }
      i = end;
      continue;
    }
    if (ch === 123 || ch === 91) {
      depth++;
      i++;
    } else if (ch === 125 || ch === 93) {
      depth--;
      i++;
      if (depth === 0) {
        return null;
      }
    } else if (ch === 44) {
      if (depth === 1) {
        expectingKey = true;
      }
      i++;
    } else {
      i++;
    }
  }
  return null;
}

export function requestModel(body: RequestInit["body"]): string | null {
  if (typeof body !== "string") {
    return null;
  }
  return boundedName(extractTopLevelStringField(body, "model") ?? undefined);
}

function requestUrl(input: RequestInfo | URL): string {
  return typeof input === "string"
    ? input
    : input instanceof URL
      ? input.href
      : input.url;
}

/** OpenRouter endpoints billed per call that answer with one JSON body. */
const MEDIA_PATH =
  /^\/api\/v1\/(?:images|videos|embeddings|audio\/(?:speech|transcriptions))\/?$/;
/** Video job status poll (not its `/content` download). */
const VIDEO_POLL_PATH = /^\/api\/v1\/videos\/([^/]{1,200})$/;
/** Video job states after which OpenRouter reports no further change. */
const VIDEO_TERMINAL = new Set(["completed", "failed", "cancelled", "expired"]);

type TrackedRequest =
  | { kind: "chat" }
  | { kind: "media" }
  | { kind: "video-poll"; jobId: string };

function classifyRequest(
  input: RequestInfo | URL,
  init: RequestInit | undefined,
): TrackedRequest | null {
  const method = init?.method?.toUpperCase() ?? "GET";
  const url = requestUrl(input);
  if (method === "POST" && url.includes("/chat/completions")) {
    return { kind: "chat" };
  }
  const parsed = URL.parse(url);
  if (!parsed || parsed.hostname !== "openrouter.ai") {
    return null;
  }
  if (method === "POST" && MEDIA_PATH.test(parsed.pathname)) {
    return { kind: "media" };
  }
  const poll = method === "GET" ? VIDEO_POLL_PATH.exec(parsed.pathname) : null;
  return poll?.[1] ? { kind: "video-poll", jobId: poll[1] } : null;
}

export class OpenRouterGenerationAttempts {
  private readonly attempts: TrackedAttempt[] = [];
  /** Submitted video jobs whose attempt waits for a terminal poll. */
  private readonly videoJobs = new Map<string, TrackedAttempt>();
  /** Background reads of media and embedding JSON responses. */
  private readonly reads = new Set<Promise<void>>();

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
   * (2+ = a resend by the replacement guard or the tool-call buffer). For a
   * media or embedding operation the number counts its billed HTTP calls
   * (a retry without aspect ratio, embedding chunks).
   */
  scope(
    fetchImpl: typeof globalThis.fetch,
    expectedCostRoute?: ExpectedCostRoute,
  ): typeof globalThis.fetch {
    let attemptNumber = 0;
    const chatRequest: ChatRequest = { latestAttempt: 0, expectedCostRoute };
    return Object.assign(
      (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const request = classifyRequest(input, init);
        if (request === null) {
          return fetchImpl(input, init);
        }
        if (request.kind === "video-poll") {
          return this.observeVideoPoll(fetchImpl, input, init, request.jobId);
        }
        attemptNumber += 1;
        if (request.kind === "chat") {
          // A replacement may be interrupted before its headers or first chunk.
          chatRequest.latestAttempt = attemptNumber;
          return this.observe(
            fetchImpl,
            input,
            init,
            attemptNumber,
            chatRequest,
          );
        }
        return this.observeMedia(fetchImpl, input, init, attemptNumber);
      },
      { preconnect: fetchImpl.preconnect },
    );
  }

  /**
   * Resolve the step to its SDK request and retire every attempt in it.
   * Stream retries keep the original headers and switch to the new body.
   * A JSON response carries the headers of the attempt actually returned.
   */
  takeResponseGenerationId(
    response: TrackedResponseMetadata | undefined,
  ): string | null | undefined {
    const attemptId = response?.headers?.[TRACKED_ATTEMPT_HEADER];
    const bodyId = readGenerationId(response?.id);
    const headerId = readGenerationId(response?.headers?.["x-generation-id"]);
    const anchor =
      this.attempts.findLast(
        (attempt) => attempt.chatRequest !== null && attempt.id === attemptId,
      ) ??
      this.attempts.findLast(
        (attempt) =>
          attempt.chatRequest !== null &&
          bodyId !== null &&
          attempt.generationId === bodyId,
      ) ??
      this.attempts.findLast(
        (attempt) =>
          attempt.chatRequest !== null &&
          headerId !== null &&
          attempt.generationId === headerId,
      );
    if (!anchor) {
      return undefined;
    }
    let delivered = anchor;
    for (const attempt of this.attempts) {
      if (attempt.chatRequest === anchor.chatRequest) {
        attempt.taken = true;
        if (
          anchor.isEventStream &&
          attempt.isEventStream &&
          attempt.attempt > delivered.attempt
        ) {
          delivered = attempt;
        }
      }
    }
    // A replacement without an ID must not inherit the original header ID.
    return delivered.generationId ?? (delivered !== anchor ? null : undefined);
  }

  /**
   * Generation ID of the in-flight chat request, if available.
   * Use the cached SDK ID only when no chat attempt was tracked for the step.
   */
  latestGenerationIdSince(
    sinceMs: number | undefined,
    untrackedId: string | null = null,
  ): string | null {
    let hasTrackedAttempt = false;
    for (let i = this.attempts.length - 1; i >= 0; i--) {
      const attempt = this.attempts[i];
      if (
        !attempt ||
        attempt.chatRequest === null ||
        (sinceMs !== undefined && attempt.startedAtMs < sinceMs)
      ) {
        continue;
      }
      hasTrackedAttempt = true;
      if (isSuperseded(attempt)) {
        continue;
      }
      if (attempt.taken) {
        return null;
      }
      if (attempt.generationId) {
        return attempt.generationId;
      }
    }
    return hasTrackedAttempt ? null : untrackedId;
  }

  /** Every body read and write started so far has settled (tests, shutdown). */
  async flush(): Promise<void> {
    await Promise.all(this.reads);
    await Promise.all(this.attempts.map((attempt) => attempt.persisted));
  }

  /** Reads a JSON body copy in the background; flush() waits for it. */
  private readInBackground(read: () => Promise<void>): void {
    const pending = read().finally(() => {
      this.reads.delete(pending);
    });
    this.reads.add(pending);
  }

  private now(): number {
    return this.options.now?.() ?? Date.now();
  }

  private async observe(
    fetchImpl: typeof globalThis.fetch,
    input: RequestInfo | URL,
    init: RequestInit | undefined,
    attemptNumber: number,
    chatRequest: ChatRequest,
  ): Promise<Response> {
    const startedAtMs = this.now();
    const response = await fetchImpl(input, init);
    const attempt = this.track(
      response,
      init,
      attemptNumber,
      startedAtMs,
      chatRequest,
    );

    if (!response.ok || !response.body) {
      if (response.status === 402 && !attempt.generationId) {
        const detail = formatProviderFailureDetail(
          readProviderFailureDetail(response.headers),
        );
        const provider = readProviderRequestBody(init)?.["provider"];
        const hosts = isJsonRecord(provider) ? provider["only"] : undefined;
        const pinned =
          isJsonArray(hosts) && hosts.length === 1
            ? boundedName(hosts[0])
            : null;
        attempt.receiptUnavailableReason = [
          "HTTP 402 without a generation receipt",
          pinned ? `pinned to ${pinned}` : undefined,
          detail,
        ]
          .filter(Boolean)
          .join(" | ");
      }
      if (
        response.body &&
        (response.status === 400 || response.status === 422)
      ) {
        this.finishRejected(attempt, response, chatRejectionReason);
      } else {
        this.finish(attempt, response.ok ? "body" : "http-error");
      }
      return response;
    }
    attempt.isEventStream =
      response.headers.get("content-type")?.includes("text/event-stream") ??
      false;
    const headers = new Headers(response.headers);
    headers.set(TRACKED_ATTEMPT_HEADER, attempt.id);
    return new Response(
      this.observeChatBody(attempt, response.body, init?.signal),
      {
        status: response.status,
        statusText: response.statusText,
        headers,
      },
    );
  }

  /**
   * Closes a refused request from a copy of its error body, so that an explicit
   * content refusal is stored as one and route health does not count it.
   */
  private finishRejected(
    attempt: TrackedAttempt,
    response: Response,
    classify: (error: JsonRecord) => string,
  ): void {
    const copy = response.clone();
    const { edgeRequestId } = mediaResponseReceipt(response.headers);
    this.readInBackground(async (): Promise<void> => {
      let reason = "unreadable error response";
      try {
        const result = await readBoundedRequestBody(
          copy.body,
          MAX_REJECTION_BYTES,
        );
        if (result.tooLarge) {
          reason = "error response exceeded the evidence size limit";
          return;
        }
        const payload = parseJsonValue(new TextDecoder().decode(result.bytes));
        const error = isJsonRecord(payload) ? payload["error"] : undefined;
        if (isJsonRecord(error)) {
          const metadata = error["metadata"];
          const providerName = isJsonRecord(metadata)
            ? boundedName(metadata["provider_name"])
            : null;
          attempt.upstreamProvider = providerName ?? attempt.upstreamProvider;
          const status = error["code"];
          const message = error["message"];
          const errorStatus =
            typeof status === "number" &&
            status >= 400 &&
            status <= 599 &&
            Number.isInteger(status)
              ? status
              : response.status;
          reason =
            typeof message === "string" &&
            isOpenRouterMetaPolicyRefusal(
              response.status,
              errorStatus,
              providerName,
              message,
            )
              ? ImageProviderFailureKind.CONTENT_POLICY
              : classify(error);
          // Keep transport failures in route health when the body and HTTP status disagree.
          if (
            reason === ImageProviderFailureKind.CONTENT_POLICY &&
            (response.status === 400 || response.status === 422) &&
            (errorStatus === 400 || errorStatus === 422)
          ) {
            attempt.finishReason = "content_filter";
          }
        }
      } catch {
        // A failed evidence read must still close the HTTP attempt.
      } finally {
        if (!attempt.generationId) {
          const edge = edgeRequestId ? ` (edge ${edgeRequestId})` : "";
          attempt.receiptUnavailableReason = `HTTP ${response.status} without a generation receipt: ${reason}${edge}`;
        }
        this.finish(attempt, "http-error");
      }
    });
  }

  /**
   * Image, video submit or embedding call: one JSON body with the id and
   * `usage.cost`. A submitted video job stays open until its terminal poll.
   */
  private async observeMedia(
    fetchImpl: typeof globalThis.fetch,
    input: RequestInfo | URL,
    init: RequestInit | undefined,
    attemptNumber: number,
  ): Promise<Response> {
    const startedAtMs = this.now();
    const response = await fetchImpl(input, init);
    const attempt = this.track(response, init, attemptNumber, startedAtMs);
    if (!response.ok || !response.body) {
      if (
        !response.ok &&
        response.body &&
        (!attempt.generationId ||
          response.status === 400 ||
          response.status === 422)
      ) {
        this.finishRejected(attempt, response, mediaRejectionReason);
      } else {
        this.finish(attempt, response.ok ? "body" : "http-error");
      }
      return response;
    }
    if (response.headers.get("content-type")?.startsWith("audio/")) {
      // Speech carries its receipt id in headers and streams binary audio.
      // The settlement task can recover the invoice without copying the audio.
      this.finish(attempt, "body");
      return response;
    }
    const copy = response.clone();
    this.readInBackground(async (): Promise<void> => {
      try {
        const payload = parseJsonValue(await copy.text());
        this.readPayload(attempt, payload);
        const jobId =
          isJsonRecord(payload) && typeof payload["id"] === "string"
            ? payload["id"]
            : null;
        const status =
          isJsonRecord(payload) && typeof payload["status"] === "string"
            ? payload["status"]
            : null;
        if (
          jobId !== null &&
          status !== null &&
          !VIDEO_TERMINAL.has(status) &&
          attempt.reportedCostUsd === null
        ) {
          // Video job accepted: the cost arrives with its terminal poll, which
          // a chat's hand-over, a stop or a restart can move out of this process.
          this.videoJobs.set(jobId, attempt);
          if (!attempt.generationId) {
            attempt.receiptUnavailableReason = `HTTP ${response.status} accepted without a generation id`;
          }
          const accepted = snapshot(attempt);
          attempt.persisted = attempt.persisted.then(() =>
            this.options.recorder.started(accepted),
          );
          return;
        }
        this.finish(attempt, "body");
      } catch {
        this.finish(attempt, "body-error");
      }
    });
    return response;
  }

  /** A video job poll: completes the job's attempt on a terminal status. */
  private async observeVideoPoll(
    fetchImpl: typeof globalThis.fetch,
    input: RequestInfo | URL,
    init: RequestInit | undefined,
    jobId: string,
  ): Promise<Response> {
    const response = await fetchImpl(input, init);
    const attempt = this.videoJobs.get(decodeURIComponent(jobId));
    if (!attempt || !response.ok || !response.body) {
      return response;
    }
    const copy = response.clone();
    this.readInBackground(async (): Promise<void> => {
      try {
        const payload = parseJsonValue(await copy.text());
        if (
          !isJsonRecord(payload) ||
          typeof payload["status"] !== "string" ||
          !VIDEO_TERMINAL.has(payload["status"])
        ) {
          return;
        }
        this.readPayload(attempt, payload);
        this.videoJobs.delete(decodeURIComponent(jobId));
        this.finish(attempt, "body");
      } catch {
        // A poll body that cannot be read changes nothing; the next one may.
      }
    });
    return response;
  }

  /** Registers an attempt the moment its response headers arrived. */
  private track(
    response: Response,
    init: RequestInit | undefined,
    attemptNumber: number,
    startedAtMs: number,
    chatRequest: ChatRequest | null = null,
  ): TrackedAttempt {
    const context = this.options.context?.();
    const attempt: TrackedAttempt = {
      id: this.options.newId?.() ?? crypto.randomUUID(),
      generationId: readGenerationId(response.headers.get("x-generation-id")),
      modelId: this.options.modelId,
      providerModel: requestModel(init?.body),
      upstreamProvider: boundedName(
        response.headers.get("x-provider-name") ?? undefined,
      ),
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
      chatRequest,
      isEventStream: false,
      startedAtMs,
      taken: false,
      persisted: Promise.resolve(),
    };
    this.attempts.push(attempt);
    if (this.attempts.length > MAX_TRACKED_ATTEMPTS) {
      this.attempts.splice(0, this.attempts.length - MAX_TRACKED_ATTEMPTS);
    }
    attempt.persisted = this.options.recorder.started(snapshot(attempt));
    return attempt;
  }

  private observeChatBody(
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
            this.readPayload(attempt, parseJsonValue(data));
          }
        }
        newline = text.indexOf("\n", start);
      }
      buffer = text.slice(start);
    };
    let cancelled = false;
    let abort: (() => void) | undefined;
    const removeAbortListener = (): void => {
      if (abort) {
        signal?.removeEventListener("abort", abort);
      }
    };
    const cancel = async (
      reason: Error | string | undefined,
    ): Promise<void> => {
      cancelled = true;
      removeAbortListener();
      // A finish line still in the buffer counts (no trailing newline yet).
      if (attempt.isEventStream) {
        readLines("\n");
      }
      this.finish(attempt, closedBodyEnd(attempt.finishReason));
      await reader.cancel(reason);
    };
    return new ReadableStream<Uint8Array>({
      start: (controller): void => {
        if (attempt.isEventStream || !signal) {
          return;
        }
        // generateText awaits the complete JSON document. Stop the local read
        // even if the body returned by the transport never reacts to abort.
        abort = (): void => {
          const reason =
            signal.reason instanceof Error
              ? signal.reason
              : new DOMException("OpenRouter request cancelled", "AbortError");
          controller.error(reason);
          void cancel(reason).catch(() => undefined);
        };
        if (signal.aborted) {
          abort();
        } else {
          signal.addEventListener("abort", abort, { once: true });
        }
      },
      pull: async (controller): Promise<void> => {
        try {
          const { done, value } = await reader.read();
          if (cancelled) {
            return;
          }
          if (done) {
            removeAbortListener();
            const last = decoder.decode();
            if (attempt.isEventStream) {
              readLines(`${last}\n`);
            } else {
              this.readPayload(attempt, parseJsonValue(buffer + last));
            }
            this.finish(attempt, "body");
            controller.close();
            return;
          }
          const decoded = decoder.decode(value, { stream: true });
          if (attempt.isEventStream) {
            readLines(decoded);
          } else {
            buffer += decoded;
          }
          controller.enqueue(value);
        } catch (error) {
          if (!cancelled) {
            removeAbortListener();
            // An aborted request signal (stop, guard resend) is a cancel.
            this.finish(
              attempt,
              signal?.aborted
                ? closedBodyEnd(attempt.finishReason)
                : "body-error",
            );
            controller.error(error);
          }
        }
      },
      cancel,
    });
  }

  private readPayload(
    attempt: TrackedAttempt,
    payload: JSONValue | undefined,
  ): void {
    if (!isJsonRecord(payload)) {
      return;
    }
    if (typeof payload["generation_id"] === "string") {
      attempt.generationId ??= readGenerationId(payload["generation_id"]);
    }
    if (typeof payload["id"] === "string") {
      attempt.generationId ??= readGenerationId(payload["id"]);
    }
    attempt.upstreamProvider =
      boundedName(payload["provider"]) ?? attempt.upstreamProvider;
    const usage = payload["usage"];
    if (isJsonRecord(usage)) {
      if (attempt.chatRequest?.expectedCostRoute) {
        attempt.endpointUsage =
          readEndpointUsage(usage) ?? attempt.endpointUsage;
      }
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
    if (
      endedBy === "body" &&
      attempt.endpointUsage &&
      (attempt.finishReason === "stop" ||
        attempt.finishReason === "length" ||
        attempt.finishReason === "tool_calls")
    ) {
      attempt.chatRequest?.expectedCostRoute?.observe(
        attempt.endpointUsage,
        attempt.upstreamProvider,
        attempt.generationId,
      );
    }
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
    receiptUnavailableReason: attempt.receiptUnavailableReason,
    startedAt: attempt.startedAt,
    endedAt: attempt.endedAt,
  };
}
