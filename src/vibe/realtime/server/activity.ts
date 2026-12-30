/**
 * WS hub activity counters for the event-loop lag probe.
 *
 * In prod the hub process serves only WebSockets (Next.js listens on its own
 * port), so the proxied-request ring is always empty there and lag rows with
 * no cron run named nothing at all. These counters say what the hub did in
 * the probe window: fan-out volume, the biggest payload, the slowest
 * serialise+send, new sockets and subscribes. A stall next to a multi-MB
 * broadcast or a reconnect storm is then visible in the row.
 */

import "server-only";

import { z } from "zod";

import { endpointWsChannelTemplate } from "../core/channel";
import type { AnyEndpointEventEnvelope } from "../core/structured-events";

const recentNativeUpgrades: { startedAt: number; endedAt: number }[] = [];
const MAX_RECORDED_UPGRADES = 32;

export function recordWsNativeUpgrade(
  startedAt: number,
  endedAt: number,
): void {
  if (endedAt <= startedAt) {
    return;
  }
  recentNativeUpgrades.push({ startedAt, endedAt });
  if (recentNativeUpgrades.length > MAX_RECORDED_UPGRADES) {
    recentNativeUpgrades.shift();
  }
}

/** Wall time in Bun's upgrade call, including time the thread was descheduled. */
export function summarizeWsNativeUpgrades(
  from: number,
  to: number,
): { durationMs: number; overlapMs: number }[] | undefined {
  const upgrades = recentNativeUpgrades.flatMap(({ startedAt, endedAt }) => {
    const overlapMs = Math.min(endedAt, to) - Math.max(startedAt, from);
    return overlapMs > 0
      ? [{ durationMs: endedAt - startedAt, overlapMs: Math.round(overlapMs) }]
      : [];
  });
  return upgrades.length
    ? upgrades.toSorted((a, b) => b.overlapMs - a.overlapMs).slice(0, 4)
    : undefined;
}

interface WsActivityWindow {
  broadcasts: number;
  payloadBytes: number;
  maxPayloadBytes: number;
  maxPayloadChannel: string;
  slowestSendMs: number;
  slowestSendChannel: string;
  opens: number;
  subscribes: number;
  broadcastPosts: number;
  redisFrames: number;
  redisMaxFrameChars: number;
  redisParseMs: number;
  redisSlowestParseMs: number;
  redisDeliveries: number;
  redisDeliveryMs: number;
  redisSlowestDeliveryMs: number;
  redisPublishes: number;
  redisMaxPublishChars: number;
  redisMaxPublishSource: string;
  redisPublishSerializeMs: number;
  redisSlowestSerializeMs: number;
  redisSlowestSerializeSource: string;
  redisPublishEnqueueMs: number;
  redisSlowestEnqueueMs: number;
}

function emptyWindow(): WsActivityWindow {
  return {
    broadcasts: 0,
    payloadBytes: 0,
    maxPayloadBytes: 0,
    maxPayloadChannel: "",
    slowestSendMs: 0,
    slowestSendChannel: "",
    opens: 0,
    subscribes: 0,
    broadcastPosts: 0,
    redisFrames: 0,
    redisMaxFrameChars: 0,
    redisParseMs: 0,
    redisSlowestParseMs: 0,
    redisDeliveries: 0,
    redisDeliveryMs: 0,
    redisSlowestDeliveryMs: 0,
    redisPublishes: 0,
    redisMaxPublishChars: 0,
    redisMaxPublishSource: "",
    redisPublishSerializeMs: 0,
    redisSlowestSerializeMs: 0,
    redisSlowestSerializeSource: "",
    redisPublishEnqueueMs: 0,
    redisSlowestEnqueueMs: 0,
  };
}

declare global {
  var __vibeWsActivity: WsActivityWindow | undefined;
}

function current(): WsActivityWindow {
  globalThis.__vibeWsActivity ??= emptyWindow();
  return globalThis.__vibeWsActivity;
}

function kb(bytes: number): string {
  return `${String(Math.round(bytes / 1024))}KB`;
}

function shortChannel(channel: string): string {
  const endpoint = endpointWsChannelTemplate(channel) ?? "unclassified channel";
  return endpoint.length > 80 ? `${endpoint.slice(0, 77)}...` : endpoint;
}

const LOGGABLE_NAME = /^[a-zA-Z_][a-zA-Z0-9_-]{0,63}$/;

/** Events above this size name the tool whose arguments or result they carry. */
const LARGE_EVENT_CHARS = 1_000_000;

const toolEventSchema = z.object({
  responseData: z.object({
    messages: z.tuple([
      z.object({
        metadata: z.object({
          toolCall: z.object({
            toolName: z.string(),
            args: z
              .object({ toolName: z.string().optional() })
              .optional()
              .catch(undefined),
          }),
        }),
      }),
    ]),
  }),
});

/** The tool of a tool message event: the called one, not `execute-tool`. */
function eventToolName(data: AnyEndpointEventEnvelope): string | undefined {
  const toolCall =
    toolEventSchema.safeParse(data).data?.responseData.messages[0].metadata
      .toolCall;
  const name = toolCall?.args?.toolName ?? toolCall?.toolName;
  return name && LOGGABLE_NAME.test(name) ? name : undefined;
}

