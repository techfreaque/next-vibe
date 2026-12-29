import { describe, expect, it, mock, spyOn } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { SharedExpiryKv } from "next-vibe/realtime/shared-expiry-store";

import {
  gatedFetch,
  ProviderConcurrencyGate,
  releaseWithBody,
} from "./provider-concurrency-gate";
import {
  PROVIDER_GATE_RELEASE,
  PROVIDER_GATE_WAIT_MS,
  type ProviderGateWaitInit,
} from "./stream-transport";

function gate(initialLimit?: number, maxQueued = 8): ProviderConcurrencyGate {
  return new ProviderConcurrencyGate({
    provider: "fixture",
    initialLimit,
    maxQueued,
  });
}

describe("ProviderConcurrencyGate", () => {
  it("admits every request while no limit is known", async () => {
    const g = gate();
    const tickets = await Promise.all(
      Array.from({ length: 20 }, () => g.acquire(undefined)),
    );
    expect(g.state().inFlight).toBe(20);
    expect(tickets.every((t) => t.waitedMs === 0 && !t.overflow)).toBe(true);
  });

  it("learns the limit from a refusal and holds the next request until a slot frees", async () => {
    const g = gate();
    const running = await Promise.all([
      g.acquire(undefined),
      g.acquire(undefined),
      g.acquire(undefined),
    ]);
    // The third request was refused: the provider served two next to it.
    expect(g.rejected()).toEqual({
      previousLimit: Number.POSITIVE_INFINITY,
      limit: 2,
    });
    running[2]?.release();

    let granted = false;
    const waiting = g.acquire(undefined).then((ticket) => {
      granted = true;
      return ticket;
    });
    await Promise.resolve();
    expect(granted).toBe(false);
    expect(g.state()).toEqual({ limit: 2, inFlight: 2, queued: 1 });

    running[0]?.release();
    const ticket = await waiting;
    expect(ticket.queuedBehind).toBe(1);
    expect(ticket.overflow).toBe(false);
    expect(g.state()).toEqual({ limit: 2, inFlight: 2, queued: 0 });
  });

  // Prod 2026-12-25 18:52:59: a refusal with nothing else in flight set the
  // limit to 1; another turn waited 23 s and the resend 30 s behind a stream.
  it("learns no limit from a refusal while nothing else of ours was in flight", async () => {
    const g = gate();
    const refused = await g.acquire(undefined);
    expect(g.rejected()).toEqual({
      previousLimit: Number.POSITIVE_INFINITY,
      limit: Number.POSITIVE_INFINITY,
    });
    refused.release();
    await g.acquire(undefined);
    const resend = await g.acquire(undefined);
    expect(resend.queuedBehind).toBe(0);
    expect(g.state().inFlight).toBe(2);
  });

  it("keeps a learned limit when a lone request is refused", async () => {
    const g = gate(3);
    await g.acquire(undefined);
    expect(g.rejected()).toEqual({ previousLimit: 3, limit: 3 });
  });

  it("stops waiting on a user stop without taking a slot", async () => {
    const g = gate(1);
    const held = await g.acquire(undefined);
    const abort = new AbortController();
    const waiting = g.acquire(abort.signal);
    abort.abort(new DOMException("stopped", "AbortError"));
    await expect(waiting).rejects.toHaveProperty("name", "AbortError");
    expect(g.state()).toEqual({ limit: 1, inFlight: 1, queued: 0 });
    held.release();
    expect(g.state().inFlight).toBe(0);
  });

  it("sends at once when the queue is full (the provider decides)", async () => {
    const g = gate(1, 1);
    await g.acquire(undefined);
    void g.acquire(undefined);
    const overflow = await g.acquire(undefined);
    expect(overflow.overflow).toBe(true);
    expect(g.state()).toEqual({ limit: 1, inFlight: 2, queued: 1 });
  });

  it("raises the learned limit again while requests are accepted at it", async () => {
    const g = gate(2);
    await g.acquire(undefined);
    await g.acquire(undefined);
    g.accepted();
    g.accepted();
    expect(g.state().limit).toBe(3);
    const third = await g.acquire(undefined);
    expect(third.waitedMs).toBe(0);
  });

  it("releases a slot once, however often release is called", async () => {
    const g = gate(1);
    const ticket = await g.acquire(undefined);
    ticket.release();
    ticket.release();
    expect(g.state().inFlight).toBe(0);
  });
});

