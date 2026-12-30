/**
 * Durable delivery mailbox for incognito AI turns.
 *
 * Incognito threads live only in the client's localStorage and have no
 * Postgres rows. Previously, their replies were delivered exclusively over
 * WebSocket events backed by a 120 s replay buffer (`replay-buffer.ts`). When
 * a client disconnected (screen lock, background tab, bfcache, network drop)
 * for longer than 120 s while the server finished the turn, the replay buffer
 * evicted the events and the completed (and billed) reply was silently lost
 * (T-170).
 *
 * This module keeps the materialized messages of an incognito turn in the
 * shared realtime Redis store (with a bounded process-local fallback when
 * Redis is absent), keyed strictly by `(ownerKey, threadId)`, until the
 * owning client explicitly acknowledges receipt (or a 24 h safety TTL expires).
 * No Postgres row is ever written for incognito content.
 */

import "server-only";

import { createHash } from "node:crypto";
import {
  clearInterval,
  clearTimeout,
  setInterval,
  setTimeout,
} from "node:timers";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { AnyEndpointEventEnvelope } from "next-vibe/realtime/core/structured-events";
import {
  realtimeRedis,
  realtimeRedisKv,
} from "next-vibe/realtime/shared-expiry-store";
import { z } from "zod";

import type { ChatMessage, MessageMetadata } from "../../../chat/db";
import {
  ChatMessageRole,
  ThreadStreamingState,
  ThreadStreamingStateDB,
} from "../../../chat/enum";
import { ChatModelId } from "../../models";
import {
  CHAT_RUN_HEARTBEAT_MS,
  CHAT_RUN_LEASE_MS,
} from "../../stale-runs/constants";
import { scopedTranslation } from "../../stale-runs/i18n";
import { StreamErrorType } from "../run-state/constants";
import { buildSseMessageRow } from "./db-writer/sse-row";

const KEY_PREFIX = "ai-stream:incognito-delivery:";
/** Safety TTL so abandoned tabs never leak Redis memory (24 hours). */
export const INCOGNITO_DELIVERY_TTL_MS = 24 * 60 * 60 * 1000;
const STREAMING_CHECKPOINT_INTERVAL_MS = 1_000;
const MAX_LOCAL_ENTRIES = 512;
// Send only the digest to keep transcript bytes out of the ACK command.
const DELETE_OBSERVED_DELIVERY = `
local current = redis.call('GET', KEYS[1])
if not current then return 0 end
if redis.sha1hex(current) ~= ARGV[1] then return -1 end
return redis.call('DEL', KEYS[1])
`;

export interface IncognitoDeliveryStore {
  get(key: string): Promise<string | null>;
  setWithTtl(key: string, value: string, ttlMs: number): Promise<void>;
  deleteIfUnchanged(key: string, observed: string): Promise<boolean>;
}

interface LocalDeliveryEntry {
  value: string;
  expiresAt: number;
  expiryTimer: ReturnType<typeof setTimeout>;
}

const localFallback = new Map<string, LocalDeliveryEntry>();

function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}

function deleteLocal(key: string): void {
  const entry = localFallback.get(key);
  if (entry) {
    clearTimeout(entry.expiryTimer);
    localFallback.delete(key);
  }
}

function readLocal(key: string, now: number): string | null {
  const entry = localFallback.get(key);
  if (!entry) {
    return null;
  }
  if (entry.expiresAt <= now) {
    deleteLocal(key);
    return null;
  }
  return entry.value;
}

function writeLocal(
  key: string,
  value: string,
  ttlMs: number,
  now: number,
): void {
  deleteLocal(key);
  const expiryTimer = setTimeout(() => deleteLocal(key), ttlMs);
  unrefTimer(expiryTimer);
  localFallback.set(key, { value, expiresAt: now + ttlMs, expiryTimer });
  if (localFallback.size > MAX_LOCAL_ENTRIES) {
    const oldest = localFallback.keys().next().value;
    if (oldest !== undefined) {
      deleteLocal(oldest);
    }
  }
}

