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
 *   <- {"type":"input-file-chunk",...}              optional chunked inputs
 *   <- {"type":"run",...RunRequest}                 one job, then exit
 *   -> {"type":"phase","phase":p,"packages":[...]}  entering packages / code
 *   -> {"type":"output-file-chunk",...}             optional chunked outputs
 *   -> {"type":"result",...RunResult}
 *
 * The parent enforces CPU, memory and wall bounds by watching this process
 * and killing it; this file never needs to cooperate for that.
 */

import childProcess from "node:child_process";
import { createHash } from "node:crypto";
import { constants as fsConstants, readFileSync } from "node:fs";
import { createInterface } from "node:readline";

interface SandboxInputFile {
  path: string;
  /** base64 */
  data: string;
}

/**
 * Chunked input file frame: 192 KiB raw -> 256 KiB base64 per line, so
 * neither the parent event loop nor this process allocates a single giant
 * JSON string for large inputs.
 */
interface InputFileChunkMessage {
  type: "input-file-chunk";
  path: string;
  /** base64 */
  data: string;
  done: boolean;
}

interface OutputFileChunkMessage {
  type: "output-file-chunk";
  path: string;
  /** base64 */
  data: string;
  size: number;
  created: boolean;
  done: boolean;
}

type ParentMessage = InputFileChunkMessage | RunRequest;

/** Divisible by 3 so concatenated base64 chunks never have mid-stream padding. */
const IPC_FILE_CHUNK_BYTES = 192 * 1024;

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
  ErrnoError: new (errno: number) => Error;
}

