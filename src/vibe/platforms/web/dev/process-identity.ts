import { execFileSync } from "node:child_process";
import { readFileSync, readlinkSync, statSync } from "node:fs";
import { win32 } from "node:path";

import { commandWord, isDevCommandWord } from "../../../env/detect";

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

export function devProcessRole(
  commandLine: string,
): "atlas" | "hermes" | undefined {
  const [executable, ...args] = commandArgs(commandLine);
  const runner = win32.basename(executable ?? "").replace(/\.exe$/i, "");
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
          !["--tsconfig", "--require", "--import", "-r", "--conditions"].some(
            (flag) => flag === args[index - 1],
          ),
      )
  ) {
    return undefined;
  }

  const command = commandWord(args.slice(scriptIndex + 1));
  if (!isDevCommandWord(command)) {
    return undefined;
  }
  return args.includes("--hermes") || args.includes("--preview")
    ? "hermes"
    : "atlas";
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

export function processCwd(pid: number): string | undefined {
  if (process.platform === "linux") {
    try {
      return readlinkSync(`/proc/${pid}/cwd`);
    } catch {
      return undefined;
    }
  }
  if (process.platform === "darwin") {
    const cwd = readProcessCommand("lsof", [
      "-a",
      "-p",
      String(pid),
      "-d",
      "cwd",
      "-Fn",
    ])
      .split("\n")
      .find((line) => line.startsWith("n"));
    return cwd?.slice(1);
  }
  return undefined;
}

export function readProcessCommand(command: string, args: string[]): string {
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
