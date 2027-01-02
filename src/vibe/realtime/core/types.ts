/**
 * WebSocket Wire & Server Types
 *
 * Wire-protocol frames and server-side connection types shared by the socket
 * server, the browser client, and the emitter.
 *
 * Event PAYLOAD types are NOT here — they are derived per-endpoint from the
 * field-spec `events` declaration via `structured-events.ts`
 * (`ComputeEventPayloads` → `definition.types.EventPayloads`). That is the single
 * event type system; there is no Zod-schema event variant.
 */

import { z } from "zod";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { Methods } from "../../core/definition/enums";
import {
  type CountryLanguage,
  CountryLanguageValues,
} from "../../core/i18n/core/config";
import type { JwtPayloadType } from "../../identity/auth/types";
import type {
  CacheKeyParamValue,
  CacheKeyRequestInput,
} from "../../unified-ui/hooks/query-key-builder";
import type { AnyEndpointEventEnvelope } from "./structured-events";

// ============================================================================
// WIRE PROTOCOL
// ============================================================================

/**
 * Message sent over the WebSocket wire (JSON serialized).
 * `data` is always an `EndpointEventEnvelope` — the single wire payload type.
 */
export interface WsWireMessage<
  T extends AnyEndpointEventEnvelope = AnyEndpointEventEnvelope,
> {
  /** Channel this event belongs to */
  readonly channel: string;
  /** Event name (matches a key in the endpoint's events record, or "__event__") */
  readonly event: string;
  /** Event payload */
  readonly data: T;
  /**
   * Replay sequence id. Strictly increasing per channel and shared by every
   * server on the same pub/sub bus (time-based, so it also keeps increasing
   * across restarts). A client resubscribing after a drop sends the last seq
   * it saw as `since` and the server replays what it missed. 0 = unsequenced
   * (published by an older build): deliver, never dedupe.
   */
  readonly seq: number;
}

/** A message on its way through the hub that may still have its wire text. */
export interface WsStoredMessage extends WsWireMessage {
  /** The message as JSON without `channel`: sent as it is, never rebuilt. */
  readonly serialized?: string;
}

/**
 * Server → client acknowledgement of a `replay: true` subscribe. Sent after
 * the replayed events (if any) for that channel. `cursor` is the seq the client
 * is now caught up to; `complete: false` means the requested gap is older than
 * the server's replay buffer, so the client must refetch the channel's data.
 */
export interface WsSubscribedFrame {
  readonly type: "subscribed";
  readonly channel: string;
  readonly cursor: number;
  readonly complete: boolean;
  /** Identifies the snapshot reported by this subscribe, or zero without one. */
  readonly readCheckId?: number;
  /** Lower bound on the age of the last gap event when the hub sent the ack. */
  readonly readGapAgeMs?: number;
  /**
   * Revision of the server that acknowledged, when known (production image).
   * A page on another revision is a stale tab (logger/stale-build.ts).
   */
  readonly serverBuild?: string;
}

/**
 * Server → client: this connection may not join the channel. Without it the
 * page waits for an acknowledgement nobody sends and replaces a healthy
 * connection again and again.
 */
const subscribeRefusedFrameSchema = z.object({
  type: z.literal("subscribe-refused"),
  channel: z.string(),
});

export type WsSubscribeRefusedFrame = z.infer<
  typeof subscribeRefusedFrameSchema
>;

/** The page understands `subscribe-refused`. Older ones would report it. */
export const WS_SUBSCRIBE_REFUSAL_PARAM = "sr";

/**
 * A single event entry inside a batch frame.
 * Same as WsWireMessage but without seq (assigned by broadcastLocalBatch).
 */
export interface WsBatchEvent {
  readonly channel: string;
  readonly event: string;
  readonly data: AnyEndpointEventEnvelope;
}

/**
 * Batch frame: multiple events packed into a single WS message.
 * Sent by publishWsEventBatch / broadcastLocalBatch for efficiency.
 */
interface WsWireBatch {
  readonly type: "batch";
  readonly events: ReadonlyArray<WsBatchEvent & { readonly seq: number }>;
}

/**
 * Any frame that can arrive over the WebSocket wire.
 */
type WsWireFrame = WsWireMessage | WsWireBatch;

