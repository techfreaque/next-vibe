/**
 * Redis Pub/Sub Adapter
 *
 * Uses Redis PUBLISH/SUBSCRIBE for cross-instance WebSocket event broadcasting.
 * Requires two Redis connections: one for publishing, one for subscribing
 * (Redis requires a dedicated connection in subscribe mode).
 *
 * Replay buffer: every publish runs one Lua script that assigns the event's
 * sequence id (global, time-based), records it in the channel's replay list
 * when the channel has replay state, and PUBLISHes it — atomically, so seq
 * order IS publish order on every node. Both HA nodes share the buffer, so a
 * client that reconnects to the other node resumes where it left off. Same
 * rules as the in-memory store, see ../replay-buffer.ts.
 *
 * Self-healing (HA S2 reaches S1's Redis over WireGuard, which can drop for
 * minutes): both clients connect eagerly and reconnect forever with capped
 * backoff, TCP keepalive detects silently dropped links, and the subscriber
 * re-issues every registered channel on each `ready` so a SUBSCRIBE that
 * failed during an outage is never lost. Publishes during an outage fail fast
 * (realtime events go stale; nothing is queued for minutes).
 *
 * NOTE: This adapter is only loaded when WS_PUBSUB_TYPE=redis.
 * The `ioredis` package must be installed: `bun add ioredis`
 */

import { createHash, randomUUID } from "node:crypto";

import type { Redis, RedisOptions } from "ioredis";
import { z } from "zod";

import { defaultLocale } from "../../../core/i18n/core/config";
import { OperationalOutcome } from "../../../logger/operational-outcomes";
import { createEndpointLogger } from "../../../logger/server";
import type { AnyEndpointEventEnvelope } from "../../core/structured-events";
import {
  recordWsRedisDelivery,
  recordWsRedisFrame,
  recordWsRedisPublish,
  recordWsRedisPublishEnqueue,
} from "../activity";
import {
  DEFAULT_REPLAY_LIMITS,
  LAST_EVENT_KEPT_MS,
  type ReplayBufferLimits,
  type ReplayEntry,
  type ReplayPrepareResult,
} from "../replay-buffer";
import { ReplayTurn, yieldToEventLoop } from "../replay-turn";
import { RelayCatchUp } from "./relay-catch-up";
import type {
  PubSubAdapter,
  PubSubMessageHandler,
  PubSubUnsubscribe,
} from "./types";

const SEQ_KEY = "vibe:ws:rb:seq";
const eventsKey = (channel: string): string => `vibe:ws:rb:ev:${channel}`;
const stateKey = (channel: string): string => `vibe:ws:rb:st:${channel}`;
/** Seq of the channel's last event; outlives its replay state. */
const lastKey = (channel: string): string => `vibe:ws:rb:last:${channel}`;
/** When this Redis started to keep `lastKey`s; gone after a data loss. */
const EPOCH_KEY = "vibe:ws:rb:epoch";

/**
 * KEYS: seq, epoch, then for each unique channel c (1..K): events(c), state(c),
 *   last(c).
 * ARGV: windowMs, maxEvents, stateTtlMs, lastTtlMs, then 3 args per event:
 *   chIdx (1..K), channel, message JSON minus its leading "{".
 * Assigns strictly monotonic seqs in event order, appends to each channel's
 * replay zset when that channel has replay state, keeps the seq of each
 * channel's last event (longer than its state lives), publishes every message in
 * order, and trims/expires each touched channel once at the end.
 * Coalescing a burst into one EVALSHA avoids per-event ioredis Command,
 * autoPipelining Promise, diagnostics_channel trace, and Redis script setup
 * overhead (prod 5UNrcYvCAyAOhAvx / xbQJLn5rAWJZhlfm / lCRQ0fCh2ymRkTSm).
 */
