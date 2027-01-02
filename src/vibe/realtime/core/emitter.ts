/**
 * Unified WS Event Emitter
 *
 * Single source of truth for all event broadcasting — local and remote:
 *   - Local delivery:   the WS proxy's socket registry (in-process when the
 *     proxy shares this process, else a loopback POST to /ws/broadcast)
 *   - Reverse-WS peers: published on the remote-event channel (peers subscribe)
 *   - Direct-http peers: relayed to each peer's remote-event-bridge
 *
 * The proxy owns the live sockets. When it runs in this same process it
 * registers its broadcast fns (see local-broadcast.ts) and we deliver directly;
 * otherwise (Next.js / proxy in separate processes) we POST to the proxy's
 * internal /ws/broadcast endpoint, which calls broadcastLocal() where the
 * sockets live.
 */

import "server-only";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { coreEnv } from "../../core/env";
import { trackBackgroundWork } from "../../core/utils/background-work";
import type { WidgetData } from "../../core/utils/json";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import { serverSystemEnv } from "../../platforms/web/env";
import type {
  CacheKeyParams,
  CacheKeyParamValue,
  CacheKeyRequestData,
  CacheKeyRequestInput,
} from "../../unified-ui/hooks/query-key-builder";
import { buildUserWsChannel, buildWsChannel } from "./channel";
import { hasEventObservers, notifyEventObservers } from "./event-observers";
import { classifyHubWsFailure } from "./hub-ws-failure";
import { getLocalBroadcast, isLocalBroadcastPending } from "./local-broadcast";
import type { ResolvedRelayContext } from "./relay-context";
import type { RemoteEventRelayPayload } from "./relay-hook";
import { hasRemoteRelay, pushRemote } from "./relay-hook";
import {
  type AnyEndpointEventEnvelope,
  type EmitChannelKind,
  type EmitDataRuntime,
  type EmitResult,
  type EndpointEmitter,
  readEndpointEvents,
} from "./structured-events";
import { WS_ENDPOINT_EVENT_V2, type WsWireMessage } from "./types";

// ─── Internal broadcast URL ───────────────────────────────────────────────────

function getBroadcastUrl(): string {
  const appUrl = coreEnv.NEXT_PUBLIC_APP_URL;
  try {
    const parsed = new URL(appUrl);
    const mainPort = parsed.port ? parseInt(parsed.port, 10) : 3000;
    const wsPort = serverSystemEnv.VIBE_DISABLE_PROXY
      ? mainPort + 1000
      : mainPort;
    return `http://127.0.0.1:${wsPort}/ws/broadcast`;
  } catch {
    return "http://127.0.0.1:3000/ws/broadcast";
  }
}

let shuttingDown = false;

/**
 * Latched once the loopback POST to the WS proxy fails AND we are past the
 * startup grace period. During startup the proxy may not be up yet (Next.js
 * spawns before the Bun proxy); we allow retries for the first 30 s so a
 * transient ECONNREFUSED at boot doesn't permanently kill broadcasting.
 * Reset to false on any successful POST so a proxy restart also recovers.
 */
let broadcastSinkUnreachable = false;
const BROADCAST_GRACE_MS = 30_000;
const broadcastStartTime = Date.now();

/** Maximum events coalesced into a single loopback /ws/broadcast batch POST. */
const MAX_COALESCED_BROADCAST_EVENTS = 64;

interface QueuedBroadcast {
  readonly msg: Omit<WsWireMessage, "seq">;
  readonly user: JwtPayloadType | undefined;
  readonly logger: EndpointLogger;
  readonly onPublished?: () => void;
}

/** Ordered loopback broadcast queue — drains into batched POSTs under bursts. */
const pendingBroadcasts: QueuedBroadcast[] = [];
let broadcastFlushing = false;

