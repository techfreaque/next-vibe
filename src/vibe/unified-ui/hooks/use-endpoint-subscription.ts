"use client";

/**
 * useEndpointSubscription
 *
 * Subscribes to all declared events on the endpoint's WS channel.
 * Handles two wire protocols:
 *   - `__event__` envelope (framework-emitted via props.emitEvent / createEndpointEmitter)
 *   - Per-event-name messages (legacy stream protocol)
 *
 * For each event received:
 *  1. Looks up endpoint.events[eventName]
 *  2. Evaluates declaration.shouldApplyOperation?.(ctx) — false skips step 3
 *  3. If declaration has fields: applies operation to GET response cache
 *  4. Calls declaration.onEvent?.({ responseData, requestData, urlPathParams, queryClient, logger })
 *     where partial is the typed event payload from types.EventPayloads
 *
 * Subscribes to TWO channels for the SAME endpoint instance:
 *  - the shared path channel (kind:"resource" emits)
 *  - the user-scoped channel `user/{uid}/{pathChannel}` (kind:"user" emits)
 * Both carry only THIS endpoint instance's events — no cross-endpoint filtering.
 *
 * After a socket drop the client replays the missed events (see
 * realtime/client.ts). When the gap is older than the server's replay buffer,
 * the owner of the cache key refetches the endpoint's data instead.
 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { z } from "zod";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { WidgetData } from "../../core/utils/json";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import {
  onChannelResync,
  subscribeToChannel,
} from "../../realtime/client/client";
import {
  buildUserWsChannel,
  buildWsChannel,
} from "../../realtime/core/channel";
import { buildEventFieldSchema } from "../../realtime/core/event-field-schema";
import type { AnyEndpointEventEnvelope } from "../../realtime/core/structured-events";
import { eventDeclarationHasFields } from "../../realtime/core/structured-events";
import type { WsChannelDescriptor } from "../../realtime/core/types";
import {
  appendDeltaToCache,
  applyPartialToCache,
  removeFromCache,
} from "./cache-merger";
import {
  type CacheWriteUpdater,
  enqueueCacheWrite,
  flushCacheWrites,
} from "./coalesced-cache-writes";
import { toCacheKeyParams } from "./query-key-builder";
import { queryClient } from "./store";

/**
 * Active handler registrations per cache key, in mount order. Multiple
 * subscription instances for the SAME endpoint + params (e.g. the messages
 * widget and the IncognitoStreamKeeper deliberately overlapping so thread
 * navigation never has an unsubscribed gap) would otherwise each apply every
 * event to the shared cache — duplicating appended deltas and re-running
 * onEvent side effects. Only the FIRST registrant (the owner) applies events;
 * when it unmounts the next one takes over seamlessly. The wire subscription
 * itself is ref-counted in realtime/client.ts, so overlapping instances never
 * drop the channel.
 */
const eventApplierRegistry = new Map<string, symbol[]>();

function registerEventApplier(cacheKey: string, token: symbol): void {
  const tokens = eventApplierRegistry.get(cacheKey) ?? [];
  tokens.push(token);
  eventApplierRegistry.set(cacheKey, tokens);
}

function unregisterEventApplier(cacheKey: string, token: symbol): void {
  const tokens = eventApplierRegistry.get(cacheKey);
  if (!tokens) {
    return;
  }
  const idx = tokens.indexOf(token);
  if (idx !== -1) {
    tokens.splice(idx, 1);
  }
  if (tokens.length === 0) {
    eventApplierRegistry.delete(cacheKey);
  }
}

function isEventApplierOwner(cacheKey: string, token: symbol): boolean {
  return eventApplierRegistry.get(cacheKey)?.[0] === token;
}

