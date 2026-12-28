import { type ChildProcessByStdio, spawn } from "node:child_process";
import { join } from "node:path";
import { createInterface } from "node:readline";
import type { Readable, Writable } from "node:stream";

import { CODING_AGENT_CHILD_ENV } from "next-vibe/tooling/check/repository/agent-guard";
import { z } from "zod";

import { ClaudeNativeMapper } from "../../../../coding-agent/providers/claude-code/native-mapper";
import { resolveClaudeExecutable } from "../../../../coding-agent/providers/claude-code/repository";
import type {
  NativeEvent,
  NativeEventSink,
  NativeTurnStatus,
} from "../../../../coding-agent/runtime/native-events";
import { AgentError } from "../../../../coding-agent/types";
import { recordClaudeQuota } from "../../../../coding-agent/usage/claude-meter";
import { buildClaudeProcessEnv } from "../options/claude";
import { claudeNativeArgs } from "./claude-args";
import type { NativeLaunch, SupervisedNativeRunner } from "./protocol";

const frameSchema = z.object({
  type: z.string(),
  session_id: z.string().optional(),
  user_message_uuid: z.string().optional(),
  user_message_uuids: z.array(z.string()).optional(),
  command_uuid: z.string().optional(),
  state: z.string().optional(),
  subtype: z.string().optional(),
  tasks: z.array(z.object({ task_id: z.string() })).optional(),
  response: z
    .object({ request_id: z.string(), subtype: z.string() })
    .optional(),
});

/** How long a stopped CLI may take to end its background commands and exit. */
const STOP_GRACE_MS = 3000;

/** Claude starts the turn for a finished background command well within this. */
const WAKE_UP_MS = 15_000;

interface ClaudeResult {
  status: NativeTurnStatus;
  threadId: string;
  error?: string | undefined;
}

type TurnEnd = Extract<NativeEvent, { type: "turn-end" }>;

/** Streaming stdin provides protocol-level control while stdout drains final usage. */
export class SupervisedClaudeRun implements SupervisedNativeRunner {
  private child?: ChildProcessByStdio<Writable, Readable, null>;
  private readonly mapper = new ClaudeNativeMapper();
  private readonly finished = Promise.withResolvers<ClaudeResult>();
  private readonly closed = Promise.withResolvers<void>();
  /** Messages Claude has not read yet, with the receipt their sender waits for. */
  private readonly unread = new Map<string, (accepted: boolean) => void>();
  private sessionId = "";
  private status: NativeTurnStatus | null = null;
  private stderrFailure?: string;
  /** The answer of the latest turn, while Claude does nothing after it. */
  private answer?: TurnEnd | undefined;
  private lastAnswer?: TurnEnd;
  private background = false;
  private idle?: ReturnType<typeof setTimeout>;
  private interruptId?: string;
  private interruptResult?: PromiseWithResolvers<boolean>;

  constructor(
    private readonly launch: Extract<NativeLaunch, { cli: "claude" }>,
    private readonly onEvent: NativeEventSink,
  ) {}