/**
 * Parse and structurally validate a raw WS wire frame string.
 * Returns null on malformed JSON or unrecognized frame shape — callers skip silently.
 */
/** Query flag a server process sets on its own loopback hub socket. */
export const WS_SELF_HUB_PARAM = "selfHub";

/**
 * Largest frame the hub accepts from a client. Subscribe frames carry a
 * channel plus a small cache-key descriptor (well under 10 KB); 1 MB leaves
 * room without letting one socket push Bun's 16 MB default.
 */
export const MAX_WS_CLIENT_FRAME_BYTES = 1024 * 1024;

/** Opt-in text heartbeat for browsers that cannot observe protocol pings. */
export const WS_BROWSER_HEARTBEAT_PARAM = "hb";
export const WS_BROWSER_HEARTBEAT_FRAME = '{"type":"heartbeat"}';

/**
 * Connector handshake: the connector's own user id on its instance, so the hub
 * knows which of the account's peers this socket serves.
 */
export const WS_CONNECTOR_PEER_USER_PARAM = "connectorPeerUserId";

/** Our server closes the socket of a login that ended or was deleted. */
export const WS_LOGIN_ENDED_CODE = 1008;

/** Browser document revision, distinct from the revision serving the upgrade. */
export const WS_DOCUMENT_BUILD_PARAM = "pageBuild";

// Tool previews were introduced after the original endpoint event protocol.
// Older pages can advance their replay cursor without dispatching this frame.
export const WS_ENDPOINT_EVENT_V2 = "__event_v2__";

const wsWireMessageSchema: z.ZodType<WsWireMessage> = z.object({
  channel: z.string(),
  event: z.string(),
  data: z.custom<AnyEndpointEventEnvelope>(() => true),
  seq: z.number().optional().default(0),
});

const wsWireBatchSchema: z.ZodType<WsWireBatch> = z.object({
  type: z.literal("batch"),
  events: z.array(wsWireMessageSchema),
});

const wsWireFrameSchema: z.ZodType<WsWireFrame> = z.union([
  wsWireBatchSchema,
  wsWireMessageSchema,
]);