const PUBLISH_BATCH_SCRIPT = `
local t = redis.call('TIME')
local nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
local last = tonumber(redis.call('GET', KEYS[1]) or '0')
local windowMs = tonumber(ARGV[1])
local maxEvents = tonumber(ARGV[2])
local stateTtlMs = ARGV[3]
if redis.call('EXISTS', KEYS[2]) == 0 then
  redis.call('SET', KEYS[2], string.format('%.0f', nowMs * 1000 - 1))
end
local hasState = {}
local evictedByCh = {}
local lastByCh = {}
local touchedCh = {}
local lastSeqStr = string.format('%.0f', last)
for i = 5, #ARGV, 3 do
  local chIdx = tonumber(ARGV[i])
  local channel = ARGV[i + 1]
  local body = ARGV[i + 2]
  local seq = nowMs * 1000
  if seq <= last then seq = last + 1 end
  last = seq
  lastSeqStr = string.format('%.0f', seq)
  local msg = '{"seq":' .. lastSeqStr .. ',' .. body
  local stExists = hasState[chIdx]
  if stExists == nil then
    local evKey = KEYS[3 * chIdx]
    local stKey = KEYS[3 * chIdx + 1]
    stExists = redis.call('EXISTS', stKey) == 1
    hasState[chIdx] = stExists
    if stExists then
      local evicted = tonumber(redis.call('HGET', stKey, 'ev') or '0')
      if redis.call('EXISTS', evKey) == 0 then
        local stLast = tonumber(redis.call('HGET', stKey, 'last') or '0')
        if stLast > evicted then evicted = stLast end
      end
      evictedByCh[chIdx] = evicted
      touchedCh[#touchedCh + 1] = chIdx
    end
  end
  if stExists then
    redis.call('ZADD', KEYS[3 * chIdx], seq, msg)
  end
  lastByCh[chIdx] = lastSeqStr
  redis.call('PUBLISH', channel, msg)
end
redis.call('SET', KEYS[1], lastSeqStr)
for chIdx, seqStr in pairs(lastByCh) do
  redis.call('SET', KEYS[3 * chIdx + 2], seqStr, 'PX', ARGV[4])
end
local cutoff = '(' .. string.format('%.0f', (nowMs - windowMs) * 1000)
for j = 1, #touchedCh do
  local chIdx = touchedCh[j]
  local evKey = KEYS[3 * chIdx]
  local stKey = KEYS[3 * chIdx + 1]
  local evicted = evictedByCh[chIdx]
  local top = redis.call('ZREVRANGEBYSCORE', evKey, cutoff, '-inf', 'WITHSCORES', 'LIMIT', 0, 1)
  if #top == 2 then
    local s = tonumber(top[2])
    if s > evicted then evicted = s end
    redis.call('ZREMRANGEBYSCORE', evKey, '-inf', cutoff)
  end
  local over = redis.call('ZCARD', evKey) - maxEvents
  if over > 0 then
    local r = redis.call('ZRANGE', evKey, over - 1, over - 1, 'WITHSCORES')
    local s = tonumber(r[2])
    if s > evicted then evicted = s end
    redis.call('ZREMRANGEBYRANK', evKey, 0, over - 1)
  end
  redis.call('HSET', stKey, 'ev', string.format('%.0f', evicted), 'last', lastByCh[chIdx])
  redis.call('PEXPIRE', stKey, stateTtlMs)
  redis.call('PEXPIRE', evKey, ARGV[1])
end
return lastSeqStr
`;

/**
 * KEYS: seq, events, state, last, epoch
 * ARGV: since ('' = first subscribe), stateTtlMs, lastTtlMs
 * New state starts at the channel's last known event (MemoryReplayBuffer rules).
 * Returns { cursor, complete(0|1), messages[] }.
 */
