/**
 * Two nodes with one shared board: whenever both are asked to drain, exactly
 * one goes on working, whatever their clocks say and whichever restarts.
 */

import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, expect, it, spyOn } from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import { drainRequestedIn } from "./drain";
import {
  type DrainBoard,
  LONGEST_DRAIN_MS,
  overruleReason,
  peerDrainedWithin,
  refereeDrain,
} from "./drain-referee";

const logger = createEndpointLogger(false, defaultLocale);
const start = Date.parse("2026-12-28T11:26:30Z");
const minute = 60_000;
const nodes = ["s1", "s2"] as const;
type NodeName = (typeof nodes)[number];

let dirs: Record<NodeName, string>;
let published: Map<string, number>;
let errors: ReturnType<typeof spyOn<typeof logger, "error">>;
const board: DrainBoard = {
  publish: async (node, requestedAt) => {
    published.set(node, requestedAt);
  },
  read: async (node) => published.get(node) ?? null,
};

beforeEach(() => {
  const dir = (): string => mkdtempSync(join(tmpdir(), "vibe-referee-"));
  dirs = { s1: dir(), s2: dir() };
  published = new Map();
  errors = spyOn(logger, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  errors.mockRestore();
  for (const node of nodes) {
    rmSync(dirs[node], { recursive: true, force: true });
  }
});

function request(node: NodeName, at: number): void {
  const written = new Date(at).toISOString().replace(".000Z", "Z");
  writeFileSync(join(dirs[node], "request"), `${written}\n`);
}

function check(node: NodeName, now: number): Promise<void> {
  return refereeDrain({ logger, node, board, dir: dirs[node], now });
}

function working(): NodeName[] {
  return nodes.filter((node) => !drainRequestedIn(dirs[node]));
}

it("keeps a normal release drain: only one node is asked", async () => {
  request("s1", start);
  await check("s1", start + 90 * minute);
  await check("s2", start + 90 * minute);
  expect(working()).toEqual(["s2"]);
  expect(errors).not.toHaveBeenCalled();
});

it("leaves the node with the older request working when both drain", async () => {
  request("s2", start);
  await check("s2", start);
  request("s1", start + 12 * minute);
  for (const node of ["s1", "s2", "s1", "s2"] as const) {
    await check(node, start + 12 * minute);
  }
  expect(working()).toEqual(["s2"]);
  expect(errors).toHaveBeenCalledTimes(1);
});

it("decides by node name when the requests are about as old", () => {
  for (const apart of [-minute, -1000, 0, 1000, minute]) {
    const s1 = overruleReason({
      node: "s1",
      requestedAt: start,
      peer: { node: "s2", requestedAt: start + apart },
      now: start,
    });
    const s2 = overruleReason({
      node: "s2",
      requestedAt: start + apart,
      peer: { node: "s1", requestedAt: start },
      now: start,
    });
    expect([s1, s2]).toEqual(["both-draining", null]);
  }
});

it("still has a working node when one of two draining nodes restarts", async () => {
  request("s1", start);
  request("s2", start + 12 * minute);
  const now = start + 13 * minute;
  await check("s1", now);
  await check("s2", now);
  await check("s1", now);
  expect(working()).toEqual(["s1"]);

  // The replaced container starts without a request and stops publishing.
  rmSync(join(dirs.s1, "request"));
  rmSync(join(dirs.s1, "overruled"));
  published.delete("s1");
  await check("s1", now + minute);
  await check("s2", now + minute);
  expect(working()).toEqual(["s1"]);

  // Asked again while the other request is still there: the older one works.
  request("s1", now + 2 * minute);
  await check("s1", now + 2 * minute);
  await check("s2", now + 2 * minute);
  expect(working()).toEqual(["s2"]);
});

it("overrules a request no release waits for, and renews with a new one", async () => {
  request("s1", start);
  await check("s1", start + LONGEST_DRAIN_MS + 1);
  expect(working()).toEqual(["s1", "s2"]);
  request("s1", start + LONGEST_DRAIN_MS + minute);
  expect(working()).toEqual(["s2"]);
});

it("never overrules a node whose release already closes its sockets", async () => {
  request("s1", start);
  writeFileSync(join(dirs.s1, "ws-close"), "now");
  published.set("s2", start + 12 * minute);
  await check("s1", start + 12 * minute);
  expect(working()).toEqual(["s2"]);
});

it("forgets the overruled request once it is lifted", async () => {
  request("s1", start);
  published.set("s2", start);
  await check("s1", start);
  expect(readFileSync(join(dirs.s1, "overruled"), "utf-8")).toContain("2026");
  rmSync(join(dirs.s1, "request"));
  await check("s1", start);
  expect(existsSync(join(dirs.s1, "overruled"))).toBe(false);
});

it("tells the peer of a draining node, also while its container is replaced", async () => {
  const s2Sees = (now: number): Promise<boolean> =>
    peerDrainedWithin(3 * minute, { node: "s2", board, now });
  expect(await s2Sees(start)).toBe(false);
  request("s1", start);
  await check("s1", start);
  expect(await s2Sees(start + minute)).toBe(true);
  // The replaced container publishes nothing.
  published.delete("s1");
  expect(await s2Sees(start + 4 * minute)).toBe(true);
  expect(await s2Sees(start + 4 * minute + 1)).toBe(false);
});