function createDefaultStore(): IncognitoDeliveryStore {
  return {
    async get(key) {
      const now = Date.now();
      const shared = realtimeRedisKv();
      if (shared) {
        try {
          const remote = await shared.get(KEY_PREFIX + key);
          if (remote !== null) {
            return remote;
          }
        } catch {
          // Redis unreachable: fall back to process-local copy.
        }
      }
      return readLocal(key, now);
    },
    async setWithTtl(key, value, ttlMs) {
      const now = Date.now();
      writeLocal(key, value, ttlMs, now);
      const shared = realtimeRedisKv();
      if (shared) {
        try {
          await shared.setWithTtl(KEY_PREFIX + key, value, ttlMs);
        } catch {
          // Redis unreachable: process-local copy still serves this node.
        }
      }
    },
    async deleteIfUnchanged(key, observed) {
      const connection = realtimeRedis();
      let result: number | undefined;
      if (connection) {
        try {
          const redis = await connection;
          const digest = createHash("sha1").update(observed).digest("hex");
          const reply = await redis.eval(
            DELETE_OBSERVED_DELIVERY,
            1,
            KEY_PREFIX + key,
            digest,
          );
          if (typeof reply === "number") {
            result = reply;
          }
        } catch {
          // Redis unreachable: expires on its own TTL.
        }
      }
      const matchedLocal = readLocal(key, Date.now()) === observed;
      if (matchedLocal) {
        deleteLocal(key);
      }
      return result === 1 || (result !== -1 && matchedLocal);
    },
  };
}

/** For a run whose caller owns the mailbox (inference relay). */
export const NO_DELIVERY_STORE: IncognitoDeliveryStore = {
  get: async () => null,
  setWithTtl: async () => undefined,
  deleteIfUnchanged: async () => false,
};

let defaultDeliveryStore: IncognitoDeliveryStore = createDefaultStore();

const isoDateOrDateSchema = z
  .union([z.date(), z.string()])
  .transform((val) => (val instanceof Date ? val : new Date(val)));

const storedMessageSchema = z.object({
  id: z.string().uuid(),
  threadId: z.string().uuid(),
  role: z.enum(ChatMessageRole),
  content: z.string().nullable(),
  parentId: z.string().uuid().nullable(),
  sequenceId: z.string().uuid().nullable(),
  authorId: z.string().nullable(),
  authorName: z.string().nullable(),
  isAI: z.boolean(),
  // A row from the browser can name a model that is gone; the reply still counts.
  model: z.enum(ChatModelId).nullable().catch(null),
  skill: z.string().nullable(),
  errorType: z.string().nullable(),
  errorMessage: z.string().nullable(),
  errorCode: z.string().nullable(),
  metadata: z.custom<MessageMetadata>().nullable(),
  upvotes: z.number(),
  downvotes: z.number(),
  createdAt: isoDateOrDateSchema,
  updatedAt: isoDateOrDateSchema,
});

const storedDeliverySchema = z.object({
  deliveryId: z.string().uuid(),
  threadId: z.string().uuid(),
  streamingState: z.enum(ThreadStreamingStateDB),
  finishedAt: z.string().nullable(),
  ownerHeartbeatAt: z.number().optional(),
  turnParentId: z.uuid().nullable().optional(),
  turnTailId: z.uuid().optional(),
  messages: z.array(storedMessageSchema),
});

export interface IncognitoPendingDelivery {
  readonly deliveryId: string;
  readonly threadId: string;
  readonly streamingState: ThreadStreamingState;
  readonly finishedAt: string | null;
  readonly ownerHeartbeatAt?: number;
  readonly turnParentId?: string | null;
  readonly turnTailId?: string;
  readonly messages: ChatMessage[];
}

