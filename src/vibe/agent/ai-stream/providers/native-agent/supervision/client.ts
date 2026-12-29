import "server-only";

import { spawn } from "node:child_process";
import {
  closeSync,
  mkdirSync,
  openSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { createConnection, type Socket } from "node:net";
import { dirname, resolve as resolvePath } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { parseError } from "next-vibe/core/utils/parse-error";
import { externalProcessEnv } from "next-vibe/env/derived-env";

import { NativeRunJournal } from "./journal";
import {
  createPrivateDirectory,
  isPrivateDirectory,
  isPrivateFile,
  isPrivateSocket,
  type NativeSupervisionPaths,
  nativeSupervisionPaths,
} from "./paths";
import { isProcessLive, processIdentity } from "./process-identity";
import {
  type NativeChatRun,
  type NativeControl,
  nativeControlSchema,
  type NativeControlStatus,
  nativeControlStatusSchema,
  type NativeLaunch,
  type NativeRunFence,
  type NativeRunKey,
  type NativeRunRecord,
  type NativeSteerIntent,
} from "./protocol";
import { NATIVE_TEST_LIFETIME_ARG, nativeTestLifetime } from "./test-lifetime";

export interface NativeWorkerTarget {
  workspaceRoot: string;
  key: NativeRunKey;
  chat?: NativeChatRun;
}

const WORKER =
  "src/vibe/agent/ai-stream/providers/native-agent/supervision/worker.ts";

function workerEnv(): NodeJS.ProcessEnv {
  const env = externalProcessEnv(process.env);
  return {
    HOME: env.HOME,
    USERPROFILE: env.USERPROFILE,
    LOCALAPPDATA: env.LOCALAPPDATA,
    APPDATA: env.APPDATA,
    CLAUDE_CONFIG_DIR: env.CLAUDE_CONFIG_DIR,
    PCV_SUBAGENTS_HOME: env.PCV_SUBAGENTS_HOME,
    CODEX_HOME: env.CODEX_HOME,
    XDG_CONFIG_HOME: env.XDG_CONFIG_HOME,
    XDG_DATA_HOME: env.XDG_DATA_HOME,
    XDG_CACHE_HOME: env.XDG_CACHE_HOME,
    PATH: env.PATH,
    TMPDIR: env.TMPDIR,
    TMP: env.TMP,
    TEMP: env.TEMP,
    LANG: env.LANG,
    TERM: env.TERM,
    NODE_ENV: process.env.NODE_ENV,
    PCV_CODEX_BIN: env.PCV_CODEX_BIN,
    PCV_AGY_BIN: env.PCV_AGY_BIN,
    // The worker builds the CLI's env with buildClaudeProcessEnv, which keeps
    // the fake-CLI hooks only under NODE_ENV=test; they must reach it.
    ...(process.env.NODE_ENV === "test"
      ? {
          FAKE_CLAUDE_ARGS_OUT: process.env["FAKE_CLAUDE_ARGS_OUT"],
          FAKE_CLAUDE_RECORD_SESSION: process.env["FAKE_CLAUDE_RECORD_SESSION"],
        }
      : {}),
  };
}

const LOG_TAIL_CHARS = 600;

/** The last words of the worker, or nothing when it wrote none. */
function workerLogTail(paths: NativeSupervisionPaths): string {
  return isPrivateFile(paths.log)
    ? readFileSync(paths.log, "utf8").trim().slice(-LOG_TAIL_CHARS)
    : "";
}

function settleLost(
  paths: NativeSupervisionPaths,
  journal: NativeRunJournal,
  reason: string,
): void {
  const recorded = journal.recordedTerminal();
  if (recorded) {
    journal.settle(recorded);
    return;
  }
  const tail = workerLogTail(paths);
  const error = tail ? `${reason} ${tail}` : reason;
  journal.settle(
    { type: "settled", status: "lost", sessionId: "", error },
    { type: "turn-end", status: "failed", finalText: "", error },
  );
}

/** Only this trusted, in-process entry can start a CLI. IPC has no start operation. */
export async function startNativeWorker(
  target: NativeWorkerTarget,
  launch: NativeLaunch,
  metering?: { seedChars: number; priorCostUsd?: number },
): Promise<"ready" | "existing" | "unavailable"> {
  const { workspaceRoot, key } = target;
  const paths = nativeSupervisionPaths(workspaceRoot, key);
  if (!paths || !createPrivateDirectory(dirname(paths.dir))) {
    return "unavailable";
  }
  try {
    mkdirSync(paths.dir, { mode: 0o700 });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "EEXIST" &&
      isPrivateDirectory(paths.dir)
    ) {
      return "existing";
    }
    return Promise.reject(error);
  }
  const journal = NativeRunJournal.create(paths, {
    ownerProcess: processIdentity(process.pid),
    cli: launch.cli,
    model: launch.model,
    gateway: launch.gateway,
    walletReceipts: target.chat?.ownerMetered === false,
    seedChars:
      metering?.seedChars ??
      launch.prompt.length +
        (launch.cli === "claude"
          ? 0
          : launch.system.length +
            launch.history.reduce(
              (total, turn) => total + turn.content.length,
              0,
            )),
    priorCostUsd: metering?.priorCostUsd,
    createdAt: Date.now(),
    chat: target.chat,
  });
  try {
    writeFileSync(paths.launch, JSON.stringify(launch), {
      mode: 0o600,
      flag: "wx",
    });
    const lifetime = nativeTestLifetime(workspaceRoot);
    const log = openSync(paths.log, "ax", 0o600);
    const child = spawn(
      process.versions.bun ? process.execPath : "bun",
      [
        "--no-env-file",
        resolvePath(WORKER),
        resolvePath(workspaceRoot),
        JSON.stringify(key),
        ...(lifetime ? [NATIVE_TEST_LIFETIME_ARG] : []),
      ],
      {
        detached: true,
        stdio: [lifetime?.stdin ?? "ignore", "pipe", log],
        env: workerEnv(),
      },
    );
    closeSync(log);
    lifetime?.track(child);
    child.unref();
    const startup = Promise.withResolvers<boolean>();
    child.once("error", () => startup.resolve(false));
    let response = "";
    child.stdout?.on("data", (chunk: Buffer) => {
      response += chunk.toString("utf8");
      if (response.includes("\n") || response.length > 6) {
        startup.resolve(response === "ready\n");
      }
    });
    child.stdout?.once("error", () => startup.resolve(false));
    child.stdout?.once("close", () => startup.resolve(false));
    const ready = child.stdout && (await startup.promise);
    child.stdout?.destroy();
    if (ready) {
      return "ready";
    }
    if (isPrivateFile(paths.launch)) {
      unlinkSync(paths.launch);
    }
    settleLost(
      paths,
      journal,
      "Native worker exited before opening its control socket.",
    );
    return "unavailable";
  } catch (error) {
    settleLost(
      paths,
      journal,
      `Native worker could not start: ${parseError(error).message}`,
    );
    return Promise.reject(error);
  } finally {
    journal.close();
  }
}

