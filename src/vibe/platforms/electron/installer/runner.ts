/**
 * Runs the bundled install.sh / install.ps1 for a group of steps and streams
 * its output. The scripts stay the single source of the install logic; the
 * desktop installer only picks which steps run and renders the state file.
 */

/* eslint-disable i18next/no-literal-string */
// Main process only: command lines and log plumbing, no user-facing text.

import type { ChildProcess, SpawnOptions } from "node:child_process";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import type {
  ActionResult,
  InstallState,
  LogLine,
  RunRequest,
  RunResult,
} from "./protocol";
import { readInstallState, stateFilePath } from "./state-file";

const STATE_MARKER = "@@vibe:state";

export interface RunnerHooks {
  onLog: (line: LogLine) => void;
  onState: (state: InstallState) => void;
}

/** Pinned Bun the scripts install next to a different system Bun. */
export function pinnedBunDir(): string {
  if (process.platform === "win32") {
    const localAppData =
      process.env["LOCALAPPDATA"] ??
      path.join(os.homedir(), "AppData", "Local");
    return path.join(localAppData, "next-vibe", "bun");
  }
  const dataHome =
    process.env["XDG_DATA_HOME"] ?? path.join(os.homedir(), ".local", "share");
  return path.join(dataHome, "next-vibe", "bun");
}

/** Environment for child processes: user-space tool dirs first, AppImage vars out. */
export function childEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env };
  const appDir = env["APPDIR"];
  if (appDir && env["LD_LIBRARY_PATH"]?.includes(appDir)) {
    delete env["LD_LIBRARY_PATH"];
  }
  for (const key of ["APPDIR", "APPIMAGE", "ARGV0", "OWD", "CHROME_DESKTOP"]) {
    delete env[key];
  }
  // English tool output (git progress) so the UI can read it in any locale.
  env["LANGUAGE"] = "en";
  const home = os.homedir();
  const bunInstall = env["BUN_INSTALL"] ?? path.join(home, ".bun");
  const extra =
    process.platform === "win32"
      ? [path.join(pinnedBunDir(), "bin"), path.join(bunInstall, "bin")]
      : [
          path.join(pinnedBunDir(), "bin"),
          path.join(bunInstall, "bin"),
          path.join(home, ".local", "bin"),
          "/opt/homebrew/bin",
          "/usr/local/bin",
        ];
  const sep = process.platform === "win32" ? ";" : ":";
  const pathKey =
    Object.keys(env).find((key) => key.toLowerCase() === "path") ?? "PATH";
  env[pathKey] = [...extra, env[pathKey] ?? ""].filter(Boolean).join(sep);
  return env;
}

/** Bun binary installed by the scripts (falls back to PATH lookup). */
export function bunExecutable(): string {
  const bunInstall =
    process.env["BUN_INSTALL"] ?? path.join(os.homedir(), ".bun");
  const file = process.platform === "win32" ? "bun.exe" : "bun";
  const candidates = [
    path.join(pinnedBunDir(), "bin", file),
    path.join(bunInstall, "bin", file),
  ];
  return candidates.find((candidate) => existsSync(candidate)) ?? "bun";
}

/** Splits a stream into lines, forwarding partial lines on flush. */
export function lineSplitter(emit: (line: string) => void): {
  push: (chunk: Buffer) => void;
  flush: () => void;
} {
  let buffer = "";
  return {
    push: (chunk: Buffer): void => {
      buffer += chunk.toString("utf-8");
      const parts = buffer.split(/\r?\n|\r/);
      buffer = parts.pop() ?? "";
      for (const part of parts) {
        emit(part);
      }
    },
    flush: (): void => {
      if (buffer) {
        emit(buffer);
        buffer = "";
      }
    },
  };
}