export function useEndpointSubscription(
  endpoint: CreateApiEndpointAny | null,
  enabled: boolean,
  urlPathParams: { readonly [K in string]: string } | undefined,
  requestData: Record<string, WidgetData> | undefined,
  logger: EndpointLogger,
  cacheKey: string | undefined,
  user: JwtPayloadType | undefined,
  locale: CountryLanguage,
): void {
  // Use a ref so onEvent always reads the latest requestData without causing
  // re-subscription on every render (requestData object identity may change).
  // Refs are synced in a layout effect, which runs before the subscription
  // effect below, so the subscription always sees the committed values.
  const requestDataRef = useRef<Record<string, WidgetData>>(requestData ?? {});

  // Serialize urlPathParams to a stable string so a new object with the same
  // values does not trigger re-subscription (common when callers pass inline literals).
  const urlPathParamsKey = urlPathParams
    ? JSON.stringify(
        Object.fromEntries(Object.entries(urlPathParams).toSorted()),
      )
    : undefined;

  // Hold the params object whose identity only changes when its values change
  // ("adjust state when a prop changes"), so the effect can depend on it directly.
  const [stableUrlPathParams, setStableUrlPathParams] = useState({
    key: urlPathParamsKey,
    params: urlPathParams,
  });
  if (stableUrlPathParams.key !== urlPathParamsKey) {
    setStableUrlPathParams({ key: urlPathParamsKey, params: urlPathParams });
  }
  const resolvedUrlPathParams = stableUrlPathParams.params;

  // Refs so onEvent reads the latest user/locale without re-subscribing.
  const userRef = useRef(user);
  const localeRef = useRef(locale);
  useLayoutEffect(() => {
    requestDataRef.current = requestData ?? {};
    userRef.current = user;
    localeRef.current = locale;
  });

  // Stable user id key - avoid re-subscribing when the user object is recreated.
  const userId = user ? (user.isPublic ? user.leadId : user.id) : undefined;
  const isGuest = user?.isPublic === true;

  useEffect(() => {
    if (!enabled || !endpoint?.events) {
      return;
    }

    // Exactly-once application per cache key across overlapping subscription
    // instances (see eventApplierRegistry above).
    const applierToken = Symbol("endpoint-subscription");
    if (cacheKey !== undefined) {
      registerEventApplier(cacheKey, applierToken);
    }

    const resolvedParams = resolvedUrlPathParams ?? {};
    const pathChannel = buildWsChannel(
      endpoint,
      resolvedParams,
      // requestData is typed as Record<string, WidgetData> in this generic hook;
      // CacheKeyRequestData<CreateApiEndpointAny> resolves to undefined but the
      // runtime value is always a plain object — cast is safe.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      requestDataRef.current as any,
      logger,
    );
    const userChannel = userId
      ? buildUserWsChannel(
          endpoint,
          userId,
          resolvedParams,
          // Same erased-boundary cast as the path channel above.
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          requestDataRef.current as any,
          logger,
        )
      : undefined;

    // Structured descriptor for the endpoint (path) channel. The server rebuilds
    // and authorizes the channel from this — never from the channel string — and
    // hands urlPathParams/requestData straight to the route's resolveChannel.
    const descriptor: WsChannelDescriptor = {
      endpointPath: endpoint.path,
      method: endpoint.method,
      urlPathParams: resolvedParams,
      requestData: toCacheKeyParams(requestDataRef.current),
    };
    const responseSchemas = new Map<string, z.ZodType<WidgetData>>();

    /**
     * Dispatch a received event to cache-merger + onEvent. Every event arrives as
     * a single `__event__` envelope (the only wire shape the emitter produces),
     * which carries the emitter's own responseData/requestData/urlPathParams.
     */
    function handleEvent(envelope: AnyEndpointEventEnvelope): void {
      const eventName = envelope.eventName;
      const declaration = endpoint?.events?.[eventName];
      if (!declaration) {
        logger.warn(
          `useEndpointSubscription: unknown event "${eventName}" on ${endpoint?.path.join("/")}`,
        );
        return;
      }

      // Exactly-once across overlapping subscription instances: when several
      // instances share this cacheKey (widget + IncognitoStreamKeeper), only
      // the registry owner applies the event — otherwise every delta would
      // append twice and every onEvent side effect would run twice.
      if (
        cacheKey !== undefined &&
        !isEventApplierOwner(cacheKey, applierToken)
      ) {
        return;
      }

      const operation = declaration.operation ?? "merge";
      const hasResponseFields = eventDeclarationHasFields(declaration);
      let responseData: WidgetData = envelope.responseData ?? envelope.payload;
      if (
        hasResponseFields &&
        (operation === "merge" || operation === "upsert")
      ) {
        let schema = responseSchemas.get(eventName);
        if (!schema) {
          schema = buildEventFieldSchema(
            endpoint.responseSchema,
            declaration.responseFields,
          );
          responseSchemas.set(eventName, schema);
        }
        // JSON turns Dates into strings. Apply the response field transforms
        // to the patch before it reaches the cache or the event callbacks.
        const parsed = schema.safeParse(responseData ?? {});
        if (!parsed.success) {
          logger.warn("useEndpointSubscription: invalid response data", {
            eventName,
            endpointPath: endpoint.path.join("/"),
            fields: parsed.error.issues.map((issue) => issue.path.join(".")),
          });
          return;
        }
        responseData = parsed.data;
      }

      const currentUser = userRef.current;
      const shouldApply =
        !declaration.shouldApplyOperation ||
        !currentUser ||
        declaration.shouldApplyOperation({
          responseData,
          requestData: envelope.requestData ?? requestDataRef.current,
          urlPathParams: envelope.urlPathParams ?? resolvedParams,
          payload: envelope.payload,
          logger,
          user: currentUser,
          locale: localeRef.current,
        });

      if (cacheKey !== undefined && declaration.onEvent) {
        // onEvent callbacks (and the immediate write below) must see every
        // earlier event of this key: apply the queued writes first.
        flushCacheWrites(cacheKey);
      }

      if (shouldApply && hasResponseFields && cacheKey !== undefined) {
        const write: CacheWriteUpdater = (existing) => {
          if (!existing?.success || !existing.data) {
            return existing;
          }

          const newData =
            operation === "append"
              ? appendDeltaToCache(existing.data, responseData)
              : operation === "remove"
                ? removeFromCache(existing.data, responseData)
                : // upsert may insert unknown ids (creation events carrying the
                  // full item); plain merge only patches items already present.
                  applyPartialToCache(
                    existing.data,
                    responseData,
                    operation === "upsert",
                  );

          if (newData === existing.data) {
            return existing;
          }
          return { ...existing, data: newData };
        };
        if (declaration.onEvent) {
          queryClient.setQueryData([cacheKey], write);
        } else {
          // Pure cache events (stream deltas, token counts): one cache write
          // per frame instead of one synchronous re-render per WS frame.
          enqueueCacheWrite(cacheKey, write);
        }
      }

      if (declaration.onEvent && currentUser) {
        void declaration.onEvent({
          responseData,
          // The envelope carries the emitter's own requestData/urlPathParams, so
          // onEvent gets the EVENT's context, not the subscriber's.
          requestData: envelope.requestData ?? requestDataRef.current,
          urlPathParams: envelope.urlPathParams ?? resolvedParams,
          payload: envelope.payload,
          logger,
          user: currentUser,
          locale: localeRef.current,
        });
      }
    }

    const unsubscribers: Array<() => void> = [];

    // Every emit delivers a single `__event__` envelope (see createEndpointEmitter).
    // We listen on BOTH channels because the delivery channel is decided per
    // resource at emit time by the route's resolveChannel:
    //   - resource-scope events ride the shared PATH channel,
    //   - user-scope events ride the user-scoped channel of the SAME endpoint
    //     instance (`user/{uid}/{pathChannel}`).
    // Both channels are unique to this endpoint + params, so everything that
    // arrives is ours — no envelope filtering.
    //
    // A static `channel: { scope: "user" }` endpoint never delivers on the path
    // channel (the emitter always picks the owner's user channel), so skip it:
    // for a guest on a customer-only list (skills favorites) the path channel
    // fails the role check and every page view logged a denied subscribe.
    const pathChannelLive = endpoint.channel?.scope !== "user";
    if (pathChannelLive) {
      unsubscribers.push(
        subscribeToChannel<AnyEndpointEventEnvelope>(
          pathChannel,
          "__event__",
          handleEvent,
          locale,
          logger,
          descriptor,
        ),
      );
    }

    if (userChannel) {
      unsubscribers.push(
        subscribeToChannel<AnyEndpointEventEnvelope>(
          userChannel,
          "__event__",
          handleEvent,
          locale,
          logger,
          undefined,
          isGuest,
        ),
      );
    }

    // Replay gap too old (events missed for good): refetch this cache key.
    // Only the applier owner does it, and both channels' resyncs of one
    // reconnect coalesce into a single invalidation.
    let resyncQueued = false;
    const resync = (): void => {
      if (
        cacheKey === undefined ||
        resyncQueued ||
        !isEventApplierOwner(cacheKey, applierToken)
      ) {
        return;
      }
      resyncQueued = true;
      queueMicrotask(() => {
        resyncQueued = false;
        flushCacheWrites(cacheKey);
        void queryClient.invalidateQueries({ queryKey: [cacheKey] });
      });
    };
    if (pathChannelLive) {
      unsubscribers.push(onChannelResync(pathChannel, resync));
    }
    if (userChannel) {
      unsubscribers.push(onChannelResync(userChannel, resync));
    }

    return (): void => {
      if (cacheKey !== undefined) {
        // Never drop queued stream writes when the subscriber goes away.
        flushCacheWrites(cacheKey);
        unregisterEventApplier(cacheKey, applierToken);
      }
      for (const unsub of unsubscribers) {
        unsub();
      }
    };
  }, [
    enabled,
    endpoint,
    resolvedUrlPathParams,
    logger,
    cacheKey,
    userId,
    isGuest,
    locale,
  ]);
}
