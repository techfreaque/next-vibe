/**
 * Where did a browser request die? The edge access log and the proxy log know
 * (a body read cut at 98%, a client that left before the response headers),
 * but the browser's failure report arrives later, on another request and
 * possibly on the other HA node. The proxy therefore leaves a short receipt
 * under the request id; the client-log intake reads it and stamps it onto the
 * report, so every transport row says whether the request reached this node
 * and how far it got.
 *
 * Receipts also retain chat attachment lookup refusals for embedded media.
 * A missing receipt means only that the store has no evidence for that request.
 *
 * Shared across HA nodes through Redis when the realtime layer runs on it,
 * with a bounded process-local copy as the fallback. Never throws.
 */

import type { Redis } from "ioredis";
import { z } from "zod";

import type { DefaultFolderId } from "../../core/execution-context";
import { realtimeEnv } from "./env";

export type RequestReceiptOutcome =
  /** The browser closed the connection while the body was still arriving. */
  | "client-left-during-upload"
  /** The proxy could not read or validate the body before dispatch. */
  | "request-body-read-failed"
  /** The body arrived in full, the browser left before response headers. */
  | "client-left-before-response"
  /** The upgrade reached the WebSocket listener and ended while auth was pending. */
  | "websocket-auth-aborted"
  /** The upgrade reached the listener and was canceled after auth. */
  | "websocket-upgrade-aborted"
  /** The WebSocket listener returned an HTTP refusal for the upgrade. */
  | "websocket-upgrade-refused"
  /** The listener accepted the reconnect upgrade, independently of browser delivery. */
  | "websocket-retry-upgraded"
  /** The hub answered a reconnect over the HTTP event stream. */
  | "event-stream-opened"
  /** The hub answered a reconnect over the long-poll fallback. */
  | "long-poll-opened"
  /** The hub began handling a frame POST on the HTTP realtime transport. */
  | "event-stream-post-admitted"
  /** The frame POST handler finished and prepared a status. */
  | "event-stream-post-returned"
  /** The edge saw the upload end early; it may never have reached an app node. */
  | "edge-upload-cut"
  /** The browser left while the response body was still being written. */
  | "client-left-during-response"
  /** The proxy failed to read the renderer's response body. */
  | "upstream-response-interrupted"
  /** The chat file handler could not retrieve the requested attachment. */
  | "attachment-lookup-refused"
  | "upstream-api-redirect"
  /** The API handler returned, independently of whether the browser got it. */
  | "api-handler-returned";

export interface RequestReceipt {
  outcome: RequestReceiptOutcome;
  /** Bytes of the request body this node received. */
  receivedBytes: number | null;
  /** Content-Length the browser announced. */
  contentLength: number | null;
  /** Time from the proxy accepting the request to the outcome. */
  elapsedMs: number;
  /** Part of it spent waiting for the browser to send the body (frame posts). */
  bodyReadMs?: number | null;
  /** Wall clock of the outcome (ms since epoch). */
  at: number;
  /**
   * client-left-during-response only. The renderer had finished producing the
   * body (the proxy read its end, or every declared byte) before the browser
   * left, or it had not. Null on every other outcome.
   */
  appCompleted?: boolean | null;
  /** HTTP status of the response the browser was receiving. */
  responseStatus?: number | null;
  /** Body bytes the proxy had read from the renderer when the browser left. */
  responseBytes?: number | null;
  /** Time from the proxy accepting the request to the renderer's headers. */
  ttfbMs?: number | null;
  /** WebSocket ingress ID, when the forwarded handshake carried one. */
  ingressRequestId?: string;
  attachmentLookupDenial?: string;
  handlerStage?: "csrf" | "body-limit" | "request-body" | "endpoint";
  handlerClientDisconnected?: boolean;
  handlerCancelled?: boolean;
  redirectTarget?:
    | "missing"
    | "invalid"
    | "cross-origin"
    | "same-origin-api"
    | "same-origin-other";
  /** Progress of a buffered upload that failed before renderer dispatch. */
  upload?: {
    failure: "stream-error" | "length-mismatch";
    streamFailure?: "aborted" | "timeout" | "connection-reset" | "other";
    firstChunkAfterMs: number | null;
    lastChunkBeforeFailureMs: number | null;
  };
}

/**
 * Message of the host report the edge sends for an upload it saw end early
 * (Caddy access log: status 0/499, bytes read below Content-Length). The
 * client-log intake stores it as a receipt instead of an error row.
 * Keep in step with ha/edge-lb/host-evidence.py.
 */
