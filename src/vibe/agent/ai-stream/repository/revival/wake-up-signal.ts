/**
 * Wake-up signal for a LIVE stream, on every node.
 *
 * When a wakeUp task finishes while its thread is still streaming, the
 * result goes into that running stream as its next step. The handler used to
 * live only in a Map in the stream's process: a revival handled on the other
 * HA node found no handler, fell through to the dead-stream revival, lost
 * the claim to the live stream and waited for the cron to retry after the
 * stream ended (Gate 3 sweep, 2026-12-19).
 *
 * Now:
 * - Same process: the handler is called directly (no hop).
 * - Any other process or node: the wake-up rides the keyed signal transport
 *   that already carries stream cancels (per user + thread channel, Redis
 *   pub/sub across nodes). The stream answers with an ack on a channel keyed
 *   by the tool message, and only an ack counts as delivered. Without one
 *   (no live subscriber anywhere, a different user, the hub down) the caller
 *   keeps its dead-stream revival, so nothing is lost.
 */

import "server-only";

import {
  type JsonValue,
  parseJsonData,
  WidgetDataSchema,
} from "next-vibe/core/utils/json";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { WsWireMessage } from "next-vibe/realtime/core/types";
import {
  KeyedRemoteSignal,
  type KeyedSignalRef,
} from "next-vibe/realtime/server/keyed-signal";
import { z } from "zod";

import { toolCallSchema } from "../../../chat/message-schema";
import { ChatModelId } from "../../models";
import streamDefinition from "../../stream/definition";
import type { WakeUpPayload } from "./revival";

const WAKE_UP_EVENT = "stream-wake-up";
const WAKE_UP_ACK_EVENT = "stream-wake-up-ack";
/**
 * How long a cross-process wake-up waits for the live stream's ack. A live
 * subscriber answers within one pub/sub round trip; past this the caller
 * takes the dead-stream path, which never loses the result.
 */
const ACK_WAIT_MS = 5000;

const wakeUpPayloadSchema = z.object({
  toolMessageId: z.string(),
  authorId: z.string().nullable(),
  originalSequenceId: z.string().nullable(),
  originalToolCall: toolCallSchema,
  wakeUpResult: WidgetDataSchema.optional(),
  wakeUpStatus: z.string().optional(),
  resolvedModel: z.enum(ChatModelId),
  resolvedSkill: z.string(),
  leafMessageId: z.string().optional(),
  favoriteId: z.string().optional(),
});

function wakeUpRef(threadId: string): KeyedSignalRef {
  return {
    endpoint: streamDefinition.POST,
    eventName: WAKE_UP_EVENT,
    key: threadId,
  };
}

function ackRef(toolMessageId: string): KeyedSignalRef {
  return {
    endpoint: streamDefinition.POST,
    eventName: WAKE_UP_ACK_EVENT,
    key: toolMessageId,
  };
}

/** The wire payload back to a WakeUpPayload, or null when not ours. */
export function parseWakeUpSignal(
  data: WsWireMessage["data"]["payload"],
  threadId: string,
): WakeUpPayload | null {
  if (
    data === null ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    data instanceof Date ||
    data.threadId !== threadId ||
    typeof data.wakeUp !== "string"
  ) {
    return null;
  }
  let raw: JsonValue;
  try {
    raw = parseJsonData(data.wakeUp);
  } catch {
    return null;
  }
  const parsed = wakeUpPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }
  return {
    ...parsed.data,
    wakeUpResult: parsed.data.wakeUpResult,
    wakeUpStatus: parsed.data.wakeUpStatus,
    leafMessageId: parsed.data.leafMessageId,
    favoriteId: parsed.data.favoriteId,
  };
}

/**
 * Listen for wake-ups sent to this thread from other processes until the
 * returned stop function runs. Each one is handed to `handler` and acked.
 */
export function listenForRemoteWakeUps(params: {
  threadId: string;
  user: JwtPayloadType;
  logger: EndpointLogger;
  handler: (payload: WakeUpPayload) => void;
}): () => void {
  const { threadId, user, logger, handler } = params;
  let stopped = false;
  let cancelCurrent: (() => void) | null = null;
  const listen = (): void => {
    if (stopped) {
      return;
    }
    const subscription = KeyedRemoteSignal.subscribe({
      ref: wakeUpRef(threadId),
      user,
      parse: (data) => parseWakeUpSignal(data, threadId),
      logger,
    });
    cancelCurrent = subscription.cancel;
    void (async (): Promise<void> => {
      const payload = await subscription.signal;
      if (stopped) {
        return;
      }
      handler(payload);
      KeyedRemoteSignal.deliver({
        ref: ackRef(payload.toolMessageId),
        payload: { toolMessageId: payload.toolMessageId },
        user,
        logger,
      });
      // One signal per subscription: listen again for the next wake-up. A
      // wake-up sent in between gets no ack and takes the dead-stream path.
      listen();
    })();
  };
  listen();
  return () => {
    stopped = true;
    cancelCurrent?.();
  };
}

/**
 * Send a wake-up to the live stream of a thread in another process or node.
 * True once that stream acked it; false when no live stream took it.
 */
export async function deliverRemoteWakeUp(params: {
  threadId: string;
  payload: WakeUpPayload;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): Promise<boolean> {
  const { threadId, payload, user, logger } = params;
  const ack = KeyedRemoteSignal.subscribe({
    ref: ackRef(payload.toolMessageId),
    user,
    parse: (data) =>
      data !== null &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      !(data instanceof Date) &&
      data.toolMessageId === payload.toolMessageId
        ? true
        : null,
    logger,
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timedOut = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), ACK_WAIT_MS);
  });
  try {
    // Listen for the ack before sending, so a fast answer is not missed.
    const ready = await Promise.race([
      ack.ready.then(() => true),
      ack.lost.then(() => false),
      timedOut,
    ]);
    if (!ready) {
      return false;
    }
    KeyedRemoteSignal.deliver({
      ref: wakeUpRef(threadId),
      payload: { threadId, wakeUp: JSON.stringify(payload) },
      user,
      logger,
    });
    return await Promise.race([
      ack.signal,
      ack.lost.then(() => false),
      timedOut,
    ]);
  } finally {
    clearTimeout(timer);
    ack.cancel();
  }
}