export function parseWsFrame(raw: string): WsWireFrame | null {
  try {
    const result = wsWireFrameSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

const subscribedFrameSchema = z.object({
  type: z.literal("subscribed"),
  channel: z.string(),
  cursor: z.number(),
  complete: z.boolean(),
  readCheckId: z.number().int().nonnegative().optional(),
  readGapAgeMs: z.number().int().nonnegative().optional(),
  serverBuild: z.string().optional(),
});

const guestIdentityChangedFrameSchema = z.object({
  type: z.literal("guest-identity-changed"),
});

export type WsGuestIdentityChangedFrame = z.infer<
  typeof guestIdentityChangedFrameSchema
>;

const serverRestartFrameSchema = z.object({
  type: z.literal("server-restart"),
  reason: z.string(),
});

export type WsServerRestartFrame = z.infer<typeof serverRestartFrameSchema>;

function normalizeEndpointEvent(message: WsWireMessage): WsWireMessage {
  return message.event === WS_ENDPOINT_EVENT_V2
    ? { ...message, event: "__event__" }
    : message;
}

/**
 * Browser-side frame parser: event/batch frames plus the subscribe ack, which
 * only a client that asked for replay (`replay: true`) ever receives. Server
 * consumers (connector, keyed-signal) keep using `parseWsFrame`.
 */
export function parseWsClientFrame(
  raw: string,
):
  | WsWireFrame
  | WsSubscribedFrame
  | WsSubscribeRefusedFrame
  | WsGuestIdentityChangedFrame
  | WsServerRestartFrame
  | null {
  if (raw.startsWith('{"type":"subscribed"')) {
    try {
      const result = subscribedFrameSchema.safeParse(JSON.parse(raw));
      return result.success ? result.data : null;
    } catch {
      return null;
    }
  }
  if (raw.startsWith('{"type":"subscribe-refused"')) {
    try {
      const result = subscribeRefusedFrameSchema.safeParse(JSON.parse(raw));
      return result.success ? result.data : null;
    } catch {
      return null;
    }
  }
  if (raw.startsWith('{"type":"guest-identity-changed"')) {
    try {
      const result = guestIdentityChangedFrameSchema.safeParse(JSON.parse(raw));
      return result.success ? result.data : null;
    } catch {
      return null;
    }
  }
  if (raw.startsWith('{"type":"server-restart"')) {
    try {
      const result = serverRestartFrameSchema.safeParse(JSON.parse(raw));
      return result.success ? result.data : null;
    } catch {
      return null;
    }
  }
  const frame = parseWsFrame(raw);
  if (!frame) {
    return null;
  }
  return "type" in frame
    ? { ...frame, events: frame.events.map(normalizeEndpointEvent) }
    : normalizeEndpointEvent(frame);
}

const rejectedFrameShape = z.object({
  type: z
    .enum([
      "subscribed",
      "subscribe-refused",
      "guest-identity-changed",
      "server-restart",
      "batch",
      "heartbeat",
      "other",
    ])
    .catch("other")
    .optional(),
  channel: z.string().optional().catch(undefined),
  event: z.string().optional().catch(undefined),
});

/** Describe a rejected browser frame without recording its channel or payload. */
export function describeRejectedWsClientFrame(raw: string): {
  reason: "invalid-json" | "invalid-shape";
  textLength: number;
  frameType?: string;
  hasChannel?: boolean;
  hasEvent?: boolean;
} {
  const textLength = raw.length;
  try {
    const shape = rejectedFrameShape.safeParse(JSON.parse(raw));
    if (!shape.success) {
      return { reason: "invalid-shape", textLength };
    }
    return {
      reason: "invalid-shape",
      textLength,
      frameType: shape.data.type,
      hasChannel: shape.data.channel !== undefined,
      hasEvent: shape.data.event !== undefined,
    };
  } catch {
    return { reason: "invalid-json", textLength };
  }
}

/**
 * Structured descriptor for an ENDPOINT channel subscription. The client sends
 * this instead of trusting a raw channel string: the server rebuilds the
 * canonical channel via buildWsChannel (so a client cannot spoof one) and hands
 * the typed urlPathParams/requestData straight to the route's resolveChannel —
 * no parsing structured data back out of a stringly-typed channel name.
 *
 * Generic over the endpoint so `urlPathParams` and `requestData` carry the exact
 * inferred types buildWsChannel and resolveChannel expect — the descriptor flows
 * straight into both with no casts. At the type-erased server boundary the
 * endpoint is `CreateApiEndpointAny`, where these resolve to their widest shapes.
 */
export interface WsChannelDescriptor<
  TEndpoint extends CreateApiEndpointAny = CreateApiEndpointAny,
> {
  readonly endpointPath: readonly string[];
  readonly method: Methods;
  readonly urlPathParams: 0 extends 1 & TEndpoint["types"]["UrlVariablesOutput"]
    ? Record<string, string>
    : TEndpoint["types"]["UrlVariablesOutput"];
  // Exactly the input buildWsChannel accepts — the endpoint's cache-key fields,
  // or the flat record at the type-erased boundary. Flows into buildWsChannel and
  // resolveChannel with no cast.
  readonly requestData: CacheKeyRequestInput<TEndpoint>;
}

const browserSubscribeSourceSchema = z.enum([
  "listener",
  "prewarm",
  "identity-grace",
]);

/**
 * Replays longer than this are answered with a read instead, for channels
 * whose data the client can read over HTTP. A stream's delta frames are tiny
 * and many: ~4,000 of them took 19 s on emulated cellular (200 ms RTT,
 * 1.45 Mbps), the thread read 2.3 s. 500 frames cost about as much as a read.
 */
export const REPLAY_READ_INSTEAD_ABOVE_EVENTS = 500;

/**
 * Client→server subscribe/unsubscribe messages.
 *
 * `descriptor` is present for endpoint (ws-*) channels — the server rebuilds and
 * authorizes from it. `user/` and `system/` channels carry only the string
 * (they are already identity-scoped, authorized by exact match).
 */
interface WsSubscribeMessage {
  readonly type: "subscribe";
  readonly channel: string;
  readonly locale: CountryLanguage;
  readonly descriptor?: WsChannelDescriptor;
  /**
   * The client understands replay: the server answers with a `subscribed`
   * ack (and replays missed events when `since` is set). Absent for older
   * clients and server-side sockets, which get the plain live stream.
   */
  readonly replay?: boolean;
  /** Last seq the client saw on this channel before its socket dropped. */
  readonly since?: number;
  /**
   * The client can read this channel's data over HTTP instead: answer
   * `complete: false` (it reads) when the replay would carry more events than
   * this. A long stream's thousands of small delta frames take far longer on a
   * slow link than one read of the result (19 s vs 2.3 s on emulated cellular).
   */
  readonly replayLimit?: number;
  /**
   * First subscribe only (`since` is absent): when the server read the data the
   * page shows (server clock, ms). Events after it are in neither that data nor
   * the live stream, so the hub answers `complete: false` and the page reads
   * again. With no such event the page keeps its data and sends no request.
   */
  readonly readAt?: number;
  /** The same for data the browser read itself: ms since that read started. */
  readonly readAgeMs?: number;
  readonly readCheckId?: number;
  /** This browser is checking a socket that still reports open after waking. */
  readonly resumeProbe?: true;
  /** Browser diagnostic hint only. */
  readonly browserSubscribeSource?: z.infer<
    typeof browserSubscribeSourceSchema
  >;
  /** The browser built this user channel from its rendered guest identity. */
  readonly refreshGuestIdentity?: true;
}

interface WsUnsubscribeMessage {
  readonly type: "unsubscribe";
  readonly channel: string;
}

/**
 * The page is closing and holds the answer running behind this channel (an
 * incognito chat's page channel). Sent from `pagehide`, just before the close.
 */
interface WsLeaveMessage {
  readonly type: "leave";
  readonly channel: string;
  /** The message still on its way, so a Stop finds its run. */
  readonly messageId?: string;
}

/**
 * All possible client→server message types.
 */
export type WsClientMessage =
  | WsSubscribeMessage
  | WsUnsubscribeMessage
  | WsLeaveMessage;

// A cache-key scalar (or array/null) as it arrives on the wire.
const cacheKeyValueSchema: z.ZodType<CacheKeyParamValue> = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
  z.array(z.union([z.string(), z.number(), z.boolean()])),
]);

