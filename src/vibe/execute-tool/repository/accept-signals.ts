/**
 * AcceptSignals: a peer answers "accepted, I am running it" to a long call,
 * before the call's result exists.
 *
 * A refusal is a result, so until one of the two arrives the requester does not
 * know which it gets. After the acceptance it can let its own caller go and
 * settle the result when it comes.
 *
 * The requester asks for the signal by sending a fresh id along with the call
 * and subscribes to it first. A peer that does not know the id never answers:
 * its result then says both. Same primitive and bridge as ControlSignals.
 */

import "server-only";

import type { z } from "zod";

import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import {
  KeyedRemoteSignal,
  type KeyedSignalRef,
  type KeyedSignalSubscription,
} from "../../realtime/server/keyed-signal";
import executeDefinition, { callAcceptedPayloadSchema } from "../definition";

const ACCEPTED_EVENT = "call-accepted" as const;

export type CallAccepted = z.infer<typeof callAcceptedPayloadSchema>;

function signalRef(signalId: string): KeyedSignalRef {
  return {
    endpoint: executeDefinition.POST,
    eventName: ACCEPTED_EVENT,
    key: signalId,
  };
}

export class AcceptSignals {
  static subscribe(
    signalId: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
  ): KeyedSignalSubscription<CallAccepted> {
    return KeyedRemoteSignal.subscribe({
      ref: signalRef(signalId),
      user,
      parse: (payload) => {
        const parsed = callAcceptedPayloadSchema.safeParse(payload);
        return parsed.success && parsed.data.signalId === signalId
          ? parsed.data
          : null;
      },
      logger,
    });
  }

  /** `targetInstanceId`: the instance that asked. Left out for this one. */
  static deliver(
    accepted: CallAccepted,
    user: JwtPayloadType,
    logger: EndpointLogger,
    targetInstanceId?: string,
  ): void {
    KeyedRemoteSignal.deliver({
      ref: signalRef(accepted.signalId),
      payload: { ...accepted },
      user,
      ...(targetInstanceId ? { targetInstanceId } : {}),
      logger,
    });
  }

  /** The bridge brought a peer's acceptance: hand it to the waiting call. */
  static async relayFromPeer(props: {
    payload: CallAccepted;
    user: JwtPayloadType;
    logger: EndpointLogger;
    originInstanceId: string;
  }): Promise<void> {
    if (props.payload.mediaCallId) {
      const { PeerMediaDelivery } = await import("./peer-media-delivery");
      await PeerMediaDelivery.recordAcceptance({
        callId: props.payload.mediaCallId,
        receiptId: props.payload.messageId,
        signalId: props.payload.signalId,
        instanceId: props.originInstanceId,
        user: props.user,
        logger: props.logger,
      });
    }
    AcceptSignals.deliver(props.payload, props.user, props.logger);
  }
}
