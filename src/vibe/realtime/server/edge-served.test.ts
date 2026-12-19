import { afterEach, describe, expect, it } from "bun:test";

import { EDGE_LAST_LANE_HEADER } from "../core/proxy-timing";
import {
  type EdgeNode,
  type EdgeServedStore,
  flushEdgeServed,
  noteEdgeServedRequest,
  readEdgeServedWindow,
  resetEdgeServedForTest,
} from "./edge-served";

function memoryStore(): EdgeServedStore & {
  counts: Map<string, number>;
} {
  const counts = new Map<string, number>();
  return {
    counts,
    add(node, added) {
      for (const [minute, count] of added) {
        const key = `${node}:${minute}`;
        counts.set(key, (counts.get(key) ?? 0) + count);
      }
      return Promise.resolve();
    },
    read(node, minutes) {
      return Promise.resolve(
        minutes.map((minute) => counts.get(`${node}:${minute}`) ?? 0),
      );
    },
  };
}

const EDGE_ID = "0b8a4f3e-1c2d-4e5f-8a9b-7c6d5e4f3a22";
const T0 = Date.UTC(2026, 11, 19, 14, 35, 10);

function note(
  headers: Record<string, string>,
  store: EdgeServedStore,
  node: EdgeNode | null = "s2",
  at = T0,
): void {
  noteEdgeServedRequest(new Headers(headers), at, node ?? undefined, store);
}

afterEach(() => resetEdgeServedForTest());

describe("edge-served counts", () => {
  it("counts only first-lane requests our edge forwarded, per node and minute", async () => {
    const store = memoryStore();
    // Every proxied request carries the last-lane header, empty unless it
    // is the last lane (prod r1219m: has() counted nothing).
    note({ "x-vibe-edge-request-id": EDGE_ID, [EDGE_LAST_LANE_HEADER]: "" }, store);
    note({ "x-vibe-edge-request-id": EDGE_ID }, store, "s2", T0 + 61_000);
    // Relayed by the peer edge: says nothing about this node's edge.
    note(
      { "x-vibe-edge-request-id": EDGE_ID, [EDGE_LAST_LANE_HEADER]: "1" },
      store,
    );
    note(
      { "x-vibe-edge-request-id": EDGE_ID, "x-ha-relayed-data": "1" },
      store,
    );
    // Not through an edge, or HA_NODE unset.
    note({}, store);
    note({ "x-vibe-edge-request-id": EDGE_ID }, store, null);
    await flushEdgeServed("s2", store);

    expect(
      await readEdgeServedWindow("s2", T0, T0 + 61_000, store),
    ).toEqual({
      node: "s2",
      minutes: {
        "2026-12-19T14:35:00.000Z": 1,
        "2026-12-19T14:36:00.000Z": 1,
      },
    });
    expect(
      Object.values(
        (await readEdgeServedWindow("s1", T0, T0, store))?.minutes ?? {},
      ),
    ).toEqual([0]);
  });

  it("answers null (no proof) for an unknown node, a bad or too long window, or no store", async () => {
    const store = memoryStore();
    expect(await readEdgeServedWindow(null, T0, T0, store)).toBeNull();
    expect(await readEdgeServedWindow("s3", T0, T0, store)).toBeNull();
    expect(await readEdgeServedWindow("s1", T0, T0 - 1, store)).toBeNull();
    expect(
      await readEdgeServedWindow("s1", T0, T0 + 60 * 60_000, store),
    ).toBeNull();
    const unavailable: EdgeServedStore = {
      add: () => Promise.resolve(),
      read: () => Promise.resolve(null),
    };
    expect(await readEdgeServedWindow("s1", T0, T0, unavailable)).toBeNull();
  });
});