interface SocketConnection {
  socket: Socket | null;
  refused: boolean;
}

function openSocket(paths: NativeSupervisionPaths): Promise<SocketConnection> {
  if (
    !isPrivateDirectory(dirname(paths.socket)) ||
    !isPrivateSocket(paths.socket)
  ) {
    return Promise.resolve({ socket: null, refused: false });
  }
  return new Promise((resolve) => {
    const socket = createConnection(paths.socket);
    socket.on("error", (error) => {
      socket.destroy();
      resolve({
        socket: null,
        refused: "code" in error && error.code === "ECONNREFUSED",
      });
    });
    socket.once("close", () => resolve({ socket: null, refused: false }));
    socket.once("connect", () => resolve({ socket, refused: false }));
  });
}

function workerExited(journal: NativeRunJournal): boolean {
  const identity = journal.workerProcess();
  if (identity) {
    return !isProcessLive(identity);
  }
  const pid = journal.workerPid();
  if (pid === null) {
    return false;
  }
  try {
    // This is a liveness probe. A reused PID is never signalled.
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return error instanceof Error && "code" in error && error.code === "ESRCH";
  }
}

/** Deliver every committed sequence after the caller's cursor, then follow live events. */
export async function followNativeWorker(
  target: NativeWorkerTarget,
  options: {
    after: number;
    onRecord: (record: NativeRunRecord) => void | Promise<void>;
    detachSignal?: AbortSignal;
    /** A stale application claim has outlived any in-flight launch. */
    settleUnclaimed?: () => boolean;
  },
): Promise<"settled" | "detached" | "unavailable"> {
  const paths = nativeSupervisionPaths(target.workspaceRoot, target.key);
  const journal = paths && NativeRunJournal.open(paths);
  if (!paths || !journal) {
    return "unavailable";
  }
  let cursor = options.after;
  const drain = async (): Promise<void> => {
    while (!options.detachSignal?.aborted) {
      const records = journal.read(cursor);
      if (records.length === 0) {
        return;
      }
      for (const record of records) {
        if (options.detachSignal?.aborted) {
          return;
        }
        await options.onRecord(record);
        cursor = record.sequence;
      }
    }
  };

  try {
    while (!options.detachSignal?.aborted) {
      await drain();
      if (journal.isSettled()) {
        // A terminal commit may land between the last read and this check.
        await drain();
        return options.detachSignal?.aborted ? "detached" : "settled";
      }
      const { socket, refused } = await openSocket(paths);
      if (!socket) {
        if (!journal.isSettled() && (refused || workerExited(journal))) {
          settleLost(
            paths,
            journal,
            "Native worker disconnected before completing its turn.",
          );
        }
        if (
          !journal.isSettled() &&
          journal.workerPid() === null &&
          options.settleUnclaimed?.()
        ) {
          journal.settleUnclaimed({
            type: "settled",
            status: "lost",
            sessionId: "",
            error: "Native worker never claimed its launch.",
          });
        }
        if (!journal.isSettled()) {
          // A worker can still be writing while its control socket is being
          // published or is temporarily inaccessible to this reader.
          if (journal.workerPid() !== null || isPrivateFile(paths.launch)) {
            await sleep(250, undefined, { ref: false });
            continue;
          }
          return "unavailable";
        }
        await drain();
        return options.detachSignal?.aborted ? "detached" : "settled";
      }

      let changed = Promise.withResolvers<void>();
      const wake = (): void => {
        changed.resolve();
        changed = Promise.withResolvers<void>();
      };
      const detach = (): void => {
        socket.destroy();
        wake();
      };
      try {
        socket.on("data", wake);
        socket.once("close", wake);
        options.detachSignal?.addEventListener("abort", detach, { once: true });
        socket.write(
          `${JSON.stringify({ type: "follow", key: target.key })}\n`,
        );
        while (!socket.destroyed && !options.detachSignal?.aborted) {
          const next = changed.promise;
          await drain();
          if (
            journal.isSettled() ||
            socket.destroyed ||
            options.detachSignal?.aborted
          ) {
            break;
          }
          await next;
        }
      } finally {
        options.detachSignal?.removeEventListener("abort", detach);
        socket.destroy();
      }
    }
    return "detached";
  } finally {
    journal.close();
  }
}

