import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { win32 } from "node:path";

const bootId =
  process.platform === "linux"
    ? readFileSync("/proc/sys/kernel/random/boot_id", "utf8").trim()
    : undefined;

export interface ProcessIdentity {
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

export function readProcess(pid: number): ProcessIdentity | undefined {
  if (process.platform === "linux") {
    try {
      const dir = `/proc/${pid}`;
      if (statSync(dir).uid !== process.getuid?.()) {
        return undefined;
      }
      const status = readFileSync(`${dir}/status`, "utf8");
      if (Number(/^Tgid:\s+(\d+)$/m.exec(status)?.[1]) !== pid) {
        return undefined;
      }
      const stat = readFileSync(`${dir}/stat`, "utf8");
      const endOfName = stat.lastIndexOf(")");
      const fields = stat.slice(endOfName + 2).split(" ");
      const [state, parentPid] = fields;
      if (state === "Z" || state === "X") {
        return undefined;
      }
      return {
        pid,
        parentPid: Number(parentPid),
        commandLine: readFileSync(`${dir}/cmdline`, "utf8"),
        name: stat.slice(stat.indexOf("(") + 1, endOfName),
        startedAt: fields[19] && bootId ? `${bootId}:${fields[19]}` : "",
      };
    } catch {
      return undefined;
    }
  }
  if (process.platform === "win32") {
    const [parentPid, startedAt, name, ...args] = readProcessCommand(
      "powershell.exe",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        `$p = Get-CimInstance Win32_Process -Filter 'ProcessId = ${pid}'; if ($p) { $p.ParentProcessId; $p.CreationDate.Ticks; $p.Name; $p.CommandLine }`,
      ],
    ).split(/\r?\n/);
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
  const line = readProcessCommand("ps", [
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

function readProcessCommand(command: string, args: string[]): string {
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