interface PyodideRuntime {
  FS: PyodideFs;
  _module: { SOCKFS: { websocket_sock_ops: { listen: () => never } } };
  globals: { set: (name: string, value: string) => void };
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
  runPythonAsync: (code: string) => Promise<string | null | undefined>;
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

// A script starts another one with subprocess.run([sys.executable, "tool.py"]).
// There are no processes here, so that child runs inside this interpreter with
// its own argv, streams, folder and environment (prod gYwTReZF). Every other
// program is still refused. Errors that name a gap of the sandbox stay errors
// of the whole run, so they are explained and logged.
const PYTHON_CHILD = `
def __run_code_patch_subprocess():
    import contextlib, io, os, runpy, subprocess, sys, traceback

    start_program = subprocess.run
    interpreters = {sys.executable, "python", "python3"} - {""}
    gaps = ("does not support processes", "Host is unreachable", "can't start new thread")

    def python_argv(args):
        if not isinstance(args, (list, tuple)) or len(args) < 2:
            return None
        argv = [os.fsdecode(part) for part in args]
        if argv.pop(0) not in interpreters:
            return None
        while argv and argv[0] in ("-u", "-B"):
            argv.pop(0)
        if len(argv) > 1 and argv[0] in ("-c", "-m"):
            return argv
        return argv if argv and argv[0].endswith(".py") else None

    def execute(argv):
        if argv[0] == "-c":
            sys.argv = ["-c", *argv[2:]]
            exec(compile(argv[1], "<string>", "exec"), {"__name__": "__main__"})
        elif argv[0] == "-m":
            sys.argv = argv[1:]
            runpy.run_module(argv[1], run_name="__main__", alter_sys=True)
        else:
            sys.argv = argv
            sys.path.insert(0, os.path.dirname(os.path.abspath(argv[0])))
            runpy.run_path(argv[0], run_name="__main__")

    def run(*popenargs, input=None, capture_output=False, timeout=None, check=False, **kwargs):
        args = popenargs[0] if popenargs else kwargs.get("args")
        argv = python_argv(args)
        if argv is None:
            return start_program(*popenargs, input=input, capture_output=capture_output, timeout=timeout, check=check, **kwargs)
        encoding = kwargs.get("encoding") or "utf-8"
        as_text = bool(kwargs.get("text") or kwargs.get("universal_newlines") or kwargs.get("encoding") or kwargs.get("errors"))
        def stream():
            return io.TextIOWrapper(io.BytesIO(), encoding=encoding, errors="replace", write_through=True)
        stdout_target = subprocess.PIPE if capture_output else kwargs.get("stdout")
        stderr_target = subprocess.PIPE if capture_output else kwargs.get("stderr")
        out = sys.stdout if stdout_target is None else stream()
        err = out if stderr_target == subprocess.STDOUT else sys.stderr if stderr_target is None else stream()
        if isinstance(input, str):
            input = input.encode(encoding)
        saved = (sys.argv, list(sys.path), sys.stdin, os.getcwd(), dict(os.environ), set(sys.modules))
        code = 0
        try:
            sys.stdin = io.TextIOWrapper(io.BytesIO(input or b""), encoding=encoding)
            if kwargs.get("env") is not None:
                os.environ.clear()
                os.environ.update(kwargs["env"])
            if kwargs.get("cwd") is not None:
                os.chdir(kwargs["cwd"])
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
                try:
                    execute(argv)
                except SystemExit as exit:
                    if isinstance(exit.code, int):
                        code = exit.code
                    elif exit.code is not None:
                        print(exit.code, file=sys.stderr)
                        code = 1
                except ModuleNotFoundError:
                    raise
                except Exception as error:
                    if any(gap in str(error) for gap in gaps):
                        raise
                    traceback.print_exc()
                    code = 1
        finally:
            sys.argv, sys.path[:], sys.stdin = saved[0], saved[1], saved[2]
            os.chdir(saved[3])
            os.environ.clear()
            os.environ.update(saved[4])
            # A child process forgets its imports: a helper file edited before the next call is read again.
            for name in set(sys.modules) - saved[5]:
                source = getattr(sys.modules.get(name), "__file__", None)
                if source and not source.startswith("/lib/"):
                    del sys.modules[name]

        def captured(target, handle):
            if target != subprocess.PIPE:
                return None
            data = handle.buffer.getvalue()
            return data.decode(encoding, "replace") if as_text else data

        completed = subprocess.CompletedProcess(args, code, captured(stdout_target, out), captured(stderr_target, err))
        if check:
            completed.check_returncode()
        return completed

    subprocess.run = run

globals().pop("__run_code_patch_subprocess")()
`;

// Pyodide runs the program as an asyncio task. An uncaught SystemExit reaches
// the host rejection handler before the JavaScript await can catch it. Handle
// script exit inside the executing Python task so its files can be collected.
const RUN_USER_CODE = `
async def __run_code_exec(source, namespace):
    from pyodide.code import eval_code_async
    try:
        await eval_code_async(source, globals=namespace)
    except SystemExit as exit:
        if exit.code is not None and not (isinstance(exit.code, int) and exit.code == 0):
            return "SystemExit: " + str(exit.code)
    return None
await globals().pop("__run_code_exec")(globals().pop("__run_code_source"), globals())
`;

/** Where a run is, so a run the parent stops at a limit names its phase. */
interface PhaseMessage {
  type: "phase";
  phase: Exclude<RunnerPhase, "boot">;
  cpuMs: number;
  /** Pyodide packages loaded for the imports (names from its index). */
  packages: string[];
}

/** The end of the printout so far, for a run the parent stops at a limit. */
interface PrintedMessage {
  type: "printed";
  tail: string;
}

function send(
  message:
    | { type: "ready"; bootMs: number }
    | PhaseMessage
    | PrintedMessage
    | OutputFileChunkMessage
    | RunResult,
): void {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

function writeStdoutLine(line: string): Promise<void> {
  return new Promise<void>((resolve) => {
    if (process.stdout.write(line)) {
      resolve();
      return;
    }
    process.stdout.once("drain", resolve);
  });
}

const PRINTED_TAIL_CHARS = 2000;
/** The first lines go out at once, later ones at most this often. */
const PRINTED_IMMEDIATE_LINES = 50;
const PRINTED_INTERVAL_MS = 250;

/**
 * Tells the parent what the program printed while it runs. Python blocks this
 * thread, so no timer can do it: each printed line decides for itself.
 */
function createPrintoutReporter(): (line: string) => void {
  let tail = "";
  let lines = 0;
  let sentAt = 0;
  return (line) => {
    tail = `${tail}${line}\n`.slice(-PRINTED_TAIL_CHARS);
    lines += 1;
    const now = performance.now();
    if (
      lines <= PRINTED_IMMEDIATE_LINES ||
      now - sentAt >= PRINTED_INTERVAL_MS
    ) {
      sentAt = now;
      send({ type: "printed", tail });
    }
  };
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
  let headFull = false;
  let leftOut = 0;
  const headLimit = Math.floor(maxChars * 0.6);
  const tailLimit = maxChars - headLimit;
  return {
    push(line: string): void {
      if (!headFull && headChars + line.length + 1 <= headLimit) {
        head.push(line);
        headChars += line.length + 1;
        return;
      }
      headFull = true;
      tail.push(line);
      tailChars += line.length + 1;
      while (tailChars > tailLimit && tail.length > 1) {
        const chars = (tail.shift() ?? "").length + 1;
        tailChars -= chars;
        leftOut += chars;
      }
    },
    text(): string {
      if (tail.length === 0) {
        return head.join("\n");
      }
      // Only a real gap is marked, and as one of the printout: models took the
      // mark for a gap in the file they printed (T-285).
      const gap =
        leftOut > 0
          ? `\n[... ${leftOut} characters of this printout left out here. Files are not affected. ...]\n`
          : "\n";
      return `${head.join("\n")}${gap}${tail.join("\n")}`;
    },
    truncated(): boolean {
      return leftOut > 0;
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
let rejectEscapedProgramExit: ((error: Error) => void) | undefined;

function enterPhase(
  phase: PhaseMessage["phase"],
  packages: string[] = [],
): void {
  if (phase === runnerPhase) {
    return;
  }
  runnerPhase = phase;
  const { user, system } = process.cpuUsage();
  send({ type: "phase", phase, packages, cpuMs: (user + system) / 1000 });
}

/** Emscripten's EOPNOTSUPP: Python raises OSError "Not supported". */
const ERRNO_NOT_SUPPORTED = 138;
/** What a POSIX shell returns for a command it cannot find. */
const COMMAND_NOT_FOUND = 127;

/**
 * Listening sockets and shell commands do not exist here, but Pyodide reaches
 * for `ws` and child_process anyway. The permission model then threw a raw JS
 * error inside the interpreter, which ended the whole process and lost the
 * run's output (prod EOJb9jB9, gI7tmy3M). Answer the way an operating system
 * without them does, so the program sees it and can go on. The permission
 * model stays the boundary; this only decides what Python reads.
 */
function refuseUnsupportedCalls(
  runtime: PyodideRuntime,
  onShell: (line: string) => void,
): void {
  runtime._module.SOCKFS.websocket_sock_ops.listen = (): never => {
    // oxlint-disable-next-line restricted-syntax -- Emscripten syscalls report errors by throwing ErrnoError
    throw new runtime.FS.ErrnoError(ERRNO_NOT_SUPPORTED);
  };
  Object.defineProperty(childProcess, "spawnSync", {
    value: (): { status: number; signal: null } => {
      onShell("sh: run_code has no shell and no programs; use Python instead");
      return { status: COMMAND_NOT_FOUND, signal: null };
    },
  });
}

/**
 * The script and every mounted Python file it names, also through another
 * one. Pyodide loads packages only for the imports of the text it is given, so
 * a helper file that imports pypdf failed (prod IggRodsw).
 */
function usedSources(
  code: string,
  helpers: string[],
  read: (path: string) => string,
): string[] {
  const unused = new Set(helpers);
  const sources = [code];
  for (const source of sources) {
    const words = new Set(source.match(/\w+/g));
    for (const path of unused) {
      const name = path.slice(path.lastIndexOf("/") + 1, -".py".length);
      if (name.match(/\w+/g)?.every((word) => words.has(word))) {
        sources.push(read(path));
        unused.delete(path);
      }
    }
  }
  return sources;
}

async function run(
  runtime: PyodideRuntime,
  request: RunRequest,
  originals: Map<string, MountedFile>,
): Promise<RunResult> {
  const startedAt = performance.now();
  enterPhase("files");
  const fs = runtime.FS;
  const stdout = createStream(request.maxStreamChars);
  const stderr = createStream(request.maxStreamChars);
  // A run has no keyboard. Without this, input() and sys.stdin.read() fell
  // through to a blocking read of the protocol pipe the parent keeps open
  // and waited, idle, until the wall limit (prod nqkr6-keFEX14kHj
  // 2026-12-19: wall-limit after 300 s with 0.04 s CPU). Now they read end
  // of file at once, as under `python < /dev/null`.
  runtime.setStdin({ stdin: () => null });
  const reportPrintout = createPrintoutReporter();
  runtime.setStdout({
    batched: (line) => {
      stdout.push(line);
      reportPrintout(line);
    },
  });
  runtime.setStderr({
    batched: (line) => {
      stderr.push(line);
      reportPrintout(line);
    },
  });
  refuseUnsupportedCalls(runtime, (line) => stderr.push(line));

  for (const file of request.files) {
    // A Buffer is a Uint8Array: no second copy before the FS copies it in.
    const bytes = Buffer.from(file.data, "base64");
    mountInputFile(fs, file.path, bytes, originals);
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
    enterPhase("packages");
    for (const source of usedSources(
      request.code,
      [...originals.keys()].filter((path) => path.endsWith(".py")),
      (path) => Buffer.from(fs.readFile(path)).toString("utf8"),
    )) {
      const loaded = await runtime.loadPackagesFromImports(source, {
        messageCallback: () => undefined,
        errorCallback: (message) => stderr.push(message),
      });
      packages.push(...loaded.map(({ name }) => name));
    }
    // CLOCK_REALTIME in Pyodide is Date.now(); CLOCK_MONOTONIC stays real,
    // so sleeps and the parent's limits keep working.
    const fixedClockMs = request.fixedClockMs;
    if (fixedClockMs !== undefined) {
      Date.now = (): number => fixedClockMs;
    }
    enterPhase("code", packages);
    runtime.runPython(PREAMBLE);
    runtime.runPython(PYTHON_CHILD);
    runtime.globals.set("__run_code_source", request.code);
    const escapedProgramExit = Promise.withResolvers<never>();
    rejectEscapedProgramExit = escapedProgramExit.reject;
    error =
      (await Promise.race([
        runtime.runPythonAsync(RUN_USER_CODE),
        escapedProgramExit.promise,
      ])) ?? null;
  } catch (caught) {
    error = errorText(caught instanceof Error ? caught : String(caught));
  } finally {
    rejectEscapedProgramExit = undefined;
  }
  enterPhase("collect", packages);

  // Changed or new files under the writable roots go back to the caller.
  // Stream each file as bounded base64 chunks so the parent never JSON.parses
  // a single multi-megabyte result line on its event loop.
  const skipped: SkippedFile[] = [];
  let outputFileCount = 0;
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
      if (outputFileCount >= request.maxOutputFiles) {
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
      outputFileCount += 1;
      const created = !original;
      for (
        let offset = 0;
        offset < bytes.byteLength || offset === 0;
        offset += IPC_FILE_CHUNK_BYTES
      ) {
        const end = Math.min(offset + IPC_FILE_CHUNK_BYTES, bytes.byteLength);
        const slice = bytes.subarray(offset, end);
        const chunk: OutputFileChunkMessage = {
          type: "output-file-chunk",
          path,
          data: Buffer.from(
            slice.buffer,
            slice.byteOffset,
            slice.byteLength,
          ).toString("base64"),
          size: bytes.byteLength,
          created,
          done: end >= bytes.byteLength,
        };
        await writeStdoutLine(`${JSON.stringify(chunk)}\n`);
        if (end >= bytes.byteLength) {
          break;
        }
      }
    }
  }

  // Files written anywhere else are dropped; name them so the caller can
  // move them under a writable root. The Cortex roots are scanned too: a chat
  // without Cortex cannot write there, so a file would vanish silently.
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

/** The parent writes bounded protocol lines (validated on its side). */
const parseParentMessage: (line: string) => ParentMessage = JSON.parse;

function mountInputFile(
  fs: PyodideFs,
  path: string,
  bytes: Uint8Array,
  originals: Map<string, MountedFile>,
): void {
  const dir = path.slice(0, path.lastIndexOf("/")) || "/";
  fs.mkdirTree(dir);
  fs.writeFile(path, bytes);
  originals.set(path, { size: bytes.byteLength, sha256: digest(bytes) });
}

async function main(): Promise<void> {
  // Anything a dependency logs must never reach the protocol stream.
  Object.assign(console, { log: toStderr, info: toStderr, warn: toStderr });

  const bootStartedAt = performance.now();
  const runtime = await boot();
  send({
    type: "ready",
    bootMs: Math.round(performance.now() - bootStartedAt),
  });

  const originals = new Map<string, MountedFile>();
  const request = await readRunRequest(runtime.FS, originals);
  if (!request) {
    process.exit(0);
  }
  const result = await run(runtime, request, originals);
  // One run per process: a fresh interpreter for the next caller.
  process.stdout.write(`${JSON.stringify(result)}\n`, () => process.exit(0));
}

/**
 * Stream any chunked input files directly into Pyodide's FS as they arrive,
 * then return the small RunRequest frame. Each file's JS buffers go out of
 * scope as soon as it is mounted.
 */
async function readRunRequest(
  fs: PyodideFs,
  originals: Map<string, MountedFile>,
): Promise<RunRequest | null> {
  const pending = new Map<string, Buffer[]>();
  const lines = createInterface({ input: process.stdin });
  for await (const line of lines) {
    if (!line.trim()) {
      continue;
    }
    const message = parseParentMessage(line);
    if (message.type === "input-file-chunk") {
      enterPhase("files");
      const decoded = Buffer.from(message.data, "base64");
      const existing = pending.get(message.path);
      if (message.done) {
        const bytes = existing
          ? Buffer.concat([...existing, decoded])
          : decoded;
        pending.delete(message.path);
        mountInputFile(fs, message.path, bytes, originals);
      } else if (existing) {
        existing.push(decoded);
      } else {
        pending.set(message.path, [decoded]);
      }
      continue;
    }
    if (message.type === "run") {
      // One run per process: stop reading.
      lines.close();
      return message;
    }
  }
  return null;
}

// Exceptions from dependency callbacks can escape main's promise. Node's
// default fatal report can print a minified source line large enough to bury
// the exception. Both paths write a bounded receipt and exit unsuccessfully.
process.on("uncaughtException", (error, origin) => {
  // A separate asyncio task can terminate outside the program wrapper.
  // Report its Python error through the active run and collect its files.
  if (
    rejectEscapedProgramExit &&
    origin === "unhandledRejection" &&
    error instanceof Error &&
    error.name === "PythonError"
  ) {
    rejectEscapedProgramExit(error);
    return;
  }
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

const NODE_PERMISSION_SCOPES = new Set([
  "FileSystemRead",
  "FileSystemWrite",
  "Net",
  "ChildProcess",
  "WorkerThreads",
  "Addons",
  "WASI",
  "FFI",
  "Inspector",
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
  // The runtime's scope identifies the blocked operation without including
  // the resource path or host. The error code alone is shared by all scopes.
  const permissionScope =
    code === "ERR_ACCESS_DENIED" &&
    error &&
    "permission" in error &&
    typeof error.permission === "string" &&
    NODE_PERMISSION_SCOPES.has(error.permission)
      ? error.permission
      : undefined;
  const detail = JSON.stringify({
    origin,
    errorName: /^[A-Za-z][A-Za-z0-9]{0,47}$/.test(name) ? name : "Error",
    errorCode: /^[A-Z][A-Z0-9_]{0,47}$/.test(code) ? code : undefined,
    runnerLocation,
    runnerPhase,
    permissionScope,
    pythonExceptionType:
      name === "PythonError" ? pythonExceptionType(error) : undefined,
  });
  process.exitCode = 1;
  process.stderr.write(`[RunCode] Sandbox runner failed ${detail}\n`, () => {
    process.exit(1);
  });
}