export const EDGE_UPLOAD_RECEIPT_MESSAGE = "Edge upload receipt";

const RECEIPT_TTL_MS = 30 * 60 * 1000;
/**
 * How long an outage can be judged after it began: whether a request of the
 * page reached us, and whether our edge served others meanwhile. A phone in a
 * pocket reports an outage only when it is used again (prod ah0xWjUkCzjp7TgO
 * 12-27: 48 minutes later, when the receipts of 30 minutes were gone).
 */
export const OUTAGE_EVIDENCE_TTL_MS = 3 * 60 * 60 * 1000;
const MAX_LOCAL_RECEIPTS = 2000;
const REDIS_TIMEOUT_MS = 1000;
const KEY_PREFIX = "request-receipt:";
const REQUEST_ID_PATTERN = /^[0-9a-f-]{36}$/i;
const receiptSchema = z.object({
  outcome: z.enum([
    "client-left-during-upload",
    "request-body-read-failed",
    "client-left-before-response",
    "websocket-auth-aborted",
    "websocket-upgrade-aborted",
    "websocket-upgrade-refused",
    "websocket-retry-upgraded",
    "event-stream-opened",
    "long-poll-opened",
    "event-stream-post-admitted",
    "event-stream-post-returned",
    "edge-upload-cut",
    "client-left-during-response",
    "upstream-response-interrupted",
    "attachment-lookup-refused",
    "upstream-api-redirect",
    "api-handler-returned",
  ]),
  receivedBytes: z.number().nullish(),
  contentLength: z.number().nullish(),
  elapsedMs: z.number(),
  bodyReadMs: z.number().nullish(),
  at: z.number(),
  appCompleted: z.boolean().nullish(),
  responseStatus: z.number().nullish(),
  responseBytes: z.number().nullish(),
  ttfbMs: z.number().nullish(),
  ingressRequestId: z.string().regex(REQUEST_ID_PATTERN).optional(),
  attachmentLookupDenial: z
    .string()
    .regex(/^attachment-[a-z-]+$/)
    .max(96)
    .optional(),
  handlerStage: z
    .enum(["csrf", "body-limit", "request-body", "endpoint"])
    .optional(),
  handlerClientDisconnected: z.boolean().optional(),
  handlerCancelled: z.boolean().optional(),
  redirectTarget: z
    .enum([
      "missing",
      "invalid",
      "cross-origin",
      "same-origin-api",
      "same-origin-other",
    ])
    .optional(),
  upload: z
    .object({
      failure: z.enum(["stream-error", "length-mismatch"]),
      streamFailure: z
        .enum(["aborted", "timeout", "connection-reset", "other"])
        .optional(),
      firstChunkAfterMs: z.number().nullable(),
      lastChunkBeforeFailureMs: z.number().nullable(),
    })
    .optional(),
});

/** Where receipts live; swapped in tests. */
export interface RequestReceiptStore {
  put(key: string, value: string, ttlMs: number): Promise<void>;
  get(key: string): Promise<string | null>;
}

type RequestReceiptScope =
  | "http"
  | "websocket"
  | "edge-upload"
  | "attachment-lookup"
  | "upstream-api-redirect"
  | "handler";

const websocketProgressSchema = z.object({
  stage: z.enum([
    "opened",
    "inbound",
    "closed",
    "response-prepared",
    "response-aborted",
  ]),
  elapsedMs: z.number(),
  lastInboundAgeMs: z.number().optional(),
  pingWrite: z.enum(["sent", "queued", "dropped"]).nullable(),
  heartbeatWrite: z.enum(["sent", "queued", "dropped"]).nullable(),
  lastInboundFrame: z
    .enum(["subscribe", "unsubscribe", "leave", "ping", "pong", "malformed"])
    .nullable(),
  pongCount: z.number(),
  closeCode: z.number().nullable(),
  /** Set when the page repeated a subscribe: the ones still unanswered here. */
  waitingSubscribes: z
    .array(
      z.object({
        stage: z.enum(["authorize", "relay", "replay", "write"]),
        waitedMs: z.number(),
      }),
    )
    .optional(),
});
type WebsocketProgress = z.infer<typeof websocketProgressSchema>;

/** Progress after listener admission. Writes describe the hub's side of the
 * connection and cannot establish delivery to the browser. */