async function flushPendingBroadcasts(): Promise<void> {
  const url = getBroadcastUrl();
  try {
    while (pendingBroadcasts.length > 0 && !broadcastSinkUnreachable) {
      const batch = pendingBroadcasts.splice(0, MAX_COALESCED_BROADCAST_EVENTS);
      const first = batch[0];
      if (!first) {
        continue;
      }
      const body =
        batch.length === 1
          ? JSON.stringify({ ...first.msg, user: first.user })
          : JSON.stringify({
              type: "batch",
              events: batch.map((item) => item.msg),
            });
      try {
        // Cross-process fallback: the WS proxy runs in a SEPARATE process (see the
        // in-process fast path above). This loopback POST is the IPC to that proxy's
        // /ws/broadcast sink — an internal transport primitive, not an endpoint call.
        //
        // Events are drained sequentially so the proxy receives them in strict emit
        // order. Any events queued while a POST is in flight coalesce into one
        // `{ type: "batch", events }` POST so streaming bursts (prod 5UNrcYvCAyAOhAvx:
        // 997 individual posts in 5s) let Redis auto-pipelining flush whole batches
        // instead of hammering the proxy with one HTTP request per token delta.
        // oxlint-disable-next-line restricted/no-raw-fetch -- internal WS-proxy IPC (separate process)
        const response = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body,
        });
        if (response.ok) {
          for (const item of batch) {
            item.onPublished?.();
          }
        }
        // Successful POST: proxy is alive — clear any stale latch so future emits
        // go through (handles proxy restart recovery).
        broadcastSinkUnreachable = false;
      } catch (err) {
        if (shuttingDown) {
          pendingBroadcasts.length = 0;
          return;
        }
        // Only latch after the startup grace period. During the first 30 s the Bun
        // proxy may not be up yet (Next.js spawns before it), so transient
        // ECONNREFUSED failures are expected and should not permanently disable WS.
        if (Date.now() - broadcastStartTime < BROADCAST_GRACE_MS) {
          continue;
        }
        broadcastSinkUnreachable = true;
        pendingBroadcasts.length = 0;
        const cause =
          err instanceof Error && err.cause instanceof Error
            ? err.cause
            : err instanceof Error
              ? err
              : undefined;
        const causeMessage = cause ? cause.message : "";
        const causeCode =
          cause && "code" in cause && typeof cause.code === "string"
            ? cause.code
            : "";
        first.logger.error(
          `[WS Emitter] No broadcast sink at ${url} — in-process observers only ` +
            `(${err instanceof Error ? err.message : String(err)})`,
          {
            failureKind: classifyHubWsFailure(`${causeCode} ${causeMessage}`),
            broadcastSinkEvidence: {
              processUptimeMs: Math.round(process.uptime() * 1000),
            },
            proxyDisabled: serverSystemEnv.VIBE_DISABLE_PROXY,
          },
        );
        return;
      }
    }
  } finally {
    broadcastFlushing = false;
    if (pendingBroadcasts.length > 0 && !broadcastSinkUnreachable) {
      broadcastFlushing = true;
      trackBackgroundWork(flushPendingBroadcasts());
    }
  }
}

// ─── Low-level broadcast primitives ───────────────────────────────────────────

/**
 * Deliver a single WS event. Only the connection matching the user's identity
 * receives the event. In-process when the proxy shares this process; otherwise a
 * fire-and-forget loopback POST to the proxy (coalescing queued bursts into
 * ordered batch POSTs).
 */
export function publishWsEvent<T extends AnyEndpointEventEnvelope>(
  msg: Omit<WsWireMessage<T>, "seq">,
  logger: EndpointLogger,
  user?: JwtPayloadType,
  onPublished?: () => void,
): void {
  const local = getLocalBroadcast();
  if (local) {
    local.broadcastToAll(msg.channel, msg.event, msg.data);
    onPublished?.();
    return;
  }
  // No proxy in this process AND none reachable over loopback — a standalone CLI
  // install has no WS server at all. Give up after the first connection failure
  // instead of paying a failed fetch (and logging a warning) on every emit.
  // A starting server has no sink yet either: its own proxy is not listening.
  if (broadcastSinkUnreachable || isLocalBroadcastPending()) {
    return;
  }
  pendingBroadcasts.push({ msg, user, logger, onPublished });
  if (!broadcastFlushing) {
    broadcastFlushing = true;
    // Tracked: a one-shot `vibe <command>` drains it before exit, so its
    // loopback POST reaches the proxy (the user's open tabs) instead of
    // being dropped with the process.
    trackBackgroundWork(flushPendingBroadcasts());
  }
}