function redisPublishSource(
  channel: string,
  chars: number,
  data: AnyEndpointEventEnvelope,
): string {
  const eventName = data?.eventName;
  const label =
    typeof eventName === "string" && LOGGABLE_NAME.test(eventName)
      ? eventName
      : "unclassified event";
  const tool = chars > LARGE_EVENT_CHARS ? eventToolName(data) : undefined;
  return `${shortChannel(channel)} (${tool ? `${label}, ${tool}` : label})`;
}

/** One serialise + fan-out of a payload (single event or batch frame). */
export function recordWsBroadcast(
  channel: string,
  payloadBytes: number,
  sendMs: number,
): void {
  const w = current();
  w.broadcasts++;
  w.payloadBytes += payloadBytes;
  if (payloadBytes > w.maxPayloadBytes) {
    w.maxPayloadBytes = payloadBytes;
    w.maxPayloadChannel = shortChannel(channel);
  }
  if (sendMs > w.slowestSendMs) {
    w.slowestSendMs = sendMs;
    w.slowestSendChannel = shortChannel(channel);
  }
}

export function recordWsOpen(): void {
  current().opens++;
}

export function recordWsSubscribe(): void {
  current().subscribes++;
}

/** A loopback /ws/broadcast POST from the Next.js process. */
export function recordWsBroadcastPost(): void {
  current().broadcastPosts++;
}

/** Redis decoding in the subscriber callback, before socket serialization. */
export function recordWsRedisFrame(chars: number, parseMs: number): void {
  const w = current();
  w.redisFrames++;
  w.redisMaxFrameChars = Math.max(w.redisMaxFrameChars, chars);
  w.redisParseMs += parseMs;
  w.redisSlowestParseMs = Math.max(w.redisSlowestParseMs, parseMs);
}

/** Time spent delivering a decoded Redis event to its local subscriber. */
export function recordWsRedisDelivery(elapsedMs: number): void {
  const w = current();
  w.redisDeliveries++;
  w.redisDeliveryMs += elapsedMs;
  w.redisSlowestDeliveryMs = Math.max(w.redisSlowestDeliveryMs, elapsedMs);
}

/** Time spent on the publishing thread before Redis handles the command. */
export function recordWsRedisPublish(
  channel: string,
  chars: number,
  serializeMs: number,
  data: AnyEndpointEventEnvelope,
): void {
  const w = current();
  w.redisPublishes++;
  const largest = chars > w.redisMaxPublishChars;
  const slowest = serializeMs > w.redisSlowestSerializeMs;
  const source =
    largest || slowest ? redisPublishSource(channel, chars, data) : "";
  if (largest) {
    w.redisMaxPublishChars = chars;
    w.redisMaxPublishSource = source;
  }
  if (slowest) {
    w.redisSlowestSerializeMs = serializeMs;
    w.redisSlowestSerializeSource = source;
  }
  w.redisPublishSerializeMs += serializeMs;
}

/** Time spent enqueuing a coalesced Redis publish batch command. */
export function recordWsRedisPublishEnqueue(enqueueMs: number): void {
  const w = current();
  w.redisPublishEnqueueMs += enqueueMs;
  w.redisSlowestEnqueueMs = Math.max(w.redisSlowestEnqueueMs, enqueueMs);
}

/**
 * Compact summary of the window, then reset it. Undefined when the hub was
 * idle, so idle rows stay short.
 */
export function takeWsActivitySummary(): string | undefined {
  const w = current();
  globalThis.__vibeWsActivity = emptyWindow();
  if (
    w.broadcasts === 0 &&
    w.opens === 0 &&
    w.subscribes === 0 &&
    w.broadcastPosts === 0 &&
    w.redisFrames === 0 &&
    w.redisPublishes === 0
  ) {
    return undefined;
  }
  const parts = [
    `${String(w.broadcasts)} sends ${kb(w.payloadBytes)}`,
    w.broadcasts > 0
      ? `max ${kb(w.maxPayloadBytes)} on ${w.maxPayloadChannel}`
      : "",
    w.slowestSendMs >= 5
      ? `slowest ${String(Math.round(w.slowestSendMs))}ms on ${w.slowestSendChannel}`
      : "",
    w.broadcastPosts > 0 ? `${String(w.broadcastPosts)} posts` : "",
    w.opens > 0 ? `${String(w.opens)} opens` : "",
    w.subscribes > 0 ? `${String(w.subscribes)} subscribes` : "",
    w.redisFrames > 0
      ? `${String(w.redisFrames)} Redis frames, max ${String(w.redisMaxFrameChars)} chars, ${String(Math.round(w.redisParseMs))}ms parsing, slowest ${String(Math.round(w.redisSlowestParseMs))}ms`
      : "",
    w.redisDeliveries > 0
      ? `${String(w.redisDeliveries)} Redis deliveries, ${String(Math.round(w.redisDeliveryMs))}ms handling, slowest ${String(Math.round(w.redisSlowestDeliveryMs))}ms`
      : "",
    w.redisPublishes > 0
      ? `${String(w.redisPublishes)} Redis publishes, max ${String(w.redisMaxPublishChars)} chars on ${w.redisMaxPublishSource}, ${String(Math.round(w.redisPublishSerializeMs))}ms serializing, ${String(Math.round(w.redisPublishEnqueueMs))}ms enqueuing, slowest enqueue ${String(Math.round(w.redisSlowestEnqueueMs))}ms`
      : "",
    w.redisSlowestSerializeSource
      ? `slowest Redis serialization ${String(Math.round(w.redisSlowestSerializeMs))}ms on ${w.redisSlowestSerializeSource}`
      : "",
  ];
  return parts.filter(Boolean).join(", ");
}