export async function recordWebsocketProgress(
  requestId: string,
  progress: WebsocketProgress,
  store: RequestReceiptStore = defaultStore,
): Promise<void> {
  if (!REQUEST_ID_PATTERN.test(requestId)) {
    return;
  }
  try {
    await store.put(
      `ws-progress:${requestId}`,
      JSON.stringify(progress),
      RECEIPT_TTL_MS,
    );
  } catch {
    // The admission receipt is still available.
  }
}

export async function readWebsocketProgress(
  requestId: string,
  store: RequestReceiptStore = defaultStore,
): Promise<WebsocketProgress | null> {
  if (!REQUEST_ID_PATTERN.test(requestId)) {
    return null;
  }
  try {
    const raw = await store.get(`ws-progress:${requestId}`);
    return raw === null
      ? null
      : (websocketProgressSchema.safeParse(JSON.parse(raw)).data ?? null);
  } catch {
    return null;
  }
}

/** Endpoints where a browser fetch failure must distinguish a lost response from an uncompleted handler. */
export function tracksBrowserHandlerReceipt(endpoint: string): boolean {
  return (
    endpoint === "analytics/web-vitals" ||
    endpoint === "vibe/agent/ai-stream/stream" ||
    endpoint === "vibe/agent/ai-stream/cancel" ||
    endpoint === "vibe/agent/ai-stream/resume" ||
    endpoint === "vibe/agent/chat/threads/[threadId]/messages"
  );
}

function receiptKey(requestId: string, scope: RequestReceiptScope): string {
  if (scope === "http") {
    return requestId;
  }
  return `${scope === "websocket" ? "ws" : scope}:${requestId}`;
}

declare global {
  var __vibeRequestReceipts:
    | Map<string, { value: string; expiresAt: number }>
    | undefined;
}

// The endpoints that write and read a receipt can land in different bundles.
const localReceipts = (globalThis.__vibeRequestReceipts ??= new Map<
  string,
  { value: string; expiresAt: number }
>());

function putLocal(key: string, value: string, ttlMs: number): void {
  const now = Date.now();
  for (const [stored, entry] of localReceipts) {
    if (entry.expiresAt > now && localReceipts.size < MAX_LOCAL_RECEIPTS) {
      break;
    }
    localReceipts.delete(stored);
  }
  localReceipts.set(key, { value, expiresAt: now + ttlMs });
}

function getLocal(key: string): string | null {
  const entry = localReceipts.get(key);
  return entry && entry.expiresAt > Date.now() ? entry.value : null;
}

declare global {
  var __vibeRequestReceiptRedis: Promise<Redis> | undefined;
}

export function requestReceiptRedisConnection(): Promise<Redis> | undefined {
  const url = realtimeEnv.REDIS_URL;
  if (realtimeEnv.WS_PUBSUB_TYPE !== "redis" || !url) {
    return undefined;
  }
  globalThis.__vibeRequestReceiptRedis ??= import("ioredis").then(
    ({ default: RedisClient }) => {
      const client = new RedisClient(url, {
        commandTimeout: REDIS_TIMEOUT_MS,
        connectTimeout: REDIS_TIMEOUT_MS,
        enableOfflineQueue: false,
        maxRetriesPerRequest: 0,
      });
      client.on("error", () => {
        // The process-local copy stays active while Redis is down.
      });
      return client;
    },
  );
  return globalThis.__vibeRequestReceiptRedis;
}

const defaultStore: RequestReceiptStore = {
  async put(key, value, ttlMs) {
    putLocal(key, value, ttlMs);
    const connection = requestReceiptRedisConnection();
    if (connection) {
      try {
        await (await connection).set(KEY_PREFIX + key, value, "PX", ttlMs);
      } catch {
        // Local copy only.
      }
    }
  },
  async get(key) {
    const local = getLocal(key);
    if (local !== null) {
      return local;
    }
    const connection = requestReceiptRedisConnection();
    if (connection) {
      try {
        return await (await connection).get(KEY_PREFIX + key);
      } catch {
        return null;
      }
    }
    return null;
  },
};

/** Remembers how a request ended. Safe to call without awaiting. */
export async function recordRequestReceipt(
  requestId: string,
  receipt: RequestReceipt,
  store: RequestReceiptStore = defaultStore,
  scope: RequestReceiptScope = "http",
): Promise<void> {
  if (!REQUEST_ID_PATTERN.test(requestId)) {
    return;
  }
  try {
    await store.put(
      receiptKey(requestId, scope),
      JSON.stringify(receipt),
      OUTAGE_EVIDENCE_TTL_MS,
    );
  } catch {
    // Evidence only; never fails a request.
  }
}