const wireMessagePatchSchema = z.object({
  id: z.string().uuid(),
  threadId: z.string().uuid().optional(),
  role: z.enum(ChatMessageRole).optional(),
  content: z.string().nullable().optional(),
  parentId: z.string().uuid().nullable().optional(),
  sequenceId: z.string().uuid().nullable().optional(),
  authorId: z.string().nullable().optional(),
  authorName: z.string().nullable().optional(),
  isAI: z.boolean().optional(),
  model: z.enum(ChatModelId).nullable().optional(),
  skill: z.string().nullable().optional(),
  errorType: z.string().nullable().optional(),
  errorMessage: z.string().nullable().optional(),
  errorCode: z.string().nullable().optional(),
  metadata: z.custom<MessageMetadata>().nullable().optional(),
  upvotes: z.number().optional(),
  downvotes: z.number().optional(),
  createdAt: isoDateOrDateSchema.optional(),
  updatedAt: isoDateOrDateSchema.optional(),
});

const wireEnvelopeResponseSchema = z.object({
  messages: z.array(wireMessagePatchSchema).optional(),
});

type WireMessagePatch = z.infer<typeof wireMessagePatchSchema>;

/** Durable WS events whose message payloads must survive a >120 s disconnect. */
const DURABLE_MESSAGE_EVENTS = new Set<string>([
  "message-created",
  "content-done",
  "tokens-updated",
  "tool-result",
  "tool-result-updated",
  "generated-media-added",
  "compacting-done",
  "voice-transcribed",
  "files-uploaded",
  "error",
]);

function deliveryOwnerKey(user: JwtPayloadType): string {
  return user.isPublic ? `lead:${user.leadId}` : `user:${user.id}`;
}

function storageKey(user: JwtPayloadType, threadId: string): string {
  return `${deliveryOwnerKey(user)}:${threadId}`;
}

function mergeMetadata(
  existing: MessageMetadata | null,
  patch: MessageMetadata | null | undefined,
): MessageMetadata | null {
  if (patch === undefined) {
    return existing;
  }
  if (patch === null) {
    return null;
  }
  return {
    ...(existing ?? {}),
    ...patch,
  };
}

function applyMessagePatch(
  existing: ChatMessage | undefined,
  patch: WireMessagePatch,
  fallbackThreadId: string,
): ChatMessage | null {
  const now = new Date();
  if (!existing) {
    // A change to a row nobody knows. Making one up would replace the row the
    // browser holds with one that has no place in the chat.
    if (patch.role === undefined) {
      return null;
    }
    return {
      id: patch.id,
      threadId: patch.threadId ?? fallbackThreadId,
      role: patch.role,
      content: patch.content ?? null,
      parentId: patch.parentId ?? null,
      sequenceId: patch.sequenceId ?? null,
      authorId: patch.authorId ?? null,
      authorName: patch.authorName ?? null,
      isAI: patch.isAI ?? true,
      model: patch.model ?? null,
      skill: patch.skill ?? null,
      errorType: patch.errorType ?? null,
      errorMessage: patch.errorMessage ?? null,
      errorCode: patch.errorCode ?? null,
      metadata: patch.metadata ?? null,
      upvotes: patch.upvotes ?? 0,
      downvotes: patch.downvotes ?? 0,
      createdAt: patch.createdAt ?? now,
      updatedAt: patch.updatedAt ?? now,
    };
  }
  return {
    ...existing,
    threadId: patch.threadId ?? existing.threadId,
    role: patch.role ?? existing.role,
    content: patch.content !== undefined ? patch.content : existing.content,
    parentId: patch.parentId !== undefined ? patch.parentId : existing.parentId,
    sequenceId:
      patch.sequenceId !== undefined ? patch.sequenceId : existing.sequenceId,
    authorId: patch.authorId !== undefined ? patch.authorId : existing.authorId,
    authorName:
      patch.authorName !== undefined ? patch.authorName : existing.authorName,
    isAI: patch.isAI !== undefined ? patch.isAI : existing.isAI,
    model: patch.model !== undefined ? patch.model : existing.model,
    skill: patch.skill !== undefined ? patch.skill : existing.skill,
    errorType:
      patch.errorType !== undefined ? patch.errorType : existing.errorType,
    errorMessage:
      patch.errorMessage !== undefined
        ? patch.errorMessage
        : existing.errorMessage,
    errorCode:
      patch.errorCode !== undefined ? patch.errorCode : existing.errorCode,
    metadata: mergeMetadata(existing.metadata, patch.metadata),
    upvotes: patch.upvotes !== undefined ? patch.upvotes : existing.upvotes,
    downvotes:
      patch.downvotes !== undefined ? patch.downvotes : existing.downvotes,
    createdAt: patch.createdAt ?? existing.createdAt,
    updatedAt: patch.updatedAt ?? now,
  };
}