export const wsChannelDescriptorSchema: z.ZodType<WsChannelDescriptor> =
  z.object({
    endpointPath: z.array(z.string()),
    method: z.enum(Methods),
    urlPathParams: z.record(z.string(), z.string()),
    requestData: z.record(z.string(), cacheKeyValueSchema),
  });

const clientMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("subscribe"),
    channel: z.string(),
    locale: z.enum(CountryLanguageValues),
    descriptor: wsChannelDescriptorSchema.optional(),
    replay: z.boolean().optional(),
    since: z.number().int().nonnegative().optional(),
    replayLimit: z.number().int().positive().optional(),
    readAt: z.number().int().nonnegative().optional(),
    readAgeMs: z.number().int().nonnegative().optional(),
    readCheckId: z.number().int().nonnegative().optional(),
    resumeProbe: z.literal(true).optional(),
    browserSubscribeSource: browserSubscribeSourceSchema.optional(),
    refreshGuestIdentity: z.literal(true).optional(),
  }),
  z.object({
    type: z.literal("unsubscribe"),
    channel: z.string(),
  }),
  z.object({
    type: z.literal("leave"),
    channel: z.string(),
    messageId: z.uuid().optional(),
  }),
]);

/** Any JSON value a client frame can decode to. */
type WsFrameJson =
  | string
  | number
  | boolean
  | null
  | WsFrameJson[]
  | { [key: string]: WsFrameJson };

/**
 * Parse and validate a raw client→server message string. Returns null on
 * malformed JSON or an unrecognised shape — the server skips it silently. This is
 * the trust boundary for inbound frames: the descriptor (used to rebuild +
 * authorize endpoint channels) is structurally validated here, not cast.
 */
