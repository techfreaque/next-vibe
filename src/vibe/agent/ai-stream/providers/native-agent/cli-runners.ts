import "server-only";

import { randomBytes } from "node:crypto";
import { lstatSync } from "node:fs";
import { resolve } from "node:path";

import { externalProcessEnv } from "next-vibe/env/derived-env";

import { AntigravityRun, type StdioMcpServer } from "./antigravity/run";
import { spawnCodexAppServer } from "./codex/process";
import { AgentRun, type RunHistoryMessage, type RunInput } from "./codex/run";
import type { NativeEventSink } from "./native-events";
import { OpenCodeRun } from "./open-code";
import type { ResolvedNativeRunPolicy } from "./options/policy";
import type { NativeCli } from "./tool-name";

export { CodexResumeMismatchError } from "./codex/run";

export interface NativeCliRunOptions {
  cli: Exclude<NativeCli, "claude">;
  model: string;
  /** Current user turn, after the last history message. */
  prompt: string;
  history?: readonly RunHistoryMessage[] | undefined;
  system: string;
  workspace: string;
  runDir: string;
  resumeSessionId?: string | undefined;
  resumeCursor?: string | null | undefined;
  mcpServers?: readonly StdioMcpServer[] | undefined;
  /** Launch fields projected from an already validated native policy. */
  policy?:
    | (Pick<ResolvedNativeRunPolicy, "cli" | "model" | "sandbox" | "network"> &
        Partial<Pick<ResolvedNativeRunPolicy, "effort">>)
    | undefined;
  onEvent: NativeEventSink;
}

function findRunGateway(
  runDir: string,
  servers: readonly StdioMcpServer[],
): StdioMcpServer | undefined {
  const socketPath = resolve(runDir, "tools.sock");
  const bridgePath = resolve(
    "src/vibe/agent/ai-stream/providers/native-agent/mcp-bridge.ts",
  );
  const server = servers.find(
    ({ name, command, args, env }) =>
      name === "vibe" &&
      command === process.execPath &&
      args.length === 2 &&
      args[0] === bridgePath &&
      args[1] === socketPath &&
      env.length === 0,
  );
  if (!server) {
    return undefined;
  }
  const socket = lstatSync(socketPath, { throwIfNoEntry: false });
  return socket?.isSocket() &&
    (socket.mode & 0o777) === 0o600 &&
    socket.uid === process.getuid?.()
    ? server
    : undefined;
}

/**
 * Strict allowlist environment for Codex / Antigravity subprocesses.
 * Uses the owner's saved CLI login. App credentials and secrets from the server
 * environment are never exposed to the CLI or any command it launches.
 */
export function buildNativeCliProcessEnv(
  baseEnv: NodeJS.ProcessEnv = process.env,
): Record<string, string | undefined> {
  const externalEnv = externalProcessEnv(baseEnv);
  return {
    HOME: externalEnv["HOME"],
    USERPROFILE: externalEnv["USERPROFILE"],
    LOCALAPPDATA: externalEnv["LOCALAPPDATA"],
    APPDATA: externalEnv["APPDATA"],
    CODEX_HOME: externalEnv["CODEX_HOME"],
    XDG_CONFIG_HOME: externalEnv["XDG_CONFIG_HOME"],
    XDG_DATA_HOME: externalEnv["XDG_DATA_HOME"],
    XDG_CACHE_HOME: externalEnv["XDG_CACHE_HOME"],
    PATH: externalEnv["PATH"],
    PATHEXT: externalEnv["PATHEXT"],
    SYSTEMROOT: externalEnv["SYSTEMROOT"],
    TMPDIR: externalEnv["TMPDIR"],
    TMP: externalEnv["TMP"],
    TEMP: externalEnv["TEMP"],
    LANG: externalEnv["LANG"],
    NODE_ENV: externalEnv["NODE_ENV"],
  };
}

export function createNativeCliRunner({
  cli,
  model,
  prompt,
  history = [],
  system,
  workspace,
  runDir,
  resumeSessionId,
  resumeCursor,
  mcpServers = [],
  policy,
  onEvent,
}: NativeCliRunOptions): AgentRun | AntigravityRun | OpenCodeRun {
  const effectiveModel = policy?.cli === cli ? policy.model : model;
  if (cli === "open-code") {
    return new OpenCodeRun({
      model: effectiveModel,
      prompt,
      history,
      system,
      runDir,
      onEvent,
    });
  }
  const effectiveSandbox =
    policy?.cli === cli ? policy.sandbox : "workspace-write";
  const effectiveEffort = policy?.cli === cli ? policy.effort : undefined;
  const effectiveNetworkAccess =
    policy?.cli === cli ? policy.network === "on" : false;

  const input: RunInput = {
    name: "native",
    cwd: workspace,
    model: effectiveModel,
    ...(effectiveEffort ? { effort: effectiveEffort } : {}),
    prompt,
    resume: resumeSessionId,
    history,
    sandbox: effectiveSandbox,
  };
  const env = buildNativeCliProcessEnv(process.env);

  if (cli === "agy") {
    // Give this registration its own namespace so saved MCP servers and
    // permission requests from previous runs cannot match the active gateway.
    // Keep native isolation and tool attribution in explicit full-access runs.
    const gateway = findRunGateway(runDir, mcpServers);
    const gatewayName = gateway && `vibe${randomBytes(6).toString("hex")}`;
    return new AntigravityRun(runDir, input, () => undefined, "", onEvent, {
      systemContext: [
        system,
        "Use the embedded previous-turns.json, when present, as earlier conversation in the listed role order. Answer the current user message.",
      ]
        .filter(Boolean)
        .join("\n\n"),
      gatewayName,
      mcpServers: mcpServers.map((server) =>
        gatewayName && server === gateway
          ? { ...server, name: gatewayName }
          : server,
      ),
      sandboxed: true,
      fullAccess: effectiveSandbox === "danger-full-access",
      env,
    });
  }

  return new AgentRun(
    {
      dir: runDir,
      connect: () =>
        spawnCodexAppServer(
          undefined,
          {
            ...env,
            PCV_CODEX_BIN: process.env["PCV_CODEX_BIN"],
          },
          workspace,
        ),
      preamble: () => system,
      isolateMcp: true,
      requestTimeoutMs: null,
      config: () => ({
        model_provider: "openai",
        ...(effectiveSandbox === "workspace-write"
          ? {
              sandbox_workspace_write: {
                writable_roots: [],
                network_access: effectiveNetworkAccess,
              },
            }
          : {}),
        features: { apps: false, plugins: false },
        mcp_servers: Object.fromEntries(
          mcpServers.map((server) => [
            server.name,
            {
              enabled: true,
              command: server.command,
              args: server.args,
              env: Object.fromEntries(
                server.env.map(({ name, value }) => [name, value]),
              ),
              default_tools_approval_mode: "approve",
            },
          ]),
        ),
      }),
      onEvent,
    },
    { ...input, resumeCursor },
  );
}
