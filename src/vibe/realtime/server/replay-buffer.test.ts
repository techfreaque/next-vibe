/**
 * Replay buffer: sequence ids, catch-up after a reconnect, and the
 * "gap too old" answer that makes the client refetch instead.
 */

import { describe, expect, it } from "vitest";

import type { AnyEndpointEventEnvelope } from "../core/structured-events";
import {
  answerPageRead,
  MemoryReplayBuffer,
  nextReplaySeq,
  type PageReadTime,
  preferReadOverLongReplay,
  type ReplayBufferLimits,
  seqOfPageRead,
} from "./replay-buffer";

const CH = "user/lead-1/ws-test";

function envelope(token: string): AnyEndpointEventEnvelope {
  return {
    endpointPath: ["test"],
    endpointMethod: "GET",
    eventName: "content-delta",
    responseData: undefined,
    requestData: undefined,
    urlPathParams: {},
    payload: { token },
    channel: CH,
  };
}

function tokenOf(data: AnyEndpointEventEnvelope): string {
  const payload = data.payload;
  return typeof payload === "object" &&
    payload !== null &&
    "token" in payload &&
    typeof payload.token === "string"
    ? payload.token
    : "";
}

function makeBuffer(
  limits: Partial<ReplayBufferLimits> = {},
  startedAt = 1_800_000_000_000,
): {
  buffer: MemoryReplayBuffer;
  clock: { now: number };
} {
  const clock = { now: startedAt };
  const buffer = new MemoryReplayBuffer(
    { windowMs: 60_000, maxEvents: 100, stateTtlMs: 600_000, ...limits },
    () => clock.now,
  );
  return { buffer, clock };
}

describe("nextReplaySeq", () => {
  it("RB-SEQ-1: strictly increasing within one millisecond", () => {
    const a = nextReplaySeq(0, 1000);
    const b = nextReplaySeq(a, 1000);
    const c = nextReplaySeq(b, 1000);
    expect(a).toBe(1_000_000);
    expect(b).toBe(a + 1);
    expect(c).toBe(b + 1);
  });

  it("RB-SEQ-2: jumps to the clock, so a restarted process never reuses old ids", () => {
    const beforeRestart = nextReplaySeq(0, 5000);
    // A new process starts from 0 but a later wall clock.
    const afterRestart = nextReplaySeq(0, 5001);
    expect(afterRestart).toBeGreaterThan(beforeRestart);
  });
});

