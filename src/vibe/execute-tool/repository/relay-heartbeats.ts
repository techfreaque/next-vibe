import "server-only";

import { z } from "zod";

import type { RemoteEventHandlerProps } from "../../core/route/handler-realtime";
import { onRunHeartbeat } from "../../core/run-liveness";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import {
  KeyedRemoteSignal,
  type KeyedSignalRef,
  type KeyedSignalSubscription,
} from "../../realtime/server/keyed-signal";
import executeDefinition from "../definition";

const EVENT = "relay-heartbeat" as const;
const localHeartbeat = z.object({ callId: z.string(), instanceId: z.string() });

function signalRef(callId: string): KeyedSignalRef {
  return { endpoint: executeDefinition.POST, eventName: EVENT, key: callId };
}

/** The executor renews the requester's view of this particular relay owner. */
export class RelayHeartbeats {
  static publish(
    callId: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
    targetInstanceId: string,
  ): () => void {
    const beat = (): void => {
      KeyedRemoteSignal.deliver({
        ref: signalRef(callId),
        payload: { callId },
        user,
        logger,
        targetInstanceId,
      });
    };
    beat();
    return onRunHeartbeat(beat);
  }

  static relayFromPeer({
    payload,
    user,
    logger,
    originInstanceId,
  }: RemoteEventHandlerProps<
    typeof executeDefinition.POST,
    typeof EVENT
  >): void {
    if (originInstanceId) {
      KeyedRemoteSignal.deliver({
        ref: signalRef(payload.callId),
        payload: { callId: payload.callId, instanceId: originInstanceId },
        user,
        logger,
      });
    }
  }

  static subscribe(
    callId: string,
    peerInstanceId: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
    receive: () => void,
  ): KeyedSignalSubscription<never> {
    return KeyedRemoteSignal.subscribe<never>({
      ref: signalRef(callId),
      user,
      logger,
      parse: (payload) => {
        const parsed = localHeartbeat.safeParse(payload);
        if (
          parsed.success &&
          parsed.data.callId === callId &&
          parsed.data.instanceId === peerInstanceId
        ) {
          receive();
        }
        // A heartbeat renews the subscription rather than settling it.
        return null;
      },
    });
  }
}
