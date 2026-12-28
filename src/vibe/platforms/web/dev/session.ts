import { createHash } from "node:crypto";
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir, hostname } from "node:os";
import { dirname, join } from "node:path";

import { z } from "zod";

import { parseError } from "../../../core/utils/parse-error";
import { findProjectEnvironment } from "../../../env/project-environment";
import { isCodingAgentEnv } from "../../../tooling/check/repository/agent-guard";
import {
  DEV_VITE_SHUTDOWN_GRACE_MS,
  devPidFileFor,
  pidPredatesFile,
} from "../pid";
import { DEV_RENDERER_SESSION_ENV } from "./constants";
import {
  devProcessRole,
  processCwd,
  type ProcessIdentity,
  readProcess,
  readProcessCommand,
} from "./process-identity";
import { acquireDevStartupLock } from "./startup-lock";

type DevRole = "atlas" | "hermes";

const packageIdentity = z.object({
  name: z.string().min(1),
  repository: z.union([z.string(), z.object({ url: z.string() })]).optional(),
});

const sessionRecord = z.object({
  pid: z.number().int().min(2),
  startedAt: z.string().min(1),
  commandLine: z.string().min(1),
  cwd: z.string().min(1),
  port: z.number().int().min(1).max(65535),
});

type Session = z.infer<typeof sessionRecord>;

function projectIdentity(cwd: string): string | undefined {
  try {
    const pkg = packageIdentity.safeParse(
      JSON.parse(readFileSync(join(cwd, "package.json"), "utf8")),
    );
    if (!pkg.success) {
      return undefined;
    }
    const { name, repository } = pkg.data;
    const url = typeof repository === "string" ? repository : repository?.url;
    return JSON.stringify([name, url ?? ""]);
  } catch {
    return undefined;
  }
}

type ProcessStamp = Pick<ProcessIdentity, "pid" | "startedAt" | "commandLine">;

function sameProcess(session: ProcessStamp): boolean {
  const current = readProcess(session.pid);
  return (
    current?.startedAt === session.startedAt &&
    current.commandLine === session.commandLine
  );
}

/** Adopt dev servers started by a version predating the per-role registry. */
function legacySessions(project: string, role: DevRole): Session[] {
  const pids =
    process.platform === "linux"
      ? readdirSync("/proc")
      : process.platform === "darwin"
        ? readProcessCommand("ps", ["-axo", "pid="]).split(/\s+/)
        : [];
  return pids.flatMap((entry) => {
    const pid = Number(entry);
    if (!Number.isSafeInteger(pid) || pid <= 1 || pid === process.pid) {
      return [];
    }
    const candidate = readProcess(pid);
    if (
      !candidate?.startedAt ||
      devProcessRole(candidate.commandLine) !== role
    ) {
      return [];
    }
    const launchDir = processCwd(pid);
    const cwd = launchDir && findProjectEnvironment(launchDir).projectRoot;
    if (!launchDir || !cwd || projectIdentity(cwd) !== project) {
      return [];
    }
    try {
      // The command can be visible before it owns anything. The local PID file
      // identifies which of those processes actually claimed this checkout.
      const path = join(launchDir, devPidFileFor(role === "hermes"));
      const [owner, portLine] = readFileSync(path, "utf8").split(/\r?\n/);
      if (
        Number(owner) !== pid ||
        !pidPredatesFile(pid, statSync(path).mtimeMs)
      ) {
        return [];
      }
      const record = sessionRecord.safeParse({
        ...candidate,
        cwd,
        port: Number(portLine?.match(/^PORT:(\d+)$/)?.[1]),
      });
      return record.success ? [record.data] : [];
    } catch {
      return [];
    }
  });
}

function readSession(path: string): Session | Error | undefined {
  try {
    const record = sessionRecord.safeParse(
      JSON.parse(readFileSync(path, "utf8")),
    );
    return record.success ? record.data : undefined;
  } catch (error) {
    const cause = parseError(error);
    if (
      cause instanceof SyntaxError ||
      ("code" in cause && cause.code === "ENOENT")
    ) {
      return undefined;
    }
    // A read failure must not make a live owner invisible.
    return cause;
  }
}

/** Find only Next renderers belonging to this role, including after a hard crash. */
function nextRenderers(
  marker: string,
  owners: ReadonlyMap<number, Session>,
): ProcessIdentity[] {
  if (process.platform !== "linux") {
    return [];
  }
  return readdirSync("/proc").flatMap((entry) => {
    const pid = Number(entry);
    if (!Number.isSafeInteger(pid) || pid <= 1 || pid === process.pid) {
      return [];
    }
    const candidate = readProcess(pid);
    if (!candidate?.startedAt || !/^next-server(?:\s|$)/.test(candidate.name)) {
      return [];
    }
    try {
      const environment = readFileSync(`/proc/${pid}/environ`, "utf8").split(
        "\0",
      );
      if (environment.includes("NODE_ENV=production")) {
        return [];
      }
      if (environment.includes(`${DEV_RENDERER_SESSION_ENV}=${marker}`)) {
        return [candidate];
      }
    } catch {
      return [];
    }
    // Older launchers did not tag their renderer. Require a live, verified
    // role owner in its ancestry before accepting it during migration.
    for (
      let parent = readProcess(candidate.parentPid);
      parent && parent.pid > 1;
      parent = readProcess(parent.parentPid)
    ) {
      const owner = owners.get(parent.pid);
      if (
        owner?.startedAt === parent.startedAt &&
        owner.commandLine === parent.commandLine
      ) {
        return [candidate];
      }
    }
    return [];
  });
}

