/**
 * Redis replay buffer (WS_PUBSUB_TYPE=redis): both HA nodes share one Redis,
 * so a client that drops on S1 and reconnects to S2 resumes without a gap.
 * Two adapter instances play S1 and S2.
 *
 * Needs a Redis at VIBE_TEST_REDIS_URL (default redis://127.0.0.1:6379);
 * no-op when unreachable.
 */

import { connect } from "node:net";

import { Redis } from "ioredis";
import { beforeAll, describe, expect, it } from "vitest";

import type { AnyEndpointEventEnvelope } from "../../core/structured-events";
import { answerPageRead, seqOfPageRead } from "../replay-buffer";
import { RedisPubSubAdapter } from "./redis-adapter";

const REDIS_URL = new URL(
  process.env["VIBE_TEST_REDIS_URL"] ?? "redis://127.0.0.1:6379",
);

async function reachable(): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    const s = connect(Number(REDIS_URL.port || 6379), REDIS_URL.hostname);
    s.setTimeout(1_000);
    s.once("connect", () => {
      s.destroy();
      resolve(true);
    });
    s.once("error", () => resolve(false));
    s.once("timeout", () => {
      s.destroy();
      resolve(false);
    });
  });
}

function tokenEnvelope(token: number): AnyEndpointEventEnvelope {
  return {
    endpointPath: ["replay-test"],
    endpointMethod: "GET",
    eventName: "content-delta",
    responseData: undefined,
    requestData: undefined,
    urlPathParams: {},
    payload: { token },
  };
}

function tokenOf(data: AnyEndpointEventEnvelope): number {
  const payload = data.payload;
  return typeof payload === "object" &&
    payload !== null &&
    "token" in payload &&
    typeof payload.token === "number"
    ? payload.token
    : -1;
}

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const run = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const LIMITS = { windowMs: 60_000, maxEvents: 50, stateTtlMs: 60_000 };

