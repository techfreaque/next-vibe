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

import {
  clearInterval,
  clearTimeout,
  setInterval,
  setTimeout,
} from "node:timers";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { AnyEndpointEventEnvelope } from "next-vibe/realtime/core/structured-events";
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
import {
  createDefaultDeliveryStore,
  type IncognitoDeliveryStore,
  type MailboxRows,
  unrefTimer,
} from "./incognito-delivery-store";

/** Safety TTL so abandoned tabs never leak Redis memory (24 hours). */
export const INCOGNITO_DELIVERY_TTL_MS = 24 * 60 * 60 * 1000;
const STREAMING_CHECKPOINT_INTERVAL_MS = 1_000;
/** For a run whose caller owns the mailbox (inference relay). */
export const NO_DELIVERY_STORE: IncognitoDeliveryStore = {
  read: async () => null,
  readHead: async () => null,
  readRows: async () => ({}),
  write: async () => true,
  deleteIfUnchanged: async () => false,
};

let defaultDeliveryStore: IncognitoDeliveryStore = createDefaultDeliveryStore();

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

const storedHeadSchema = z.object({
  deliveryId: z.string().uuid(),
  threadId: z.string().uuid(),
  streamingState: z.enum(ThreadStreamingStateDB),
  finishedAt: z.string().nullable(),
  ownerHeartbeatAt: z.number().optional(),
  turnParentId: z.uuid().nullable().optional(),
  turnTailId: z.uuid().optional(),
  /** Message ids in chat order. A hash keeps none. */
  order: z.array(z.string()),
});

type StoredHead = z.infer<typeof storedHeadSchema>;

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

function parseHead(raw: string | null): StoredHead | null {
  if (raw === null) {
    return null;
  }
  try {
    return storedHeadSchema.safeParse(JSON.parse(raw)).data ?? null;
  } catch {
    return null;
  }
}

function parseRow(raw: string | undefined): ChatMessage | null {
  if (raw === undefined) {
    return null;
  }
  try {
    return storedMessageSchema.safeParse(JSON.parse(raw)).data ?? null;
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
  /** The row objects the mailbox holds. A patch replaces the object. */
  private readonly saved = new Map<string, ChatMessage>();
  /** Rows an unconfirmed earlier turn left, null when it left none. */
  private readonly earlier = new Map<string, ChatMessage | null>();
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
      await this.save(this.rows(), (current) =>
        current?.streamingState === ThreadStreamingState.STREAMING
          ? current
          : {
              // A new id: the browser may be confirming the stopped turn now.
              deliveryId: crypto.randomUUID(),
              threadId: this.threadId,
              streamingState: ThreadStreamingState.IDLE,
              finishedAt: new Date().toISOString(),
            },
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
    // Fast Redis I/O alone cannot coalesce events that arrive on separate
    // turns of the event loop.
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
      const rows = update.finishedAt === null ? this.rows() : update.messages;
      try {
        await this.save(rows, (current) =>
          this.publishedLease && current?.deliveryId !== this.deliveryId
            ? null
            : {
                deliveryId: this.deliveryId,
                threadId: this.threadId,
                streamingState: update.streamingState,
                finishedAt: update.finishedAt,
                ...(update.finishedAt === null && this.ownerTimer
                  ? {
                      ownerHeartbeatAt: Date.now(),
                      turnParentId: this.turnParentId,
                      turnTailId: rows.at(-1)?.id,
                    }
                  : {}),
              },
        );
      } catch {
        // Never fail the stream on a delivery mailbox write error.
      }
    }
    this.writeInFlight = null;
  }

  /**
   * Bring the changed rows and a new head to the mailbox. `nextHead` returns
   * null when the mailbox belongs to someone else. A head that changed in
   * between is read again, so no writer overwrites another one's state.
   */
  private async save(
    rows: readonly ChatMessage[],
    nextHead: (current: StoredHead | null) => Omit<StoredHead, "order"> | null,
  ): Promise<void> {
    const key = storageKey(this.user, this.threadId);
    for (;;) {
      const observed = await this.store.readHead(key);
      const current = parseHead(observed);
      const head = nextHead(current);
      if (!head) {
        return;
      }
      const changed = current
        ? rows.filter((row) => this.saved.get(row.id) !== row)
        : rows;
      if (current) {
        const unread = changed
          .map(({ id }) => id)
          .filter((id) => !this.earlier.has(id));
        const found = await this.store.readRows(key, unread);
        for (const id of unread) {
          this.earlier.set(id, parseRow(found[id]));
        }
      }
      const encoded: MailboxRows = {};
      for (const row of changed) {
        const earlier = this.earlier.get(row.id);
        encoded[row.id] = JSON.stringify(
          earlier
            ? {
                ...row,
                metadata: mergeMetadata(earlier.metadata, row.metadata),
              }
            : row,
        );
      }
      const written = await this.store.write(
        key,
        {
          observed,
          head: JSON.stringify({
            ...head,
            order: [
              ...new Set([
                ...(current?.order ?? []),
                ...changed.map(({ id }) => id),
              ]),
            ],
            // Makes every head unique, so a comparison notices each write.
            revision: crypto.randomUUID(),
          }),
          rows: encoded,
        },
        INCOGNITO_DELIVERY_TTL_MS,
      );
      if (written) {
        this.publishedLease ||= head.ownerHeartbeatAt !== undefined;
        for (const row of changed) {
          this.saved.set(row.id, row);
        }
        return;
      }
    }
  }
}

/** Read any pending incognito turn delivery owned by `user` for `threadId`. */
export async function readIncognitoDelivery(
  user: JwtPayloadType,
  threadId: string,
  store: IncognitoDeliveryStore = defaultDeliveryStore,
): Promise<IncognitoPendingDelivery | null> {
  const stored = await store.read(storageKey(user, threadId));
  const head = parseHead(stored?.head ?? null);
  if (!stored || !head) {
    return null;
  }
  const { order, ...delivery } = head;
  return {
    ...delivery,
    messages: order.flatMap((id) => parseRow(stored.rows[id]) ?? []),
  };
}

/**
 * The id of a delivery whose turn is still running, without its messages: an
 * open page asks every few seconds and needs the rows only once it is settled.
 */
export async function readRunningDeliveryId(
  user: JwtPayloadType,
  threadId: string,
  store: IncognitoDeliveryStore = defaultDeliveryStore,
): Promise<string | null> {
  const head = parseHead(await store.readHead(storageKey(user, threadId)));
  return head?.streamingState === ThreadStreamingState.STREAMING &&
    deliveryInterruptedAt(head) === null
    ? head.deliveryId
    : null;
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

function deliveryInterruptedAt(
  pending: Pick<
    IncognitoPendingDelivery,
    "streamingState" | "ownerHeartbeatAt"
  >,
): number | null {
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
  const raw = await store.readHead(key);
  if (raw === null) {
    return false;
  }
  const existing = parseHead(raw);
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
  defaultDeliveryStore = store ?? createDefaultDeliveryStore();
}