const PREPARE_SCRIPT = `
local cursorStr = redis.call('GET', KEYS[1]) or '0'
if redis.call('EXISTS', KEYS[3]) == 0 then
  local t = redis.call('TIME')
  local nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
  local epoch = redis.call('GET', KEYS[5])
  if not epoch then
    epoch = string.format('%.0f', nowMs * 1000 - 1)
    redis.call('SET', KEYS[5], epoch)
  end
  local quiet = math.max(
    tonumber(epoch),
    (nowMs - tonumber(ARGV[3])) * 1000,
    tonumber(redis.call('GET', KEYS[4]) or '0'))
  local quietStr = string.format('%.0f', quiet)
  redis.call('HSET', KEYS[3], 'ev', quietStr, 'last', quietStr)
  redis.call('PEXPIRE', KEYS[3], ARGV[2])
  if quiet > tonumber(cursorStr) then cursorStr = quietStr end
  if ARGV[1] == '' or tonumber(ARGV[1]) >= quiet then return {cursorStr, 1, {}} end
  return {cursorStr, 0, {}}
end
redis.call('PEXPIRE', KEYS[3], ARGV[2])
if ARGV[1] == '' then return {cursorStr, 1, {}} end
local since = tonumber(ARGV[1])
local evicted = tonumber(redis.call('HGET', KEYS[3], 'ev') or '0')
if redis.call('EXISTS', KEYS[2]) == 0 then
  local last = tonumber(redis.call('HGET', KEYS[3], 'last') or '0')
  if last > evicted then evicted = last end
end
if since < evicted then return {cursorStr, 0, {}} end
return {cursorStr, 1, redis.call('ZRANGEBYSCORE', KEYS[2], '(' .. ARGV[1], '+inf')}
`;

/** A replay Lua script plus its SHA1, the key Redis caches it under. */
export interface ReplayScript {
  readonly source: string;
  readonly sha: string;
}

function replayScript(source: string): ReplayScript {
  return { source, sha: createHash("sha1").update(source).digest("hex") };
}

export const PUBLISH_BATCH = replayScript(PUBLISH_BATCH_SCRIPT);
const PREPARE = replayScript(PREPARE_SCRIPT);

/** Maximum events coalesced into a single PUBLISH_BATCH EVALSHA call. */
export const MAX_REDIS_PUBLISH_BATCH = 64;

export interface PendingRedisPublish {
  readonly channel: string;
  readonly body: string;
}

/**
 * Pack a batch of serialized publishes into the KEYS + ARGV layout expected by
 * PUBLISH_BATCH_SCRIPT, deduplicating channel replay keys across the batch.
 */
export function buildPublishBatchArgs(
  entries: readonly PendingRedisPublish[],
  limits: ReplayBufferLimits,
): { numKeys: number; args: (string | number)[] } {
  const channelIndex = new Map<string, number>();
  const keys: (string | number)[] = [SEQ_KEY, EPOCH_KEY];
  const argv: (string | number)[] = [
    limits.windowMs,
    limits.maxEvents,
    limits.stateTtlMs,
    LAST_EVENT_KEPT_MS,
  ];
  for (const entry of entries) {
    let idx = channelIndex.get(entry.channel);
    if (idx === undefined) {
      idx = channelIndex.size + 1;
      channelIndex.set(entry.channel, idx);
      keys.push(
        eventsKey(entry.channel),
        stateKey(entry.channel),
        lastKey(entry.channel),
      );
    }
    argv.push(idx, entry.channel, entry.body);
  }
  // concat copies both complete arrays without iterating their elements in JS.
  // oxlint-disable-next-line unicorn/prefer-spread -- this packer runs on the publish hot path.
  return { numKeys: keys.length, args: keys.concat(argv) };
}

/**
 * Coalesces same-tick Redis publishes into multi-event PUBLISH_BATCH EVALSHA
 * calls (up to MAX_REDIS_PUBLISH_BATCH per call) so bursts avoid per-event
 * ioredis Command/autoPipelining construction and per-event Lua setup.
 */
export class RedisPublishBatcher<TReply> {
  private readonly pending: PendingRedisPublish[] = [];
  private flushScheduled = false;

  constructor(
    private readonly getClient: () => ScriptClient<TReply> | null,
    private readonly limits: ReplayBufferLimits,
    private readonly onEnqueueMs: (elapsedMs: number) => void,
  ) {}

