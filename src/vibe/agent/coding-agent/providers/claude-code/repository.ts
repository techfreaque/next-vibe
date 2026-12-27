/**
 * Claude Code Provider Config
 */

import "server-only";

import type { ProviderConfig } from "../../repository";
import type { RunInput } from "../codex/run";

export function resolveClaudeExecutable(): string | null {
  // Bun's default lookup can retain the startup PATH after a test installs a fixture.
  return Bun.which("claude", { PATH: process.env["PATH"] ?? "" });
}

export const claudeCodeConfig: ProviderConfig = {
  bin: "claude",
  routeId: "coding-agent",
  batchArgs: (data) => [
    "-p",
    data.prompt,
    "--output-format",
    "stream-json",
    "--verbose",
    "--no-session-persistence",
    "--dangerously-skip-permissions",
    ...(data.model ? ["--model", data.model] : []),
  ],
  interactiveArgs: (data) => [
    data.prompt,
    "--dangerously-skip-permissions",
    ...(data.model ? ["--model", data.model] : []),
  ],
  injectTaskContext: (args, taskId, mcpInstanceName) => {
    const modified = [...args];
    const originalPrompt = modified[0] ?? "";
    modified[0] = `${originalPrompt}\n\n[TASK CONTEXT] When the work is complete, call MCP tool "complete-task" on MCP server "${mcpInstanceName}" with taskId="${taskId}" and response={"output":"<full result text>"} - pass the complete result.`;
    return modified;
  },
  spawnEnv: { CLAUDECODE: undefined },
};

export function claudeSessionArgs(input: RunInput, preamble: string): string[] {
  return [
    "-p",
    input.prompt,
    "--output-format",
    "stream-json",
    "--verbose",
    "--dangerously-skip-permissions",
    ...(input.resume
      ? ["--resume", input.resume]
      : [
          "--session-id",
          crypto.randomUUID(),
          "--append-system-prompt",
          preamble,
        ]),
    ...(input.model ? ["--model", input.model] : []),
    ...(input.effort ? ["--effort", input.effort] : []),
  ];
}
