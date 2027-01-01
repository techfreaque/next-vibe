/**
 * Divides the processor between the dev server, the shared browser that shows
 * its pages, and the work beside them.
 *
 * Linux shares CPU time between control groups first and between processes
 * second, and `nice` only counts inside one group. Started from a terminal or
 * by an agent, the dev server sat in that terminal's group: pages waited behind
 * every type check, test and agent in it, and a low priority of the caller came
 * along. In a group of its own neither matters. Children follow their parent.
 */

import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";

/** A terminal or an app has 100. */
export const CPU_WEIGHT = { server: 400, browser: 400, work: 20 } as const;
export type CpuShare = Exclude<keyof typeof CPU_WEIGHT, "browser">;

/** Shells of agents and cron jobs do not set XDG_RUNTIME_DIR. */
function runtimeDirectory(): string {
  return (
    process.env["XDG_RUNTIME_DIR"] ??
    `/run/user/${String(process.getuid?.() ?? 0)}`
  );
}

/** Only a user session of systemd can hand out groups: no container has one. */
export function canShareCpu(): boolean {
  return (
    process.platform === "linux" &&
    existsSync(join(runtimeDirectory(), "systemd", "private"))
  );
}

/**
 * Moves this process into a group of its own. Call it before starting children:
 * the ones already running stay behind. Returns whether it has the share.
 */
export async function takeCpuShare(share: CpuShare): Promise<boolean> {
  if (!canShareCpu()) {
    return false;
  }
  const pid = String(process.pid);
  const unit = `vibe-${share}-${pid}.scope`;
  try {
    await promisify(execFile)(
      "busctl",
      [
        "--user",
        "--timeout=5",
        "call",
        "org.freedesktop.systemd1",
        "/org/freedesktop/systemd1",
        "org.freedesktop.systemd1.Manager",
        "StartTransientUnit",
        "ssa(sv)a(sa(sv))",
        unit,
        "fail",
        "3",
        ...["PIDs", "au", "1", pid],
        ...["CPUWeight", "t", String(CPU_WEIGHT[share])],
        ...["CollectMode", "s", "inactive-or-failed"],
        "0",
      ],
      { env: { ...process.env, XDG_RUNTIME_DIR: runtimeDirectory() } },
    );
    // systemd answers before it has moved the process.
    for (let attempt = 0; attempt < 50; attempt++) {
      if (readFileSync("/proc/self/cgroup", "utf8").includes(unit)) {
        return true;
      }
      await delay(20);
    }
  } catch {
    // The command still runs, with the share of whoever started it.
  }
  return false;
}