  enqueue(entry: PendingRedisPublish): void {
    this.pending.push(entry);
    if (!this.getClient()) {
      return;
    }
    if (this.pending.length === MAX_REDIS_PUBLISH_BATCH) {
      this.flushBatch();
      return;
    }
    this.scheduleFlush();
  }

  scheduleFlush(): void {
    if (this.flushScheduled || this.pending.length === 0) {
      return;
    }
    this.flushScheduled = true;
    setImmediate(() => {
      this.flushScheduled = false;
      if (this.flushBatch()) {
        this.scheduleFlush();
      }
    });
  }

  flush(): void {
    // Replay reads need all earlier publishes enqueued to preserve ordering.
    while (this.flushBatch()) {
      // The scheduled drain yields between batches.
    }
  }

  private flushBatch(): boolean {
    const client = this.getClient();
    if (!client || this.pending.length === 0) {
      return false;
    }
    const enqueueStartedAt = performance.now();
    const batch = this.pending.splice(0, MAX_REDIS_PUBLISH_BATCH);
    const { numKeys, args } = buildPublishBatchArgs(batch, this.limits);
    runReplayScript(client, PUBLISH_BATCH, numKeys, args).catch(
      () => undefined,
    ); // never rejects; a failure is Redis unreachable
    this.onEnqueueMs(performance.now() - enqueueStartedAt);
    return this.pending.length > 0;
  }
}

/**
 * The two scripting calls the adapter needs (ioredis `Redis` satisfies it);
 * `TReply` is the client's raw reply type, validated by the caller.
 */
export interface ScriptClient<TReply> {
  evalsha(
    ...args: [sha1: string, numkeys: number, ...args: (string | number)[]]
  ): Promise<TReply>;
  eval(
    ...args: [script: string, numkeys: number, ...args: (string | number)[]]
  ): Promise<TReply>;
}

/** Outcome of one script run; `error` = Redis unreachable or script failed. */
export type ScriptRunResult<TReply> =
  | { ok: true; reply: TReply }
  | { ok: false; error: string };

function scriptError(error: Error | string): string {
  return error instanceof Error ? error.message : error;
}

/**
 * Run a replay script by SHA (EVALSHA), loading it with EVAL only when Redis
 * does not have it cached (first call, Redis restart, SCRIPT FLUSH).
 * Plain EVAL shipped the ~2 KB publish script with every event; a token
 * stream publishes dozens per second, and a burst of them through one
 * /ws/broadcast spent its time copying script text into the socket buffer
 * (prod 2026-11-27 09:34: 203 ms event-loop stall, publishSync x32 and
 * ioredis writeBuffered x22).
 */
export async function runReplayScript<TReply>(
  client: ScriptClient<TReply>,
  script: ReplayScript,
  numKeys: number,
  args: (string | number)[],
): Promise<ScriptRunResult<TReply>> {
  try {
    return {
      ok: true,
      reply: await client.evalsha(script.sha, numKeys, ...args),
    };
  } catch (shaError) {
    const message = scriptError(
      shaError instanceof Error ? shaError : String(shaError),
    );
    if (!message.startsWith("NOSCRIPT")) {
      return { ok: false, error: message };
    }
  }
  try {
    return {
      ok: true,
      reply: await client.eval(script.source, numKeys, ...args),
    };
  } catch (evalError) {
    return {
      ok: false,
      error: scriptError(
        evalError instanceof Error ? evalError : String(evalError),
      ),
    };
  }
}

/**
 * Publisher connection options. Auto-pipelining sends every command issued
 * in the same tick as ONE socket write (order kept), so a burst of publishes
 * costs one write instead of one per event.
 */
export const PUBLISHER_OPTIONS: RedisOptions = {
  connectTimeout: 10_000,
  keepAlive: 10_000,
  enableAutoPipelining: true,
  // A publish waits for at most one reconnect, then fails (caught).
  maxRetriesPerRequest: 1,
};

const prepareReplySchema = z.tuple([
  z.string(),
  z.number(),
  z.array(z.string()),
]);

