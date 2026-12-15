/**
 * Names the local process behind a loopback connection to the proxy.
 *
 * Prod _tYrq77lkma1gUnS (2-4 a day since 2026-12-02): `GET /api/<locale>/credits`
 * with no cookie, no Authorization and no fetch metadata, from the proxy's own
 * loopback address, user agent `node`. Nothing in the request names the caller.
 * The kernel does: every connected socket has an inode, and `/proc/<pid>/fd`
 * says which process holds it. Only the process name, pid and the script file
 * name are reported; arguments, environment and payload are never read.
 *
 * Linux only: on any other system, or when /proc cannot be read, the result
 * says so instead of guessing.
 */
import { readdir, readFile, readlink } from "node:fs/promises";
import { basename } from "node:path";

const TCP_ESTABLISHED = "01";
const MAX_CONNECTIONS = 64;
const MAX_REPORT_CHARS = 400;

interface LoopbackConnection {
  /** Ephemeral port of the connecting side. */
  clientPort: number;
  inode: string;
}

function isLoopbackHex(address: string): boolean {
  // IPv4 127.0.0.0/8 is little-endian hex ending in 7F; IPv6 ::1 and the
  // v4-mapped form of 127.x.x.x end in 01000000 / 0000007F.
  return (
    /^[0-9A-F]{6}7F$/.test(address) ||
    address === "00000000000000000000000001000000" ||
    /^0000000000000000FFFF0000[0-9A-F]{6}7F$/.test(address)
  );
}

/** Connections to `listenPort` that originate on this host, from /proc/net/tcp(6) text. */
export function parseLoopbackConnections(
  tableText: string,
  listenPort: number,
): LoopbackConnection[] {
  const connections: LoopbackConnection[] = [];
  for (const line of tableText.split("\n").slice(1)) {
    const fields = line.trim().split(/\s+/);
    const [localAddress, localPort] = (fields[1] ?? "").split(":");
    const [remoteAddress, remotePort] = (fields[2] ?? "").split(":");
    const inode = fields[9];
    if (
      fields[3] !== TCP_ESTABLISHED ||
      !localAddress ||
      !remoteAddress ||
      !localPort ||
      !remotePort ||
      !inode ||
      inode === "0"
    ) {
      continue;
    }
    // The client's own socket: remote end is our listener, both ends local.
    if (
      Number.parseInt(remotePort, 16) === listenPort &&
      isLoopbackHex(localAddress) &&
      isLoopbackHex(remoteAddress)
    ) {
      connections.push({
        clientPort: Number.parseInt(localPort, 16),
        inode,
      });
    }
  }
  return connections;
}

async function readText(path: string): Promise<string> {
  try {
    return await readFile(path, "utf8");
  } catch {
    return "";
  }
}

async function processLabel(pid: string): Promise<string> {
  const [comm, cmdline] = await Promise.all([
    readText(`/proc/${pid}/comm`),
    readText(`/proc/${pid}/cmdline`),
  ]);
  const argv = cmdline.split("\0").filter(Boolean);
  // Executable and script file names only; no arguments (they can hold secrets).
  const script = argv
    .slice(1)
    .find((argument) => !argument.startsWith("-") && argument.includes("."));
  const parts = [
    comm.trim() || "unknown",
    argv[0] ? basename(argv[0]) : null,
    script ? basename(script) : null,
  ].filter((part, index, all): part is string => {
    return part !== null && all.indexOf(part) === index;
  });
  return `${parts.join("/")}#${pid}`;
}

/**
 * One line naming the local process(es) holding the open loopback connections
 * to `listenPort`: `<comm>/<executable>/<script>#<pid>:<client ports>` joined
 * with `;`. Several processes mean several callers were connected at that
 * moment; the client ports tell a log reader which connections each holds.
 */
export async function describeLoopbackCallers(
  listenPort: number,
): Promise<string> {
  const [tcp4, tcp6] = await Promise.all([
    readText("/proc/net/tcp"),
    readText("/proc/net/tcp6"),
  ]);
  if (tcp4 === "" && tcp6 === "") {
    return "proc-unavailable";
  }
  const connections = [
    ...parseLoopbackConnections(tcp4, listenPort),
    ...parseLoopbackConnections(tcp6, listenPort),
  ].slice(0, MAX_CONNECTIONS);
  if (connections.length === 0) {
    return "no-open-loopback-connection";
  }
  const wanted = new Map(
    connections.map((connection) => [
      `socket:[${connection.inode}]`,
      connection.clientPort,
    ]),
  );
  const holders = new Set<string>();
  let entries: string[] = [];
  try {
    entries = await readdir("/proc");
  } catch {
    return "proc-unreadable";
  }
  for (const pid of entries) {
    if (!/^\d+$/.test(pid)) {
      continue;
    }
    let descriptors: string[];
    try {
      descriptors = await readdir(`/proc/${pid}/fd`);
    } catch {
      continue;
    }
    const matched: number[] = [];
    for (const descriptor of descriptors) {
      try {
        const port = wanted.get(
          await readlink(`/proc/${pid}/fd/${descriptor}`),
        );
        if (port !== undefined) {
          matched.push(port);
        }
      } catch {
        // The descriptor closed while scanning.
      }
    }
    if (matched.length > 0) {
      holders.add(
        `${await processLabel(pid)}:${matched.map(String).join(",")}`,
      );
    }
  }
  const report =
    holders.size === 0
      ? `unowned-connections:${String(connections.length)}`
      : [...holders].join(";");
  // The value travels in an HTTP header: printable ASCII only.
  return report.replace(/[^\x20-\x7E]/g, "?").slice(0, MAX_REPORT_CHARS);
}
