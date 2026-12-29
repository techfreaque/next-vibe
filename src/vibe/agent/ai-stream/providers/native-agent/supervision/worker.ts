/** Detached local entry point. The Unix socket accepts control and follow frames only. */
import { chmodSync, readFileSync, unlinkSync } from "node:fs";
import { createServer, type Socket } from "node:net";
import { dirname, join, resolve } from "node:path";

import { parseError } from "next-vibe/core/utils/parse-error";

import { closeTabsAtAgentEnd } from "../../../../tools/browser/tabs";
import { AntigravityResumeMismatchError } from "../antigravity/run";
import { CodexResumeMismatchError } from "../codex/run";
import type { NativeEvent } from "../native-events";
import { AgentError } from "../runtime/types";
import { SupervisedClaudeRun } from "./claude-run";
import { NativeRunJournal } from "./journal";
import {
  createPrivateDirectory,
  isPrivateFile,
  nativeSupervisionPaths,
} from "./paths";
import { descendantProcesses, endProcesses } from "./process-identity";
import {
  clientFrameSchema,
  MAX_CONTROL_FRAME_BYTES,
  type NativeControl,
  type NativeControlStatus,
  nativeLaunchSchema,
  type NativeRunKey,
  nativeRunKeySchema,
  type NativeTerminal,
  type SupervisedNativeRunner,
} from "./protocol";
import { NATIVE_TEST_LIFETIME_ARG } from "./test-lifetime";

const MAX_CLIENTS = 32;
/** A CLI that has not ended its turn by then is stopped with its commands. */
const INTERRUPT_GRACE_MS = 8000;

function sameKey(first: NativeRunKey, second: NativeRunKey): boolean {
  return (
    first.ownerKey === second.ownerKey &&
    first.threadId === second.threadId &&
    first.runId === second.runId &&
    first.attempt === second.attempt
  );
}

function readRequest(socket: Socket, handle: (frame: string) => void): void {
  let pending = Buffer.alloc(0);
  const onData = (chunk: Buffer): void => {
    if (pending.length + chunk.length > MAX_CONTROL_FRAME_BYTES) {
      socket.destroy();
      return;
    }
    const newline = chunk.indexOf(0x0a);
    if (newline < 0) {
      pending = Buffer.concat([pending, chunk]);
      return;
    }
    socket.off("data", onData);
    if (newline !== chunk.length - 1) {
      socket.destroy();
      return;
    }
    handle(
      Buffer.concat([pending, chunk.subarray(0, newline)]).toString("utf8"),
    );
  };
  socket.on("data", onData);
}

function fallback(terminal: NativeTerminal): NativeEvent | undefined {
  if (terminal.status === "resume-mismatch") {
    return undefined;
  }
  return {
    type: "turn-end",
    status: terminal.status === "lost" ? "failed" : terminal.status,
    finalText: "",
    error: terminal.error,
  };
}

