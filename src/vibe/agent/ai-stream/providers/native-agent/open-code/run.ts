import type { ChildProcessWithoutNullStreams } from "node:child_process";

import type { NativeTurnStatus } from "../../../../coding-agent/runtime/native-events";
import { AgentError } from "../../../../coding-agent/types";
import { verifiedOpenCodeModel } from "./catalog";
import { OpenCodeAcpClient } from "./client";
import { OpenCodeNativeMapper } from "./mapper";
import { launchOpenCodeSandbox, OPENCODE_SANDBOX_CWD } from "./sandbox";
import {
  openCodeInitializeSchema,
  type OpenCodeRunOptions,
  openCodeSessionSchema,
} from "./types";

const MAX_INPUT_BYTES = 32 * 1024;

interface OpenCodeRunResult {
  status: NativeTurnStatus;
  threadId: string;
  error?: string | undefined;
}

interface OpenCodeLaunch {
  version: string;
  start: () => ChildProcessWithoutNullStreams | null;
}

function productionLaunch(options: OpenCodeRunOptions): OpenCodeLaunch | null {
  const model = verifiedOpenCodeModel(options.model);
  return model
    ? {
        version: model.cliVersion,
        start: () => launchOpenCodeSandbox({ ...options, model }),
      }
    : null;
}

export class OpenCodeRun {
  private readonly completion = Promise.withResolvers<OpenCodeRunResult>();
  private readonly mapper: OpenCodeNativeMapper;
  private client: OpenCodeAcpClient | undefined;
  private sessionId = "";
  private status: "new" | "starting" | "prompting" | "settled" = "new";

  constructor(
    private readonly options: OpenCodeRunOptions,
    private readonly launch = productionLaunch(options),
  ) {
    this.mapper = new OpenCodeNativeMapper(options.onEvent);
  }

  start(): void {
    if (this.status !== "new") {
      return;
    }
    this.status = "starting";
    void this.drive().catch(() =>
      this.settle("failed", "OpenCode ACP could not run the prompt."),
    );
  }

  private async drive(): Promise<void> {
    if (!this.launch) {
      this.settle(
        "failed",
        "OpenCode model is outside the verified subscription catalog.",
      );
      return;
    }
    const history = this.options.history ?? [];
    const prompt =
      history.length > 0
        ? `Earlier conversation, quoted as context:\n${JSON.stringify(history)}\n\nCurrent user message:\n${this.options.prompt}`
        : `Current user message:\n${this.options.prompt}`;
    if (
      Buffer.byteLength(prompt) + Buffer.byteLength(this.options.system) >
      MAX_INPUT_BYTES
    ) {
      this.settle("failed", "OpenCode input exceeds the sandbox limit.");
      return;
    }

    const child = this.launch.start();
    if (!child) {
      this.settle(
        "failed",
        "OpenCode's isolated CLI or subscription credentials are unavailable.",
      );
      return;
    }
    const client = new OpenCodeAcpClient(
      child,
      (params) => {
        if (this.status !== "prompting") {
          return;
        }
        const violation = this.mapper.update(params);
        if (violation) {
          this.settle(
            "failed",
            violation === "tool"
              ? "OpenCode attempted a tool call in an inference-only session."
              : "OpenCode output exceeded the sandbox limit.",
          );
        }
      },
      () => this.settle("failed", "OpenCode sent an invalid ACP frame."),
    );
    this.client = client;
    const init = await client.request("initialize", {
      protocolVersion: 1,
      clientCapabilities: {
        fs: { readTextFile: false, writeTextFile: false },
        terminal: false,
      },
    });
    const version = openCodeInitializeSchema.safeParse(
      init?.ok ? init.result : null,
    );
    if (
      !version.success ||
      version.data._meta?.opencode.version !== this.launch.version
    ) {
      this.settle(
        "failed",
        "OpenCode could not initialize with the verified ACP version.",
      );
      return;
    }

    const created = await client.request("session/new", {
      cwd: OPENCODE_SANDBOX_CWD,
      mcpServers: [],
    });
    const session = openCodeSessionSchema.safeParse(
      created?.ok ? created.result : null,
    );
    if (
      !session.success ||
      session.data.models.currentModelId !== this.options.model ||
      session.data.modes.currentModeId !== "build"
    ) {
      this.settle(
        "failed",
        "OpenCode did not select the verified model and mode.",
      );
      return;
    }
    this.sessionId = session.data.sessionId;
    this.mapper.open(this.sessionId, this.options.model);
    if (this.status !== "starting") {
      return;
    }
    this.status = "prompting";
    const result = await client.request("session/prompt", {
      sessionId: this.sessionId,
      prompt: [{ type: "text", text: prompt }],
    });
    if (this.status !== "prompting") {
      return;
    }
    if (!result?.ok) {
      this.settle(
        "failed",
        "OpenCode ACP ended without a successful prompt reply.",
      );
      return;
    }
    const { status, error } = this.mapper.settle(result.result);
    this.settle(status, error);
  }

  result(): Promise<OpenCodeRunResult> {
    return this.completion.promise;
  }

  say(): Promise<void> {
    return Promise.reject(
      new AgentError(
        "conflict",
        "OpenCode ACP inference runs do not support steering.",
      ),
    );
  }

  interrupt(): Promise<boolean> {
    if (this.status === "settled") {
      return Promise.resolve(false);
    }
    this.cancel();
    return Promise.resolve(true);
  }

  cancel(): void {
    this.settle("interrupted");
  }

  async close(): Promise<void> {
    this.cancel();
    await this.client?.waitForExit();
  }

  private settle(status: NativeTurnStatus, error?: string): void {
    if (this.status === "settled") {
      return;
    }
    this.status = "settled";
    this.client?.close();
    this.mapper.finish(status, error);
    this.completion.resolve({ status, threadId: this.sessionId, error });
  }
}
