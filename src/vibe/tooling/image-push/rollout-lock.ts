/**
 * One rollout per node, whichever machine started it. The lock is a kernel
 * flock on the node held by an SSH session (scripts/ha-rollout-lock.sh), so it
 * ends with this process. Every command image-push sends to a held node runs
 * behind the same script and is refused once another rollout took over.
 */

import type { ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { hostname, userInfo } from "node:os";

import { shellQuote } from "./transfer";

const HEARTBEAT_MS = 15_000;

function workstationUser(): string {
  try {
    return userInfo().username || "unknown";
  } catch {
    // A minimal environment may have no account entry for the current UID.
    return "unknown";
  }
}

/** held: another rollout. alive: takeover refused. step: a step still runs. */
export type RolloutRefusal = "held" | "alive" | "step" | "lost";

export type HoldResult =
  | { ok: true }
  | { ok: false; reason: RolloutRefusal | "unreachable"; holder: string };

/** Starts a remote command with piped stdin and stdout. */
export type RemoteSpawn = (command: string) => ChildProcess;

export class RolloutLock {
  private readonly token = randomUUID();
  private readonly startedAt = new Date().toISOString();
  private child: ChildProcess | null = null;
  private opening: Promise<HoldResult> | null = null;
  private released = false;

  constructor(
    private readonly script: string,
    private readonly tag: string,
    private readonly spawnRemote: RemoteSpawn,
  ) {}

  acquire(takeover: boolean): Promise<HoldResult> {
    return this.open(takeover ? "takeover" : "new");
  }

  /** Wraps a node step; reconnects first when the holding session dropped. */
  async guard(command: string): Promise<string> {
    if (!this.child && !this.released) {
      // A refusal surfaces from the step itself, which checks the token.
      this.opening ??= this.open("rejoin").finally(() => {
        this.opening = null;
      });
      await this.opening;
    }
    return this.command(["run", this.token, command]);
  }

  /** Ends the running step if it only waits. */
  async stop(): Promise<void> {
    const child = this.spawnRemote(this.command(["stop", this.token]));
    child.stdin?.end();
    await new Promise<void>((resolve) => {
      child.once("error", () => resolve());
      child.once("close", () => resolve());
    });
  }

  async release(): Promise<void> {
    this.released = true;
    const { child } = this;
    if (child) {
      await new Promise<void>((resolve) => {
        child.once("close", () => resolve());
        child.stdin?.end();
      });
    }
  }

  private command(args: string[]): string {
    return ["bash", "-c", this.script, "ha-rollout-lock", ...args]
      .map((part, index) => (index < 2 ? part : shellQuote(part)))
      .join(" ");
  }

  private open(mode: "new" | "takeover" | "rejoin"): Promise<HoldResult> {
    const owner = `${workstationUser()}@${hostname()}:${String(process.pid)}`;
    const child = this.spawnRemote(
      this.command(["hold", this.token, owner, this.tag, this.startedAt, mode]),
    );
    return new Promise((resolve) => {
      let output = "";
      let timer: ReturnType<typeof setInterval> | undefined;
      child.stdout?.on("data", (chunk: Buffer) => {
        output += chunk.toString("utf8");
        if (!timer && /^locked$/mu.test(output)) {
          this.child = child;
          timer = setInterval(() => child.stdin?.write("\n"), HEARTBEAT_MS);
          resolve({ ok: true });
        }
      });
      // A dropped session also fails its pending heartbeat; `close` handles it.
      child.stdin?.on("error", () => undefined);
      child.on("error", () =>
        resolve({ ok: false, reason: "unreachable", holder: "" }),
      );
      child.on("close", () => {
        clearInterval(timer);
        if (this.child === child) {
          this.child = null;
        }
        const refused = /^refused\t(\w+)\t(.*)$/mu.exec(output);
        const reason = refused?.[1];
        resolve({
          ok: false,
          reason: isRefusal(reason) ? reason : "unreachable",
          holder: refused?.[2] ?? "",
        });
      });
    });
  }
}

function isRefusal(value: string | undefined): value is RolloutRefusal {
  return (
    value === "held" ||
    value === "alive" ||
    value === "step" ||
    value === "lost"
  );
}
