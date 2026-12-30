/** In which order a release or a rollback moves the pair, and how it resumes. */

import { describe, expect, it } from "bun:test";

import {
  guardDrains,
  HA_NODES,
  type HaNode,
  type NodeInspection,
  type PairRollFailure,
  type PairRollSteps,
  planRelease,
  type RollNodes,
  runPairRoll,
} from "./pair-roll";

const NEW = "a".repeat(40);
const OLD = "b".repeat(40);
const OTHER = "c".repeat(40);
// The two hosts hold their own copies: image IDs never match across nodes.
const image = (node: HaNode, revision: string): string =>
  `sha256:${(node === "s1" ? "1" : "2").repeat(24)}${revision}`;
const peerOf = (node: HaNode): HaNode => (node === "s1" ? "s2" : "s1");

interface Box {
  revision: string;
  state: string;
  /** Its Caddy hands its traffic to the peer. */
  caddy: boolean;
  /** `drain.<node>` files on this box. */
  zone: Set<HaNode>;
}

/** Both hosts, changed one remote command at a time like the real steps. */
class Pair {
  commands: string[] = [];
  readonly boxes: Record<HaNode, Box>;

  constructor(
    s1: Partial<Box> = {},
    s2: Partial<Box> = {},
    private readonly stopAfter = Number.POSITIVE_INFINITY,
    private readonly failing = "",
  ) {
    const box = (changes: Partial<Box>): Box => ({
      revision: OLD,
      state: "running",
      caddy: false,
      ...changes,
      zone: new Set(changes.zone),
    });
    this.boxes = { s1: box(s1), s2: box(s2) };
  }

  inspect(): Record<HaNode, NodeInspection> {
    const read = (node: HaNode): NodeInspection => {
      const { revision, state, caddy, zone } = this.boxes[node];
      return {
        running: { id: image(node, revision), revision, state },
        rollback: null,
        drained: caddy,
        zoneDrains: [...zone],
        applied: [],
      };
    };
    return { s1: read("s1"), s2: read("s2") };
  }

  private async command(name: string, change: () => void): Promise<boolean> {
    if (this.commands.length >= this.stopAfter) {
      return await Promise.reject(new Error("interrupted"));
    }
    this.commands.push(name);
    if (name === this.failing) {
      return false;
    }
    change();
    // Traffic always has a running node behind its own edge.
    expect(
      HA_NODES.some(
        (node) =>
          !this.boxes[node].caddy && this.boxes[node].state === "running",
      ),
    ).toBe(true);
    return true;
  }

  private edgeOn(box: HaNode, node: HaNode): Promise<boolean> {
    return this.command(`${box}: edge-on ${node}`, () => {
      this.boxes[box].zone.add(node);
      if (box === node) {
        this.boxes[box].caddy = true;
      }
    });
  }

  run(
    nodes: RollNodes = planRelease(this.inspect(), {
      s1: image("s1", NEW),
      s2: image("s2", NEW),
    }) ?? {},
    mayDrain: () => Promise<boolean> = () => Promise.resolve(true),
  ): Promise<PairRollFailure | null> {
    const undrain = async (node: HaNode): Promise<boolean> => {
      for (const box of [node, peerOf(node)]) {
        const done = await this.command(`${box}: edge-off ${node}`, () => {
          this.boxes[box].zone.delete(node);
          if (box === node) {
            this.boxes[box].caddy = false;
          }
        });
        if (!done) {
          return false;
        }
      }
      return true;
    };
    const steps: PairRollSteps = {
      read: () => Promise.resolve(this.inspect()),
      drain: async (node) => {
        const peer = peerOf(node);
        // ha-node-drain.sh preflight: never drain both nodes.
        if (
          this.boxes[peer].caddy ||
          HA_NODES.some((box) => this.boxes[box].zone.has(peer))
        ) {
          return false;
        }
        return (await this.edgeOn(peer, node)) && (await this.edgeOn(node, node));
      },
      swap: async (from, to) => {
        for (const box of [from, to]) {
          const done = await this.command(`${box}: soft-swap ${from} ${to}`, () => {
            this.boxes[box].zone.delete(from);
            if (box === from) {
              this.boxes[box].caddy = false;
            }
          });
          if (!done) {
            return false;
          }
        }
        return (await this.edgeOn(from, to)) && (await this.edgeOn(to, to));
      },
      restore: (node) =>
        this.command(`${node}: deploy`, () => {
          expect(
            this.boxes[node].caddy || this.boxes[node].state === "exited",
          ).toBe(true);
          this.boxes[node].revision = NEW;
          this.boxes[node].state = "running";
        }),
      recover: async (node) => {
        await undrain(node);
      },
      undrain,
    };
    return runPairRoll(NEW, nodes, {
      ...steps,
      ...guardDrains(steps, mayDrain),
    });
  }

  deploys(): string[] {
    return this.commands.filter((command) => command.endsWith("deploy"));
  }

  expectFinished(): void {
    for (const node of HA_NODES) {
      expect(this.boxes[node]).toEqual({
        revision: NEW,
        state: "running",
        caddy: false,
        zone: new Set(),
      });
    }
  }
}

const drained = (node: HaNode): Pick<Box, "caddy" | "zone"> => ({
  caddy: true,
  zone: new Set([node]),
});

