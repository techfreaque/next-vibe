import { beforeAll, expect, it, mock } from "bun:test";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { WsWireMessage } from "next-vibe/realtime/core/types";
import type {
  KeyedSignalRef,
  KeyedSignalSubscription,
  SignalPayload,
} from "next-vibe/realtime/server/keyed-signal";

import { ChatModelId } from "../../models";
import type { WakeUpPayload } from "./revival";

/**
 * The keyed signal transport as Redis pub/sub sees it: one bus every
 * process shares. Subscribers on it stand for streams on other nodes.
 */
type Listener = (payload: WsWireMessage["data"]["payload"]) => boolean;
const bus = new Map<string, Set<Listener>>();
const channel = (ref: KeyedSignalRef, user: JwtPayloadType): string =>
  `${user.isPublic ? user.leadId : user.id}/${ref.eventName}/${ref.key}`;

type WakeUpSignal = typeof import("./wake-up-signal");
let deliverRemoteWakeUp: WakeUpSignal["deliverRemoteWakeUp"];
let listenForRemoteWakeUps: WakeUpSignal["listenForRemoteWakeUps"];

beforeAll(async () => {
  const keyedSignal = await import("next-vibe/realtime/server/keyed-signal");
  void mock.module("next-vibe/realtime/server/keyed-signal", () => ({
    ...keyedSignal,
    KeyedRemoteSignal: {
      subscribe<T>(params: {
        ref: KeyedSignalRef;
        user: JwtPayloadType;
        parse: (payload: WsWireMessage["data"]["payload"]) => T | null;
      }): KeyedSignalSubscription<T> {
        const key = channel(params.ref, params.user);
        let resolveSignal: (value: T) => void = () => undefined;
        const signal = new Promise<T>((resolve) => {
          resolveSignal = resolve;
        });
        const listeners = bus.get(key) ?? new Set<Listener>();
        bus.set(key, listeners);
        const listener: Listener = (payload) => {
          const parsed = params.parse(payload);
          if (parsed === null) {
            return false;
          }
          listeners.delete(listener);
          resolveSignal(parsed);
          return true;
        };
        listeners.add(listener);
        return {
          signal,
          cancel: () => listeners.delete(listener),
          lost: new Promise(() => undefined),
          ready: Promise.resolve(),
        };
      },
      deliver(params: {
        ref: KeyedSignalRef;
        payload: SignalPayload;
        user: JwtPayloadType;
      }): void {
        for (const listener of [
          ...(bus.get(channel(params.ref, params.user)) ?? []),
        ]) {
          listener(params.payload);
        }
      },
    },
  }));

  ({ deliverRemoteWakeUp, listenForRemoteWakeUps } =
    await import("./wake-up-signal"));
});

const logger = createEndpointLogger(false, "en-GLOBAL");
const owner: JwtPayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [],
};

function wakeUp(toolMessageId: string): WakeUpPayload {
  return {
    toolMessageId,
    authorId: null,
    originalSequenceId: null,
    originalToolCall: {
      toolCallId: "call-1",
      toolName: "generate_image",
      args: { prompt: "a lighthouse" },
    },
    wakeUpResult: { imageUrl: "https://example.com/a.png" },
    wakeUpStatus: "completed",
    resolvedModel: ChatModelId.UNCENSORED_LM_V1_2,
    resolvedSkill: "default",
    leafMessageId: undefined,
    favoriteId: undefined,
  };
}

it("hands a wake-up to the live stream on another node, once per send", async () => {
  const threadId = crypto.randomUUID();
  const received: WakeUpPayload[] = [];
  const stop = listenForRemoteWakeUps({
    threadId,
    user: owner,
    logger,
    handler: (payload) => received.push(payload),
  });

  const first = wakeUp(crypto.randomUUID());
  expect(
    await deliverRemoteWakeUp({
      threadId,
      payload: first,
      user: owner,
      logger,
    }),
  ).toBe(true);
  // The stream keeps listening: a second wake-up arrives as well.
  const second = wakeUp(crypto.randomUUID());
  expect(
    await deliverRemoteWakeUp({
      threadId,
      payload: second,
      user: owner,
      logger,
    }),
  ).toBe(true);
  expect(received).toEqual([first, second]);

  stop();
});

it("reports no live stream so the caller keeps the dead-stream revival", async () => {
  const threadId = crypto.randomUUID();
  const received: WakeUpPayload[] = [];
  const stop = listenForRemoteWakeUps({
    threadId,
    user: owner,
    logger,
    handler: (payload) => received.push(payload),
  });
  stop();

  expect(
    await deliverRemoteWakeUp({
      threadId,
      payload: wakeUp(crypto.randomUUID()),
      user: owner,
      logger,
    }),
  ).toBe(false);
  expect(received).toEqual([]);
});
