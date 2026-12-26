/** Which nodes a pair rollback restores, in which order, and how it resumes. */

import { describe, expect, it } from "bun:test";

import type {
  AppliedMigrationRow,
  JournaledMigration,
} from "next-vibe/database/migrate/journal";

import {
  HA_NODES,
  type HaNode,
  migrationsSince,
  type NodeInspection,
  type PairInspection,
  parseNodeInspection,
  planRollback,
  type RollbackNodes,
  runRollback,
} from "./rollback";

const GOOD = "a".repeat(40);
const BAD = "b".repeat(40);
const OLD = "c".repeat(40);
// The two hosts hold their own copies: image IDs never match across nodes.
const image = (node: HaNode, revision: string): string =>
  `sha256:${(node === "s1" ? "1" : "2").repeat(24)}${revision}`;

function inspected(
  node: HaNode,
  running: string,
  rollback: string | null,
  extra: { state?: string; drained?: boolean } = {},
): NodeInspection {
  return {
    running: {
      id: image(node, running),
      revision: running,
      state: extra.state ?? "running",
    },
    rollback: rollback
      ? { id: image(node, rollback), revision: rollback }
      : null,
    drained: extra.drained ?? false,
    applied: [],
  };
}

const bothBad = (): PairInspection => ({
  s1: inspected("s1", BAD, GOOD),
  s2: inspected("s2", BAD, GOOD),
});

describe("parseNodeInspection", () => {
  const running = `running\t${image("s1", BAD)}\t${BAD}\trunning`;
  it("reads the inspection rows", () => {
    expect(
      parseNodeInspection(
        `${running}\nrollback\t${image("s1", GOOD)}\t${GOOD}\ndrained\tno\napplied\t[]\n`,
      ),
    ).toEqual(inspected("s1", BAD, GOOD));
  });
  it("treats a missing or unlabelled image as no rollback", () => {
    for (const row of ["-\t-", `${image("s1", GOOD)}\t`]) {
      expect(
        parseNodeInspection(
          `${running}\nrollback\t${row}\ndrained\tyes\napplied\t-\n`,
        ),
      ).toEqual({
        ...inspected("s1", BAD, null, { drained: true }),
        applied: null,
      });
    }
  });
  it("reads the applied migrations", () => {
    const applied = [{ hash: "h", createdAt: 1700 }];
    expect(
      parseNodeInspection(
        `${running}\nrollback\t-\t-\ndrained\tno\napplied\t${JSON.stringify(applied)}\n`,
      )?.applied,
    ).toEqual(applied);
  });
  it("refuses partial output", () => {
    expect(parseNodeInspection("")).toBeNull();
    expect(parseNodeInspection(running)).toBeNull();
  });
});

describe("planRollback", () => {
  it("restores both nodes when both run the bad build", () => {
    const plan = planRollback(bothBad());
    expect(plan).toMatchObject({ ok: true, revision: GOOD });
    expect(plan.ok && Object.keys(plan.nodes)).toEqual(["s1", "s2"]);
  });
  it("restores only the node that differs from its healthy peer", () => {
    for (const bad of HA_NODES) {
      const pair = bothBad();
      const peer = bad === "s1" ? "s2" : "s1";
      pair[peer] = inspected(peer, GOOD, OLD);
      const plan = planRollback(pair);
      expect(plan).toMatchObject({ ok: true, revision: GOOD });
      expect(plan.ok && Object.keys(plan.nodes)).toEqual([bad]);
    }
  });
  it("refuses without a usable image, before anything changes", () => {
    const reason = (pair: PairInspection, requested?: string): string => {
      const plan = planRollback(pair, requested);
      return plan.ok ? "planned" : plan.reason;
    };
    expect(reason({ ...bothBad(), s1: null })).toBe("nodeUnavailable");
    expect(reason({ ...bothBad(), s2: inspected("s2", BAD, null) })).toBe(
      "noRollbackImage",
    );
    expect(
      reason({ s1: inspected("s1", GOOD, GOOD), s2: inspected("s2", GOOD, GOOD) }),
    ).toBe("rollbackIsRunning");
    expect(reason({ ...bothBad(), s2: inspected("s2", BAD, OLD) })).toBe(
      "rollbackAmbiguous",
    );
    expect(
      reason({ s1: inspected("s1", GOOD, OLD), s2: inspected("s2", BAD, OLD) }),
    ).toBe("rollbackAmbiguous");
    expect(reason(bothBad(), OLD)).toBe("rollbackAmbiguous");
    expect(reason(bothBad(), GOOD)).toBe("planned");
  });
});

