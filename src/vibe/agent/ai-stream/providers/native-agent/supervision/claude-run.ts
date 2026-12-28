import { type ChildProcessByStdio, spawn } from "node:child_process";
import { join } from "node:path";
import { createInterface } from "node:readline";
import type { Readable, Writable } from "node:stream";

import { CODING_AGENT_CHILD_ENV } from "next-vibe/tooling/check/repository/agent-guard";
import { z } from "zod";

import { ClaudeNativeMapper } from "../../../../coding-agent/providers/claude-code/native-mapper";
import { resolveClaudeExecutable } from "../../../../coding-agent/providers/claude-code/repository";
import type {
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
  response: z
    .object({ request_id: z.string(), subtype: z.string() })
    .optional(),
});

interface ClaudeResult {
  status: NativeTurnStatus;
  threadId: string;
  error?: string | undefined;
}

/** Streaming stdin provides protocol-level control while stdout drains final usage. */
export class SupervisedClaudeRun implements SupervisedNativeRunner {
  private child?: ChildProcessByStdio<Writable, Readable, null>;
  private readonly mapper = new ClaudeNativeMapper();
  private readonly finished = Promise.withResolvers<ClaudeResult>();
  private readonly closed = Promise.withResolvers<void>();
  private readonly steering = new Map<string, (accepted: boolean) => void>();
  private sessionId = "";
  private status: NativeTurnStatus | null = null;
  private stderrFailure?: string;
  private interruptId?: string;
  private interruptResult?: PromiseWithResolvers<boolean>;
  private ready = false;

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
    if (!this.ready || this.status || this.interruptId) {
      return Promise.reject(
        new AgentError("conflict", "Claude Code has no active turn."),
      );
    }
    const id = crypto.randomUUID();
    const acknowledged = Promise.withResolvers<boolean>();
    this.steering.set(id, acknowledged.resolve);
    const written = await this.write({
      ...this.userMessage(id, text),
      // A steer joins the active turn at its next safe model request.
      priority: "next",
    });
    if (!written) {
      this.steering.delete(id);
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
      await this.closed.promise;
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
    // Claude tags a message UUID only once it has been consumed by a turn.
    for (const id of data.user_message_uuids ??
      (data.user_message_uuid ? [data.user_message_uuid] : [])) {
      this.steering.get(id)?.(true);
      this.steering.delete(id);
    }
    if (data.type === "stream_event" || data.type === "assistant") {
      this.ready = true;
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

    for (const event of this.mapper.push(line)) {
      if (event.type !== "turn-end") {
        this.onEvent(event);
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
      // A steer that did not join this turn may have queued in Claude. Close
      // the CLI after collecting the result so it cannot start another turn.
      if (this.steering.size > 0) {
        this.child?.kill("SIGTERM");
      }
      this.end(
        interrupted ? "interrupted" : event.status,
        interrupted ? undefined : event.error,
      );
      this.child?.stdin.end();
    }
  }

  private end(status: NativeTurnStatus, error?: string): void {
    if (!this.status) {
      this.status = status;
      for (const resolve of this.steering.values()) {
        resolve(false);
      }
      this.steering.clear();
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