const redisWireMessageSchema = z.looseObject({
  /** Replay seq; absent on messages published by an older build. */
  seq: z.number().optional(),
  event: z.string(),
  data: z.custom<AnyEndpointEventEnvelope>(() => true),
});

/** Parse one Redis wire message (pub/sub frame or replay entry). */
function parseRedisWireMessage(
  raw: string,
): z.output<typeof redisWireMessageSchema> | null {
  try {
    const parsed = redisWireMessageSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Only the three-field Redis frame can be sent as-is with a channel added. */
function forwardableText(
  raw: string,
  parsed: z.output<typeof redisWireMessageSchema>,
): string | undefined {
  return parsed.seq !== undefined &&
    Object.hasOwn(parsed, "data") &&
    Object.keys(parsed).length === 3 &&
    raw.startsWith('{"seq":') &&
    raw.endsWith("}")
    ? raw
    : undefined;
}

/** Replay entries parsed per event-loop turn in prepareReplay. */
export const REPLAY_PARSE_CHUNK = 200;

/** Reconnect backoff: 200 ms doubling, capped at 5 s, never gives up. */
export function redisRetryDelay(times: number): number {
  return Math.min(5_000, 200 * 2 ** Math.min(Math.max(times - 1, 0), 5));
}

const BASE_OPTIONS: RedisOptions = {
  connectTimeout: 10_000,
  keepAlive: 10_000,
  retryStrategy: redisRetryDelay,
};

interface RelayListener {
  readonly handle: PubSubMessageHandler;
  readonly onGap: ((cursor: number) => void) | undefined;
}

export class RedisPubSubAdapter implements PubSubAdapter {
  // A Redis publish reaches local sockets ONLY via the relay subscription —
  // the WS server must register its per-channel handler.
  readonly deliversToLocalSockets = false;

  private publisher: Redis | null = null;
  private subscriber: Redis | null = null;
  private handlers = new Map<string, Set<RelayListener>>();
  private readonly catchUp = new RelayCatchUp();
  /** Per channel: resolves once Redis acked the SUBSCRIBE. */
  private subscribed = new Map<string, Promise<void>>();
  private connecting: Promise<void> | null = null;
  private readonly publishBatcher: RedisPublishBatcher<
    Awaited<ReturnType<Redis["evalsha"]>>
  >;

  constructor(
    private readonly redisUrl: string,
    private readonly replayLimits: ReplayBufferLimits = DEFAULT_REPLAY_LIMITS,
  ) {
    this.publishBatcher = new RedisPublishBatcher(
      () => this.publisher,
      this.replayLimits,
      recordWsRedisPublishEnqueue,
    );
  }

  /**
   * One error line per outage and role (not one per reconnect attempt), and
   * one line when the link is back.
   */
  private watch(client: Redis, role: "publisher" | "subscriber"): void {
    const logger = createEndpointLogger(false, defaultLocale);
    const connectionName = client.options.connectionName;
    let failing = false;
    let wasReady = false;
    const reportFailure = (reason: string): void => {
      if (failing) {
        return;
      }
      failing = true;
      // eslint-disable-next-line no-console
      console.error(
        `[PubSub] Redis ${role} connection error, reconnecting: ${reason}`,
        { connectionName },
      );
    };
    client.on("error", (error: Error) => reportFailure(error.message));
    client.on("close", () => {
      if (wasReady) {
        // Redis can close a subscriber without emitting a socket error.
        reportFailure("established connection closed");
      }
      wasReady = false;
    });
    client.on("ready", () => {
      wasReady = true;
      if (failing) {
        failing = false;
        logger.info(
          role === "publisher"
            ? OperationalOutcome.REDIS_PUBLISHER_READY
            : OperationalOutcome.REDIS_SUBSCRIBER_READY,
          { connectionName },
        );
      }
    });
  }

  private resubscribeAll(): void {
    const channels = [...this.handlers.keys()];
    if (!this.subscriber || channels.length === 0) {
      return;
    }
    void this.subscriber.subscribe(...channels).then(
      () =>
        Promise.all(
          channels.map((channel) =>
            this.catchUp.recover(channel, {
              read: (since) => this.prepareReplay(channel, since),
              deliver: (entry) => this.deliver(channel, entry),
              reportGap: (cursor) => {
                for (const listener of this.handlers.get(channel) ?? []) {
                  listener.onGap?.(cursor);
                }
              },
            }),
          ),
        ),
      // The link is down again: the next "ready" closes the gap.
      () => undefined,
    );
  }

  private deliver(channel: string, entry: ReplayEntry): void {
    const { event, data, seq, serialized } = entry;
    for (const listener of [...(this.handlers.get(channel) ?? [])]) {
      listener.handle(event, data, seq, serialized);
    }
  }

  private ensureConnected(): Promise<void> {
    if (this.connecting) {
      return this.connecting;
    }
    this.connecting = (async (): Promise<void> => {
      // Dynamic import so ioredis is only loaded when redis adapter is actually used
      const { default: RedisClient } = await import("ioredis");

      const publisher = new RedisClient(this.redisUrl, {
        ...BASE_OPTIONS,
        ...PUBLISHER_OPTIONS,
        connectionName: `vibe-realtime-publisher-${randomUUID()}`,
      });
      const subscriber = new RedisClient(this.redisUrl, {
        ...BASE_OPTIONS,
        connectionName: `vibe-realtime-subscriber-${randomUUID()}`,
        // SUBSCRIBE waits for the link instead of being dropped.
        maxRetriesPerRequest: null,
      });
      this.watch(publisher, "publisher");
      this.watch(subscriber, "subscriber");

      // Route incoming messages to the appropriate handler
      subscriber.on("message", (channel: string, message: string) => {
        if (!this.handlers.has(channel)) {
          return;
        }

        const parseStartedAt = performance.now();
        const parsed = parseRedisWireMessage(message);
        recordWsRedisFrame(message.length, performance.now() - parseStartedAt);
        if (!parsed) {
          return; // Malformed message - skip
        }
        const entry: ReplayEntry = {
          seq: parsed.seq ?? 0,
          event: parsed.event,
          data: parsed.data,
          serialized: forwardableText(message, parsed),
        };
        if (this.catchUp.holds(channel, entry)) {
          return;
        }
        const deliveryStartedAt = performance.now();
        try {
          this.deliver(channel, entry);
        } finally {
          recordWsRedisDelivery(performance.now() - deliveryStartedAt);
        }
      });
      subscriber.on("close", () => {
        this.catchUp.hold(this.handlers.keys());
      });
      // autoResubscribe restores channels that were active at the drop; this
      // also restores any SUBSCRIBE that was rejected while the link was down.
      subscriber.on("ready", () => {
        this.resubscribeAll();
      });

      this.publisher = publisher;
      this.subscriber = subscriber;
    })().catch((error: Error) => {
      // Import failed: let the next call try again instead of caching it.
      this.connecting = null;
      // eslint-disable-next-line no-console
      console.error(`[PubSub] Redis adapter setup failed: ${error.message}`);
    });
    return this.connecting;
  }

  publish(
    channel: string,
    event: string,
    data: AnyEndpointEventEnvelope,
  ): void {
    // `{"event":…,"data":…}` minus the leading "{": the script prepends the
    // seq it assigns, so the stored and the published message are one string.
    const serializeStartedAt = performance.now();
    const body = JSON.stringify({ event, data }).slice(1);
    recordWsRedisPublish(
      channel,
      body.length,
      performance.now() - serializeStartedAt,
      data?.eventName,
    );
    this.publishBatcher.enqueue({ channel, body });
    if (!this.publisher) {
      // Connection recovery can leave more than one batch buffered.
      void this.ensureConnected().then(() => {
        this.publishBatcher.scheduleFlush();
        return undefined;
      });
    }
  }

  subscribe(
    channel: string,
    handle: PubSubMessageHandler,
    onGap?: (cursor: number) => void,
  ): PubSubUnsubscribe {
    const existing = this.handlers.get(channel);
    const listeners = existing ?? new Set<RelayListener>();
    const listener: RelayListener = { handle, onGap };
    listeners.add(listener);
    if (!existing) {
      this.handlers.set(channel, listeners);
      // Reconnect retries a failed SUBSCRIBE for channels that still have listeners.
      const done = this.ensureConnected()
        .then(() =>
          this.handlers.get(channel) === listeners
            ? this.subscriber?.subscribe(channel)
            : undefined,
        )
        .then(
          () => undefined,
          () => undefined,
        );
      this.subscribed.set(channel, done);
    }

    return (onUnsubscribed): void => {
      if (listeners.delete(listener) && listeners.size === 0) {
        this.unsubscribe(channel, onUnsubscribed);
      } else {
        onUnsubscribed?.();
      }
    };
  }

  whenSubscribed(channel: string): Promise<void> {
    return this.subscribed.get(channel) ?? Promise.resolve();
  }

  private unsubscribe(channel: string, onUnsubscribed?: () => void): void {
    this.handlers.delete(channel);
    this.catchUp.release(channel);
    this.subscribed.delete(channel);
    if (this.subscriber) {
      void this.subscriber.unsubscribe(channel).then(
        () => onUnsubscribed?.(),
        () => onUnsubscribed?.(),
      );
    } else {
      onUnsubscribed?.();
    }
  }

  async countSubscribers(channel: string): Promise<number> {
    const publisher = this.publisher;
    if (publisher?.status !== "ready") {
      return 0;
    }
    const [, count] = await publisher.pubsub("NUMSUB", channel);
    return typeof count === "number" ? count : 0;
  }

  async prepareReplay(
    channel: string,
    since: number | undefined,
  ): Promise<ReplayPrepareResult> {
    await this.ensureConnected();
    if (!this.publisher) {
      return { cursor: 0, complete: since === undefined, events: [] };
    }
    // Flush any same-tick publishes before reading the replay buffer so
    // pipelined order matches caller order.
    this.publishBatcher.flush();
    const run = await runReplayScript(this.publisher, PREPARE, 5, [
      SEQ_KEY,
      eventsKey(channel),
      stateKey(channel),
      lastKey(channel),
      EPOCH_KEY,
      since === undefined ? "" : String(since),
      this.replayLimits.stateTtlMs,
      LAST_EVENT_KEPT_MS,
    ]);
    const reply = prepareReplySchema.safeParse(run.ok ? run.reply : null);
    if (!reply.success) {
      return { cursor: 0, complete: since === undefined, events: [] };
    }
    const [cursor, complete, messages] = reply.data;
    const events: ReplayEntry[] = [];
    // A replay can hold 4,000 deltas or a few messages of many MB. Parsing
    // them in one run blocks the loop for every other socket.
    const turn = new ReplayTurn(REPLAY_PARSE_CHUNK);
    for (const raw of messages) {
      if (!turn.take(raw.length)) {
        await yieldToEventLoop();
        turn.restart(raw.length);
      }
      const parsed = parseRedisWireMessage(raw);
      if (parsed?.seq !== undefined) {
        events.push({
          seq: parsed.seq,
          event: parsed.event,
          data: parsed.data,
          serialized: forwardableText(raw, parsed),
        });
      }
    }
    return { cursor: Number(cursor), complete: complete === 1, events };
  }

  touchReplay(channels: readonly string[]): void {
    if (!this.publisher || channels.length === 0) {
      return;
    }
    const pipeline = this.publisher.pipeline();
    for (const channel of channels) {
      pipeline.pexpire(stateKey(channel), this.replayLimits.stateTtlMs);
    }
    pipeline.exec().catch(() => undefined);
  }

  mustPublish(): boolean {
    // Another node may hold this channel's subscribers; the replay state
    // lives in Redis too. Always publish.
    return true;
  }
}