/** The two hosts as the drain scripts would leave them after each step. */
class Pair {
  calls: string[] = [];
  constructor(
    readonly nodes: Record<HaNode, NodeInspection>,
    private readonly interruptAfter = Number.POSITIVE_INFINITY,
    private readonly failing = "",
  ) {}

  private step(name: string, change: () => void): Promise<boolean> {
    if (this.calls.length >= this.interruptAfter) {
      return Promise.reject(new Error("interrupted"));
    }
    this.calls.push(name);
    if (name === this.failing) {
      return Promise.resolve(false);
    }
    change();
    // Traffic always has a running node in rotation.
    expect(
      HA_NODES.some(
        (node) =>
          !this.nodes[node].drained &&
          this.nodes[node].running.state === "running",
      ),
    ).toBe(true);
    return Promise.resolve(true);
  }

  run(nodes: RollbackNodes): ReturnType<typeof runRollback> {
    return runRollback(GOOD, nodes, {
      read: () => Promise.resolve(structuredClone(this.nodes)),
      drain: (node) =>
        this.step(`drain ${node}`, () => {
          this.nodes[node].drained = true;
        }),
      swap: (from, to) =>
        this.step(`swap ${from} ${to}`, () => {
          this.nodes[from].drained = false;
          this.nodes[to].drained = true;
        }),
      restore: (node, { toImage }) =>
        this.step(`restore ${node}`, () => {
          const { running, drained } = this.nodes[node];
          expect(drained || running.state === "exited").toBe(true);
          this.nodes[node].running = {
            id: toImage,
            revision: GOOD,
            state: "running",
          };
        }),
      recover: async (node) => {
        await this.step(`recover ${node}`, () => {
          this.nodes[node].drained = false;
        });
      },
      undrain: (node) =>
        this.step(`undrain ${node}`, () => {
          this.nodes[node].drained = false;
        }),
    });
  }
}

function planned(pair: PairInspection): RollbackNodes {
  const plan = planRollback(pair);
  return plan.ok ? plan.nodes : {};
}

function hosts(pair: PairInspection): Record<HaNode, NodeInspection> {
  const { s1, s2 } = pair;
  if (!s1 || !s2) {
    return expect.unreachable("fixture without a node");
  }
  return { s1, s2 };
}

