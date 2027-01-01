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
  it("counts every edge-forwarded request under the edge the visitor reached", async () => {
    const store = memoryStore();
    // This app is s1. A first lane and a last lane both prove s1's edge
    // answered; the last-lane header is empty unless it is the last lane.
    note(
      { "x-vibe-edge-request-id": EDGE_ID, [EDGE_LAST_LANE_HEADER]: "" },
      store,
      "s1",
    );
    note(
      { "x-vibe-edge-request-id": EDGE_ID, [EDGE_LAST_LANE_HEADER]: "1" },
      store,
      "s1",
    );
    note({ "x-vibe-edge-request-id": EDGE_ID }, store, "s1", T0 + 61_000);
    // Relayed by the peer edge (s2 under prefer-peer): s2's edge served it.
    note(
      {
        "x-vibe-edge-request-id": EDGE_ID,
        "x-vibe-edge-relayed": "1",
        [EDGE_LAST_LANE_HEADER]: "1",
      },
      store,
      "s1",
    );
    // Not through an edge, or HA_NODE unset.
    note({}, store, "s1");
    note({ "x-vibe-edge-request-id": EDGE_ID }, store, null);
    await flushEdgeServed(store);

    expect(await readEdgeServedWindow("s1", T0, T0 + 61_000, store)).toEqual({
      node: "s1",
      minutes: {
        "2026-12-19T14:35:00.000Z": 2,
        "2026-12-19T14:36:00.000Z": 1,
      },
    });
    expect(await readEdgeServedWindow("s2", T0, T0 + 61_000, store)).toEqual({
      node: "s2",
      minutes: {
        "2026-12-19T14:35:00.000Z": 1,
        "2026-12-19T14:36:00.000Z": 0,
      },
    });
  });

  it("leaves out a minute whose counts cannot be written yet (prod 76VcMk1v9iafeBT3)", async () => {
    const store = memoryStore();
    note({ "x-vibe-edge-request-id": EDGE_ID }, store);
    await flushEdgeServed(store);
    const nextMinute = Date.UTC(2026, 11, 19, 14, 36);
    const read = (from: number, now: number): ReturnType<
      typeof readEdgeServedWindow
    > => readEdgeServedWindow("s2", from, nextMinute + 3_000, store, now);

    expect((await read(T0, nextMinute + 3_600))?.minutes).toEqual({
      "2026-12-19T14:35:00.000Z": 1,
    });
    // Two flushes later the same zero is a gap.
    expect((await read(T0, nextMinute + 20_000))?.minutes).toEqual({
      "2026-12-19T14:35:00.000Z": 1,
      "2026-12-19T14:36:00.000Z": 0,
    });
    // Nothing but the young minute is no proof at all.
    expect(await read(nextMinute, nextMinute + 3_600)).toBeNull();
  });

  it("answers null (no proof) for an unknown node, a bad or too long window, or no store", async () => {
    const store = memoryStore();
    expect(await readEdgeServedWindow(null, T0, T0, store)).toBeNull();
    expect(await readEdgeServedWindow("s3", T0, T0, store)).toBeNull();
    expect(await readEdgeServedWindow("s1", T0, T0 - 1, store)).toBeNull();
    expect(
      await readEdgeServedWindow("s1", T0, T0 + 3 * 60 * 60_000, store),
    ).toBeNull();
    const unavailable: EdgeServedStore = {
      add: () => Promise.resolve(),
      read: () => Promise.resolve(null),
    };
    expect(await readEdgeServedWindow("s1", T0, T0, unavailable)).toBeNull();
  });
});
