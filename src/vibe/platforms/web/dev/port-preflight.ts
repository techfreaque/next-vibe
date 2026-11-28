import { execFileSync } from "node:child_process";
import { readFileSync, readlinkSync } from "node:fs";
import { createServer } from "node:net";
import { win32 } from "node:path";

import { parseError } from "../../../core/utils/parse-error";
import { DEV_VITE_SHUTDOWN_GRACE_MS } from "../pid";
import { findPortHolders } from "../start/port-holders";
import { DEV_ALIASES } from "./constants";

interface PortProcess {
  pid: number;
  parentPid: number;
  commandLine: string;
  name: string;
  startedAt: string;
}

function commandArgs(commandLine: string): string[] {
  return commandLine.includes("\0")
    ? commandLine.split("\0")
    : (commandLine.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map((arg) =>
        arg.replace(/^["']|["']$/g, ""),
      );
}

export function isVibeDevProcess(commandLine: string, name = ""): boolean {
  const [executable, ...args] = commandArgs(commandLine);
  const runner = win32.basename(executable ?? "").replace(/\.exe$/i, "");
  if (name === "vibe-dev" || runner === "vibe-dev") {
    return true;
  }

  const scriptIndex = args.findIndex((arg) =>
    /^vibe-runtime\.[tj]s$/.test(win32.basename(arg)),
  );
  if (
    scriptIndex === -1 ||
    !/^(bun|node|tsx|vibe-.+)$/.test(runner) ||
    args
      .slice(0, scriptIndex)
      .some(
        (arg, index) =>
          !arg.startsWith("-") &&
          !["run", "tsx"].includes(arg) &&
          args[index - 1] !== "--tsconfig",
      )
  ) {
    return false;
  }

  // The dev command may follow CLI-wide switches such as --hermes or --locale.
  const valuedOptions = new Set([
    "-d",
    "--data",
    "-l",
    "--locale",
    "-o",
    "--output",
    "--platform",
  ]);
  for (let index = scriptIndex + 1; index < args.length; index++) {
    const arg = args[index];
    if (arg === undefined) {
      break;
    }
    if (valuedOptions.has(arg)) {
      index++;
    } else if (!arg.startsWith("-")) {
      return (
        DEV_ALIASES.some((alias) => alias === arg) ||
        arg === "vibe/platforms/web/dev"
      );
    }
  }
  return false;
}

function run(command: string, args: string[]): string {
  try {
    return execFileSync(command, args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 2500,
      windowsHide: true,
    }).trim();
  } catch {
    return "";
  }
}

function listenerPids(port: number): number[] {
  if (process.platform === "win32") {
    const pids = run("netstat", ["-ano"])
      .split("\n")
      .flatMap((line) => {
        const [protocol, local, remote, , pid] = line.trim().split(/\s+/);
        // The foreign endpoint has port zero for listeners, even on localized Windows.
        return protocol === "TCP" &&
          local?.endsWith(`:${port}`) &&
          remote?.endsWith(":0") &&
          Number(pid) > 0
          ? [Number(pid)]
          : [];
      });
    return [...new Set(pids)];
  }
  if (process.platform === "linux") {
    const holders = findPortHolders(port);
    if (holders.length > 0) {
      return holders.map(({ pid }) => pid);
    }
  }
  return run("lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-Fp"])
    .split("\n")
    .filter((line) => /^p[1-9]\d*$/.test(line))
    .map((line) => Number(line.slice(1)));
}

function readProcess(pid: number): PortProcess | undefined {
  if (process.platform === "linux") {
    try {
      const dir = `/proc/${pid}`;
      const stat = readFileSync(`${dir}/stat`, "utf8");
      const endOfName = stat.lastIndexOf(")");
      const fields = stat.slice(endOfName + 2).split(" ");
      const [state, parentPid] = fields;
      if (state === "Z") {
        return undefined;
      }
      return {
        pid,
        parentPid: Number(parentPid),
        commandLine: readFileSync(`${dir}/cmdline`, "utf8"),
        name: stat.slice(stat.indexOf("(") + 1, endOfName),
        startedAt: fields[19] ?? "",
      };
    } catch {
      return undefined;
    }
  }
  if (process.platform === "win32") {
    const [parentPid, startedAt, name, ...args] = run("powershell.exe", [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      `$p = Get-CimInstance Win32_Process -Filter 'ProcessId = ${pid}'; if ($p) { $p.ParentProcessId; $p.CreationDate.Ticks; $p.Name; $p.CommandLine }`,
    ]).split(/\r?\n/);
    if (parentPid && startedAt && name) {
      return {
        pid,
        parentPid: Number(parentPid),
        startedAt,
        name,
        commandLine: args.join(" "),
      };
    }
    return undefined;
  }
  const line = run("ps", [
    "-ww",
    "-p",
    String(pid),
    "-o",
    "ppid=",
    "-o",
    "lstart=",
    "-o",
    "command=",
  ]);
  const match = /^(\d+)\s+(\S+(?:\s+\S+){4})\s+(.+)$/.exec(line);
  if (!match?.[1] || !match[2] || !match[3]) {
    return undefined;
  }
  const [, parentPid, startedAt, commandLine] = match;
  return {
    pid,
    parentPid: Number(parentPid),
    startedAt,
    name: win32.basename(commandArgs(commandLine)[0] ?? ""),
    commandLine,
  };
}

function processCwd(pid: number): string | undefined {
  if (process.platform === "linux") {
    try {
      return readlinkSync(`/proc/${pid}/cwd`);
    } catch {
      return undefined;
    }
  }
  if (process.platform === "darwin") {
    const cwd = run("lsof", ["-a", "-p", String(pid), "-d", "cwd", "-Fn"])
      .split("\n")
      .find((line) => line.startsWith("n"));
    return cwd?.slice(1);
  }
  return undefined;
}

function findDevOwner(listener: PortProcess): PortProcess | undefined {
  let owner = listener;
  // Next's renderer owns the listening FD in Next.js mode. Its command alone
  // also matches standalone Next.js apps, so verify the dev CLI in its ancestry.
  while (
    owner.pid > 1 &&
    owner.pid !== process.pid &&
    owner.pid !== process.ppid
  ) {
    if (isVibeDevProcess(owner.commandLine, owner.name)) {
      return owner;
    }
    if (owner === listener && !/^(next-server|next)(?:\s|$)/.test(owner.name)) {
      return undefined;
    }
    const parent = readProcess(owner.parentPid);
    if (!parent || parent.pid === owner.pid) {
      return undefined;
    }
    owner = parent;
  }
  return undefined;
}

function probePort(port: number): Promise<string | undefined> {
  return new Promise((resolve) => {
    // Default wildcard bind checks IPv4 and IPv6 on dual-stack hosts.
    const server = createServer((socket) => socket.destroy());
    server.once("error", (error) => resolve(parseError(error).message));
    server.listen(port, () => server.close(() => resolve(undefined)));
  });
}

function isSameProcess(owner: PortProcess): boolean {
  const current = readProcess(owner.pid);
  return current?.startedAt === owner.startedAt && current.startedAt !== "";
}

function signalProcess(
  owner: PortProcess,
  signal: "SIGTERM" | "SIGKILL",
): void {
  if (isSameProcess(owner)) {
    try {
      process.kill(owner.pid, signal);
    } catch {
      // It may have exited or may be outside our signal permissions. Recheck
      // the ports below so startup still fails cleanly if they remain blocked.
    }
  }
}

function occupiedMessage(port: number, pid?: number, name?: string): string {
  const owner =
    pid === undefined
      ? ""
      : ` by PID ${pid} (${name || "command unavailable"})`;
  return `Port ${port} is in use${owner}. Choose another port with --port=N.`;
}

export async function preflightDevPorts(
  ports: number[],
  log: (message: string) => void,
): Promise<string | undefined> {
  const owners = new Map<number, { owner: PortProcess; port: number }>();
  const renderers = new Map<number, PortProcess>();
  for (const port of ports) {
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return `Invalid development port ${port}. Choose another port with --port=N.`;
    }
    const error = await probePort(port);
    if (!error) {
      continue;
    }
    const pids = listenerPids(port);
    if (pids.length === 0) {
      return `Cannot bind development port ${port}. ${error} Choose another port with --port=N.`;
    }
    for (const pid of pids) {
      const listener = readProcess(pid);
      const owner = listener && findDevOwner(listener);
      if (!owner) {
        const name =
          listener?.name ||
          (process.platform === "win32"
            ? run("tasklist", [
                "/FI",
                `PID eq ${pid}`,
                "/FO",
                "CSV",
                "/NH",
              ]).match(/^"([^"]+)"/)?.[1]
            : undefined);
        return occupiedMessage(port, pid, name);
      }
      if (!owners.has(owner.pid)) {
        owners.set(owner.pid, { owner, port });
      }
      if (listener && listener.pid !== owner.pid) {
        renderers.set(listener.pid, listener);
      }
    }
  }

  for (const { owner, port } of owners.values()) {
    const cwd = processCwd(owner.pid);
    const label = cwd === process.cwd() ? "vibe dev" : "other vibe dev";
    log(
      `Stopping ${label} on :${port} (pid ${owner.pid}, ${cwd ?? "cwd unavailable"})`,
    );
    signalProcess(owner, "SIGTERM");
  }
  if (owners.size === 0) {
    return undefined;
  }

  const stopping = [
    ...[...owners.values()].map(({ owner }) => owner),
    ...renderers.values(),
  ];
  const deadline = Date.now() + DEV_VITE_SHUTDOWN_GRACE_MS + 1000;
  while (Date.now() < deadline && stopping.some(isSameProcess)) {
    await Bun.sleep(process.platform === "win32" ? 500 : 100);
  }
  for (const owner of stopping) {
    signalProcess(owner, "SIGKILL");
  }

  // Allow the OS a short interval to close the killed processes' sockets.
  const releaseDeadline = Date.now() + 2000;
  for (const port of ports) {
    while (await probePort(port)) {
      if (Date.now() >= releaseDeadline) {
        const [pid] = listenerPids(port);
        return occupiedMessage(
          port,
          pid,
          pid === undefined ? undefined : readProcess(pid)?.name,
        );
      }
      await Bun.sleep(100);
    }
  }
  return undefined;
}