describe("runRollback", () => {
  it("moves traffic like a normal roll when both nodes are bad", async () => {
    const pair = new Pair(hosts(bothBad()));
    expect(await pair.run(planned(pair.nodes))).toBeNull();
    expect(pair.calls).toEqual([
      "drain s1",
      "restore s1",
      "swap s1 s2",
      "restore s2",
      "undrain s1",
      "undrain s2",
    ]);
  });

  it("leaves the healthy node alone when one node is bad", async () => {
    for (const drained of [false, true]) {
      const pair = new Pair({
        s1: inspected("s1", GOOD, OLD),
        s2: inspected("s2", BAD, GOOD, { drained }),
      });
      expect(await pair.run(planned(pair.nodes))).toBeNull();
      expect(pair.calls).toEqual(["drain s2", "restore s2", "undrain s2"]);
    }
  });

  it("starts with a node that already serves nobody", async () => {
    const drained = new Pair({
      s1: inspected("s1", BAD, GOOD),
      s2: inspected("s2", BAD, GOOD, { drained: true }),
    });
    expect(await drained.run(planned(drained.nodes))).toBeNull();
    expect(drained.calls.slice(0, 4)).toEqual([
      "drain s2",
      "restore s2",
      "swap s2 s1",
      "restore s1",
    ]);
    const stopped = new Pair({
      s1: inspected("s1", BAD, GOOD),
      s2: inspected("s2", BAD, GOOD, { state: "exited" }),
    });
    expect(await stopped.run(planned(stopped.nodes))).toBeNull();
    expect(stopped.calls.slice(0, 3)).toEqual([
      "restore s2",
      "drain s1",
      "restore s1",
    ]);
  });

  it("continues from any interruption without restoring a node twice", async () => {
    for (let after = 0; after < 6; after++) {
      const first = new Pair(hosts(bothBad()), after);
      const nodes = planned(first.nodes);
      await expect(first.run(nodes)).rejects.toThrow("interrupted");
      const second = new Pair(first.nodes);
      expect(await second.run(nodes)).toBeNull();
      const restores = [...first.calls, ...second.calls].filter((call) =>
        call.startsWith("restore"),
      );
      expect(restores.toSorted()).toEqual(["restore s1", "restore s2"]);
      for (const node of HA_NODES) {
        expect(second.nodes[node].running.revision).toBe(GOOD);
        expect(second.nodes[node].drained).toBe(false);
      }
    }
  });

  it("returns a failed first node to traffic and keeps a failed second one out", async () => {
    const first = new Pair(hosts(bothBad()), undefined, "restore s1");
    expect(await first.run(planned(first.nodes))).toBe("rollbackFailed");
    expect(first.calls.at(-1)).toBe("recover s1");
    const second = new Pair(hosts(bothBad()), undefined, "restore s2");
    expect(await second.run(planned(second.nodes))).toBe("rollbackFailed");
    expect(second.calls.at(-1)).toBe("restore s2");
    expect(second.nodes.s2.drained).toBe(true);
  });

  it("stops when a node runs an image the rollback does not know", async () => {
    const pair = new Pair(hosts(bothBad()));
    const nodes = planned(pair.nodes);
    pair.nodes.s2.running.id = image("s2", OLD);
    expect(await pair.run(nodes)).toBe("rollbackChanged");
    expect(pair.calls).toEqual([]);
  });
});

describe("migrationsSince", () => {
  const migration = (tag: string, folderMillis: number): JournaledMigration => ({
    tag,
    hash: `hash-${tag}`,
    folderMillis,
    sql: [],
  });
  const row = ({
    hash,
    folderMillis,
  }: JournaledMigration): AppliedMigrationRow => ({
    hash,
    createdAt: folderMillis,
  });
  const a = migration("a", 100);
  const late = migration("late", 150);
  const b = migration("b", 200);
  const c = migration("c", 300);
  const pending = migration("pending", 400);
  const target = [a, b];
  const newer = [a, late, b, c, pending];

  it("names only migrations the database has applied", () => {
    expect(
      migrationsSince(target, [newer, newer], [a, b, c].map(row)),
    ).toEqual(["c"]);
    expect(migrationsSince(target, [newer], [a, b].map(row))).toEqual([]);
  });
  it("names a late migration older than the target's newest", () => {
    expect(
      migrationsSince(target, [newer], [a, b, late].map(row)),
    ).toEqual(["late"]);
  });
  it("knows the target's own late, re-dated and tag-stored migrations", () => {
    expect(migrationsSince([a, late, b], [newer], [b, a, late].map(row))).toEqual(
      [],
    );
    expect(
      migrationsSince(
        target,
        [newer],
        [
          { hash: a.hash, createdAt: 999 },
          { hash: "b", createdAt: 998 },
        ],
      ),
    ).toEqual([]);
  });
  it("lists a row no release names by its date", () => {
    expect(migrationsSince(target, [null], [a, b, late].map(row))).toEqual([
      new Date(150).toISOString(),
    ]);
  });
  it("reports unknown instead of none", () => {
    expect(migrationsSince(null, [newer], [row(a)])).toBeNull();
    expect(migrationsSince(target, [newer], null)).toBeNull();
  });
});