describe("Redis replay buffer (shared by S1 and S2)", () => {
  let available = false;
  let s1: RedisPubSubAdapter;
  let s2: RedisPubSubAdapter;

  beforeAll(async () => {
    available = await reachable();
    s1 = new RedisPubSubAdapter(REDIS_URL.toString(), LIMITS);
    s2 = new RedisPubSubAdapter(REDIS_URL.toString(), LIMITS);
  });

  it("RR-1: events published on S1 while the client is away are replayed by S2, in order", async () => {
    if (!available) {
      return;
    }
    const channel = `ch-${run}-switch`;
    // Client subscribed on S1: S1 created the shared replay state.
    const first = await s1.prepareReplay(channel, undefined);
    expect(first.complete).toBe(true);

    // Client drops; S1 keeps streaming.
    for (let i = 0; i < 20; i++) {
      s1.publish(channel, "__event__", tokenEnvelope(i));
    }
    await delay(200);

    // Client reconnects to S2 with the cursor it got from S1.
    const resumed = await s2.prepareReplay(channel, first.cursor);
    expect(resumed.complete).toBe(true);
    expect(resumed.events.map((e) => tokenOf(e.data))).toEqual([
      ...Array.from({ length: 20 }).keys(),
    ]);
    // The stored text is what the browser gets, with the channel added.
    expect(resumed.events.map((e) => e.serialized)).toEqual(
      resumed.events.map(({ seq, event, data }) =>
        JSON.stringify({ seq, event, data }),
      ),
    );
    const seqs = resumed.events.map((e) => e.seq);
    expect(seqs).toEqual(seqs.toSorted((a, b) => a - b));
    expect(new Set(seqs).size).toBe(20);
    expect(resumed.cursor).toBe(seqs[seqs.length - 1]);

    // Resuming mid-way replays only the rest.
    const mid = await s2.prepareReplay(channel, seqs[9]);
    expect(mid.events.map((e) => tokenOf(e.data))).toEqual(
      [...Array.from({ length: 10 }).keys()].map((i) => i + 10),
    );
  });

  it("RR-2: live delivery to the other node carries the same seq as the buffer", async () => {
    if (!available) {
      return;
    }
    const channel = `ch-${run}-live`;
    const live: Array<{ token: number; seq: number }> = [];
    const inline: number[] = [];
    const unsubscribe = s2.subscribe(channel, (event, data, seq, serialized) => {
      expect(event).toBe("__event__");
      expect(serialized).toBe(JSON.stringify({ seq, event, data }));
      live.push({ token: tokenOf(data), seq });
    });
    const unsubscribeInline = s2.subscribe(channel, (_event, data) => {
      inline.push(tokenOf(data));
    });
    try {
      await s2.whenSubscribed(channel);
      const { cursor } = await s2.prepareReplay(channel, undefined);
      for (let i = 0; i < 5; i++) {
        s1.publish(channel, "__event__", tokenEnvelope(i));
      }
      await delay(200);
      expect(live.map((e) => e.token)).toEqual([0, 1, 2, 3, 4]);
      const replay = await s1.prepareReplay(channel, cursor);
      expect(replay.events.map((e) => e.seq)).toEqual(live.map((e) => e.seq));
      unsubscribe();
      s1.publish(channel, "__event__", tokenEnvelope(5));
      await delay(200);
      expect(live).toHaveLength(5);
      expect(inline).toEqual([0, 1, 2, 3, 4, 5]);
    } finally {
      unsubscribe();
      unsubscribeInline();
    }
  });

  it("keeps live delivery for older frames that need to be serialized again", async () => {
    if (!available) {
      return;
    }

    const channel = `ch-${run}-legacy`;
    const publisher = new Redis(REDIS_URL.toString());
    const received: Array<{ seq: number; serialized?: string }> = [];
    const unsubscribe = s2.subscribe(channel, (_event, _data, seq, serialized) => {
      received.push({ seq, serialized });
    });
    try {
      await s2.whenSubscribed(channel);
      const event = "__event__";
      const data = tokenEnvelope(1);
      await publisher.publish(channel, JSON.stringify({ event, data }));
      await publisher.publish(
        channel,
        JSON.stringify({ seq: 1, event, data, channel }),
      );
      await delay(200);
      expect(received).toEqual([
        { seq: 0, serialized: undefined },
        { seq: 1, serialized: undefined },
      ]);
    } finally {
      unsubscribe();
      publisher.disconnect();
    }
  });

  it("RR-5: events published while Redis had dropped the subscriber arrive once and in order", async () => {
    if (!available) {
      return;
    }
    const channel = `ch-${run}-dropped`;
    const seen: number[] = [];
    const gaps: number[] = [];
    const unsubscribe = s2.subscribe(
      channel,
      (_event, data) => {
        seen.push(tokenOf(data));
      },
      (cursor) => gaps.push(cursor),
    );
    const admin = new Redis(REDIS_URL.toString());
    const dropSubscriber = async (): Promise<void> => {
      const list = String(await admin.client("LIST"));
      const line = list
        .split("\n")
        .find((entry) => entry.includes(` name=${s2SubscriberName()} `));
      const id = /^id=(\d+)/.exec(line ?? "")?.[1];
      expect(id).toBeDefined();
      await admin.client("KILL", "ID", Number(id));
    };
    const s2SubscriberName = (): string =>
      s2["subscriber"]?.options.connectionName ?? "";
    try {
      await s2.whenSubscribed(channel);
      await s2.prepareReplay(channel, undefined);
      s1.publish(channel, "__event__", tokenEnvelope(0));
      await delay(100);
      await dropSubscriber();
      for (let i = 1; i <= 10; i++) {
        s1.publish(channel, "__event__", tokenEnvelope(i));
      }
      await delay(800);
      s1.publish(channel, "__event__", tokenEnvelope(11));
      await delay(100);
      expect(seen).toEqual([...Array.from({ length: 12 }).keys()]);
      expect(gaps).toEqual([]);

      // More than the store keeps: listeners are told to read again.
      await dropSubscriber();
      for (let i = 0; i < LIMITS.maxEvents + 10; i++) {
        s1.publish(channel, "__event__", tokenEnvelope(100 + i));
      }
      await delay(800);
      expect(gaps).toHaveLength(1);
      s1.publish(channel, "__event__", tokenEnvelope(999));
      await delay(100);
      expect(seen.at(-1)).toBe(999);
    } finally {
      unsubscribe();
      admin.disconnect();
    }
  });

  it("RR-3: a gap past the cap, or a channel without state, is incomplete", async () => {
    if (!available) {
      return;
    }
    const channel = `ch-${run}-cap`;
    const { cursor } = await s1.prepareReplay(channel, undefined);
    for (let i = 0; i < LIMITS.maxEvents + 10; i++) {
      s1.publish(channel, "__event__", tokenEnvelope(i));
    }
    await delay(300);
    const tooOld = await s2.prepareReplay(channel, cursor);
    expect(tooOld.complete).toBe(false);
    expect(tooOld.events).toEqual([]);

    // A client that was barely behind still resumes from the buffer.
    const all = await s2.prepareReplay(channel, tooOld.cursor - 1);
    expect(all.complete).toBe(true);

    // Never-subscribed channel: nothing is known from before this store began.
    const unknown = await s2.prepareReplay(`ch-${run}-unknown`, 1_000);
    expect(unknown.complete).toBe(false);
  });

  it("RR-4: multi-channel coalesced burst preserves order and flushes ahead of prepareReplay", async () => {
    if (!available) {
      return;
    }
    const chA = `ch-${run}-batch-a`;
    const chB = `ch-${run}-batch-b`;
    const startA = await s1.prepareReplay(chA, undefined);
    const startB = await s1.prepareReplay(chB, undefined);

    // 40 interleaved events per channel (80 total > MAX_REDIS_PUBLISH_BATCH = 64).
    for (let i = 0; i < 40; i++) {
      s1.publish(chA, "__event__", tokenEnvelope(i));
      s1.publish(chB, "__event__", tokenEnvelope(100 + i));
    }

    // Immediate prepareReplay on the same adapter must see all 40 events in order.
    const replayA = await s1.prepareReplay(chA, startA.cursor);
    const replayB = await s1.prepareReplay(chB, startB.cursor);
    expect(replayA.complete).toBe(true);
    expect(replayB.complete).toBe(true);
    expect(replayA.events.map((e) => tokenOf(e.data))).toEqual([
      ...Array.from({ length: 40 }).keys(),
    ]);
    expect(replayB.events.map((e) => tokenOf(e.data))).toEqual(
      [...Array.from({ length: 40 }).keys()].map((i) => 100 + i),
    );
    const seqsA = replayA.events.map((e) => e.seq);
    const seqsB = replayB.events.map((e) => e.seq);
    expect(seqsA).toEqual(seqsA.toSorted((a, b) => a - b));
    expect(seqsB).toEqual(seqsB.toSorted((a, b) => a - b));
  });

  it("RR-5: a page rendered on one node learns on the other what it missed, with nobody listening", async () => {
    if (!available) {
      return;
    }
    const quiet = `ch-${run}-unheard-quiet`;
    const missed = `ch-${run}-unheard-missed`;
    s1.publish(quiet, "__event__", tokenEnvelope(1));
    s1.publish(missed, "__event__", tokenEnvelope(1));
    await delay(1_500);
    const readSeq = seqOfPageRead({ readAt: Date.now() }, Date.now());
    s1.publish(missed, "__event__", tokenEnvelope(2));
    await delay(200);

    const nothing = await s2.prepareReplay(quiet, readSeq);
    expect(answerPageRead(nothing).complete).toBe(true);
    const something = await s2.prepareReplay(missed, readSeq);
    expect(answerPageRead(something).complete).toBe(false);

    // From here on the channel resumes like any other, on either node.
    s2.publish(missed, "__event__", tokenEnvelope(3));
    await delay(200);
    const resumed = await s1.prepareReplay(missed, something.cursor);
    expect(resumed.complete).toBe(true);
    expect(resumed.events.map((e) => tokenOf(e.data))).toEqual([3]);
  });

  it("RR-6: after the store lost its data nothing from before counts as quiet", async () => {
    if (!available) {
      return;
    }
    const { default: Redis } = await import("ioredis");
    const redis = new Redis(REDIS_URL.toString());
    const channel = `ch-${run}-restart`;
    const before = Date.now() * 1000;
    await redis.del("vibe:ws:rb:epoch");
    await redis.quit();
    await delay(20);
    expect((await s1.prepareReplay(channel, before)).complete).toBe(false);
  });

  it("RR-7: an event whose channel state expired is not forgotten", async () => {
    if (!available) {
      return;
    }
    const { default: Redis } = await import("ioredis");
    const redis = new Redis(REDIS_URL.toString());
    const channel = `ch-${run}-expired`;
    const { cursor } = await s1.prepareReplay(channel, undefined);
    s1.publish(channel, "__event__", tokenEnvelope(1));
    await delay(200);
    const expire = (): Promise<number> =>
      redis.del(`vibe:ws:rb:st:${channel}`, `vibe:ws:rb:ev:${channel}`);
    await expire();
    expect((await s2.prepareReplay(channel, cursor)).complete).toBe(false);
    // Still known after a second expiry with no event in between.
    await expire();
    expect((await s2.prepareReplay(channel, cursor)).complete).toBe(false);
    await redis.quit();
  });
});