/**
 * The channel an emitter is bound to. Supplied ONCE at creation so one emitter
 * emits many events on a single, stable channel — never rebuilt per emit.
 *
 *   urlPathParams — the endpoint's full UrlVariablesOutput (channel routing key).
 *   requestData   — the endpoint's includeInCacheKey request fields (scope
 *                   disambiguation). Together they ARE the channel key, identical
 *                   to the React Query cache key the client subscribes on.
 *   kindOverride  — ONLY for `scope:"resolved"` endpoints, where owner-vs-public
 *                   is decided per resource row at runtime: the repository (which
 *                   holds the resource) passes the resolved kind here. For
 *                   `scope:"user"`/`"resource"` the kind comes from the definition
 *                   and this is ignored.
 */
/**
 * True when an endpoint declares NO url path params (UrlVariablesOutput is
 * `never` or an empty record) — `urlPathParams` then carries nothing and is
 * omittable from the binding.
 */
type HasNoUrlParams<TEndpoint extends CreateApiEndpointAny> = [
  TEndpoint["types"]["UrlVariablesOutput"],
] extends [never]
  ? true
  : [keyof TEndpoint["types"]["UrlVariablesOutput"]] extends [never]
    ? true
    : false;

/** The url-routing value of a binding when the endpoint HAS url params. */
type ChannelUrlParams<TEndpoint extends CreateApiEndpointAny> =
  TEndpoint["types"]["UrlVariablesOutput"];

/**
 * True when an endpoint declares NO includeInCacheKey request fields.
 * `CacheKeyRequestData` resolves to `undefined` exactly in that case (it's the
 * filtered map of cache-key fields), so we test it — NOT CacheKeyRequestInput,
 * whose concrete branch is a CacheKeyParams subtype and would match either way.
 */
type HasNoCacheKey<TEndpoint extends CreateApiEndpointAny> = [
  CacheKeyRequestData<TEndpoint>,
] extends [undefined]
  ? true
  : false;

/**
 * The cache-key value of a binding when the endpoint HAS cache-key fields. Each
 * declared field is kept (so a typo'd field name still errors) but made optional
 * — `buildWsChannel` keys on whichever are present, so a folder's *main* list
 * (no subFolderId/threadIds) keys exactly as the client that subscribed without
 * them. The value widens only as far as a CacheKeyParamValue, keeping the record
 * a CacheKeyParams subtype.
 */
type ChannelRequestData<TEndpoint extends CreateApiEndpointAny> = {
  readonly [K in keyof CacheKeyRequestInput<TEndpoint>]?: Extract<
    CacheKeyRequestInput<TEndpoint>[K],
    CacheKeyParamValue
  >;
};

/**
 * The channel an emitter is bound to. Supplied ONCE at creation so one emitter
 * emits many events on a single, stable channel — never rebuilt per emit.
 *
 *   urlPathParams — the endpoint's UrlVariablesOutput (channel routing key).
 *                   Present and REQUIRED only when the endpoint has url params;
 *                   the key is ABSENT entirely when it has none.
 *   requestData   — the endpoint's includeInCacheKey request fields. The key is
 *                   ABSENT when the endpoint declares none, and REQUIRED when it
 *                   does — you must pass the cache-key values that scope this
 *                   channel (each field's own value; a field not part of this
 *                   channel's key is the field's empty/absent value). Together
 *                   urlPathParams + requestData ARE the channel key — identical to
 *                   the React Query cache key the client subscribes on.
 *   kindOverride  — ONLY for `scope:"resolved"` endpoints, where owner-vs-public
 *                   is decided per resource row at runtime: the repository (which
 *                   holds the resource) passes the resolved kind here. For
 *                   `scope:"user"`/`"resource"` the kind comes from the definition.
 *
 * An endpoint with neither url params nor cache-key fields (e.g. a plain
 * `scope:"user"` list) has an empty binding — the whole `channel` argument is
 * then OPTIONAL and omitted entirely (see ChannelArgs), never passed as `{}`.
 */
/**
 * Emitter options carried ON the binding (so there is a single trailing argument,
 * conditionally optional). Independent of the endpoint's channel shape.
 */
