/**
 * Opens an agent CLI in the owner's own terminal window. This is a program the
 * owner uses, not a run of ours: ai-stream sees nothing of it, and a tracked
 * session reports its result through `complete-task`.
 */
import "server-only";

import { execSync, spawn } from "node:child_process";
import { statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { externalProcessEnv } from "next-vibe/env/derived-env";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import type { EndpointLogger } from "next-vibe/logger/types";
import { codingAgentChildEnv } from "next-vibe/tooling/check/repository/agent-guard";

import { DEFAULT_ANTIGRAVITY_MODEL } from "../ai-stream/providers/native-agent/antigravity/run";
import type { RunRequestOutput, RunResponseOutput } from "./definition";
import { CodingAgentProvider } from "./enum";
import type { CodingAgentT } from "./i18n";

type Provider = NonNullable<RunRequestOutput["provider"]>;

interface TerminalCli {
  bin: string;
  args: (request: { prompt: string; model?: string }) => string[];
}

const terminalClis: Record<Provider, TerminalCli> = {
  [CodingAgentProvider.CLAUDE_CODE]: {
    bin: "claude",
    args: ({ prompt, model }) => [
      prompt,
      "--dangerously-skip-permissions",
      ...(model ? ["--model", model] : []),
    ],
  },
  [CodingAgentProvider.CODEX]: {
    bin: "codex",
    args: ({ prompt, model }) => [prompt, ...(model ? ["-m", model] : [])],
  },
  [CodingAgentProvider.ANTIGRAVITY]: {
    bin: "agy",
    args: ({ prompt, model }) => [
      prompt,
      "--model",
      model ?? DEFAULT_ANTIGRAVITY_MODEL,
    ],
  },
  // Its terminal UI takes no prompt.
  [CodingAgentProvider.OPEN_CODE]: {
    bin: "opencode",
    args: ({ model }) => (model ? ["--model", model] : []),
  },
};

function commandExists(cmd: string): boolean {
  try {
    execSync(`command -v ${cmd}`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function buildShellCommand(bin: string, args: string[], cwd: string): string {
  const escaped = args.map((a) => `'${a.replaceAll("'", "'\\''")}'`);
  return `cd '${cwd.replaceAll("'", "'\\''")}' && ${bin} ${escaped.join(" ")}`;
}

/**
 * Windows: a PowerShell script file run by a fresh console window. A script
 * file sidesteps cmd/PowerShell argument re-quoting of prompts that contain
 * quotes, braces or newlines.
 */
function psQuote(v: string): string {
  return `'${v.replaceAll("'", "''")}'`;
}

function buildWindowsScript(bin: string, args: string[], cwd: string): string {
  const scriptPath = join(
    tmpdir(),
    `vibe-${bin}-${Date.now().toString(36)}.ps1`,
  );
  writeFileSync(
    scriptPath,
    `Set-Location -LiteralPath ${psQuote(cwd)}
& ${psQuote(bin)} ${args.map(psQuote).join(" ")}
`,
    "utf8",
  );
  return scriptPath;
}

interface TerminalEmulator {
  bin: string;
  buildArgs: (cliArgs: string[]) => string[];
}

function detectTerminal(logger: EndpointLogger): TerminalEmulator | undefined {
  if (process.platform === "win32") {
    return {
      bin: "cmd.exe",
      buildArgs: (args) => [
        "/c",
        "start",
        "",
        "powershell.exe",
        "-NoExit",
        "-ExecutionPolicy",
        "Bypass",
        "-File",
        args[0] ?? "",
      ],
    };
  }
  if (process.platform === "darwin") {
    if (commandExists("osascript")) {
      return {
        bin: "osascript",
        buildArgs: (args) => {
          const shellCmd = args[0] ?? "";
          return [
            "-e",
            `tell application "Terminal" to do script "${shellCmd.replaceAll('"', '\\"')}"`,
          ];
        },
      };
    }
    return undefined;
  }

  const envTerminal = process.env["TERMINAL"];
  if (envTerminal && commandExists(envTerminal)) {
    logger.info("Using $TERMINAL", { terminal: envTerminal });
    return {
      bin: envTerminal,
      buildArgs: (args) => ["-e", args[0] ?? ""],
    };
  }

  const candidates: Array<{ bin: string; execFlag: string[] }> = [
    { bin: "x-terminal-emulator", execFlag: ["-e"] },
    { bin: "kitty", execFlag: ["--"] },
    { bin: "alacritty", execFlag: ["-e"] },
    { bin: "wezterm", execFlag: ["start", "--"] },
    { bin: "gnome-terminal", execFlag: ["--"] },
    { bin: "konsole", execFlag: ["-e"] },
    { bin: "xfce4-terminal", execFlag: ["-e"] },
    { bin: "mate-terminal", execFlag: ["-e"] },
    { bin: "xterm", execFlag: ["-e"] },
  ];

  for (const candidate of candidates) {
    if (commandExists(candidate.bin)) {
      logger.info("Detected terminal emulator", { terminal: candidate.bin });
      return {
        bin: candidate.bin,
        buildArgs: (args) => [...candidate.execFlag, "sh", "-c", args[0] ?? ""],
      };
    }
  }

  return undefined;
}

function spawnTerminal(
  bin: string,
  args: string[],
  cwd: string,
  logger: EndpointLogger,
): void {
  const terminal = detectTerminal(logger);
  if (!terminal) {
    logger.warn("No terminal found, starting the agent without a window", {
      bin,
    });
  }
  const command = terminal
    ? process.platform === "win32"
      ? buildWindowsScript(bin, args, cwd)
      : buildShellCommand(bin, args, cwd)
    : undefined;
  const child = spawn(
    terminal?.bin ?? bin,
    terminal && command !== undefined ? terminal.buildArgs([command]) : args,
    {
      cwd,
      env: {
        ...codingAgentChildEnv(externalProcessEnv(process.env), cwd),
        // A nested Claude Code refuses to start while it sees its parent's mark.
        CLAUDECODE: undefined,
      },
      stdio: "ignore",
      detached: true,
    },
  );
  // A missing binary emits "error"; unheard it crashes the whole server.
  child.on("error", (error) => {
    logger.error("Interactive coding agent did not start", {
      bin: terminal?.bin ?? bin,
      error: error.message,
    });
  });
  child.unref();
}

/** Claude Code is told how to report its result; the other CLIs have no such hook. */
async function withTaskReport(
  prompt: string,
  provider: Provider,
  taskId: string | undefined,
  userId: string,
): Promise<string> {
  if (!taskId || provider !== CodingAgentProvider.CLAUDE_CODE) {
    return prompt;
  }
  const { RemoteConnectionRepository } =
    await import("next-vibe/remote-connection/repository");
  const instance = await RemoteConnectionRepository.getLocalInstanceId(userId);
  return `${prompt}\n\n[TASK CONTEXT] When the work is complete, call MCP tool "complete-task" on MCP server "${instance}" with taskId="${taskId}" and response={"output":"<full result text>"} - pass the complete result.`;
}

export async function openInteractiveAgent(params: {
  data: RunRequestOutput;
  provider: Provider;
  prompt: string;
  userId: string;
  logger: EndpointLogger;
  t: CodingAgentT;
  cronTaskId: string | undefined;
  toolExecutionContext: ToolExecutionContext;
}): Promise<ResponseType<RunResponseOutput>> {
  const { data, provider, prompt, userId, logger, t, toolExecutionContext } =
    params;
  const started = Date.now();
  const cwd = resolve(data.cwd ?? process.cwd());
  if (!statSync(cwd, { throwIfNoEntry: false })?.isDirectory()) {
    return fail({
      message: t("codingAgent.run.post.errors.detail", {
        detail: `Working directory ${cwd} does not exist.`,
      }),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }

  const callbackMode =
    toolExecutionContext.callerCallbackMode ?? CallbackMode.WAIT;
  const escalated = await toolExecutionContext.escalateToTask?.({
    callbackMode,
    displayName: data.taskTitle || prompt.slice(0, 80).replaceAll("\n", " "),
  });
  const taskId = escalated?.taskId ?? params.cronTaskId;
  const { bin, args } = terminalClis[provider];
  try {
    spawnTerminal(
      bin,
      args({
        prompt: await withTaskReport(prompt, provider, taskId, userId),
        model: data.model,
      }),
      cwd,
      logger,
    );
  } catch (error) {
    logger.error("Failed to open the agent terminal", parseError(error));
    return fail({
      message: t("codingAgent.run.post.errors.internal.title"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  if (
    escalated &&
    (callbackMode === CallbackMode.WAIT ||
      callbackMode === CallbackMode.END_LOOP)
  ) {
    toolExecutionContext.waitingForRemoteResult = true;
    toolExecutionContext.pendingTimeoutMs = 0;
    return success({
      output: `Interactive ${bin} session launched. Waiting for completion.`,
      durationMs: Date.now() - started,
    });
  }
  return success({
    output: `Interactive ${bin} session launched.${taskId ? ` Task ID: ${taskId}.` : ""}`,
    durationMs: Date.now() - started,
    ...(taskId
      ? {
          taskId,
          terminalPending: true,
          hint: "Result will be injected automatically as a deferred message when complete. Do NOT call await-task.",
        }
      : {}),
  });
}
