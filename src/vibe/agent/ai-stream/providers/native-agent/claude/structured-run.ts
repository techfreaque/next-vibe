import { type ChildProcess, spawn } from "node:child_process";
import { createInterface } from "node:readline";

import { externalProcessEnv } from "next-vibe/env/derived-env";
import { codingAgentChildEnv } from "next-vibe/tooling/check/repository/agent-guard";
import { z } from "zod";

import { AgentStatus } from "../../../../coding-agent/enum";
import { AgentError, type RunResult } from "../../../../coding-agent/types";
import { recordClaudeQuota } from "../../../../coding-agent/usage/claude-meter";
import type { RunInput } from "../codex/run";
import type { NativeEventSink } from "../native-events";
import { quotaRefusal, settleTurn } from "../quota-refusal";
import { ClaudeNativeMapper } from "./native-mapper";

const blockSchema = z.object({
  type: z.string(),
  text: z.string().optional(),
});

const frameSchema = z.object({
  type: z.string(),
  subtype: z.string().optional(),
  session_id: z.string().optional(),
  is_error: z.boolean().optional(),
  result: z.string().optional(),
  message: z.object({ content: z.array(blockSchema) }).optional(),
});

interface StructuredPorts {
  bin: string;
  args: string[];
  /** Receives the turn as typed native events. Needs `--output-format stream-json`. */
  onEvent?: NativeEventSink;
  /** Written to the CLI's stdin, then closed (prompts too long for argv). */
  stdin?: string;
  env?: NodeJS.ProcessEnv;
  /** The Claude sign-in of the run, whose quota meter the run updates. */
  claudeAccount?: string;
}

/** One headless Claude Code turn. */
export class StructuredRun {
  private child?: ChildProcess;
  private threadId = "";
  private messages: string[] = [];
  private final = "";
  private failure?: string;
  private interrupted = false;
  private readonly finished = Promise.withResolvers<RunResult>();
  private ended = false;
  private killTimer?: ReturnType<typeof setTimeout>;
  private onExit = (): void => this.signal("SIGKILL");
  private mapper?: ClaudeNativeMapper;

  constructor(
    private readonly ports: StructuredPorts,
    private readonly input: Pick<RunInput, "cwd" | "name" | "prompt">,
  ) {}

  get thread(): string {
    return this.threadId;
  }

  start(): void {
    if (this.interrupted) {
      this.end(null);
      return;
    }
    if (this.ports.onEvent) {
      this.mapper = new ClaudeNativeMapper();
    }
    const child = spawn(this.ports.bin, this.ports.args, {
      cwd: this.input.cwd,
      // The marker tells tools (e.g. `vibe check`) a coding agent is calling.
      env: {
        ...codingAgentChildEnv(
          externalProcessEnv(this.ports.env ?? process.env),
          this.input.cwd,
        ),
        CLAUDECODE: undefined,
      },
      stdio: [
        this.ports.stdin === undefined ? "ignore" : "pipe",
        "pipe",
        "ignore",
      ],
      detached: process.platform !== "win32",
    });
    this.child = child;
    if (this.ports.stdin !== undefined && child.stdin) {
      // The CLI may exit before reading everything; its exit code tells why.
      child.stdin.on("error", () => undefined);
      child.stdin.end(this.ports.stdin);
    }
    process.once("exit", this.onExit);

    const stdout = child.stdout;
    if (!stdout) {
      this.failure ??= "Cannot read the agent's output.";
      child.once("close", (code) => this.end(code));
      this.stop();
      return;
    }
    const reader = createInterface({ input: stdout });
    reader.on("line", (line) => {
      try {
        this.receive(line);
      } catch {
        this.failure ??= "Cannot record the agent's output.";
        this.stop();
      }
    });
    reader.on("error", () => {
      this.failure ??= "Cannot read the agent's output.";
      this.stop();
    });
    child.on("error", (error) => {
      this.failure ??=
        "code" in error && error.code === "ENOENT"
          ? `${this.ports.bin} CLI is missing.`
          : `Unable to start ${this.ports.bin}.`;
    });
    child.once("close", (code) => {
      reader.close();
      this.end(code);
    });
  }

  result(): Promise<RunResult> {
    return this.finished.promise;
  }

  say(): Promise<void> {
    return Promise.reject(
      new AgentError(
        "conflict",
        "This agent accepts messages on its next turn.",
      ),
    );
  }

  interrupt(): Promise<boolean> {
    if (this.ended || this.interrupted) {
      return Promise.resolve(false);
    }
    this.cancel();
    return Promise.resolve(true);
  }

  cancel(): void {
    this.interrupted = true;
    if (this.child) {
      this.stop();
    }
  }

  close(): void {
    if (!this.ended) {
      this.stop();
    }
  }

  private receive(line: string): void {
    if (this.ports.claudeAccount) {
      recordClaudeQuota(this.ports.claudeAccount, line);
    }
    if (this.mapper && this.ports.onEvent) {
      this.mapper.push(line).forEach(this.ports.onEvent);
    }
    let frame: z.ZodSafeParseResult<z.infer<typeof frameSchema>>;
    try {
      frame = frameSchema.safeParse(JSON.parse(line));
    } catch {
      return;
    }
    if (!frame.success) {
      return;
    }
    const data = frame.data;
    const thread = data.session_id;
    if (
      thread &&
      !this.threadId &&
      (data.type !== "result" || !data.is_error)
    ) {
      this.threadId = thread;
    }
    if (data.type === "assistant") {
      for (const block of data.message?.content ?? []) {
        if (block.type === "text" && block.text) {
          this.messages.push(block.text);
        }
      }
    } else if (data.type === "error" || data.is_error) {
      this.failure ??=
        quotaRefusal(data.result ?? "") ??
        `${this.ports.bin} reported a turn error.`;
    } else if (data.type === "result" && data.result) {
      this.final = data.result;
    }
  }

  private signal(signal: NodeJS.Signals): void {
    const pid = this.child?.pid;
    if (!pid) {
      return;
    }
    try {
      process.kill(process.platform === "win32" ? pid : -pid, signal);
    } catch {
      // The process may already be gone.
    }
  }

  private stop(): void {
    if (!this.killTimer) {
      this.signal("SIGTERM");
      this.killTimer = setTimeout(() => this.signal("SIGKILL"), 1000);
    }
  }

  private end(code: number | null): void {
    if (this.ended) {
      return;
    }
    this.ended = true;
    clearTimeout(this.killTimer);
    process.removeListener("exit", this.onExit);
    const message = this.final || this.messages.at(-1) || "";
    const failed = code !== 0 || this.failure !== undefined;
    const { status, error } = settleTurn(
      this.interrupted
        ? AgentStatus.INTERRUPTED
        : failed
          ? AgentStatus.FAILED
          : AgentStatus.COMPLETED,
      message,
      failed && !this.interrupted
        ? (this.failure ??
            `${this.ports.bin} exited with code ${code ?? "unknown"}.`)
        : undefined,
    );
    if (this.mapper && this.ports.onEvent) {
      this.mapper.close(status, error).forEach(this.ports.onEvent);
    }
    this.finished.resolve({
      name: this.input.name,
      threadId: this.threadId,
      status,
      message,
      ...(error === undefined ? {} : { error }),
    });
  }
}
