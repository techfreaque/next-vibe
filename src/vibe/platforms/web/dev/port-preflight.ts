import { createServer } from "node:net";

import { parseError } from "../../../core/utils/parse-error";
import { findPortHolders } from "../start/port-holders";
import { readProcess, readProcessCommand } from "./process-identity";

function listenerPids(port: number): number[] {
  if (process.platform === "win32") {
    const pids = readProcessCommand("netstat", ["-ano"])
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
  return readProcessCommand("lsof", [
    "-nP",
    `-iTCP:${port}`,
    "-sTCP:LISTEN",
    "-Fp",
  ])
    .split("\n")
    .filter((line) => /^p[1-9]\d*$/.test(line))
    .map((line) => Number(line.slice(1)));
}

function probePort(port: number): Promise<string | undefined> {
  return new Promise((resolve) => {
    // Default wildcard bind checks IPv4 and IPv6 on dual-stack hosts.
    const server = createServer((socket) => socket.destroy());
    server.once("error", (error) => resolve(parseError(error).message));
    server.listen(port, () => server.close(() => resolve(undefined)));
  });
}

function occupiedMessage(port: number, pid?: number, name?: string): string {
  const owner =
    pid === undefined
      ? ""
      : ` by PID ${pid} (${name || "command unavailable"})`;
  return `Port ${port} is in use${owner}. Choose another port with --port=N.`;
}

/** Port availability is diagnostic only. The project/role lease owns replacement. */
export async function preflightDevPorts(
  ports: readonly number[],
  releasingPids: ReadonlySet<number> = new Set(),
): Promise<string | undefined> {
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
    const pid = pids.find((holder) => !releasingPids.has(holder));
    if (pid !== undefined) {
      return occupiedMessage(port, pid, readProcess(pid)?.name);
    }
  }
  return undefined;
}
