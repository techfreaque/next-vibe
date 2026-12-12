import "server-only";

import { randomBytes } from "node:crypto";
import { lstatSync } from "node:fs";
import { resolve } from "node:path";

import { externalProcessEnv } from "next-vibe/env/derived-env";

import {
  AntigravityRun,
  type StdioMcpServer,
} from "../../../coding-agent/providers/antigravity/run";
import { spawnCodexAppServer } from "../../../coding-agent/providers/codex/process";
import {
  AgentRun,
  type RunHistoryMessage,
  type RunInput,
} from "../../../coding-agent/providers/codex/run";
import type { NativeEventSink } from "../../../coding-agent/runtime/native-events";
import type { NativeCli } from "./tool-name";

export { CodexResumeMismatchError } from "../../../coding-agent/providers/codex/run";

interface NativeCliRunOptions {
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
  onEvent,
}: NativeCliRunOptions): AgentRun | AntigravityRun {
  const input: RunInput = {
    name: "native",
    cwd: workspace,
    model,
    prompt,
    resume: resumeSessionId,
    history,
    sandbox: "workspace-write",
  };
  // Use the owner's saved CLI login. App credentials from the server environment
  // are not needed by either CLI or the commands it launches.
  const externalEnv = externalProcessEnv(process.env);
  const env = {
    HOME: externalEnv.HOME,
    USERPROFILE: externalEnv.USERPROFILE,
    LOCALAPPDATA: externalEnv.LOCALAPPDATA,
    APPDATA: externalEnv.APPDATA,
    CODEX_HOME: externalEnv.CODEX_HOME,
    XDG_CONFIG_HOME: externalEnv.XDG_CONFIG_HOME,
    XDG_DATA_HOME: externalEnv.XDG_DATA_HOME,
    XDG_CACHE_HOME: externalEnv.XDG_CACHE_HOME,
    PATH: externalEnv.PATH,
    PATHEXT: externalEnv.PATHEXT,
    SYSTEMROOT: externalEnv.SYSTEMROOT,
    TMPDIR: externalEnv.TMPDIR,
    TMP: externalEnv.TMP,
    TEMP: externalEnv.TEMP,
    LANG: externalEnv.LANG,
    NODE_ENV: externalEnv.NODE_ENV,
  };

  if (cli === "agy") {
    // Give this registration its own namespace so saved MCP servers and
    // permission requests from previous runs cannot match the active gateway.
    const gateway = findRunGateway(runDir, mcpServers);
    const gatewayName = gateway && `vibe${randomBytes(6).toString("hex")}`;
    return new AntigravityRun(
      runDir,
      input,
      () => undefined,
      "",
      undefined,
      onEvent,
      {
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
        env,
      },
    );
  }

  return new AgentRun(
    {
      dir: runDir,
      connect: () =>
        spawnCodexAppServer(
          undefined,
          {
            ...env,
            PCV_CODEX_BIN: process.env.PCV_CODEX_BIN,
          },
          workspace,
        ),
      preamble: () => system,
      isolateMcp: true,
      requestTimeoutMs: null,
      config: () => ({
        model_provider: "openai",
        sandbox_workspace_write: { writable_roots: [], network_access: false },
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
