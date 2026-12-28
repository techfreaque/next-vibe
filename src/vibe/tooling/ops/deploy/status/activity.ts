import "server-only";

import { readlink } from "node:fs/promises";
import { sep } from "node:path";

import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";

import { execOpsCommand } from "../../source-reader";
import type { DeployStatus } from "./schema";

type DeployActivity = DeployStatus["activity"] & { testRunId?: number };
type ProcessRow = { pid: number; parent: number; args: string };

function parseProcesses(list: string): ProcessRow[] {
  return list.split("\n").flatMap((line) => {
    const match = /^\s*(\d+)\s+(\d+)\s+(\S.*)$/u.exec(line);
    return match?.[3]
      ? [{ pid: Number(match[1]), parent: Number(match[2]), args: match[3] }]
      : [];
  });
}

function isDeployment(args: string): boolean {
  // Start at the executable so arguments to an unrelated shell command cannot look like a deploy.
  return (
    /^vibe-(?:ops-deploy|image-push)\s+\S*\/vibe-runtime\.ts(?:\s|$)/u.test(
      args,
    ) ||
    /^(?:\S*\/(?:bun|vibe)|bun|vibe)\s+(?:\S*\/vibe\s+)?(?:ops-deploy|image-push)(?:\s|$)/u.test(
      args,
    ) ||
    /^(?:\S*\/)?(?:bash|sh)\s+\S*(?:deploy-scripts\/r[\da-z]+|deploy-head)\.sh(?:\s|$)/u.test(
      args,
    )
  );
}

export async function inspectDeployActivity(
  list: string,
  inCheckout: (pid: number) => Promise<boolean>,
): Promise<DeployActivity> {
  const processes = parseProcesses(list);
  const runners = (
    await Promise.all(
      processes
        .filter(({ args }) => isDeployment(args))
        .map(async (row) => ((await inCheckout(row.pid)) ? row : null)),
    )
  ).filter((row) => row !== null);
  if (runners.length === 0) {
    return { stage: "idle", target: null };
  }
  const pids = new Set(runners.map(({ pid }) => pid));
  const pending = [...pids];
  const children = new Map<number, ProcessRow[]>();
  for (const row of processes) {
    const siblings = children.get(row.parent) ?? [];
    siblings.push(row);
    children.set(row.parent, siblings);
  }
  for (const pid of pending) {
    for (const child of children.get(pid) ?? []) {
      if (!pids.has(child.pid)) {
        pids.add(child.pid);
        pending.push(child.pid);
      }
    }
  }
  const args = processes
    .filter(({ pid }) => pids.has(pid))
    .map((row) => row.args);
  const targetCandidates = new Set(
    runners.flatMap((row) => {
      const parsed = healthRevisionSchema.safeParse(
        /(?:^|\s)--commit(?:=|\s+)(\S+)/u.exec(row.args)?.[1],
      );
      return parsed.success ? [parsed.data] : [];
    }),
  );
  const target =
    targetCandidates.size === 1 ? ([...targetCandidates][0] ?? null) : null;
  if (
    args.some((line) =>
      /(?:^|\s)\S*prod-browser-smoke\.mjs(?:\s|$)/u.test(line),
    )
  ) {
    return { stage: "smoke", target };
  }
  // Ahead of the gate: `--mode=check` names the gate for its whole life.
  const testRun = args
    .map((line) => /^(?:\S*\/)?gh run watch (\d+)(?:\s|$)/u.exec(line)?.[1])
    .find((id) => id !== undefined);
  if (testRun) {
    return { stage: "tests", target, testRunId: Number(testRun) };
  }
  if (
    args.some((line) =>
      /(?:^|\s)(?:\S*\/)?vibe\s+(?:check|gen)(?:\s|$)|^vibe-(?:check|gen)\s+\S*\/vibe-runtime\.ts(?:\s|$)|(?:^|\s)--(?:checkOnly(?:=true)?|mode=check)(?:\s|$)/u.test(
        line,
      ),
    )
  ) {
    return { stage: "gate", target };
  }
  if (
    args.some((line) =>
      /(?:^|\s)(?:\S*\/)?docker\s+(?:buildx|load|save|push)(?:\s|$)|(?:^|\s)\S*\/image-build\.sh(?:\s|$)/u.test(
        line,
      ),
    )
  ) {
    return { stage: "push", target };
  }
  return { stage: "running", target };
}

export async function readDeployActivity(
  root: string,
  signal: AbortSignal,
): Promise<DeployActivity> {
  try {
    await readlink("/proc/self/cwd");
    const { stdout } = await execOpsCommand(
      "ps",
      ["-ww", "-eo", "pid=,ppid=,args="],
      { signal },
    );
    return await inspectDeployActivity(stdout, async (pid) => {
      const cwd = await readlink(`/proc/${pid}/cwd`).catch(() => null);
      return cwd === root || (cwd?.startsWith(root + sep) ?? false);
    });
  } catch {
    return { stage: "unavailable", target: null };
  }
}
