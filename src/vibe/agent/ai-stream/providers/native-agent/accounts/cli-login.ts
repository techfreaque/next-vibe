/**
 * Runs the login of a provider's own CLI for a person who signs in elsewhere.
 *
 * The CLI prints a link and waits, for a pasted code or for the browser. The
 * person needs minutes for that and the second request can reach another
 * process, so the login runs detached with a named pipe as input and its state
 * lies in one directory.
 */
import "server-only";

import { execFile, spawn } from "node:child_process";
import {
  closeSync,
  constants,
  mkdirSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
  writeSync,
} from "node:fs";
import { join } from "node:path";
import { promisify, stripVTControlCharacters } from "node:util";

export const runCli = promisify(execFile);
const LINK_TIMEOUT_MS = 30_000;
const EXIT_TIMEOUT_MS = 60_000;
const EXIT = /^exit:(\d+)$/m;
/** Ends a login nobody finishes. `kill 0` stops the whole process group. */
const LOGIN_SCRIPT =
  '(sleep 900; kill 0) & "$@"; code=$?; echo; echo "exit:$code"; kill 0';

function files(dir: string): Record<"input" | "output" | "pid", string> {
  return {
    input: join(dir, "login.in"),
    output: join(dir, "login.out"),
    pid: join(dir, "login.pid"),
  };
}

function text(path: string): string {
  try {
    return stripVTControlCharacters(readFileSync(path, "utf8"));
  } catch {
    return "";
  }
}

/** The CLI's last words, without links and the prompt it repeats. */
function lastWords(output: string): string {
  return (
    output
      .split("\n")
      .map((line) => line.replace(/^Paste code here if prompted >\s*/, ""))
      .map((line) => line.trim())
      .filter((line) => line && !EXIT.test(line) && !line.includes("https://"))
      .at(-1) ?? ""
  );
}

async function waitFor(
  path: string,
  pattern: RegExp,
  timeoutMs: number,
): Promise<RegExpExecArray | null> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const output = text(path);
    const match = pattern.exec(output);
    if (match || EXIT.test(output)) {
      return match;
    }
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });
  }
  return null;
}

/** Opens the pipe of a login, or nothing when no login reads it anymore. */
function openPipe(input: string): number | undefined {
  try {
    return openSync(input, constants.O_WRONLY | constants.O_NONBLOCK);
  } catch {
    return undefined;
  }
}

export function isCliLoginWaiting(dir: string): boolean {
  const pipe = openPipe(files(dir).input);
  if (pipe === undefined) {
    return false;
  }
  closeSync(pipe);
  return true;
}

/** Whether a login was started here, alive or not. */
export function hasCliLogin(dir: string): boolean {
  return text(files(dir).pid) !== "";
}

/** Stop a waiting login and remove its files. */
export function endCliLogin(dir: string): void {
  const { input, output, pid } = files(dir);
  const group = Number(text(pid));
  // After a reboot the number can belong to another program. Only a pipe that
  // still has a reader proves the login is alive.
  if (Number.isSafeInteger(group) && group > 1 && isCliLoginWaiting(dir)) {
    try {
      process.kill(-group, "SIGTERM");
    } catch {
      // It ended on its own.
    }
  }
  for (const path of [input, output, pid]) {
    rmSync(path, { force: true });
  }
}

/** Starts a login and returns what `prompt` found in its output. */
export async function startCliLogin(login: {
  dir: string;
  command: readonly string[];
  env: NodeJS.ProcessEnv;
  prompt: RegExp;
}): Promise<RegExpExecArray | { detail: string }> {
  const { dir } = login;
  const { input, output, pid } = files(dir);
  endCliLogin(dir);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  await runCli("mkfifo", ["-m", "600", input]);
  // Read and write keeps the pipe open until the code arrives.
  const inputFd = openSync(input, constants.O_RDWR);
  const outputFd = openSync(output, "w", 0o600);
  try {
    // The person opens the link in their own browser, not on this machine.
    const env: NodeJS.ProcessEnv = { ...login.env, BROWSER: "true" };
    delete env.DISPLAY;
    delete env.WAYLAND_DISPLAY;
    const child = spawn("sh", ["-c", LOGIN_SCRIPT, "sh", ...login.command], {
      cwd: dir,
      env,
      detached: true,
      stdio: [inputFd, outputFd, outputFd],
    });
    child.on("error", () => undefined);
    child.unref();
    writeFileSync(pid, String(child.pid ?? ""), { mode: 0o600 });
  } finally {
    closeSync(inputFd);
    closeSync(outputFd);
  }
  const prompt = await waitFor(output, login.prompt, LINK_TIMEOUT_MS);
  if (!prompt) {
    const detail = lastWords(text(output));
    endCliLogin(dir);
    return { detail };
  }
  return prompt;
}

export type CliLoginResult =
  | { state: "expired" }
  | { state: "waiting" }
  | { state: "ended"; ok: boolean; detail: string };

/**
 * Hands over the code, or waits for a login the browser finishes. That one
 * stays open while the person is not done.
 */
export async function finishCliLogin(
  dir: string,
  code: string | undefined,
): Promise<CliLoginResult> {
  const { input, output } = files(dir);
  if (code !== undefined) {
    const pipe = openPipe(input);
    if (pipe === undefined) {
      endCliLogin(dir);
      return { state: "expired" };
    }
    try {
      writeSync(pipe, `${code}\n`);
    } finally {
      closeSync(pipe);
    }
  } else if (!hasCliLogin(dir)) {
    return { state: "expired" };
  }
  const exit = await waitFor(output, EXIT, EXIT_TIMEOUT_MS);
  if (!exit && code === undefined && isCliLoginWaiting(dir)) {
    return { state: "waiting" };
  }
  const detail = lastWords(text(output));
  endCliLogin(dir);
  return { state: "ended", ok: exit?.[1] === "0", detail };
}