function mergeMessageLists(
  existing: readonly ChatMessage[],
  incoming: readonly ChatMessage[],
): ChatMessage[] {
  const byId = new Map<string, ChatMessage>();
  for (const msg of existing) {
    byId.set(msg.id, msg);
  }
  for (const msg of incoming) {
    const prev = byId.get(msg.id);
    byId.set(
      msg.id,
      prev
        ? {
            ...prev,
            ...msg,
            metadata: mergeMetadata(prev.metadata, msg.metadata),
          }
        : msg,
    );
  }
  return [...byId.values()];
}

function parseStoredDelivery(raw: string): IncognitoPendingDelivery | null {
  try {
    const parsed = storedDeliverySchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

/**
 * Observes a running incognito stream's WS publishes and materializes durable
 * messages into the delivery mailbox so any reconnect (even hours later) can
 * retrieve the finished turn.
 */
export class IncognitoTurnDeliveryCollector {
  private readonly messages = new Map<string, ChatMessage>();
  /**
   * The rows the browser sent. A confirmed call or a finished background task
   * changes one of them, and the event names only what changed.
   */
  private readonly history: ReadonlyMap<string, ChatMessage>;
  private readonly deliveryId = crypto.randomUUID();
  private finished = false;
  private ownerTimer: ReturnType<typeof setInterval> | null = null;
  private turnParentId: string | null = null;
  private publishedLease = false;
  private checkpointStarted = false;
  private checkpointTimer: ReturnType<typeof setTimeout> | null = null;
  private writeInFlight: Promise<void> | null = null;
  private pendingWrite:
    | { streamingState: ThreadStreamingState; finishedAt: null }
    | {
        streamingState: ThreadStreamingState;
        finishedAt: string;
        messages: ChatMessage[];
      }
    | null = null;

  constructor(
    private readonly user: JwtPayloadType,
    private readonly threadId: string,
    private readonly store: IncognitoDeliveryStore = defaultDeliveryStore,
    history: readonly ChatMessage[] = [],
  ) {
    this.history = new Map(history.map((message) => [message.id, message]));
  }

  /** Publish liveness even when the provider has produced no message or token. */
  start(turnParentId: string | null): void {
    if (this.finished || this.ownerTimer || this.store === NO_DELIVERY_STORE) {
      return;
    }
    this.turnParentId = turnParentId;
    this.ownerTimer = setInterval(() => {
      this.enqueueWrite(ThreadStreamingState.STREAMING, null);
    }, CHAT_RUN_HEARTBEAT_MS);
    unrefTimer(this.ownerTimer);
    this.enqueueWrite(ThreadStreamingState.STREAMING, null);
  }

  /** Observe a WS publish on the messages channel (synchronous hook). */
  observePublish(event: string, envelope: AnyEndpointEventEnvelope): void {
    if (!DURABLE_MESSAGE_EVENTS.has(event) || !envelope.responseData) {
      return;
    }
    const parsed = wireEnvelopeResponseSchema.safeParse(envelope.responseData);
    if (!parsed.success || !parsed.data.messages?.length) {
      return;
    }
    for (const patch of parsed.data.messages) {
      const merged = applyMessagePatch(
        this.messages.get(patch.id) ?? this.history.get(patch.id),
        patch,
        this.threadId,
      );
      if (merged) {
        this.messages.set(patch.id, merged);
      }
    }
    if (!this.finished && this.store !== NO_DELIVERY_STORE) {
      this.enqueueWrite(ThreadStreamingState.STREAMING, null);
    }
  }

  /** The rows this run published so far. */
  rows(): ChatMessage[] {
    return [...this.messages.values()];
  }

  /** Persist the finalized turn before `stream-finished` is emitted. */
  async finish(streamingState: ThreadStreamingState): Promise<void> {
    this.finished = true;
    if (this.ownerTimer) {
      clearInterval(this.ownerTimer);
      this.ownerTimer = null;
    }
    if (this.store !== NO_DELIVERY_STORE) {
      if (this.checkpointTimer !== null) {
        clearTimeout(this.checkpointTimer);
        this.checkpointTimer = null;
      }
      this.enqueueWrite(streamingState, new Date().toISOString());
      await this.writeInFlight;
    }
  }

  /**
   * A confirmed call can finish after the person stopped the turn, like a
   * picture that is already being made and paid for. Its result still belongs
   * to the chat. A newer turn may hold the mailbox by now and keeps its state.
   */
  async deliverAfterStop(): Promise<void> {
    if (!this.finished || this.store === NO_DELIVERY_STORE) {
      return;
    }
    await this.writeInFlight;
    try {
      const key = storageKey(this.user, this.threadId);
      const raw = await this.store.get(key);
      const existing = raw ? parseStoredDelivery(raw) : null;
      const base: IncognitoPendingDelivery =
        existing?.streamingState === ThreadStreamingState.STREAMING
          ? existing
          : {
              // A new id: the browser may be confirming the stopped turn now.
              deliveryId: crypto.randomUUID(),
              threadId: this.threadId,
              streamingState: ThreadStreamingState.IDLE,
              finishedAt: new Date().toISOString(),
              messages: existing?.messages ?? [],
            };
      await this.store.setWithTtl(
        key,
        JSON.stringify({
          ...base,
          messages: mergeMessageLists(base.messages, this.rows()),
        }),
        INCOGNITO_DELIVERY_TTL_MS,
      );
    } catch {
      // The open page has the result from its event.
    }
  }

  private enqueueWrite(
    streamingState: ThreadStreamingState,
    finishedAt: string | null,
  ): void {
    // The message map already includes every preceding patch. A newer
    // snapshot supersedes queued work while a Redis read or write is pending.
    // Keep at most one pending snapshot and take the final snapshot now, as
    // events arriving after finish must not change the durable result.
    this.pendingWrite =
      finishedAt === null
        ? { streamingState, finishedAt }
        : { streamingState, finishedAt, messages: this.rows() };
    // Each checkpoint rewrites the full mailbox, so fast Redis I/O alone
    // cannot coalesce events that arrive on separate turns of the event loop.
    if (finishedAt === null && this.checkpointStarted) {
      this.checkpointTimer ??= setTimeout(() => {
        this.checkpointTimer = null;
        this.startWrite();
      }, STREAMING_CHECKPOINT_INTERVAL_MS);
      unrefTimer(this.checkpointTimer);
      return;
    }
    this.startWrite();
  }

  private startWrite(): void {
    this.writeInFlight ??= Promise.resolve().then(() => this.writePending());
  }

  private async writePending(): Promise<void> {
    while (this.pendingWrite !== null && this.checkpointTimer === null) {
      this.checkpointStarted = true;
      const update = this.pendingWrite;
      this.pendingWrite = null;
      const snapshot =
        update.finishedAt === null ? this.rows() : update.messages;
      try {
        const key = storageKey(this.user, this.threadId);
        const existingRaw = await this.store.get(key);
        const existing = existingRaw ? parseStoredDelivery(existingRaw) : null;
        if (this.publishedLease && existing?.deliveryId !== this.deliveryId) {
          continue;
        }
        const mergedMessages = existing
          ? mergeMessageLists(existing.messages, snapshot)
          : snapshot;
        const payload: IncognitoPendingDelivery = {
          deliveryId: this.deliveryId,
          threadId: this.threadId,
          streamingState: update.streamingState,
          finishedAt: update.finishedAt,
          ...(update.finishedAt === null && this.ownerTimer
            ? {
                ownerHeartbeatAt: Date.now(),
                turnParentId: this.turnParentId,
                turnTailId: snapshot.at(-1)?.id,
              }
            : {}),
          messages: mergedMessages,
        };
        await this.store.setWithTtl(
          key,
          JSON.stringify(payload),
          INCOGNITO_DELIVERY_TTL_MS,
        );
        this.publishedLease ||= payload.ownerHeartbeatAt !== undefined;
      } catch {
        // Never fail the stream on a delivery mailbox write error.
      }
    }
    this.writeInFlight = null;
  }
}

/** Read any pending incognito turn delivery owned by `user` for `threadId`. */
export async function readIncognitoDelivery(
  user: JwtPayloadType,
  threadId: string,
  store: IncognitoDeliveryStore = defaultDeliveryStore,
): Promise<IncognitoPendingDelivery | null> {
  const raw = await store.get(storageKey(user, threadId));
  if (raw === null) {
    return null;
  }
  return parseStoredDelivery(raw);
}

/** An expired mailbox is delivered once through the same browser save and ack. */
export function recoverInterruptedDelivery(
  pending: IncognitoPendingDelivery,
  locale: CountryLanguage,
): IncognitoPendingDelivery {
  const interruptedAt = deliveryInterruptedAt(pending);
  if (interruptedAt === null) {
    return pending;
  }
  const createdAt = new Date(interruptedAt);
  const messages = pending.messages.map((row) =>
    row.metadata?.isStreaming
      ? { ...row, metadata: { ...row.metadata, isStreaming: false } }
      : row,
  );
  const leaf = messages.find(({ id }) => id === pending.turnTailId);
  if (leaf?.role !== ChatMessageRole.ERROR) {
    const { t } = scopedTranslation.scopedT(locale);
    messages.push(
      buildSseMessageRow({
        id: pending.deliveryId,
        threadId: pending.threadId,
        role: ChatMessageRole.ERROR,
        parentId: leaf?.id ?? pending.turnParentId ?? null,
        sequenceId: leaf?.sequenceId,
        content: t("interrupted.serverLost"),
        errorType: StreamErrorType.STREAM_OWNER_LOST,
        createdAt,
        updatedAt: createdAt,
      }),
    );
  }
  return {
    ...pending,
    streamingState: ThreadStreamingState.IDLE,
    finishedAt: createdAt.toISOString(),
    messages,
  };
}

function deliveryInterruptedAt(pending: IncognitoPendingDelivery): number | null {
  if (
    pending.streamingState !== ThreadStreamingState.STREAMING ||
    pending.ownerHeartbeatAt === undefined
  ) {
    return null;
  }
  const interruptedAt = pending.ownerHeartbeatAt + CHAT_RUN_LEASE_MS;
  return interruptedAt < Date.now() ? interruptedAt : null;
}

/**
 * Acknowledge receipt of a delivered incognito turn and delete it from the
 * mailbox. An explicit delivery ID can also clear a recovered, expired lease.
 * Both paths delete only the snapshot this call observed.
 */
export async function acknowledgeIncognitoDelivery(
  user: JwtPayloadType,
  threadId: string,
  deliveryId?: string,
  store: IncognitoDeliveryStore = defaultDeliveryStore,
): Promise<boolean> {
  const key = storageKey(user, threadId);
  const raw = await store.get(key);
  if (raw === null) {
    return false;
  }
  const existing = parseStoredDelivery(raw);
  if (
    existing &&
    deliveryId !== undefined &&
    existing.deliveryId !== deliveryId
  ) {
    return false;
  }
  if (
    existing?.streamingState === ThreadStreamingState.STREAMING &&
    (deliveryId === undefined || deliveryInterruptedAt(existing) === null)
  ) {
    return false;
  }
  return store.deleteIfUnchanged(key, raw);
}

export function resetIncognitoDeliveryStoreForTest(
  store?: IncognitoDeliveryStore,
): void {
  for (const key of localFallback.keys()) {
    deleteLocal(key);
  }
  defaultDeliveryStore = store ?? createDefaultStore();
}
