import { afterEach, expect, it } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
import { parseWsClientMessage } from "../core/types";
import type { ChannelResyncRequest } from "./client";
import type {
  RealtimeCloseEvent,
  RealtimeMessageEvent,
  RealtimeSocket,
} from "./event-stream-socket";
import { collectPageSocket } from "./page-socket.test-helpers";

/**
 * A page tells the hub when its data was read, so what happened between that
 * read and the first subscribe is read again instead of lost (T-212).
 */

type FixtureEvent = RealtimeMessageEvent & RealtimeCloseEvent;

class FakeSocket implements RealtimeSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: FakeSocket[] = [];

  readyState = 0;
  private readonly listeners = new Map<
    string,
    Set<(event: FixtureEvent) => void>
  >();

  constructor(readonly url: string) {
    collectPageSocket(FakeSocket.sockets, this);
  }

  addEventListener(type: "open" | "error", listener: () => void): void;
  addEventListener(
    type: "message",
    listener: (event: RealtimeMessageEvent) => void,
  ): void;
  addEventListener(
    type: "close",
    listener: (event: RealtimeCloseEvent) => void,
  ): void;
  addEventListener(
    type: string,
    listener: (event: FixtureEvent) => void,
  ): void {
    const listeners = this.listeners.get(type) ?? new Set();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  private emit(type: string, event: Partial<FixtureEvent> = {}): void {
    for (const listener of this.listeners.get(type) ?? []) {
      listener({ code: 0, reason: "", wasClean: false, data: "", ...event });
    }
  }

  readonly sent: string[] = [];

  send(frame: string): void {
    this.sent.push(frame);
  }

  close(code = 1000, reason = ""): void {
    this.readyState = 3;
    this.emit("close", { code, reason });
  }

  open(): void {
    this.readyState = 1;
    this.emit("open");
  }

  ack(
    channel: string,
    complete = true,
    read?: { readCheckId: number; readGapAgeMs?: number },
  ): void {
    this.emit("message", {
      data: JSON.stringify({
        type: "subscribed",
        channel,
        cursor: 7,
        complete,
        ...read,
      }),
    });
  }

  drop(code: number, reason = ""): void {
    this.readyState = 3;
    this.emit("close", { code, reason });
  }
}

const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

for (const [name, value] of [
  [
    "window",
    Object.assign(new EventTarget(), {
      location: { protocol: "https:", host: "example.com" },
    }),
  ],
  [
    "document",
    Object.assign(new EventTarget(), {
      visibilityState: "visible",
      cookie: "",
    }),
  ],
  ["WebSocket", FakeSocket],
] as const) {
  Object.defineProperty(globalThis, name, { configurable: true, value });
}
Object.defineProperty(navigator, "onLine", { configurable: true, value: true });

const cleanups: Array<() => void> = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).toReversed()) {
    cleanup();
  }
});

async function openPage(
  channel: string,
  read: import("./client").ChannelDataReadTime,
  resumeFromSeq?: number,
): Promise<{ socket: FakeSocket; resyncs: ChannelResyncRequest[] }> {
  const client = await import("./client");
  const resyncs: ChannelResyncRequest[] = [];
  cleanups.push(
    client.onChannelResync(channel, (request) => resyncs.push(request)),
    client.subscribeToChannel(
      channel,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
      undefined,
      false,
      resumeFromSeq,
      () => true,
      read,
    ),
  );
  const socket = FakeSocket.sockets.at(-1) ?? new FakeSocket("");
  if (socket.readyState === 0) {
    socket.open();
  }
  return { socket, resyncs };
}

/** Subscribe frames of this channel, reduced to what they say about the data. */
function asked(
  socket: FakeSocket,
  channel: string,
): Array<Record<string, number>> {
  return socket.sent
    .map((frame) => JSON.parse(frame))
    .filter((frame) => frame.type === "subscribe" && frame.channel === channel)
    .map(({ since, readAt, readAgeMs }) => ({
      ...(since !== undefined && { since }),
      ...(readAt !== undefined && { readAt }),
      ...(readAgeMs !== undefined && { readAgeMs }),
    }));
}

it("reads once more when the hub says something happened since the page was rendered", async () => {
  const { socket, resyncs } = await openPage("gap", { readAt: 1_234 });
  expect(asked(socket, "gap").at(-1)).toEqual({ readAt: 1_234 });
  socket.ack("gap", false);
  expect(resyncs).toEqual([{ freshReadRequired: true, beforeFirstAck: true }]);
});

it("sends no request when nothing happened", async () => {
  const { socket, resyncs } = await openPage("quiet", { readAt: 1_234 });
  socket.ack("quiet", true);
  expect(resyncs).toEqual([]);
});

it("reports the age of the browser's own read", async () => {
  const { socket } = await openPage("own-read", {
    readStartedAt: Date.now() - 2_000,
  });
  const age = asked(socket, "own-read").at(-1)?.readAgeMs ?? 0;
  expect(age).toBeGreaterThanOrEqual(2_000);
  expect(age).toBeLessThan(5_000);
});

it("asks from the known position when the data already has one", async () => {
  const { socket } = await openPage("resumed", { readAt: 1_234 }, 55);
  expect(asked(socket, "resumed").at(-1)).toEqual({ since: 55 });
});

it("covers a channel that was opened before its data was read", async () => {
  const client = await import("./client");
  client.preWarmChannel("early", "en-US", logger);
  const early = FakeSocket.sockets.at(-1);
  if (early?.readyState === 0) {
    early.open();
  }
  early?.ack("early", true);
  const { socket, resyncs } = await openPage("early", { readAt: 1_234 });
  expect(asked(socket, "early").at(-1)).toEqual({ readAt: 1_234 });
  socket.ack("early", false);
  expect(resyncs).toHaveLength(1);
});

it("keeps a newer read check when an earlier snapshot is acknowledged late", async () => {
  const channel = "late-read-check";
  await openPage(channel, { readAt: 1_234 });
  cleanups.pop()?.();
  const { socket, resyncs } = await openPage(channel, { readStartedAt: Date.now() });
  const checks = socket.sent
    .map((frame) => parseWsClientMessage(frame))
    .flatMap((frame) =>
      frame?.type === "subscribe" &&
      frame.channel === channel &&
      frame.readCheckId !== undefined
        ? [frame.readCheckId]
        : [],
    );
  const [older, newer] = checks;
  expect(checks).toHaveLength(2);
  expect(older).not.toBe(newer);
  if (older === undefined || newer === undefined) {
    return;
  }
  const beforeAck = Date.now();
  socket.ack(channel, false, { readCheckId: older, readGapAgeMs: 200 });
  expect(resyncs[0]?.gapEndedAt).toBeGreaterThanOrEqual(beforeAck - 200);
  const { confirmChannelDelivery } = await import("./client");
  const check = confirmChannelDelivery(channel);
  expect(parseWsClientMessage(socket.sent.at(-1) ?? "")).toMatchObject({
    type: "subscribe",
    channel,
    readCheckId: newer,
  });
  socket.ack(channel, false, { readCheckId: newer, readGapAgeMs: 0 });
  expect(resyncs[1]?.beforeFirstAck).toBe(true);
  expect((await check).outcome).toBe("answered");
});