function completedControl(
  journal: NativeRunJournal,
  command: NativeControl,
): NativeControlStatus | null {
  const known = journal.getControl(command);
  if (known && known !== "pending") {
    return known;
  }
  if (journal.isSettled()) {
    return known === "pending" ? "indeterminate" : "not-running";
  }
  return null;
}

/** Pass a fence obtained from the caller's authorized local stream or stored claim. */
export async function controlNativeWorker(
  target: NativeWorkerTarget,
  command: NativeControl,
): Promise<NativeControlStatus> {
  const parsed = nativeControlSchema.safeParse(command);
  const paths = nativeSupervisionPaths(target.workspaceRoot, target.key);
  const journal = paths && NativeRunJournal.open(paths);
  if (!paths || !journal || !parsed.success) {
    journal?.close();
    return "unavailable";
  }
  try {
    const previous = completedControl(journal, parsed.data);
    if (previous) {
      return previous;
    }
    const { socket } = await openSocket(paths);
    if (!socket) {
      return (
        completedControl(journal, parsed.data) ??
        (journal.getControl(parsed.data) === "pending"
          ? "indeterminate"
          : "unavailable")
      );
    }
    const reply = await new Promise<NativeControlStatus | null>((resolve) => {
      let pending = "";
      socket.on("data", (chunk: Buffer) => {
        pending += chunk.toString("utf8");
        if (pending.length > 128 || pending.endsWith("\n")) {
          socket.destroy();
          resolve(
            nativeControlStatusSchema.safeParse(pending.trim()).data ?? null,
          );
        }
      });
      socket.once("close", () => resolve(null));
      socket.write(
        `${JSON.stringify({ type: "control", key: target.key, command: parsed.data })}\n`,
      );
    });
    return reply ?? completedControl(journal, parsed.data) ?? "indeterminate";
  } finally {
    journal.close();
  }
}