async function supervise(root: string, key: NativeRunKey): Promise<void> {
  const paths = nativeSupervisionPaths(root, key);
  if (!paths || !isPrivateFile(paths.launch)) {
    process.exitCode = 1;
    return;
  }
  const journal = NativeRunJournal.open(paths);
  if (!journal) {
    process.exitCode = 1;
    return;
  }

  const clients = new Set<Socket>();
  const followers = new Set<Socket>();
  const commands = new Map<string, Promise<NativeControlStatus>>();
  let interrupt: Promise<boolean> | undefined;
  let runner: SupervisedNativeRunner | undefined;
  const started = Promise.withResolvers<void>();
  const stopped = Promise.withResolvers<void>();
  let commandsToEnd: string[] = [];
  let ending = false;
  let terminal: NativeTerminal = {
    type: "settled",
    status: "failed",
    sessionId: "",
    error: "Native worker stopped before its turn settled.",
  };

  const announce = (): void => {
    for (const socket of followers) {
      if (socket.writableLength > 4_096) {
        socket.destroy();
      } else {
        socket.write("change\n");
      }
    }
  };

  const onEvent = (event: NativeEvent): void => {
    if (event.type === "turn-end") {
      ending = true;
    }
    journal.append(event);
    announce();
  };

  /** Resolves true once the turn, its CLI and every command below it ended. */
  const stopTurn = async (active: SupervisedNativeRunner): Promise<boolean> => {
    commandsToEnd = descendantProcesses(process.pid);
    const force = setTimeout(() => {
      active.cancel();
      void endProcesses(commandsToEnd);
    }, INTERRUPT_GRACE_MS);
    try {
      const accepted = await Promise.race([
        active.interrupt().catch(() => false),
        stopped.promise.then(() => true),
      ]);
      if (!accepted) {
        if (ending) {
          return false;
        }
        // The provider had no turn identifier yet. Stop startup as well.
        active.cancel();
      }
      await stopped.promise;
      return true;
    } finally {
      clearTimeout(force);
    }
  };

  const executeControl = async (
    command: NativeControl,
  ): Promise<NativeControlStatus> => {
    if (!runner || ending) {
      return "not-running";
    }
    if (command.type === "interrupt") {
      interrupt ??= stopTurn(runner);
      return (await interrupt) ? "accepted" : "not-running";
    }
    // A message sent while the CLI starts belongs to this turn.
    await started.promise;
    if (interrupt) {
      return "not-ready";
    }
    try {
      await runner.say(command.text);
      return "accepted";
    } catch (error) {
      return error instanceof AgentError && error.code === "conflict"
        ? ending
          ? "not-running"
          : "not-ready"
        : "indeterminate";
    }
  };

  const replyToControl = (socket: Socket, command: NativeControl): void => {
    const known = journal.getControl(command);
    if (known && known !== "pending") {
      socket.end(`${known}\n`);
      return;
    }
    if (!known && (ending || !runner)) {
      socket.end("not-running\n");
      return;
    }
    if (!known && commands.size >= MAX_CLIENTS) {
      socket.end("not-ready\n");
      return;
    }
    if (!known) {
      journal.admitControl(command);
      const pending = executeControl(command).then((status) => {
        journal.finishControl(command, status);
        announce();
        return status;
      });
      commands.set(command.requestId, pending);
      void pending.then(
        () => commands.delete(command.requestId),
        () => commands.delete(command.requestId),
      );
    }
    const pending = commands.get(command.requestId);
    if (!pending) {
      socket.end("indeterminate\n");
      return;
    }
    void pending.then(
      (status) => socket.end(`${status}\n`),
      () => socket.end("indeterminate\n"),
    );
  };

  const server = createServer((socket) => {
    socket.on("error", () => socket.destroy());
    if (clients.size >= MAX_CLIENTS) {
      socket.destroy();
      return;
    }
    clients.add(socket);
    socket.once("close", () => {
      clients.delete(socket);
      followers.delete(socket);
    });
    readRequest(socket, (line) => {
      try {
        const frame = clientFrameSchema.safeParse(JSON.parse(line));
        if (!frame.success || !sameKey(key, frame.data.key)) {
          socket.destroy();
          return;
        }
        if (frame.data.type === "follow") {
          followers.add(socket);
          socket.write("change\n");
        } else {
          replyToControl(socket, frame.data.command);
        }
      } catch {
        socket.destroy();
      }
    });
  });
  const fatal = Promise.withResolvers<Error>();
  server.on("error", fatal.resolve);
  const testStdin =
    process.argv[4] === NATIVE_TEST_LIFETIME_ARG ? process.stdin : undefined;
  let testEnded = false;
  const endTest = (): void => {
    testEnded = true;
    fatal.resolve(new Error("Native test closed its worker lifetime pipe."));
  };
  testStdin?.once("end", endTest);
  testStdin?.once("error", endTest);
  testStdin?.resume();

  let claimed = false;
  try {
    claimed = journal.claimWorker(process.pid);
    if (!claimed) {
      return;
    }
    const encodedLaunch = readFileSync(paths.launch, "utf8");
    unlinkSync(paths.launch);
    const launch = nativeLaunchSchema.parse(JSON.parse(encodedLaunch));
    if (launch.cli === "claude") {
      runner = new SupervisedClaudeRun(launch, onEvent);
    } else {
      const { createNativeCliRunner } = await import("../cli-runners");
      runner = createNativeCliRunner({
        ...launch,
        mcpServers:
          launch.cli !== "open-code" && launch.gateway
            ? [
                {
                  name: "vibe",
                  command: process.execPath,
                  args: [
                    resolve(
                      "src/vibe/agent/ai-stream/providers/native-agent/mcp-bridge.ts",
                    ),
                    join(launch.runDir, "tools.sock"),
                  ],
                  env: [],
                },
              ]
            : [],
        onEvent,
      });
    }

    if (testEnded) {
      return;
    }
    if (!createPrivateDirectory(dirname(paths.socket))) {
      terminal.error = "Native worker could not secure its control directory.";
      return;
    }
    const bound = Promise.withResolvers<null>();
    server.listen(paths.socket, () => bound.resolve(null));
    const listenError = await Promise.race([bound.promise, fatal.promise]);
    if (listenError) {
      const code =
        "code" in listenError && typeof listenError.code === "string"
          ? listenError.code
          : "UNKNOWN";
      terminal.error = `Native worker could not bind its local control socket (${code}).`;
      return;
    }
    chmodSync(paths.socket, 0o600);
    // The launcher only waits for readiness. CPU, stdin and output stay with
    // this process when the launcher exits or a renderer disconnects.
    process.stdout.on("error", () => process.stdout.destroy());
    process.stdout.end("ready\n");
    const start = Promise.resolve(runner.start()).then(() => {
      started.resolve();
      return undefined;
    });
    const result = await Promise.race([
      start.then(() => runner?.result()),
      fatal.promise,
    ]);
    if (result instanceof Error || !result) {
      runner.cancel();
    } else {
      terminal = {
        type: "settled",
        status:
          result.status === "completed" || result.status === "interrupted"
            ? result.status
            : "failed",
        sessionId: result.threadId,
        error: result.error,
      };
    }
  } catch (error) {
    if (
      error instanceof CodexResumeMismatchError ||
      error instanceof AntigravityResumeMismatchError
    ) {
      terminal = { type: "settled", status: "resume-mismatch", sessionId: "" };
    } else {
      terminal.error =
        error instanceof AgentError
          ? error.message
          : `Native worker failed while starting or reading its CLI: ${parseError(error).message}`;
    }
  } finally {
    ending = true;
    testStdin?.destroy();
    try {
      await runner?.close();
      if (interrupt) {
        await endProcesses(commandsToEnd);
      }
      started.resolve();
      stopped.resolve();
      await Promise.allSettled(commands.values());
    } finally {
      if (claimed) {
        journal.settle(terminal, fallback(terminal));
        announce();
      }
      for (const socket of clients) {
        socket.end();
      }
      if (server.listening) {
        await new Promise<void>((_resolve) => {
          server.close(() => _resolve());
        });
      }
      journal.close();
      await closeTabsAtAgentEnd(key.threadId);
    }
  }
}

const root = process.argv[2];
const key = nativeRunKeySchema.safeParse(JSON.parse(process.argv[3] ?? "null"));
if (root && key.success) {
  void supervise(root, key.data).catch(() => {
    process.exitCode = 1;
    process.stderr.write(
      "Native supervision worker exited without settling its journal.\n",
    );
  });
} else {
  process.exitCode = 1;
}