interface EmitterOptions {
  /** Observe completion of an unbatched local publication. */
  readonly observePublish?: (
    event: string,
    envelope: AnyEndpointEventEnvelope,
  ) => (() => void) | undefined;
  /** When provided, local delivery goes through the batcher instead of direct publish. */
  readonly batcher?: {
    emit: (channel: string, event: string, data: WsWireMessage["data"]) => void;
  };
  /** Set false to suppress remote relay (e.g. connector replaying a peer stream). Default true. */
  readonly fanOut?: boolean;
  /**
   * Point-to-point remote relay: deliver ONLY over the connection to this
   * instance (see RemoteEventRelayPayload.targetInstanceId).
   */
  readonly targetInstanceId?: string;
  /**
   * Pre-resolved relay context (originInstanceId + active connections).
   * When set, every remoteEvent emit on this emitter skips both per-event DB
   * queries. Resolve once per session via resolveRemoteEventContext().
   */
  readonly resolvedRelayContext?: ResolvedRelayContext;
  /**
   * Rewrites `responseData` for local delivery (subscribers and in-process
   * observers). A shared channel reaches every reader of a resource, so a
   * repository strips fields meant for one reader here. The cross-instance
   * relay keeps the full envelope: it goes only to the emitting user's own
   * connected instances, whose read paths apply their own visibility rules.
   */
  readonly redactLocalResponse?: (responseData: WidgetData) => WidgetData;
  /** Optional merge patch sent only to the emitter's own user channel. */
  readonly privateLocalResponse?: {
    eventName: string;
    project: (responseData: WidgetData) => WidgetData;
  };
}

export type ChannelBinding<TEndpoint extends CreateApiEndpointAny> =
  (HasNoUrlParams<TEndpoint> extends true
    ? HasNoCacheKey<TEndpoint> extends true
      ? { readonly kindOverride?: EmitChannelKind }
      : {
          readonly requestData: ChannelRequestData<TEndpoint>;
          readonly kindOverride?: EmitChannelKind;
        }
    : HasNoCacheKey<TEndpoint> extends true
      ? {
          readonly urlPathParams: ChannelUrlParams<TEndpoint>;
          readonly kindOverride?: EmitChannelKind;
        }
      : {
          readonly urlPathParams: ChannelUrlParams<TEndpoint>;
          readonly requestData: ChannelRequestData<TEndpoint>;
          readonly kindOverride?: EmitChannelKind;
        }) &
    EmitterOptions;

/**
 * The single trailing argument of `createEndpointEmitter`, conditional on the
 * endpoint:
 *   - endpoint with NO url params AND NO cache-key fields → the binding has no
 *     REQUIRED member (only optional kindOverride / batcher / fanOut), so the
 *     whole `channel` argument is OPTIONAL — omit it entirely, never pass `{}`.
 *   - otherwise → `channel` is REQUIRED and must carry the endpoint's url params /
 *     cache-key fields (the channel key).
 * A rest tuple so the single channel param flips optional/required; emitter
 * options (batcher/fanOut) ride on the same object, so there is never a separate
 * arg forcing an empty channel slot.
 */
export type ChannelArgs<TEndpoint extends CreateApiEndpointAny> =
  HasNoUrlParams<TEndpoint> extends true
    ? HasNoCacheKey<TEndpoint> extends true
      ? [channel?: ChannelBinding<TEndpoint>]
      : [channel: ChannelBinding<TEndpoint>]
    : [channel: ChannelBinding<TEndpoint>];

/**
 * The two channel-key fields a binding can carry. Every concrete ChannelBinding
 * is assignable to this (its fields, when present, are exactly these shapes), so
 * the emitter body reads the binding through it without a cast — `urlPathParams`
 * and `requestData` are each present only when the endpoint declares them.
 */
export interface ChannelKeyView {
  readonly urlPathParams?: Record<string, string>;
  readonly requestData?: CacheKeyParams;
  readonly kindOverride?: EmitChannelKind;
}

