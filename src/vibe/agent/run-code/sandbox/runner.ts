/**
 * Python sandbox runner: ONE run per process.
 *
 * Started by sandbox/pool.ts as a plain Node process (type stripping, no
 * bundler, no app imports) under the Node permission model:
 *   --permission                         no network, no child processes, no
 *                                        workers, no addons, no WASI
 *   --allow-fs-read=<pyodide>,<cache>    read only the runtime and the wheels
 *   (no --allow-fs-write)                no host writes at all
 *   --disallow-code-generation-from-strings  no eval / new Function gadgets
 * and an empty environment. Python runs in Pyodide (WebAssembly) on an
 * in-memory filesystem; `js` is an empty object, `pyodide_js` is removed.
 *
 * Protocol (newline-delimited JSON): stdout carries ONLY protocol lines.
 *   -> {"type":"ready","bootMs":n}                  after packages preloaded
 *   <- {"type":"run",...RunRequest}                 one job, then exit
 *   -> {"type":"phase","phase":p,"packages":[...]}  entering packages / code
 *   -> {"type":"result",...RunResult}
 *
 * The parent enforces CPU, memory and wall bounds by watching this process
 * and killing it; this file never needs to cooperate for that.
 */

import { createHash } from "node:crypto";
import { constants as fsConstants, readFileSync } from "node:fs";
import { createInterface } from "node:readline";

interface SandboxInputFile {
  path: string;
  /** base64 */
  data: string;
}

interface RunRequest {
  type: "run";
  code: string;
  cwd: string;
  files: SandboxInputFile[];
  writableRoots: string[];
  maxStreamChars: number;
  maxOutputFileBytes: number;
  maxOutputTotalBytes: number;
  maxOutputFiles: number;
  /** Fixture runs: the wall clock (time.time(), datetime.now()) reads this. */
  fixedClockMs?: number;
}

interface OutputFile {
  path: string;
  data: string;
  size: number;
  created: boolean;
}

interface SkippedFile {
  path: string;
  size: number;
  reason: "too-large" | "total-too-large" | "too-many";
}

interface RunResult {
  type: "result";
  ok: boolean;
  stdout: string;
  stderr: string;
  stdoutTruncated: boolean;
  stderrTruncated: boolean;
  error: string | null;
  files: OutputFile[];
  skipped: SkippedFile[];
  discarded: string[];
  packages: string[];
  runMs: number;
}

interface PyodideFsStat {
  mode: number;
  size: number;
}

interface PyodideFs {
  mkdirTree: (path: string) => void;
  writeFile: (path: string, data: Uint8Array) => void;
  readFile: (path: string) => Uint8Array;
  readdir: (path: string) => string[];
  stat: (path: string) => PyodideFsStat;
  isDir: (mode: number) => boolean;
  isFile: (mode: number) => boolean;
  chdir: (path: string) => void;
}

interface PyodideRuntime {
  FS: PyodideFs;
  loadPackage: (
    names: string[],
    options: {
      messageCallback: (message: string) => void;
      errorCallback: (message: string) => void;
    },
  ) => Promise<{ name: string }[]>;
  loadPackagesFromImports: (
    code: string,
    options: {
      messageCallback: (message: string) => void;
      errorCallback: (message: string) => void;
    },
  ) => Promise<{ name: string }[]>;
  runPythonAsync: (code: string) => Promise<void>;
  runPython: (code: string) => void;
  setStdin: (options: { stdin: () => null }) => void;
  setStdout: (options: { batched: (line: string) => void }) => void;
  setStderr: (options: { batched: (line: string) => void }) => void;
  unregisterJsModule: (name: string) => void;
}

interface PyodideModule {
  loadPyodide: (config: {
    indexURL: string;
    packageCacheDir: string;
    packageBaseUrl: string;
    lockFileContents: string;
    jsglobals: Record<string, never>;
    stdout: (line: string) => void;
    stderr: (line: string) => void;
    env: Record<string, string>;
  }) => Promise<PyodideRuntime>;
}

const [pyodideDir, cacheDir] = process.argv.slice(2);

/** Packages every run gets without asking (the common data stack). */
const PRELOAD = ["numpy", "pandas", "openpyxl", "xlsxwriter"];

const PREAMBLE = `
import os, sys
os.environ.clear()
os.environ.update({"HOME": "/home/pyodide", "MPLBACKEND": "Agg", "TZ": "UTC"})
sys.modules.pop("pyodide_js", None)
`;