/** Resolve the attempt from local storage after the caller validates the DB claim. */
export async function controlStoredNativeWorker(
  workspaceRoot: string,
  fence: NativeRunFence,
  command: NativeControl,
): Promise<NativeControlStatus> {
  const targets = storedNativeWorkerTargets(workspaceRoot, fence);
  for (const target of targets) {
    const journal = openNativeWorkerJournal(target);
    try {
      const previous = journal?.getControl(command);
      if (previous) {
        return previous === "pending"
          ? controlNativeWorker(target, command)
          : previous;
      }
    } finally {
      journal?.close();
    }
  }
  const target = targets.at(-1);
  return target ? controlNativeWorker(target, command) : "unavailable";
}

export function openNativeWorkerJournal(
  target: NativeWorkerTarget,
): NativeRunJournal | null {
  const paths = nativeSupervisionPaths(target.workspaceRoot, target.key);
  return paths ? NativeRunJournal.open(paths) : null;
}

export function storedNativeWorkerTargets(
  workspaceRoot: string,
  fence: NativeRunFence,
): NativeWorkerTarget[] {
  const attempts: readonly (0 | 1)[] = [0, 1];
  return attempts.flatMap((attempt) => {
    const key = { ...fence, attempt };
    const paths = nativeSupervisionPaths(workspaceRoot, key);
    return paths &&
      isPrivateDirectory(paths.dir) &&
      isPrivateFile(paths.database)
      ? [{ workspaceRoot, key }]
      : [];
  });
}

/** Record the exact intake message before delivery so a crashed app can finish the write. */
export async function steerNativeWorker(
  targets: readonly NativeWorkerTarget[],
  intent: NativeSteerIntent,
): Promise<NativeControlStatus> {
  const command = nativeControlSchema.safeParse({
    type: "steer",
    requestId: intent.requestId,
    text: intent.text,
  });
  if (!command.success) {
    return "not-ready";
  }
  const target =
    targets.find((candidate) => {
      const journal = openNativeWorkerJournal(candidate);
      let previous: NativeControlStatus | "pending" | null | undefined;
      try {
        previous = journal?.getControl(command.data);
      } finally {
        journal?.close();
      }
      return previous !== null && previous !== undefined;
    }) ?? targets.at(-1);
  if (!target) {
    return "unavailable";
  }
  const journal = openNativeWorkerJournal(target);
  try {
    if (!journal) {
      return "unavailable";
    }
    if (!journal.saveSteerIntent(intent)) {
      return "conflict";
    }
    const status = await controlNativeWorker(target, command.data);
    // A disconnected socket is ambiguous even if the worker has yet to WAL
    // its receipt. Keep the intent, but do not forge a worker receipt.
    return status;
  } finally {
    journal?.close();
  }
}