/**
 * Create a typed emit function bound to one endpoint channel.
 *
 * The channel is built ONCE here from `channel.urlPathParams` (routing) + the
 * includeInCacheKey fields in `channel.requestData` (scope) — the same key the
 * React Query cache uses, so server and client always match. The returned emitter
 * fires many events on that one channel; each emit carries ONLY the event's
 * declared payload (responseData/requestData/urlPathParams/payload).
 *
 * The delivery channel-kind comes from the definition's `channel.scope`
 * (user→own user/{id}, resource→shared ws-channel). `scope:"resolved"` endpoints
 * pass `channel.kindOverride` (the repository already holds the resource — no DB
 * re-read at emit time).
 *
 * Each emit delivers on all three paths simultaneously:
 *   1. Local WS (in-process or loopback to the proxy)
 *   2. Reverse-WS peers (the remote-event channel; peers subscribe)
 *   3. Direct-HTTP peers (relayed to each peer's remote-event-bridge)
 */
export function createEndpointEmitter<TEndpoint extends CreateApiEndpointAny>(
  endpoint: TEndpoint,
  logger: EndpointLogger,
  user: JwtPayloadType,
  ...rest: ChannelArgs<TEndpoint>
): EndpointEmitter<TEndpoint>;
export function createEndpointEmitter(
  endpoint: CreateApiEndpointAny,
  logger: EndpointLogger,
  user: JwtPayloadType,
  channel?: ChannelKeyView & EmitterOptions,
): (eventName: string, data?: EmitDataRuntime) => EmitResult {
  const options: EmitterOptions = channel ?? {};
  const userId = user.isPublic ? user.leadId : user.id;
  // Endpoint declarations stay fixed for a bound emitter. Parse once before
  // streaming deltas rather than rebuilding the declaration map per chunk.
  const relayDeclarations =
    !user.isPublic && options.fanOut !== false
      ? readEndpointEvents(endpoint)
      : undefined;

  // ── Channel resolved ONCE from the binding ──────────────────────────────────
  // The call site already type-checked the binding against the concrete endpoint
  // (correct field names, correct kinds). Inside the body the endpoint is erased,
  // so we read the binding's two channel-key fields through their honest erased
  // shape — both are optional flat records buildWsChannel consumes (it keys on
  // present url params + present cache fields). The binding is a per-endpoint
  // conditional and may be omitted entirely (no-key endpoint), so default it.
  const erasedEndpoint: CreateApiEndpointAny = endpoint;
  const erasedBinding: ChannelKeyView = channel ?? {};
  const boundUrlParams: Record<string, string> =
    erasedBinding.urlPathParams ?? {};
  // urlPathParams + the includeInCacheKey requestData ARE the channel key — the
  // same key the client subscribes on. buildWsChannel keys on whichever cache
  // fields are present, so it matches a client that subscribed without them.
  const pathChannel = buildWsChannel(
    erasedEndpoint,
    boundUrlParams,
    erasedBinding.requestData,
    logger,
  );
  // kind "user"     → the owner's user-scoped channel for THIS endpoint instance
  //                   (user/{id}/ + the same canonical key — unique per endpoint
  //                   + params + user, so delivery never reaches a socket that
  //                   subscribed to a different endpoint).
  // kind "resource" → the shared ws-channel (path + params + requestData).
  // For scope:"resolved" the repository passes the resolved kind via kindOverride;
  // otherwise the definition's static scope decides.
  const kind = resolveEmitKind(endpoint, erasedBinding.kindOverride);
  const privateResponse =
    kind === "resource" ? options.privateLocalResponse : undefined;
  const userChannel =
    kind === "user" || privateResponse
      ? buildUserWsChannel(
          erasedEndpoint,
          userId,
          boundUrlParams,
          erasedBinding.requestData,
          logger,
        )
      : pathChannel;
  const deliveryChannel = kind === "resource" ? pathChannel : userChannel;

  // `data` is omitted for a side-effect event that declares no request/response
  // fields (e.g. `favorite-deleted`, whose only payload is the channel's
  // urlPathParams). Those callers invoke the emitter as `emit("event-name")`, so
  // the runtime arg is genuinely absent — read every field through optional access.
  return (eventName: string, data?: EmitDataRuntime): EmitResult => {
    const envelope: AnyEndpointEventEnvelope = {
      // Keep the event name inside the Redis slow log's truncated argument.
      eventName,
      endpointPath: endpoint.path,
      endpointMethod: endpoint.method,
      responseData: data?.responseData,
      requestData: data?.requestData,
      // Per-emit urlPathParams (an event may DELIVER url fields as payload) fall
      // back to the channel binding's params, which always carry the routing key.
      urlPathParams: data?.urlPathParams ?? boundUrlParams,
      payload: data?.payload,
      channel: pathChannel,
    };

    const localEnvelope: AnyEndpointEventEnvelope = options.redactLocalResponse
      ? {
          ...envelope,
          responseData: options.redactLocalResponse(envelope.responseData),
        }
      : envelope;

    // Presence gate — skip local delivery when we can SEE nobody can need it:
    // no local subscriber, no replay buffer (no client mid-reconnect) and no
    // other node on the bus. Only possible when the proxy runs in-process;
    // across the loopback POST it is unknowable, so we always attempt delivery.
    const local = getLocalBroadcast();
    const knownEmpty = local !== null && !local.isChannelLive(deliveryChannel);

    // Passive in-process taps (e.g. the CLI live renderer) see EVERY event, and
    // see it before delivery is decided. Deliberately above the presence gate
    // and outside both delivery branches: an observer is not a WS subscriber, so
    // "no sockets on this channel" and "batched delivery" must not hide events
    // from it. Observing never changes where an event is actually delivered.
    notifyEventObservers(localEnvelope);

    const event =
      data?.clientEventVersion === 2 ? WS_ENDPOINT_EVENT_V2 : "__event__";
    let delivered = false;
    if (!knownEmpty) {
      if (options.batcher) {
        options.batcher.emit(deliveryChannel, event, localEnvelope);
      } else {
        publishWsEvent(
          {
            channel: deliveryChannel,
            event,
            data: localEnvelope,
          },
          logger,
          user,
          options.observePublish?.(eventName, localEnvelope),
        );
      }
      delivered = true;
    }

    const privateLive = !local || local.isChannelLive(userChannel);
    if (privateResponse && (privateLive || hasEventObservers())) {
      const responseData = privateResponse.project(envelope.responseData);
      if (responseData !== undefined) {
        const privateEnvelope: AnyEndpointEventEnvelope = {
          ...envelope,
          eventName: privateResponse.eventName,
          responseData,
          channel: userChannel,
        };
        // The command line of the person who runs this draws from it too.
        notifyEventObservers(privateEnvelope);
        if (!privateLive) {
          // Nobody listens on the channel.
        } else if (options.batcher) {
          options.batcher.emit(userChannel, event, privateEnvelope);
        } else {
          publishWsEvent(
            { channel: userChannel, event, data: privateEnvelope },
            logger,
            user,
          );
        }
        delivered ||= privateLive;
      }
    }

    // 2. Cross-instance relay — ONLY remoteEvents cross the wire.
    const eventDecl = relayDeclarations?.[eventName];
    let relayed = false;
    if (!user.isPublic && eventDecl?.remoteEvent === true) {
      const remoteEvent: RemoteEventRelayPayload = {
        userId: user.id,
        logger,
        syncDomain: eventDecl.syncDomain,
        envelope,
        targetInstanceId: options.targetInstanceId,
        resolvedRelayContext: options.resolvedRelayContext,
      };
      // Registration hook, not an import: the bridge needs a database, which a
      // CLI/MCP install does not have. `relayed` reports whether a bridge was
      // actually there to take it, so a caller can still tell a dropped emit
      // from a fanned-out one.
      pushRemote(remoteEvent);
      relayed = hasRemoteRelay();
    }

    return {
      delivered,
      relayed,
      dropped: !delivered && !relayed,
    } satisfies EmitResult;
  };
}

/**
 * Resolve the ChannelKind for an emitter. Precedence:
 *   1. the binding's `kindOverride` — supplied by a `scope:"resolved"`
 *      repository that already holds the resource and knows owner-vs-public.
 *   2. else the definition's static `channel.scope`: "resource" → shared channel,
 *      "user" → the owner's own channel.
 *
 * A `scope:"resolved"` endpoint that omits `kindOverride` falls back to "user" —
 * the safe, owner-private channel — so a missing decision never leaks to a shared
 * channel, and the omission surfaces in review/tests rather than as a leak.
 */
function resolveEmitKind(
  endpoint: CreateApiEndpointAny,
  kindOverride: EmitChannelKind | undefined,
): EmitChannelKind {
  if (kindOverride) {
    return kindOverride;
  }
  return endpoint.channel?.scope === "resource" ? "resource" : "user";
}