  start(): void {
    if (this.status) {
      return;
    }
    const { launch } = this;
    const child = spawn(
      resolveClaudeExecutable() ?? "claude",
      [
        ...(launch.args ??
          claudeNativeArgs({
            ...launch,
            systemPromptFile: join(launch.runDir, "system.md"),
            ...(launch.gateway
              ? { mcpConfigFile: join(launch.runDir, "mcp.json") }
              : {}),
          })),
        "--input-format",
        "stream-json",
      ],
      {
        cwd: launch.workspace,
        // The one allowlist every Claude subprocess uses (XDG/TMP dirs, the
        // gateway timeout, test hooks only under NODE_ENV=test).
        env: {
          ...buildClaudeProcessEnv({ gatewayActive: launch.gateway }),
          CLAUDE_CONFIG_DIR: launch.configDir,
          ...CODING_AGENT_CHILD_ENV,
          NODE_ENV: process.env.NODE_ENV,
        },
        stdio: ["pipe", "pipe", "ignore"],
      },
    );
    this.child = child;
    const stdout = createInterface({ input: child.stdout });
    stdout.on("line", (line) => this.receive(line));
    child.stdin.on("error", () => {
      this.stderrFailure ??= "Claude Code closed its input stream.";
    });
    stdout.on("error", () => {
      this.stderrFailure ??= "Claude Code's output stream could not be read.";
      child.kill("SIGTERM");
    });
    child.once("error", (error) => {
      this.stderrFailure =
        "code" in error && error.code === "ENOENT"
          ? "Claude Code CLI is missing."
          : "Claude Code could not start.";
    });
    child.once("close", (code) => {
      this.closed.resolve();
      clearTimeout(this.idle);
      if (this.lastAnswer && !this.interruptId && !this.status && code === 0) {
        this.onEvent(this.lastAnswer);
        this.end("completed");
        return;
      }
      const status = this.interruptId ? "interrupted" : "failed";
      const error =
        status === "failed"
          ? (this.stderrFailure ??
            `Claude Code closed before a result (exit ${code ?? "signal"}).`)
          : undefined;
      this.mapper.close(status, error).forEach(this.onEvent);
      this.end(status, error);
    });

    void this.write(this.userMessage(crypto.randomUUID(), launch.prompt)).then(
      (written) => {
        if (!written && !this.status) {
          this.stderrFailure ??=
            "Claude Code could not read the initial message.";
          child.kill("SIGTERM");
        }
        return written;
      },
    );
  }

  result(): Promise<ClaudeResult> {
    return this.finished.promise;
  }

  async say(text: string): Promise<void> {
    if (
      !this.child ||
      this.child.stdin.writableEnded ||
      this.status ||
      this.interruptId
    ) {
      return Promise.reject(
        new AgentError("conflict", "Claude Code has no active turn."),
      );
    }
    const id = crypto.randomUUID();
    const acknowledged = Promise.withResolvers<boolean>();
    this.unread.set(id, acknowledged.resolve);
    const written = await this.write({
      ...this.userMessage(id, text),
      // Claude reads it after the tool call in progress. One that comes too
      // late for this turn starts another turn, which this run waits for.
      priority: "next",
    });
    if (!written) {
      this.unread.delete(id);
      return Promise.reject(
        new Error("Claude Code's steer write was not confirmed."),
      );
    }
    if (!(await acknowledged.promise)) {
      return Promise.reject(
        new Error("Claude Code did not acknowledge the steer."),
      );
    }
    return undefined;
  }

  async interrupt(): Promise<boolean> {
    if (this.status) {
      return false;
    }
    if (this.interruptResult) {
      return this.interruptResult.promise;
    }
    if (this.answer) {
      // Between turns there is nothing to interrupt, only a process to end.
      this.cancel();
      return true;
    }
    const id = crypto.randomUUID();
    const response = Promise.withResolvers<boolean>();
    this.interruptId = id;
    this.interruptResult = response;
    const written = await this.write({
      type: "control_request",
      request_id: id,
      request: { subtype: "interrupt" },
    });
    if (!written) {
      this.cancel();
      response.resolve(false);
    }
    return response.promise;
  }

  cancel(): void {
    this.interruptId ??= crypto.randomUUID();
    if (this.child) {
      this.child.kill("SIGTERM");
    } else {
      this.end("interrupted");
    }
  }

  async close(): Promise<void> {
    if (this.child) {
      this.child.stdin.end();
      const stop =
        this.status !== "completed"
          ? setTimeout(() => this.child?.kill("SIGTERM"), STOP_GRACE_MS)
          : undefined;
      await this.closed.promise;
      clearTimeout(stop);
    }
  }