function signal(
  session: ProcessStamp,
  value: NodeJS.Signals,
): Error | undefined {
  if (
    session.pid === process.pid ||
    session.pid === process.ppid ||
    !sameProcess(session)
  ) {
    return undefined;
  }
  try {
    process.kill(session.pid, value);
  } catch (error) {
    if (sameProcess(session)) {
      return parseError(error);
    }
  }
  return undefined;
}

async function stopSession(session: ProcessStamp): Promise<string | undefined> {
  const stopError = signal(session, "SIGTERM");
  if (stopError) {
    return stopError.message;
  }
  const grace = Date.now() + DEV_VITE_SHUTDOWN_GRACE_MS + 1000;
  while (sameProcess(session) && Date.now() < grace) {
    await Bun.sleep(100);
  }
  const killError = signal(session, "SIGKILL");
  if (killError) {
    return killError.message;
  }
  const deadline = Date.now() + 2000;
  while (sameProcess(session)) {
    if (Date.now() >= deadline) {
      return `PID ${session.pid} is still running after SIGKILL.`;
    }
    await Bun.sleep(100);
  }
  return undefined;
}

/** Serialize predecessor shutdown, port checks, and publication across checkouts. */
export async function claimDevSession(params: {
  role: DevRole;
  port: number;
  checkPorts: (
    releasingPids: ReadonlySet<number>,
  ) => Promise<string | undefined>;
  onClaim: (rendererMarker: string) => void;
  log: (message: string) => void;
}): Promise<string | undefined> {
  const { role, port, log } = params;
  try {
    const cwd = realpathSync(
      findProjectEnvironment(process.cwd()).projectRoot ?? process.cwd(),
    );
    const project = projectIdentity(cwd);
    const current = readProcess(process.pid);
    const ownSession = sessionRecord.safeParse({ ...current, cwd, port });
    if (
      !project ||
      !ownSession.success ||
      devProcessRole(ownSession.data.commandLine) !== role
    ) {
      return `Could not identify the ${role} development launch in ${cwd}.`;
    }
    const projectKey = createHash("sha256")
      .update(JSON.stringify([hostname(), project]))
      .digest("hex");
    const rendererMarker = `${projectKey}:${role}`;
    const path = join(
      homedir(),
      ".cache",
      "next-vibe",
      "dev-sessions",
      projectKey,
      `${role}.json`,
    );
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    const lock = acquireDevStartupLock(path);
    if (!lock.acquired) {
      return "ownerPid" in lock
        ? `Another ${role} development launch is in progress (PID ${lock.ownerPid}).`
        : `Could not claim the ${role} development session. ${lock.error.message}`;
    }
    try {
      const previous = readSession(path);
      if (previous instanceof Error) {
        return `Could not read the ${role} development session. ${previous.message}`;
      }
      const owners = new Map(
        legacySessions(project, role).map((session) => [session.pid, session]),
      );
      if (
        previous &&
        devProcessRole(previous.commandLine) === role &&
        sameProcess(previous)
      ) {
        owners.set(previous.pid, previous);
      }
      owners.delete(process.pid);
      const renderers = nextRenderers(rendererMarker, owners);
      const related = [...owners.values(), ...renderers].find(
        ({ pid }) =>
          pid === process.ppid || readProcess(pid)?.parentPid === process.pid,
      );
      if (related) {
        return `The ${role} development launch cannot replace its own parent or child (PID ${related.pid}).`;
      }
      if (isCodingAgentEnv(process.env)) {
        const owner = [...owners.values()].find(
          (session) => session.cwd !== cwd,
        );
        if (owner) {
          return `Coding agents cannot replace the shared ${role} dev server on port ${owner.port} (PID ${owner.pid}) from another checkout. It is running in ${owner.cwd}.`;
        }
        const renderer = renderers.find((candidate) => {
          const launchDir = processCwd(candidate.pid);
          return (
            !launchDir || findProjectEnvironment(launchDir).projectRoot !== cwd
          );
        });
        if (renderer) {
          return `Coding agents cannot replace the shared ${role} dev renderer (PID ${renderer.pid}) from another checkout.`;
        }
      }
      const releasingPids = new Set([
        ...owners.keys(),
        ...renderers.map(({ pid }) => pid),
      ]);
      const occupied = await params.checkPorts(releasingPids);
      if (occupied) {
        return occupied;
      }
      for (const owner of owners.values()) {
        log(
          `Stopping ${role} dev on port ${owner.port} (PID ${owner.pid}, ${owner.cwd})`,
        );
        const error = await stopSession(owner);
        if (error) {
          return `Could not stop ${role} dev (PID ${owner.pid}). ${error}`;
        }
      }
      for (const renderer of renderers) {
        if (sameProcess(renderer)) {
          log(`Stopping ${role} dev renderer (PID ${renderer.pid})`);
        }
        const error = await stopSession(renderer);
        if (error) {
          return `Could not stop the ${role} dev renderer (PID ${renderer.pid}). ${error}`;
        }
      }
      if (releasingPids.size > 0) {
        const portError = await params.checkPorts(new Set());
        if (portError) {
          return portError;
        }
      }
      const stagedPath = `${path}.${process.pid}.tmp`;
      writeFileSync(stagedPath, JSON.stringify(ownSession.data), {
        mode: 0o600,
      });
      renameSync(stagedPath, path);
      params.onClaim(rendererMarker);
      return undefined;
    } finally {
      const error = lock.release();
      if (error) {
        log(
          `Could not release the ${role} development startup lock. ${error.message}`,
        );
      }
    }
  } catch (error) {
    return `Could not claim the ${role} development session. ${parseError(error).message}`;
  }
}