describe("runPairRoll", () => {
  it("rolls Server 1 first, then hands over to Server 2", async () => {
    const pair = new Pair();
    expect(await pair.run()).toBeNull();
    expect(pair.commands).toEqual([
      "s2: edge-on s1",
      "s1: edge-on s1",
      "s1: deploy",
      "s1: soft-swap s1 s2",
      "s2: soft-swap s1 s2",
      "s1: edge-on s2",
      "s2: edge-on s2",
      "s2: deploy",
      "s2: edge-off s2",
      "s1: edge-off s2",
    ]);
    pair.expectFinished();
  });

  it("continues with the drained Server 2 when Server 1 already runs the release", async () => {
    // Prod r1227i: Server 1 done, Server 2 drained on both boxes. The resume
    // tried to drain Server 1 and every box refused.
    const pair = new Pair(
      { revision: NEW, zone: new Set<HaNode>(["s2"]) },
      drained("s2"),
    );
    expect(await pair.run()).toBeNull();
    expect(pair.deploys()).toEqual(["s2: deploy"]);
    expect(pair.commands.some((command) => command.endsWith("s1"))).toBe(false);
    pair.expectFinished();
  });

  it("only takes a node back into rotation when both run the release", async () => {
    const pair = new Pair(
      { revision: NEW, zone: new Set<HaNode>(["s2"]) },
      { revision: NEW, ...drained("s2") },
    );
    expect(await pair.run()).toBeNull();
    expect(pair.commands).toEqual(["s2: edge-off s2", "s1: edge-off s2"]);
    const done = new Pair({ revision: NEW }, { revision: NEW });
    expect(await done.run()).toBeNull();
    expect(done.commands).toEqual([]);
  });

  it("finishes after a stop behind any remote command, deploying each node once", async () => {
    const whole = new Pair();
    await whole.run();
    for (let stop = 0; stop < whole.commands.length; stop++) {
      const first = new Pair({}, {}, stop);
      await expect(first.run()).rejects.toThrow("interrupted");
      // A resume plans anew from what the nodes run now.
      const second = new Pair(first.boxes.s1, first.boxes.s2);
      expect(await second.run()).toBeNull();
      second.expectFinished();
      expect([...first.deploys(), ...second.deploys()].toSorted()).toEqual([
        "s1: deploy",
        "s2: deploy",
      ]);
    }
  });

  it("starts with a node that already serves nobody", async () => {
    const out = new Pair({ zone: new Set<HaNode>(["s2"]) }, drained("s2"));
    expect(await out.run()).toBeNull();
    expect(out.deploys()).toEqual(["s2: deploy", "s1: deploy"]);
    out.expectFinished();
    const stopped = new Pair({}, { state: "exited" });
    expect(await stopped.run()).toBeNull();
    expect(stopped.commands[0]).toBe("s2: deploy");
    stopped.expectFinished();
  });

  it("returns a failed first node to traffic and keeps a failed second one out", async () => {
    const first = new Pair({}, {}, undefined, "s1: deploy");
    expect(await first.run()).toBe("stepFailed");
    expect(first.boxes.s1).toMatchObject({ revision: OLD, caddy: false });
    const second = new Pair({}, {}, undefined, "s2: deploy");
    expect(await second.run()).toBe("stepFailed");
    expect(second.boxes.s2).toMatchObject({ revision: OLD, caddy: true });
    expect(second.boxes.s1.caddy).toBe(false);
  });

  it("drains nothing during the hoster's work", async () => {
    const pair = new Pair();
    expect(await pair.run(undefined, () => Promise.resolve(false))).toBe(
      "stepFailed",
    );
    expect(pair.commands).toEqual([]);
  });

  it("leaves both nodes serving when the work starts before the second one, and resumes", async () => {
    const pair = new Pair();
    const answers = [true, false];
    expect(
      await pair.run(undefined, () =>
        Promise.resolve(answers.shift() ?? false),
      ),
    ).toBe("stepFailed");
    expect(pair.deploys()).toEqual(["s1: deploy"]);
    expect(pair.boxes.s1).toMatchObject({
      revision: NEW,
      caddy: false,
      zone: new Set(),
    });
    expect(pair.boxes.s2).toMatchObject({
      revision: OLD,
      caddy: false,
      zone: new Set(),
    });
    expect(await pair.run()).toBeNull();
    expect(pair.deploys()).toEqual(["s1: deploy", "s2: deploy"]);
    pair.expectFinished();
  });

  it("starts a stopped node even during the work: nothing leaves rotation for it", async () => {
    const pair = new Pair({ revision: NEW }, { state: "exited" });
    expect(await pair.run(undefined, () => Promise.resolve(false))).toBeNull();
    expect(pair.deploys()).toEqual(["s2: deploy"]);
  });

  it("leaves a healthy peer alone when only one node is planned", async () => {
    const pair = new Pair({ revision: NEW }, {});
    const { s2 } = planRelease(pair.inspect(), {
      s1: image("s1", NEW),
      s2: image("s2", NEW),
    }) ?? {};
    expect(await pair.run({ s2 })).toBeNull();
    expect(pair.deploys()).toEqual(["s2: deploy"]);
    pair.expectFinished();
  });

  it("stops when a node runs an image the plan does not know", async () => {
    const pair = new Pair();
    const nodes = planRelease(pair.inspect(), {
      s1: image("s1", NEW),
      s2: image("s2", NEW),
    });
    pair.boxes.s2.revision = OTHER;
    expect(await pair.run(nodes ?? {})).toBe("changed");
    expect(pair.commands).toEqual([]);
  });
});