describe("gatedFetch", () => {
  const logger = createEndpointLogger(false, "en-US");

  it("hands the wait and releasing provider receipt to its timed fetch", async () => {
    const g = gate(2);
    const requests: Array<ProviderGateWaitInit | undefined> = [];
    const send = mock(
      (
        _input: RequestInfo | URL,
        init?: RequestInit & ProviderGateWaitInit,
      ): Promise<Response> => {
        requests.push(init);
        return Promise.resolve(
          new Response("data: ok\n\n", {
            headers: { "x-request-id": `fixture-${requests.length}` },
          }),
        );
      },
    );
    const fetchGated = gatedFetch(send, g, () => Promise.resolve(false), {
      ...logger,
      info: () => undefined,
    });
    const held = await fetchGated("https://fixture.test", {}, "first-model");
    const other = await fetchGated("https://fixture.test", {}, "other-model");
    const now = Date.now();
    const clock = spyOn(Date, "now").mockReturnValue(now);
    try {
      const queued = fetchGated("https://fixture.test", {}, "m");
      expect(g.state().queued).toBe(1);
      clock.mockReturnValue(now + 30);
      await held.text();
      await (await queued).text();
      expect(requests[0]?.[PROVIDER_GATE_WAIT_MS]).toBeUndefined();
      expect(requests[1]?.[PROVIDER_GATE_RELEASE]).toBeUndefined();
      expect(requests[2]?.[PROVIDER_GATE_WAIT_MS]).toBe(30);
      expect(requests[2]?.[PROVIDER_GATE_RELEASE]).toEqual({
        model: "first-model",
        heldMs: expect.any(Number),
        requestId: "fixture-1",
        httpStatus: 200,
        reason: "body-ended",
      });
    } finally {
      await other.body?.cancel();
      clock.mockRestore();
    }
  });

  it("holds the slot until the response body is read to the end", async () => {
    const g = gate(1);
    const send = mock(() => Promise.resolve(new Response("data: ok\n\n")));
    const fetchGated = gatedFetch(send, g, () => Promise.resolve(false), {
      ...logger,
      info: () => undefined,
    });
    const response = await fetchGated("https://fixture.test", {}, "m");
    expect(g.state().inFlight).toBe(1);
    expect(await response.text()).toBe("data: ok\n\n");
    expect(g.state().inFlight).toBe(0);
  });

  it("frees the slot of a cancelled body", async () => {
    const g = gate(1);
    const fetchGated = gatedFetch(
      () => Promise.resolve(new Response("data: ok\n\n")),
      g,
      () => Promise.resolve(false),
      logger,
    );
    const response = await fetchGated("https://fixture.test", {}, "m");
    await response.body?.cancel();
    expect(g.state().inFlight).toBe(0);
  });

  it("lowers the limit on a concurrency refusal and frees its slot", async () => {
    const g = gate();
    const info = mock(() => undefined);
    const holders = await Promise.all([
      g.acquire(undefined),
      g.acquire(undefined),
    ]);
    const fetchGated = gatedFetch(
      () => Promise.resolve(new Response("{}", { status: 546 })),
      g,
      (response) => Promise.resolve(response.status === 546),
      { ...logger, info },
    );
    const response = await fetchGated("https://fixture.test", {}, "m");
    expect(response.status).toBe(546);
    expect(g.state()).toEqual({ limit: 2, inFlight: 2, queued: 0 });
    expect(info).toHaveBeenCalledWith(
      "[Provider gate] Provider refused for concurrency",
      expect.objectContaining({ status: 546, limit: 2, previousLimit: null }),
    );
    for (const holder of holders) {
      holder.release();
    }
  });

  it("frees the slot when the request itself fails", async () => {
    const g = gate(1);
    const fetchGated = gatedFetch(
      () => Promise.reject(new TypeError("fetch failed")),
      g,
      () => Promise.resolve(false),
      logger,
    );
    await expect(
      fetchGated("https://fixture.test", {}, "m"),
    ).rejects.toThrow("fetch failed");
    expect(g.state().inFlight).toBe(0);
  });

  it("keeps status and headers of the wrapped response", () => {
    const release = mock(() => undefined);
    const wrapped = releaseWithBody(
      new Response("x", { status: 201, headers: { "x-a": "1" } }),
      release,
    );
    expect(wrapped.status).toBe(201);
    expect(wrapped.headers.get("x-a")).toBe("1");
    expect(release).not.toHaveBeenCalled();
  });
});

