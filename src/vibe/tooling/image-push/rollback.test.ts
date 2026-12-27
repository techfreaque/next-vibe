/** Which nodes a pair rollback restores. pair-roll.test.ts has the order. */

import { describe, expect, it } from "bun:test";

import type {
  AppliedMigrationRow,
  JournaledMigration,
} from "next-vibe/database/migrate/match";

import {
  HA_NODES,
  type HaNode,
  type NodeInspection,
  type PairInspection,
} from "./pair-roll";
import { migrationsSince, parseNodeInspection, planRollback } from "./rollback";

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
    zoneDrains: [],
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
  it("reads which nodes this box keeps out of its DNS zone", () => {
    const inspect = (row: string): HaNode[] | undefined =>
      parseNodeInspection(
        `${running}\nrollback\t-\t-\ndrained\tno\n${row}applied\t[]\n`,
      )?.zoneDrains;
    expect(inspect("zoneDrains\ts1 s2\n")).toEqual(["s1", "s2"]);
    expect(inspect("zoneDrains\t\n")).toEqual([]);
    expect(inspect("")).toEqual([]);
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