function numberOrNull(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** The receipt for a browser request id, or null when none was recorded. */
export async function readRequestReceipt(
  requestId: string,
  store: RequestReceiptStore = defaultStore,
  scope: RequestReceiptScope = "http",
): Promise<RequestReceipt | null> {
  if (!REQUEST_ID_PATTERN.test(requestId)) {
    return null;
  }
  try {
    const raw = await store.get(receiptKey(requestId, scope));
    if (raw === null) {
      return null;
    }
    const result = receiptSchema.safeParse(JSON.parse(raw));
    if (!result.success) {
      return null;
    }
    const parsed = result.data;
    return {
      outcome: parsed.outcome,
      receivedBytes: numberOrNull(parsed.receivedBytes),
      contentLength: numberOrNull(parsed.contentLength),
      elapsedMs: parsed.elapsedMs,
      ...(typeof parsed.bodyReadMs === "number" && {
        bodyReadMs: parsed.bodyReadMs,
      }),
      at: parsed.at,
      appCompleted: parsed.appCompleted ?? null,
      responseStatus: numberOrNull(parsed.responseStatus),
      responseBytes: numberOrNull(parsed.responseBytes),
      ttfbMs: numberOrNull(parsed.ttfbMs),
      ...(parsed.ingressRequestId
        ? { ingressRequestId: parsed.ingressRequestId }
        : {}),
      ...(parsed.attachmentLookupDenial && {
        attachmentLookupDenial: parsed.attachmentLookupDenial,
      }),
      ...(parsed.handlerStage && { handlerStage: parsed.handlerStage }),
      ...(parsed.handlerClientDisconnected !== undefined && {
        handlerClientDisconnected: parsed.handlerClientDisconnected,
      }),
      ...(parsed.handlerCancelled !== undefined && {
        handlerCancelled: parsed.handlerCancelled,
      }),
      ...(parsed.redirectTarget && { redirectTarget: parsed.redirectTarget }),
      ...(parsed.upload ? { upload: parsed.upload } : {}),
    };
  } catch {
    return null;
  }
}

export function resetRequestReceiptsForTest(): void {
  localReceipts.clear();
}

/**
 * The refusal a chat send was answered with, kept so a browser that lost the
 * HTTP answer can still show it. Prod MC8EMYt1tqiS9GYk 12-19: the edge read
 * a 276 KB send in full and the app answered 402 (no credits) after 7.1 s;
 * the phone on 3G never received it, the resend was cut when the tab hid,
 * and the user saw "connection dropped" instead of the credit refusal.
 *
 * Keyed by the sender and the send's client message id (the resend reuses
 * it), so only the sender reads it back. The value is the answer's own error
 * envelope as JSON; the reader validates it (this module stays free of route
 * imports because the WebSocket proxy loads it too).
 */
const SEND_ANSWER_TTL_MS = 30 * 60 * 1000;
const MAX_SEND_ANSWER_CHARS = 16_000;

function sendAnswerKey(ownerKey: string, userMessageId: string): string {
  return `send-answer:${ownerKey}:${userMessageId}`;
}

/** Remembers a send's refusal. Evidence only; never fails the request. */
export async function recordSendAnswer(
  ownerKey: string,
  userMessageId: string,
  answerJson: string,
  store: RequestReceiptStore = defaultStore,
): Promise<void> {
  if (
    !REQUEST_ID_PATTERN.test(userMessageId) ||
    ownerKey.length === 0 ||
    answerJson.length > MAX_SEND_ANSWER_CHARS
  ) {
    return;
  }
  try {
    await store.put(
      sendAnswerKey(ownerKey, userMessageId),
      answerJson,
      SEND_ANSWER_TTL_MS,
    );
  } catch {
    // The answer stays unknown; the browser keeps its own failure message.
  }
}

/** The refusal JSON recorded for this sender's send, or null. */
export async function readSendAnswer(
  ownerKey: string,
  userMessageId: string,
  store: RequestReceiptStore = defaultStore,
): Promise<string | null> {
  if (!REQUEST_ID_PATTERN.test(userMessageId) || ownerKey.length === 0) {
    return null;
  }
  try {
    return await store.get(sendAnswerKey(ownerKey, userMessageId));
  } catch {
    return null;
  }
}

/**
 * The message whose answer its sender stopped, with the time of the Stop. The
 * run may start only after the Stop, on the other node, so it reads this once
 * it listens for itself.
 */
function stoppedMessageKey(ownerKey: string, messageId: string): string {
  return `stopped-message:${ownerKey}:${messageId}`;
}

export async function noteStoppedMessage(
  ownerKey: string,
  messageId: string,
  store: RequestReceiptStore = defaultStore,
): Promise<void> {
  if (!REQUEST_ID_PATTERN.test(messageId) || ownerKey.length === 0) {
    return;
  }
  try {
    const key = stoppedMessageKey(ownerKey, messageId);
    // A Stop that is sent again is still the first one: what the person wrote
    // after it is a message of its own.
    if ((await store.get(key)) === null) {
      await store.put(key, String(Date.now()), RECEIPT_TTL_MS);
    }
  } catch {
    // The Stop still reaches a run that listens already.
  }
}

/** When the sender stopped the answer to this message, or null. */
export async function messageStoppedAt(
  ownerKey: string,
  messageId: string,
  store: RequestReceiptStore = defaultStore,
): Promise<Date | null> {
  try {
    const at = await store.get(stoppedMessageKey(ownerKey, messageId));
    return at === null ? null : new Date(Number(at));
  } catch {
    return null;
  }
}

/**
 * How a stopped answer ended on the server. The browser reports a stop whose
 * stream-finished never came some 15 s later, possibly to the other node, and
 * the container log with the same facts rotates away under load (prod
 * 9iT62UC1tmxkRtmx 12-26: neither node still had the line hours later).
 */
const stoppedRunSchema = z.object({
  by: z.enum(["run", "orphan-reap", "rowless-cancel", "waiting-cancel"]),
  finalState: z.string(),
  superseded: z.boolean(),
  /** Null: nothing was published, a newer run owns the thread. */
  messagesPublishScheduled: z.boolean().nullable(),
  messagesRelayed: z.boolean().nullable(),
  at: z.number(),
});
export type StoppedRunReceipt = z.infer<typeof stoppedRunSchema>;

function stoppedRunKey(threadId: string): string {
  return `stopped-run:${threadId}`;
}

/** Evidence only; never fails the run. */
export async function recordStoppedRun(
  threadId: string,
  receipt: StoppedRunReceipt,
  store: RequestReceiptStore = defaultStore,
): Promise<void> {
  if (!REQUEST_ID_PATTERN.test(threadId)) {
    return;
  }
  try {
    await store.put(
      stoppedRunKey(threadId),
      JSON.stringify(receipt),
      RECEIPT_TTL_MS,
    );
  } catch {
    // The report then says that nothing was recorded.
  }
}

/** The end of this thread's last stopped run, or null when none was kept. */
export async function readStoppedRun(
  threadId: string,
  store: RequestReceiptStore = defaultStore,
): Promise<StoppedRunReceipt | null> {
  if (!REQUEST_ID_PATTERN.test(threadId)) {
    return null;
  }
  try {
    const raw = await store.get(stoppedRunKey(threadId));
    return raw === null
      ? null
      : (stoppedRunSchema.safeParse(JSON.parse(raw)).data ?? null);
  } catch {
    return null;
  }
}

const threadFinishReceiptSchema = z.object({
  sequence: z.number().int().positive(),
  at: z.number(),
  accepted: z.number(),
  queued: z.number(),
  dropped: z.number(),
});
type ThreadFinishReceipt = z.infer<typeof threadFinishReceiptSchema>;

function threadFinishKey(
  threadId: string,
  rootFolderId: DefaultFolderId,
): string {
  return `thread-finish:${rootFolderId}:${threadId}`;
}

/** Separate the app's scheduled publish from the hub's actual fan-out. */
export async function recordThreadFinishDelivery(
  threadId: string,
  rootFolderId: DefaultFolderId,
  receipt: ThreadFinishReceipt,
  store: RequestReceiptStore = defaultStore,
): Promise<void> {
  if (!REQUEST_ID_PATTERN.test(threadId)) {
    return;
  }
  try {
    await store.put(
      threadFinishKey(threadId, rootFolderId),
      JSON.stringify(receipt),
      RECEIPT_TTL_MS,
    );
  } catch {
    // A missing receipt leaves the delivery outcome unknown.
  }
}

export async function readThreadFinishDelivery(
  threadId: string,
  rootFolderId: DefaultFolderId,
  store: RequestReceiptStore = defaultStore,
): Promise<ThreadFinishReceipt | null> {
  if (!REQUEST_ID_PATTERN.test(threadId)) {
    return null;
  }
  try {
    const raw = await store.get(threadFinishKey(threadId, rootFolderId));
    return raw === null
      ? null
      : (threadFinishReceiptSchema.safeParse(JSON.parse(raw)).data ?? null);
  } catch {
    return null;
  }
}