/** Strips ANSI colour codes from script and tool output. */
export function stripAnsi(text: string): string {
  // oxlint-disable-next-line no-control-regex -- ANSI escape sequences
  return text.replace(/\u001B\[[0-9;?]*[A-Za-z]/g, "");
}

export function spawnLogged(
  command: string,
  args: string[],
  options: SpawnOptions,
  onLog: (line: LogLine) => void,
): { child: ChildProcess; done: Promise<number> } {
  const child = spawn(command, args, {
    ...options,
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  const out = lineSplitter((text) => {
    onLog({ text: stripAnsi(text), isError: false });
  });
  const err = lineSplitter((text) => {
    onLog({ text: stripAnsi(text), isError: true });
  });
  child.stdout?.on("data", out.push);
  child.stderr?.on("data", err.push);
  const done = new Promise<number>((resolve) => {
    child.on("error", (error) => {
      onLog({ text: error.message, isError: true });
      resolve(127);
    });
    child.on("close", (code) => {
      out.flush();
      err.flush();
      resolve(code ?? 1);
    });
  });
  return { child, done };
}

export class ScriptRunner {
  private current: ChildProcess | null = null;
  private cancelled = false;

  constructor(private readonly scriptsDir: string) {}

  /** Stops the running script and everything it started (whole group). */
  cancel(): boolean {
    const child = this.current;
    if (!child?.pid) {
      return false;
    }
    this.cancelled = true;
    try {
      if (process.platform === "win32") {
        spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
          windowsHide: true,
        });
      } else {
        process.kill(-child.pid, "SIGTERM");
      }
      return true;
    } catch {
      return false;
    }
  }

  private command(request: RunRequest): { cmd: string; args: string[] } {
    const steps = request.steps.join(",");
    // Tests pin their own port range so they never collide with a dev server.
    const portOverride = Number(process.env["VIBE_INSTALLER_PORT"] ?? "");
    const port =
      Number.isInteger(portOverride) && portOverride > 0
        ? portOverride
        : request.port;
    const stateFile = stateFilePath();
    if (process.platform === "win32") {
      return {
        cmd: "powershell.exe",
        args: [
          "-NoProfile",
          "-NonInteractive",
          "-ExecutionPolicy",
          "Bypass",
          "-File",
          path.join(this.scriptsDir, "install.ps1"),
          "-InstallDir",
          request.installDir,
          "-Port",
          String(port),
          "-Steps",
          steps,
          "-StateFile",
          stateFile,
          "-Machine",
          "-Detach",
          "-NoBrowser",
        ],
      };
    }
    return {
      cmd: "sh",
      args: [
        path.join(this.scriptsDir, "install.sh"),
        "--dir",
        request.installDir,
        "--port",
        String(port),
        "--steps",
        steps,
        "--state-file",
        stateFile,
        "--machine",
        "--detach",
        "--no-browser",
      ],
    };
  }

  async run(request: RunRequest, hooks: RunnerHooks): Promise<RunResult> {
    const { cmd, args } = this.command(request);
    const emitState = (): void => {
      const state = readInstallState();
      if (state) {
        hooks.onState(state);
      }
    };
    this.cancelled = false;
    const { child, done } = spawnLogged(
      cmd,
      args,
      {
        cwd: os.homedir(),
        env: childEnv(),
        // Own session on Linux/macOS: the server the script starts keeps
        // running when the installer window closes (or gets killed).
        detached: process.platform !== "win32",
      },
      (line) => {
        if (line.text.trim() === STATE_MARKER) {
          emitState();
          return;
        }
        hooks.onLog(line);
      },
    );
    this.current = child;
    const code = await done;
    this.current = null;
    const state = readInstallState();
    if (state) {
      hooks.onState(state);
    }
    return {
      ok: code === 0 && !this.cancelled,
      cancelled: this.cancelled,
      state,
      error: code === 0 || this.cancelled ? "" : (state?.lastError ?? ""),
      hint: code === 0 || this.cancelled ? "" : (state?.lastHint ?? ""),
    };
  }
}

/** PID of the server the scripts started (.tmp/installer-dev.pid), if any. */
function serverPid(installDir: string): number | null {
  const pidFile = path.join(installDir, ".tmp", "installer-dev.pid");
  if (!existsSync(pidFile)) {
    return null;
  }
  const pid = Number.parseInt(
    readFileSync(pidFile, "utf-8").split(/\r?\n/)[0] ?? "",
    10,
  );
  return Number.isInteger(pid) && pid > 0 ? pid : null;
}

/** Port of the server the scripts started (PORT: line of the pid file). */
export function serverPort(installDir: string): number | null {
  const pidFile = path.join(installDir, ".tmp", "installer-dev.pid");
  if (!existsSync(pidFile)) {
    return null;
  }
  const match = /^PORT:(\d+)$/m.exec(readFileSync(pidFile, "utf-8"));
  const port = match?.[1] ? Number.parseInt(match[1], 10) : Number.NaN;
  return Number.isInteger(port) && port > 0 ? port : null;
}

export function isServerRunning(installDir: string): boolean {
  const pid = serverPid(installDir);
  if (pid === null) {
    return false;
  }
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** Stops the server started by the scripts. */
export function stopServer(installDir: string): ActionResult {
  const pid = serverPid(installDir);
  if (pid === null) {
    return { ok: false, error: "no server pid" };
  }
  try {
    if (process.platform === "win32") {
      spawn("taskkill", ["/PID", String(pid), "/T", "/F"], {
        windowsHide: true,
      });
    } else {
      process.kill(pid, "SIGTERM");
    }
    return { ok: true, error: "" };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
