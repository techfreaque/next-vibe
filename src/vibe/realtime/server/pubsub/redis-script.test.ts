/**
 * Replay scripts run by SHA (EVALSHA) and fall back to EVAL only when Redis
 * lost its script cache. A publish burst used to ship the full Lua source
 * with every event and stalled the event loop (prod 2026-11-27 09:34).
 */

import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  buildPublishBatchArgs,
  MAX_REDIS_PUBLISH_BATCH,
  PUBLISH_BATCH,
  PUBLISHER_OPTIONS,
  RedisPublishBatcher,
  type ReplayScript,
  runReplayScript,
  type ScriptClient,
} from "./redis-adapter";

const SOURCE = "return redis.call('GET', KEYS[1])";
const SCRIPT: ReplayScript = {
  source: SOURCE,
  sha: createHash("sha1").update(SOURCE).digest("hex"),
};

function fakeClient(
  cached: boolean,
  failWith?: string,
): {
  client: ScriptClient<string>;
  calls: string[];
} {
  const calls: string[] = [];
  const client: ScriptClient<string> = {
    evalsha: (sha, numKeys, ...args) => {
      calls.push(`evalsha ${sha} ${String(numKeys)} ${args.join(",")}`);
      if (failWith) {
        return Promise.reject(new Error(failWith));
      }
      if (!cached) {
        return Promise.reject(
          new Error("NOSCRIPT No matching script. Please use EVAL."),
        );
      }
      return Promise.resolve("ok-sha");
    },
    eval: (script, numKeys, ...args) => {
      calls.push(`eval ${script} ${String(numKeys)} ${args.join(",")}`);
      return Promise.resolve("ok-eval");
    },
  };
  return { client, calls };
}

describe("runReplayScript", () => {
  it("sends only the SHA when Redis has the script cached", async () => {
    const { client, calls } = fakeClient(true);
    await expect(runReplayScript(client, SCRIPT, 1, ["k", 5])).resolves.toEqual(
      { ok: true, reply: "ok-sha" },
    );
    expect(calls).toEqual([`evalsha ${SCRIPT.sha} 1 k,5`]);
  });

  it("loads the source once on NOSCRIPT", async () => {
    const { client, calls } = fakeClient(false);
    await expect(runReplayScript(client, SCRIPT, 1, ["k"])).resolves.toEqual({
      ok: true,
      reply: "ok-eval",
    });
    expect(calls).toEqual([`evalsha ${SCRIPT.sha} 1 k`, `eval ${SOURCE} 1 k`]);
  });

  it("does not hide other errors (Redis unreachable)", async () => {
    const { client, calls } = fakeClient(true, "Connection is closed.");
    await expect(runReplayScript(client, SCRIPT, 1, ["k"])).resolves.toEqual({
      ok: false,
      error: "Connection is closed.",
    });
    expect(calls).toHaveLength(1);
  });

  it("coalesces a burst into one write per tick", () => {
    expect(PUBLISHER_OPTIONS.enableAutoPipelining).toBe(true);
    expect(PUBLISHER_OPTIONS.maxRetriesPerRequest).toBe(1);
  });
});

describe("RedisPublishBatcher", () => {
  const limits = { windowMs: 60_000, maxEvents: 50, stateTtlMs: 120_000 };

  it("deduplicates channel replay keys in buildPublishBatchArgs", () => {
    const packed = buildPublishBatchArgs(
      [
        { channel: "ch-a", body: '"event":"a","data":{}}' },
        { channel: "ch-b", body: '"event":"b","data":{}}' },
        { channel: "ch-a", body: '"event":"c","data":{}}' },
      ],
      limits,
    );
    // 2 store keys + 3 keys per unique channel (ch-a, ch-b) = 8 keys
    expect(packed.numKeys).toBe(8);
    expect(packed.args.slice(0, 8)).toEqual([
      "vibe:ws:rb:seq",
      "vibe:ws:rb:epoch",
      "vibe:ws:rb:ev:ch-a",
      "vibe:ws:rb:st:ch-a",
      "vibe:ws:rb:last:ch-a",
      "vibe:ws:rb:ev:ch-b",
      "vibe:ws:rb:st:ch-b",
      "vibe:ws:rb:last:ch-b",
    ]);
    // ARGV: limits (4) + 3 events * 3 fields (chIdx, channel, body)
    expect(packed.args.slice(8)).toEqual([
      60_000,
      50,
      120_000,
      600_000,
      1,
      "ch-a",
      '"event":"a","data":{}}',
      2,
      "ch-b",
      '"event":"b","data":{}}',
      1,
      "ch-a",
      '"event":"c","data":{}}',
    ]);
  });

  it("coalesces same-tick publishes into a single PUBLISH_BATCH EVALSHA", async () => {
    const { client, calls } = fakeClient(true);
    const enqueueSamples: number[] = [];
    const batcher = new RedisPublishBatcher(
      () => client,
      limits,
      (ms) => {
        enqueueSamples.push(ms);
      },
    );

    for (let i = 0; i < 20; i++) {
      batcher.enqueue({ channel: "ch-stream", body: `"i":${String(i)}}` });
    }
    expect(calls).toHaveLength(0);

    await new Promise<void>((resolve) => {
      setImmediate(resolve);
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain(`evalsha ${PUBLISH_BATCH.sha} 5 `);
    expect(enqueueSamples).toHaveLength(1);
  });

  it("yields between batches when a Redis connection recovers", async () => {
    const { client, calls } = fakeClient(true);
    let connected = false;
    const batcher = new RedisPublishBatcher(
      () => connected ? client : null,
      limits,
      () => undefined,
    );
    for (let i = 0; i < MAX_REDIS_PUBLISH_BATCH * 2 + 1; i++) {
      batcher.enqueue({ channel: "ch-recover", body: `"i":${String(i)}}` });
    }
    connected = true;
    batcher.scheduleFlush();
    batcher.scheduleFlush();
    await new Promise<void>((resolve) => {
      setImmediate(resolve);
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('"i":0}');
    expect(calls[0]).toContain('"i":63}');
    batcher.flush();
    expect(calls).toHaveLength(3);
    expect(calls[1]).toContain('"i":64}');
    expect(calls[2]).toContain('"i":128}');
  });

  it("flushes immediately at MAX_REDIS_PUBLISH_BATCH and drains remainder on flush()", () => {
    const { client, calls } = fakeClient(true);
    const batcher = new RedisPublishBatcher(
      () => client,
      limits,
      () => undefined,
    );

    const total = MAX_REDIS_PUBLISH_BATCH + 12;
    for (let i = 0; i < total; i++) {
      batcher.enqueue({ channel: "ch-burst", body: `"i":${String(i)}}` });
    }
    // First 64 flushed synchronously on reaching the cap; 12 queued for setImmediate.
    expect(calls).toHaveLength(1);

    // Explicit flush() (used before prepareReplay) drains the remaining 12 synchronously.
    batcher.flush();
    expect(calls).toHaveLength(2);
  });
});