export function parseWsClientMessage(
  raw: string,
  onInvalidKeys?: (
    keys: readonly string[],
    stage: "json" | "schema" | "unsafe-key",
  ) => void,
): WsClientMessage | null {
  try {
    // JSON.parse keeps `{"__proto__": ...}` as an own key; the record schemas
    // below would assign it onto their output and swap its prototype. The
    // HTTP body parser drops and refuses such keys; frames do the same.
    let unsafeKey = false;
    const result = clientMessageSchema.safeParse(
      JSON.parse(raw, (key: string, value: WsFrameJson) => {
        if (key === "__proto__") {
          unsafeKey = true;
          return undefined;
        }
        return value;
      }),
    );
    if (unsafeKey) {
      onInvalidKeys?.(["__proto__"], "unsafe-key");
      return null;
    }
    if (result.success) {
      return result.data;
    }
    onInvalidKeys?.(
      result.error.issues
        .slice(0, 20)
        .map((issue) => (issue.path.length ? issue.path.join(".") : "frame")),
      "schema",
    );
  } catch {
    onInvalidKeys?.(["frame"], "json");
  }
  return null;
}

// ============================================================================
// SERVER-SIDE TYPES
// ============================================================================

/**
 * Data attached to each WebSocket connection (Bun's ws.data).
 */
export interface WsConnectionData {
  user: JwtPayloadType;
  /** Set of channels this connection is subscribed to */
  channels: Set<string>;
  /** Connection timestamp */
  connectedAt: number;
  /** Browser-generated id used only to correlate client and server logs. */
  requestId?: string;
  /**
   * Last time the client proved it was alive: a message or a pong to the
   * server's keepalive ping. The close log reports the silence before a drop,
   * which separates "client stopped answering pings" from a cut mid-traffic.
   */
  lastInboundAt: number;
  lastInboundFrame?: WsClientMessage["type"] | "ping" | "pong" | "malformed";
  /** Pongs received on this socket (0 = no ping was ever answered). */
  pongCount: number;
  pingCount?: number;
  queuedPingCount?: number;
  droppedPingCount?: number;
  lastPingAt?: number;
  lastPingBackpressured?: boolean;
  lastPingWrite?: "sent" | "queued" | "dropped";
  lastPongAt?: number;
  /** Set when this process asks Bun to close an idle socket. */
  heartbeatCloseRequestedAt?: number;
  /**
   * Set only for reverse-ws connector sockets (local → cloud outbound WS).
   * Identifies which remoteConnections row opened this socket so the server
   * can forcibly close it on disconnect without waiting for the client side.
   */
  connectorInstanceId?: string;
  /**
   * Connector sockets only: the connector's own user id on the peer, sent in
   * the handshake. Names which remote_connections row this socket serves
   * (remote_user_id). Absent on connectors that predate the parameter.
   */
  connectorPeerUserId?: string;
  /** Connector sockets only: this socket's remote_peer_sockets row id. */
  connectorPresenceId?: string;
  /**
   * The process's own loopback subscription to its hub (KeyedRemoteSignal).
   * Kept through a deploy drain: its waiter runs in this process and cannot
   * move to the peer node. Set only for loopback upgrades without an Origin.
   */
  selfHub?: boolean;
  /**
   * Client announced (`rf=1`) that it understands the `server-restart` control
   * frame. Older cached builds would log a parse error for it, so it is only
   * ever sent to opted-in sockets.
   */
  restartFrame?: boolean;
  /** Page announced that it understands `subscribe-refused`. */
  subscribeRefusalFrame?: boolean;
  /** Browser understands the opted-in text heartbeat. */
  browserHeartbeat?: boolean;
  lastBrowserHeartbeatWriteAt?: number;
  lastBrowserHeartbeatWrite?: "sent" | "queued" | "dropped";
  /** User-Agent of the upgrade request (deploy-drain diagnostics only). */
  userAgent?: string;
  /**
   * Channels whose subscribe ack is still being prepared (replay read in
   * flight). Live events for such a channel are held here and flushed after
   * the replayed events, so the socket sees one gap-free, ordered sequence.
   */
  replayQueues?: Map<string, WsStoredMessage[]>;
}

// ============================================================================
// CLIENT-SIDE TYPES
// ============================================================================

/**
 * Generic event handler callback. Receives the wire `data` for an event.
 * Consumers (e.g. useEndpointSubscription) narrow `T` to the endpoint's
 * computed `types.EventPayloads[eventName]`.
 */
export type EventHandler<T> = (data: T) => void;
