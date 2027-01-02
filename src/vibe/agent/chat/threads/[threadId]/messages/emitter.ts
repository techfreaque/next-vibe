import "server-only";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  type ChannelBinding,
  createEndpointEmitter,
} from "next-vibe/realtime/core/emitter";
import type { ResolvedRelayContext } from "next-vibe/realtime/core/relay-context";
import type {
  AnyEndpointEventEnvelope,
  EmitEventNamed,
} from "next-vibe/realtime/core/structured-events";

import { messagesUseResourceChannel } from "./constants";
import messagesDefinitions from "./definition";
import { wireToolCallForReaders } from "./tool-calls-for-readers";
import {
  projectPrivateTurnData,
  stripPrivateMetadataFromWire,
  stripProviderNamesFromWire,
} from "./usage-visibility";

export type MessagesWsEmit = EmitEventNamed<
  (typeof messagesDefinitions.GET)["types"]["EventResponsePayloads"],
  (typeof messagesDefinitions.GET)["types"]["EventRequestPayloads"],
  (typeof messagesDefinitions.GET)["types"]["EventEmitUrlPayloads"],
  (typeof messagesDefinitions.GET)["types"]["EventPayloadTypes"]
>;

/**
 * The messages channel is keyed by `threadId` (route param) + `rootFolderId`
 * (an includeInCacheKey field). Both must be supplied so the server-side WS
 * channel key matches the client's subscription key. Typed to catch mismatches
 * at compile time.
 */
export interface MessagesChannelRouting {
  threadId: string;
  rootFolderId: DefaultFolderId;
  resolvedRelayContext?: ResolvedRelayContext;
}

/**
 * The channel binding for a messages emitter: threadId routes the channel,
 * rootFolderId scopes it, and the folder decides owner-private vs shared delivery
 * (messages GET is `scope:"resolved"`, so the kind is resolved here).
 * Shared channels carry what every reader may see. A separate merge patch
 * delivers the rest to the user channel of the person who runs the turn.
 */
function messagesChannelBinding(
  routing: MessagesChannelRouting,
  user: JwtPayloadType,
): ChannelBinding<typeof messagesDefinitions.GET> {
  const shared = messagesUseResourceChannel(routing.rootFolderId);
  return {
    urlPathParams: { threadId: routing.threadId },
    requestData: { rootFolderId: routing.rootFolderId },
    kindOverride: shared ? "resource" : "user",
    redactLocalResponse: shared
      ? (data) => stripPrivateMetadataFromWire(data, wireToolCallForReaders)
      : !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN)
        ? undefined
        : stripProviderNamesFromWire,
    privateLocalResponse: shared
      ? {
          eventName: "tokens-updated",
          project: (data) =>
            projectPrivateTurnData(data, user, wireToolCallForReaders),
        }
      : undefined,
  };
}

/**
 * Incognito threads NEVER leave the instance: they have no DB row, so a
 * relayed event would materialize an orphaned mirror stub on the peer.
 * Local WS delivery (the viewer's own UI) is unaffected.
 */
function messagesFanOut(
  routing: MessagesChannelRouting,
  requested: boolean | undefined,
  relayToCaller: boolean | undefined,
): boolean {
  if (routing.rootFolderId === DefaultFolderId.INCOGNITO && !relayToCaller) {
    return false;
  }
  return requested ?? true;
}

/** Non-batched emitter for the messages channel — for one-shot emits outside streaming. */
export function createMessagesGetEmitter(
  logger: EndpointLogger,
  user: JwtPayloadType,
  routing: MessagesChannelRouting,
): MessagesWsEmit {
  return createEndpointEmitter(messagesDefinitions.GET, logger, user, {
    ...messagesChannelBinding(routing, user),
    fanOut: messagesFanOut(routing, undefined, undefined),
    resolvedRelayContext: routing.resolvedRelayContext,
  });
}

/**
 * Build an emitter for the messages channel of a thread.
 *
 * When fanOut=false (connector replaying a peer stream), remote relay is
 * suppressed to break echo loops.
 */
export function createMessagesEmitter(
  logger: EndpointLogger,
  user: JwtPayloadType,
  routing: MessagesChannelRouting,
  options?: {
    fanOut?: boolean;
    observePublish?: (
      event: string,
      envelope: AnyEndpointEventEnvelope,
    ) => (() => void) | undefined;
    /**
     * Inference-provider receiver loops run incognito here but the thread
     * lives on the CALLER, which persists the transcript from these events -
     * so they must leave the instance despite the incognito root.
     */
    relayToCaller?: boolean;
  },
): MessagesWsEmit {
  return createEndpointEmitter(messagesDefinitions.GET, logger, user, {
    ...messagesChannelBinding(routing, user),
    fanOut: messagesFanOut(routing, options?.fanOut, options?.relayToCaller),
    resolvedRelayContext: routing.resolvedRelayContext,
    observePublish: options?.observePublish,
  });
}

/** A credit refusal belongs to the account or lead that attempted the turn. */
export function createCreditRefusalEmitter(
  logger: EndpointLogger,
  user: JwtPayloadType,
  routing: MessagesChannelRouting,
): MessagesWsEmit {
  return createEndpointEmitter(messagesDefinitions.GET, logger, user, {
    ...messagesChannelBinding(routing, user),
    kindOverride: "user",
    fanOut: false,
  });
}
