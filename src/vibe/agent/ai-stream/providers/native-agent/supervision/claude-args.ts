/** Flags shared by one-shot and streaming-stdin native Claude turns. */
export function claudeNativeArgs(params: {
  model: string;
  sessionId: string;
  resume?: boolean;
  systemPromptFile: string;
  budgetUsd: number | null;
  scratch?: boolean;
  mcpConfigFile?: string;
}): string[] {
  return [
    "-p",
    "--output-format",
    "stream-json",
    "--verbose",
    "--include-partial-messages",
    ...(params.resume
      ? ["--resume", params.sessionId]
      : ["--session-id", params.sessionId]),
    "--model",
    params.model,
    "--append-system-prompt-file",
    params.systemPromptFile,
    "--system-prompt-snapshot",
    "off",
    // The host's CLAUDE.md, hooks, settings and MCP servers never leak in.
    "--setting-sources",
    "",
    "--strict-mcp-config",
    ...(params.mcpConfigFile
      ? ["--mcp-config", params.mcpConfigFile, "--allowedTools", "mcp__vibe__*"]
      : []),
    "--permission-mode",
    "acceptEdits",
    ...(params.scratch ? ["--disallowedTools", "Bash"] : []),
    ...(params.budgetUsd !== null && params.budgetUsd > 0
      ? ["--max-budget-usd", params.budgetUsd.toFixed(4)]
      : []),
  ];
}