describe("MemoryReplayBuffer", () => {
  it("RB-1: events on a channel without replay state are numbered but not kept", () => {
    const { buffer } = makeBuffer();
    const seq = buffer.append(CH, "__event__", envelope("a"));
    expect(seq).toBeGreaterThan(0);
    expect(buffer.hasState(CH)).toBe(false);
    // A later resubscribe cannot prove anything about that gap.
    expect(buffer.prepare(CH, seq - 1).complete).toBe(false);
  });

  it("RB-2: first subscribe creates state and returns the cursor", () => {
    const { buffer } = makeBuffer();
    const pre = buffer.append(CH, "__event__", envelope("pre"));
    const first = buffer.prepare(CH, undefined);
    expect(first).toEqual({ cursor: pre, complete: true, events: [] });
    expect(buffer.hasState(CH)).toBe(true);
  });

  it("RB-3: resubscribe replays exactly the events after `since`, in order", () => {
    const { buffer, clock } = makeBuffer();
    const { cursor } = buffer.prepare(CH, undefined);
    const seen: number[] = [];
    for (const t of ["a", "b", "c"]) {
      seen.push(buffer.append(CH, "__event__", envelope(t)));
      clock.now += 5;
    }
    // Client saw "a", then dropped; "b" and "c" happened in the gap.
    const result = buffer.prepare(CH, seen[0]);
    expect(result.complete).toBe(true);
    expect(result.events.map((e) => tokenOf(e.data))).toEqual(["b", "c"]);
    expect(result.events.map((e) => e.seq)).toEqual([seen[1], seen[2]]);
    expect(result.cursor).toBe(seen[2]);
    // Resuming from the first-subscribe cursor replays everything.
    expect(buffer.prepare(CH, cursor).events).toHaveLength(3);
  });

  it("RB-4: other channels never leak into a replay", () => {
    const { buffer } = makeBuffer();
    const { cursor } = buffer.prepare(CH, undefined);
    buffer.prepare("user/lead-2/ws-test", undefined);
    buffer.append("user/lead-2/ws-test", "__event__", envelope("other"));
    buffer.append(CH, "__event__", envelope("mine"));
    const result = buffer.prepare(CH, cursor);
    expect(result.events.map((e) => tokenOf(e.data))).toEqual(["mine"]);
  });

  it("RB-5: count cap evicts the oldest; a gap reaching into them is incomplete", () => {
    const { buffer } = makeBuffer({ maxEvents: 3 });
    const { cursor } = buffer.prepare(CH, undefined);
    const seqs = ["a", "b", "c", "d", "e"].map((t) =>
      buffer.append(CH, "__event__", envelope(t)),
    );
    // "a" and "b" were evicted: resuming before them cannot be served.
    const tooOld = buffer.prepare(CH, cursor);
    expect(tooOld.complete).toBe(false);
    expect(tooOld.events).toEqual([]);
    // Resuming from "b" (the newest evicted) is still complete.
    const fromB = buffer.prepare(CH, seqs[1]);
    expect(fromB.complete).toBe(true);
    expect(fromB.events.map((e) => tokenOf(e.data))).toEqual(["c", "d", "e"]);
  });

  it("RB-6: time window evicts old events; resuming before them is incomplete", () => {
    const { buffer, clock } = makeBuffer({ windowMs: 1_000 });
    const { cursor } = buffer.prepare(CH, undefined);
    const old = buffer.append(CH, "__event__", envelope("old"));
    clock.now += 2_000;
    buffer.append(CH, "__event__", envelope("new"));
    expect(buffer.prepare(CH, cursor).complete).toBe(false);
    const fromOld = buffer.prepare(CH, old);
    expect(fromOld.complete).toBe(true);
    expect(fromOld.events.map((e) => tokenOf(e.data))).toEqual(["new"]);
  });

  it("RB-7: state expires after its TTL unless touched", () => {
    const { buffer, clock } = makeBuffer({ stateTtlMs: 10_000 });
    const { cursor } = buffer.prepare(CH, undefined);
    clock.now += 6_000;
    buffer.touch([CH]);
    clock.now += 6_000;
    buffer.sweep();
    expect(buffer.hasState(CH)).toBe(true);
    clock.now += 11_000;
    buffer.sweep();
    expect(buffer.hasState(CH)).toBe(false);
    // The channel was quiet all along, and that is still known.
    expect(buffer.prepare(CH, cursor).complete).toBe(true);
  });

  it("RB-7b: an event whose state expired is not forgotten", () => {
    const { buffer, clock } = makeBuffer({ stateTtlMs: 10_000 });
    const { cursor } = buffer.prepare(CH, undefined);
    clock.now += 1_000;
    const missed = buffer.append(CH, "__event__", envelope("missed"));
    clock.now += 11_000;
    buffer.sweep();
    expect(buffer.hasState(CH)).toBe(false);
    expect(buffer.prepare(CH, cursor).complete).toBe(false);
    expect(buffer.prepare(CH, missed).complete).toBe(true);
  });

  it("RB-8: `since` from a previous process life is never complete on a fresh one", () => {
    const { buffer: before, clock } = makeBuffer();
    before.prepare(CH, undefined);
    const seen = before.append(CH, "__event__", envelope("a"));
    const { buffer: after } = makeBuffer({}, clock.now + 1_000);
    expect(after.prepare(CH, seen).complete).toBe(false);
  });

  it("RB-9: a replay longer than the client's limit becomes a read", () => {
    const { buffer, clock } = makeBuffer();
    const { cursor } = buffer.prepare(CH, undefined);
    for (let i = 0; i < 12; i++) {
      clock.now += 1;
      buffer.append(CH, "__event__", envelope(`d${i}`));
    }
    const full = buffer.prepare(CH, cursor);
    expect(full.events).toHaveLength(12);
    // No limit (incognito, older client) or within it: the replay stays.
    expect(preferReadOverLongReplay(full, undefined)).toBe(full);
    expect(preferReadOverLongReplay(full, 12)).toBe(full);
    // Over it: incomplete, no events, same cursor, so the client reads once.
    expect(preferReadOverLongReplay(full, 11)).toEqual({
      cursor: full.cursor,
      complete: false,
      events: [],
    });
    // An evicted gap already reads.
    const evicted = { cursor: full.cursor, complete: false, events: [] };
    expect(preferReadOverLongReplay(evicted, 1)).toBe(evicted);
  });
});