describe("shared learned limit", () => {
  function kvOf(store: Map<string, string>): () => SharedExpiryKv {
    const kv: SharedExpiryKv = {
      get: async (key) => store.get(key) ?? null,
      setWithTtl: async (key, value) => {
        store.set(key, value);
      },
      setIfAbsent: async () => true,
      delete: async (key) => {
        store.delete(key);
      },
      countWithPrefix: async (prefix) =>
        [...store.keys()].filter((key) => key.startsWith(prefix)).length,
    };
    return () => kv;
  }

  it("splits the limit between the live nodes and gives a crashed node's share back", async () => {
    const store = new Map<string, string>();
    store.set("provider-gate:limit:fixture", "4");
    const a = new ProviderConcurrencyGate({
      provider: "fixture",
      maxQueued: 8,
      sharedKv: kvOf(store),
      nodeId: "a",
    });
    const b = new ProviderConcurrencyGate({
      provider: "fixture",
      maxQueued: 8,
      sharedKv: kvOf(store),
      nodeId: "b",
    });
    // Both register, then each reads the count of live nodes.
    await a.acquire(undefined);
    await b.acquire(undefined);
    await b.acquire(undefined);
    expect(b.liveNodeCount).toBe(2);
    // Share = 4 / 2 = 2: b has two running and a third waits.
    let granted = false;
    void b.acquire(undefined).then(() => {
      granted = true;
    });
    await Promise.resolve();
    expect(granted).toBe(false);
    expect(b.state().queued).toBe(1);
    // Node a's key expires: the next sync gives b the whole limit.
    store.delete("provider-gate:node:fixture:a");
    // Force a sync by reading through the public path after the interval.
    const realNow = Date.now;
    Date.now = (): number => realNow() + 10_000;
    try {
      await b.acquire(undefined);
    } finally {
      Date.now = realNow;
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(b.liveNodeCount).toBe(1);
    expect(granted).toBe(true);
  });

  it("hands the limit one node learned to a node that has not met a refusal", async () => {
    const store = new Map<string, string>();
    const first = new ProviderConcurrencyGate({
      provider: "fixture",
      maxQueued: 8,
      sharedKv: kvOf(store),
    });
    await Promise.all([
      first.acquire(undefined),
      first.acquire(undefined),
      first.acquire(undefined),
    ]);
    first.rejected();
    expect(store.get("provider-gate:limit:fixture")).toBe("2");

    const second = new ProviderConcurrencyGate({
      provider: "fixture",
      maxQueued: 8,
      sharedKv: kvOf(store),
    });
    await second.acquire(undefined);
    expect(second.state().limit).toBe(2);
  });

  it("keeps its own limit when the shared store fails", async () => {
    const broken: SharedExpiryKv = {
      get: async () => {
        throw new Error("down");
      },
      setWithTtl: async () => {
        throw new Error("down");
      },
      setIfAbsent: async () => false,
      delete: async () => undefined,
    };
    const g = new ProviderConcurrencyGate({
      provider: "fixture",
      maxQueued: 8,
      sharedKv: () => broken,
    });
    const running = await Promise.all([
      g.acquire(undefined),
      g.acquire(undefined),
    ]);
    expect(g.rejected().limit).toBe(1);
    for (const ticket of running) {
      ticket.release();
    }
    await g.acquire(undefined);
    expect(g.state().limit).toBe(1);
  });
});