  private userMessage(
    uuid: string,
    text: string,
  ): {
    type: string;
    uuid: string;
    session_id: string;
    message: { role: string; content: string };
    parent_tool_use_id: null;
    client_composed: true;
  } {
    return {
      type: "user",
      uuid,
      session_id: this.sessionId || this.launch.sessionId,
      message: { role: "user", content: text },
      parent_tool_use_id: null,
      // Preserve text that happens to start with a CLI slash command.
      client_composed: true,
    };
  }

  private write(frame: z.input<ReturnType<typeof z.json>>): Promise<boolean> {
    const stdin = this.child?.stdin;
    if (!stdin?.writable || stdin.writableEnded) {
      return Promise.resolve(false);
    }
    return new Promise((resolve) => {
      stdin.write(`${JSON.stringify(frame)}\n`, (error) => resolve(!error));
    });
  }

  private receive(line: string): void {
    if (this.launch.account) {
      recordClaudeQuota(this.launch.account, line);
    }
    if (this.status) {
      return;
    }
    const frame = frameSchema.safeParse(parseJson(line));
    if (!frame.success) {
      return;
    }
    const data = frame.data;
    this.sessionId = data.session_id ?? this.sessionId;
    if (data.type === "command_lifecycle" && data.command_uuid) {
      const accepted = data.state === "queued" || data.state === "started";
      this.unread.get(data.command_uuid)?.(accepted);
      if (data.state !== "queued") {
        this.unread.delete(data.command_uuid);
      }
    }
    // Claude tags a message UUID only once it has been consumed by a turn.
    for (const id of data.user_message_uuids ??
      (data.user_message_uuid ? [data.user_message_uuid] : [])) {
      this.unread.get(id)?.(true);
      this.unread.delete(id);
    }
    if (
      this.interruptResult &&
      data.response &&
      data.response.request_id === this.interruptId
    ) {
      if (data.response.subtype === "success") {
        this.interruptResult.resolve(true);
      } else {
        this.cancel();
        this.interruptResult.resolve(false);
      }
    }

    if (data.subtype === "background_tasks_changed") {
      this.background = (data.tasks?.length ?? 0) > 0;
      this.closeWhenIdle(WAKE_UP_MS);
    }

    for (const event of this.mapper.push(line)) {
      if (event.type !== "turn-end") {
        this.answer = undefined;
        this.onEvent(event);
        continue;
      }
      if (event.status === "completed" && !this.interruptId) {
        this.answer = event;
        this.lastAnswer = event;
        this.mapper.nextPrompt();
        this.closeWhenIdle(0);
        continue;
      }
      const interrupted = this.interruptId !== undefined;
      this.onEvent(
        interrupted
          ? {
              type: "turn-end",
              status: "interrupted",
              finalText: event.finalText,
            }
          : event,
      );
      // After an interrupt or a failure nothing may start another turn.
      if (this.unread.size > 0 || this.background) {
        this.child?.kill("SIGTERM");
      }
      this.end(
        interrupted ? "interrupted" : event.status,
        interrupted ? undefined : event.error,
      );
      this.child?.stdin.end();
    }
  }

  /**
   * An answer ends the run only when nothing can wake Claude again. A waiting
   * message or a finished background command starts another turn by itself.
   */
  private closeWhenIdle(delayMs: number): void {
    clearTimeout(this.idle);
    this.idle = setTimeout(() => {
      if (this.answer && this.unread.size === 0 && !this.background) {
        this.child?.stdin.end();
      }
    }, delayMs);
  }

  private end(status: NativeTurnStatus, error?: string): void {
    if (!this.status) {
      this.status = status;
      for (const resolve of this.unread.values()) {
        resolve(false);
      }
      this.unread.clear();
      this.interruptResult?.resolve(status === "interrupted");
      this.finished.resolve({ status, threadId: this.sessionId, error });
    }
  }
}

function parseJson(line: string): z.input<ReturnType<typeof z.json>> {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}