describe("first subscribe of a page that shows data read earlier", () => {
  let now = 1_800_000_000_000;
  const ask = (
    buffer: MemoryReplayBuffer,
    read: PageReadTime,
  ): { complete: boolean; events: number } => {
    const readSeq = seqOfPageRead(read, now) ?? 0;
    const answer = answerPageRead(buffer.prepare(CH, readSeq));
    return { complete: answer.complete, events: answer.events.length };
  };
  /** A list another tab keeps open, with one old event. */
  const liveChannel = (): MemoryReplayBuffer => {
    const buffer = new MemoryReplayBuffer(undefined, () => now);
    buffer.prepare(CH, undefined);
    buffer.append(CH, "__event__", envelope("old"));
    now += 30_000;
    return buffer;
  };

  it("RB-10: asks for a read when something happened since, and replays nothing", () => {
    const buffer = liveChannel();
    const readAt = now;
    now += 300;
    buffer.append(CH, "__event__", envelope("in the gap"));
    now += 300;
    expect(ask(buffer, { readAt })).toEqual({ complete: false, events: 0 });
    expect(ask(buffer, { readAgeMs: 600 })).toEqual({
      complete: false,
      events: 0,
    });
  });

  it("RB-11: costs no read when nothing happened, however long it took", () => {
    const buffer = liveChannel();
    const readAt = now;
    now += 25_000;
    expect(ask(buffer, { readAt })).toEqual({ complete: true, events: 0 });
    expect(ask(buffer, { readAgeMs: 25_000 })).toEqual({
      complete: true,
      events: 0,
    });
  });

  it("RB-12: a list nobody had open still knows whether something happened", () => {
    const published = new MemoryReplayBuffer(undefined, () => now);
    const skipped = new MemoryReplayBuffer(undefined, () => now);
    now += 60_000;
    // An event before the page was rendered, then a quiet page load.
    published.append(CH, "__event__", envelope("yesterday"));
    skipped.noteUnheard(CH);
    now += 20_000;
    const readAt = now;
    now += 9_000;
    expect(ask(published, { readAt }).complete).toBe(true);
    expect(ask(skipped, { readAt }).complete).toBe(true);
    expect(
      ask(new MemoryReplayBuffer(undefined, () => now), { readAt }).complete,
    ).toBe(false);
  });

  it("RB-13: a list nobody had open knows what the page missed", () => {
    for (const miss of [
      (buffer: MemoryReplayBuffer): number =>
        buffer.append(CH, "__event__", envelope("in the gap")),
      (buffer: MemoryReplayBuffer): void => buffer.noteUnheard(CH),
    ]) {
      const buffer = new MemoryReplayBuffer(undefined, () => now);
      now += 60_000;
      const readAt = now;
      now += 300;
      miss(buffer);
      now += 300;
      expect(ask(buffer, { readAt })).toEqual({ complete: false, events: 0 });
      // Once told, the next subscribe resumes from the handed-out position.
      const { cursor } = buffer.prepare(CH, undefined);
      expect(buffer.prepare(CH, cursor).complete).toBe(true);
    }
  });

  it("RB-14: forgets the last event after ten minutes and then trusts nothing older", () => {
    const buffer = new MemoryReplayBuffer(undefined, () => now);
    now += 60_000;
    const readAt = now;
    buffer.noteUnheard(CH);
    now += 11 * 60_000;
    expect(ask(buffer, { readAt }).complete).toBe(false);
  });
});