/** Where a run is, so a run the parent stops at a limit names its phase. */
interface PhaseMessage {
  type: "phase";
  phase: "packages" | "code";
  /** Pyodide packages loaded for the imports (names from its index). */
  packages: string[];
}

function send(
  message: { type: "ready"; bootMs: number } | PhaseMessage | RunResult,
): void {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

/** Bounded stream buffer: keeps the head and the tail, drops the middle. */
function createStream(maxChars: number): {
  push: (line: string) => void;
  text: () => string;
  truncated: () => boolean;
} {
  const head: string[] = [];
  const tail: string[] = [];
  let headChars = 0;
  let tailChars = 0;
  let dropped = false;
  const headLimit = Math.floor(maxChars * 0.6);
  const tailLimit = maxChars - headLimit;
  return {
    push(line: string): void {
      if (!dropped && headChars + line.length + 1 <= headLimit) {
        head.push(line);
        headChars += line.length + 1;
        return;
      }
      dropped = dropped || headChars + line.length + 1 > headLimit;
      tail.push(line);
      tailChars += line.length + 1;
      while (tailChars > tailLimit && tail.length > 1) {
        tailChars -= (tail.shift() ?? "").length + 1;
      }
    },
    text(): string {
      if (tail.length === 0) {
        return head.join("\n");
      }
      return `${head.join("\n")}\n[... output truncated ...]\n${tail.join("\n")}`;
    },
    truncated(): boolean {
      return dropped;
    },
  };
}

function walk(fs: PyodideFs, root: string, out: string[]): void {
  let entries: string[];
  try {
    entries = fs.readdir(root);
  } catch {
    return;
  }
  for (const name of entries) {
    if (name === "." || name === "..") {
      continue;
    }
    const full = root === "/" ? `/${name}` : `${root}/${name}`;
    let stat: PyodideFsStat;
    try {
      stat = fs.stat(full);
    } catch {
      continue;
    }
    if (fs.isDir(stat.mode)) {
      walk(fs, full, out);
    } else if (fs.isFile(stat.mode)) {
      out.push(full);
    }
  }
}

/**
 * What an input file looked like when it was mounted. A digest instead of the
 * bytes: keeping every input's bytes for the whole run counted against the
 * memory limit once more (prod GGhvUf48NZbJjq4K 2026-12-18: 32 files, 102 MB
 * in, stopped at 1,585 MB of 1,536).
 */
interface MountedFile {
  size: number;
  sha256: string;
}

function digest(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function unchanged(original: MountedFile, bytes: Uint8Array): boolean {
  return (
    original.size === bytes.byteLength && original.sha256 === digest(bytes)
  );
}

function errorText(error: Error | string | number | boolean | null): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

/** Object.create(null), typed: an object with no prototype and no members. */
const createBareObject: (prototype: null) => Record<string, never> =
  Object.create;

async function boot(): Promise<PyodideRuntime> {
  // Pyodide's NODEFS reads open() flags via process.binding("constants"),
  // which the permission model refuses. Serve the same table from node:fs.
  const originalBinding = process.binding.bind(process);
  Object.defineProperty(process, "binding", {
    value: (name: string) =>
      name === "constants" ? { fs: fsConstants } : originalBinding(name),
  });

  const lock = readFileSync(`${cacheDir}/lock.json`, "utf8");
  const pyodideModule = await import(`${pyodideDir}/pyodide.mjs`).then(
    (loaded: PyodideModule) => loaded,
  );
  const runtime = await pyodideModule.loadPyodide({
    indexURL: `${pyodideDir}/`,
    packageCacheDir: `${cacheDir}/`,
    packageBaseUrl: `${cacheDir}/`,
    lockFileContents: lock,
    // `import js` gets an empty namespace instead of this process's globals.
    jsglobals: createBareObject(null),
    stdout: () => undefined,
    stderr: () => undefined,
    env: { HOME: "/home/pyodide", MPLBACKEND: "Agg", TZ: "UTC" },
  });
  await runtime.loadPackage(PRELOAD, {
    messageCallback: () => undefined,
    errorCallback: () => undefined,
  });
  runtime.unregisterJsModule("pyodide_js");
  return runtime;
}

/**
 * Where the run was when a fatal error ended the process (crash receipt).
 * Prod dnlHTQCyC5KkvBt_ 2026-12-18 13:54: an unhandled PythonError ended a
 * run with 20 input files (44 MB) after 632 ms; nothing said whether it
 * came from mounting the files, loading packages or the submitted code.
 */
type RunnerPhase = "boot" | "files" | "packages" | "code" | "collect";
let runnerPhase: RunnerPhase = "boot";

async function run(
  runtime: PyodideRuntime,
  request: RunRequest,
): Promise<RunResult> {
  const startedAt = performance.now();
  runnerPhase = "files";
  const fs = runtime.FS;
  const stdout = createStream(request.maxStreamChars);
  const stderr = createStream(request.maxStreamChars);
  // A run has no keyboard. Without this, input() and sys.stdin.read() fell
  // through to a blocking read of the protocol pipe the parent keeps open
  // and waited, idle, until the wall limit (prod nqkr6-keFEX14kHj
  // 2026-12-19: wall-limit after 300 s with 0.04 s CPU). Now they read end
  // of file at once, as under `python < /dev/null`.
  runtime.setStdin({ stdin: () => null });
  runtime.setStdout({ batched: (line) => stdout.push(line) });
  runtime.setStderr({ batched: (line) => stderr.push(line) });

  const originals = new Map<string, MountedFile>();
  for (const file of request.files) {
    // A Buffer is a Uint8Array: no second copy before the FS copies it in.
    const bytes = Buffer.from(file.data, "base64");
    const dir = file.path.slice(0, file.path.lastIndexOf("/")) || "/";
    fs.mkdirTree(dir);
    fs.writeFile(file.path, bytes);
    originals.set(file.path, { size: bytes.byteLength, sha256: digest(bytes) });
  }
  // The files live in the interpreter's FS now; the base64 text of every
  // input (a third larger than the files) must not stay alive for the run.
  request.files = [];
  for (const root of request.writableRoots) {
    fs.mkdirTree(root);
  }
  fs.mkdirTree(request.cwd);
  fs.chdir(request.cwd);

  const packages: string[] = [];
  let error: string | null = null;
  try {
    runnerPhase = "packages";
    send({ type: "phase", phase: "packages", packages: [] });
    const loaded = await runtime.loadPackagesFromImports(request.code, {
      messageCallback: () => undefined,
      errorCallback: (message) => stderr.push(message),
    });
    for (const pkg of loaded) {
      packages.push(pkg.name);
    }
    // CLOCK_REALTIME in Pyodide is Date.now(); CLOCK_MONOTONIC stays real,
    // so sleeps and the parent's limits keep working.
    const fixedClockMs = request.fixedClockMs;
    if (fixedClockMs !== undefined) {
      Date.now = (): number => fixedClockMs;
    }
    runnerPhase = "code";
    send({ type: "phase", phase: "code", packages });
    runtime.runPython(PREAMBLE);
    await runtime.runPythonAsync(request.code);
  } catch (caught) {
    error = errorText(caught instanceof Error ? caught : String(caught));
  }
  runnerPhase = "collect";

  // Changed or new files under the writable roots go back to the caller.
  const files: OutputFile[] = [];
  const skipped: SkippedFile[] = [];
  let totalBytes = 0;
  for (const root of request.writableRoots) {
    const found: string[] = [];
    walk(fs, root, found);
    for (const path of found.toSorted()) {
      const bytes = fs.readFile(path);
      const original = originals.get(path);
      if (original && unchanged(original, bytes)) {
        continue;
      }
      if (bytes.byteLength > request.maxOutputFileBytes) {
        skipped.push({ path, size: bytes.byteLength, reason: "too-large" });
        continue;
      }
      if (files.length >= request.maxOutputFiles) {
        skipped.push({ path, size: bytes.byteLength, reason: "too-many" });
        continue;
      }
      if (totalBytes + bytes.byteLength > request.maxOutputTotalBytes) {
        skipped.push({
          path,
          size: bytes.byteLength,
          reason: "total-too-large",
        });
        continue;
      }
      totalBytes += bytes.byteLength;
      files.push({
        path,
        data: Buffer.from(bytes).toString("base64"),
        size: bytes.byteLength,
        created: !original,
      });
    }
  }

  // Files written anywhere else are dropped; name them so the caller can
  // move them under a writable root. The Cortex roots are scanned too: in
  // incognito they are not writable, so a file there would vanish silently.
  const discarded: string[] = [];
  for (const scratch of [
    request.cwd,
    "/tmp",
    "/home/pyodide",
    "/documents",
    "/memories",
    "/outputs",
  ]) {
    const found: string[] = [];
    walk(fs, scratch, found);
    for (const path of found) {
      if (
        !request.writableRoots.some((root) => path.startsWith(`${root}/`)) &&
        !discarded.includes(path)
      ) {
        discarded.push(path);
      }
    }
  }

  return {
    type: "result",
    ok: error === null,
    stdout: stdout.text(),
    stderr: stderr.text(),
    stdoutTruncated: stdout.truncated(),
    stderrTruncated: stderr.truncated(),
    error,
    files,
    skipped,
    discarded: discarded.slice(0, 50),
    packages,
    runMs: Math.round(performance.now() - startedAt),
  };
}

/** Console output of dependencies goes to stderr, never the protocol. */
function toStderr(...args: string[]): void {
  process.stderr.write(`${args.join(" ")}\n`);
}

/** The parent writes exactly one RunRequest line (validated on its side). */
const parseRunRequest: (line: string) => RunRequest = JSON.parse;

async function main(): Promise<void> {
  // Anything a dependency logs must never reach the protocol stream.
  Object.assign(console, { log: toStderr, info: toStderr, warn: toStderr });

  const bootStartedAt = performance.now();
  const runtime = await boot();
  send({
    type: "ready",
    bootMs: Math.round(performance.now() - bootStartedAt),
  });

  const request = await readRunRequest();
  if (!request) {
    process.exit(0);
  }
  const result = await run(runtime, request);
  // One run per process: a fresh interpreter for the next caller.
  process.stdout.write(`${JSON.stringify(result)}\n`, () => process.exit(0));
}

/**
 * The first run request on stdin. Its line (every input file as base64) goes
 * out of scope here, before the run starts, so it is not held for the run.
 */
async function readRunRequest(): Promise<RunRequest | null> {
  const lines = createInterface({ input: process.stdin });
  for await (const line of lines) {
    if (!line.trim()) {
      continue;
    }
    const request = parseRunRequest(line);
    if (request.type === "run") {
      // One run per process: stop reading.
      lines.close();
      return request;
    }
  }
  return null;
}

// Exceptions from dependency callbacks can escape main's promise. Node's
// default fatal report can print a minified source line large enough to bury
// the exception. Both paths write a bounded receipt and exit unsuccessfully.
process.on("uncaughtException", (error, origin) => {
  reportFatal(error, origin);
});
void main().catch((error) => {
  reportFatal(error, "main");
});

const PYTHON_EXCEPTION_CLASSES = new Set([
  "AssertionError",
  "AttributeError",
  "BaseException",
  "CancelledError",
  "EOFError",
  "Exception",
  "FileNotFoundError",
  "ImportError",
  "IndexError",
  "JsException",
  "KeyboardInterrupt",
  "KeyError",
  "MemoryError",
  "ModuleNotFoundError",
  "NameError",
  "OSError",
  "PermissionError",
  "RecursionError",
  "RuntimeError",
  "StopAsyncIteration",
  "StopIteration",
  "SyntaxError",
  "SystemError",
  "SystemExit",
  "TimeoutError",
  "TypeError",
  "UnicodeError",
  "ValueError",
  "ZeroDivisionError",
]);

/**
 * Pyodide exposes the exception class even when an async rejection has no
 * formatted traceback. Record known classes without copying user-defined
 * class names or exception text.
 */
function pythonExceptionType(error: Error | undefined): string | undefined {
  const traceClass = error?.message
    .trimEnd()
    .split("\n")
    .at(-1)
    ?.trim()
    .split(":", 1)[0];
  const type =
    error && "type" in error && typeof error.type === "string"
      ? error.type.split(".").at(-1)
      : traceClass;
  return type && PYTHON_EXCEPTION_CLASSES.has(type) ? type : "other";
}

function reportFatal(
  error: Error | undefined,
  origin: "main" | "uncaughtException" | "unhandledRejection",
): void {
  // Exception text and paths can contain submitted data.
  const name = error instanceof Error ? error.name : "";
  const code =
    error instanceof Error && "code" in error && typeof error.code === "string"
      ? error.code
      : "";
  const runnerLocation =
    error instanceof Error
      ? /\brunner\.ts:\d{1,5}:\d{1,5}\b/.exec(error.stack ?? "")?.[0]
      : undefined;
  const detail = JSON.stringify({
    origin,
    errorName: /^[A-Za-z][A-Za-z0-9]{0,47}$/.test(name) ? name : "Error",
    errorCode: /^[A-Z][A-Z0-9_]{0,47}$/.test(code) ? code : undefined,
    runnerLocation,
    runnerPhase,
    pythonExceptionType:
      name === "PythonError" ? pythonExceptionType(error) : undefined,
  });
  process.exitCode = 1;
  process.stderr.write(`[RunCode] Sandbox runner failed ${detail}\n`, () => {
    process.exit(1);
  });
}
