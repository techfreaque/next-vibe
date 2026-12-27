import { afterEach, beforeEach, describe, expect, it, jest, spyOn } from "bun:test";

import { LongPollPeer } from "./long-poll-peer";
import type { WsConnectionDataWithProxy } from "./realtime-peer";

function peerData(): WsConnectionDataWithProxy {
  return {
    user: {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000001",
      roles: [],
    },
    channels: new Set<string>(),
    connectedAt: Date.now(),
    lastInboundAt: Date.now(),
    pongCount: 0,
  };
}

function createPeer(
  holdMs = 200,
  idleMs = 400,
): {
  peer: LongPollPeer;
  closes: { code: number; reason: string }[];
  released: () => number;
} {
  const closes: { code: number; reason: string }[] = [];
  let releases = 0;
  const peer = new LongPollPeer({
    data: peerData(),
    streamId: "stream-id-0000000000000001",
    holdMs,
    idleMs,
    onClosed: (_peer, code, reason) => {
      closes.push({ code, reason });
    },
    onReleased: () => {
      releases++;
    },
  });
  return { peer, closes, released: () => releases };
}

const never = new AbortController().signal;

describe("LongPollPeer", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("answers queued frames at once and keeps them until acknowledged", async () => {
    const { peer } = createPeer();
    peer.send("a");
    peer.send("b");
    expect(await peer.poll(0, never)).toEqual({
      frames: [
        { seq: 1, data: "a" },
        { seq: 2, data: "b" },
      ],
      close: null,
    });
    // The answer got lost: the same poll gets the same frames again.
    expect((await peer.poll(0, never)).frames).toHaveLength(2);
    expect(peer.getBufferedAmount()).toBe(2);
    peer.send("c");
    expect(await peer.poll(2, never)).toEqual({
      frames: [{ seq: 3, data: "c" }],
      close: null,
    });
    expect(peer.getBufferedAmount()).toBe(1);
    peer.close();
  });

  it("holds an empty poll until a frame arrives or the hold ends", async () => {
    const { peer } = createPeer(150);
    let answered = false;
    const waiting = peer.poll(0, never).then((result) => {
      answered = true;
      return result;
    });
    jest.advanceTimersByTime(30);
    await Promise.resolve();
    expect(answered).toBe(false);
    peer.send("late");
    jest.advanceTimersByTime(50);
    expect(await waiting).toEqual({
      frames: [{ seq: 1, data: "late" }],
      close: null,
    });
    const empty = peer.poll(1, never);
    jest.advanceTimersByTime(150);
    expect(await empty).toEqual({ frames: [], close: null });
    peer.close();
  });

  it("carries the close and the frames before it to the waiting poll", async () => {
    const { peer, closes } = createPeer();
    const waiting = peer.poll(0, never);
    peer.send("server-restart");
    peer.close(1012, "server-draining");
    expect(await waiting).toEqual({
      frames: [{ seq: 1, data: "server-restart" }],
      close: { code: 1012, reason: "server-draining" },
    });
    expect(closes).toEqual([{ code: 1012, reason: "server-draining" }]);
    expect(peer.readyState).toBe(3);
    expect(peer.send("after")).toBe(0);
  });

  it("keeps the close for a page that was between two polls, or lost the answer", async () => {
    const { peer, closes, released } = createPeer(100, 120);
    peer.send("token");
    expect((await peer.poll(0, never)).frames).toHaveLength(1);
    // The page is applying that answer; no poll is waiting.
    peer.send("server-restart");
    peer.close(1012, "server-draining");
    expect(closes).toEqual([{ code: 1012, reason: "server-draining" }]);
    expect(released()).toBe(0);
    const last = {
      frames: [{ seq: 2, data: "server-restart" }],
      close: { code: 1012, reason: "server-draining" },
    };
    expect(await peer.poll(1, never)).toEqual(last);
    expect(await peer.poll(1, never)).toEqual(last);
    jest.advanceTimersByTime(120);
    expect(released()).toBe(1);
  });

  it("keeps a page that polls while text never pauses", async () => {
    const { peer, closes } = createPeer(100, 120);
    let ack = 0;
    for (let round = 0; round < 12; round++) {
      peer.send("token");
      const answer = await peer.poll(ack, never);
      ack = answer.frames.at(-1)?.seq ?? ack;
      jest.advanceTimersByTime(25);
    }
    expect(closes).toEqual([]);
    peer.close();
  });

  it("ends a stream whose page stopped polling", async () => {
    const { peer, closes, released } = createPeer(100, 120);
    const waiting = peer.poll(0, never);
    jest.advanceTimersByTime(100);
    expect((await waiting).frames).toEqual([]);
    jest.advanceTimersByTime(120);
    expect(closes).toEqual([{ code: 1006, reason: "client-gone" }]);
    expect(released()).toBe(1);
  });

  it("answers an older poll empty when a newer one arrives, and on abort", async () => {
    const { peer } = createPeer(1_000, 2_000);
    const older = peer.poll(0, never);
    const abort = new AbortController();
    const newer = peer.poll(0, abort.signal);
    expect(await older).toEqual({ frames: [], close: null });
    abort.abort();
    expect(await newer).toEqual({ frames: [], close: null });
    peer.close();
  });

  it("releases the request's abort listener whenever its poll is answered", async () => {
    const { peer } = createPeer(50);
    const { signal } = new AbortController();
    const add = spyOn(signal, "addEventListener");
    const remove = spyOn(signal, "removeEventListener");
    try {
      const superseded = peer.poll(0, signal);
      const withFrame = peer.poll(0, signal);
      peer.send("frame");
      jest.advanceTimersByTime(50);
      await superseded;
      await withFrame;
      const empty = peer.poll(1, signal);
      jest.advanceTimersByTime(50);
      await empty;
      const closing = peer.poll(1, signal);
      peer.close();
      await closing;

      expect(add).toHaveBeenCalledTimes(4);
      expect(remove.mock.calls).toEqual(
        add.mock.calls.map(([type, listener]) => [type, listener]),
      );
    } finally {
      peer.terminate();
      add.mockRestore();
      remove.mockRestore();
    }
  });
});
