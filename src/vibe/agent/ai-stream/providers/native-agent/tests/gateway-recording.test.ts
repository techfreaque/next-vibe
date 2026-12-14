import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { createEndpointLogger } from "next-vibe/logger/server";
import { MCPToolSourceProtocol } from "next-vibe/platforms/mcp/server/tool-source-protocol";
import {
  MCPErrorCode,
  type MCPToolCallResult,
} from "next-vibe/platforms/mcp/types";

import { CORTEX_MKDIR_ALIAS } from "../../../../cortex/constants";
import { startNativeWorker } from "../supervision/client";
import { acpMcpTarget, acpToolSignature } from "./gateway-acp-signature";
import { installGatewayCliFixture } from "./gateway-cli.fixture";
import {
  type GatewayRecording,
  observeGatewayRecording,
  recordingPath,
} from "./gateway-recording";

it("preserves the live synthetic call while excluding MCP progress metadata from the capture", async () => {
  const dispatch = mock((): MCPToolCallResult => ({
    content: [{ type: "text", text: JSON.stringify({ created: true }) }],
  }));
  const protocol = new MCPToolSourceProtocol(
    createEndpointLogger(false, defaultLocale),
    {
      list: () => ({ tools: [] }),
      call: async () => dispatch(),
    },
  );
  const observed = observeGatewayRecording({
    cli: "claude",
    mode: CallbackMode.WAIT,
    remote: false,
    deny: false,
  });
  try {
    await protocol.handleRequest({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2025-11-25" },
    });
    const args = {
      toolName: CORTEX_MKDIR_ALIAS,
      input: { path: recordingPath },
      callbackMode: CallbackMode.WAIT,
    } satisfies GatewayRecording["request"]["params"]["arguments"];
    const rejected = await protocol.handleRequest({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "execute-tool",
        arguments: { ...args, input: { path: "/documents/other" } },
      },
    });
    expect(rejected.error?.code).toBe(MCPErrorCode.INVALID_PARAMS);
    expect(dispatch).not.toHaveBeenCalled();

    await protocol.handleRequest({
      jsonrpc: "2.0",
      id: "synthetic-opaque-request",
      method: "tools/call",
      params: {
        name: "execute-tool",
        arguments: args,
        _meta: { progressToken: "synthetic-opaque-progress" },
      },
    });
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(observed.requests).toEqual([
      {
        jsonrpc: "2.0",
        id: "recorded-mcp-request",
        method: "tools/call",
        params: { name: "execute-tool", arguments: args },
      },
    ]);
    expect(observed.replies).toEqual([
      { event: "reply", isError: false, reply: { created: true } },
    ]);
  } finally {
    observed.restore();
  }
});

it("passes the exact fixture executable to the supervised worker process", async () => {
  const dir = mkdtempSync(join(tmpdir(), "vgr-cli-"));
  const fake = join(dir, "agy");
  const probe = join(dir, "worker-probe");
  writeFileSync(fake, "#!/bin/sh\nexit 0\n", { mode: 0o700 });
  writeFileSync(probe, '#!/bin/sh\nprintf "%s\\n" "$PCV_AGY_BIN"\n', {
    mode: 0o700,
  });
  const fixture = installGatewayCliFixture(fake);
  try {
    expect(Bun.which("agy", { PATH: dir })).toBe(fake);
    const worker = resolve(
      "src/vibe/agent/ai-stream/providers/native-agent/supervision/worker.ts",
    );
    const child = spawn(probe, ["--no-env-file", worker], {
      env: { NODE_ENV: "test", PCV_AGY_BIN: "/real/agy", PATH: "/usr/bin" },
      stdio: ["ignore", "pipe", "ignore"],
    });
    const output: string[] = [];
    child.stdout.on("data", (chunk: Buffer) => output.push(chunk.toString()));
    expect((await once(child, "close"))[0]).toBe(0);
    expect(output.join("").trim()).toBe(fake);
    await expect(
      startNativeWorker(
        {
          workspaceRoot: dir,
          key: {
            ownerKey: "test-owner",
            threadId: "test-thread",
            runId: "test-run",
            attempt: 0,
          },
        },
        {
          cli: "claude",
          model: "fixture",
          prompt: "",
          workspace: dir,
          runDir: dir,
          gateway: false,
          sessionId: crypto.randomUUID(),
          resume: false,
          budgetUsd: null,
          scratch: true,
        },
      ),
    ).rejects.toThrow("only permits the pinned ACP executable");
  } finally {
    fixture.restore();
    await Bun.spawn(["find", dir, "-depth", "-delete"]).exited;
  }
});

it("classifies only known ACP signatures and fingerprints unknown tool names", () => {
  const gateway = "vibe0123456789ab";
  expect(acpToolSignature("ToolSearch", gateway)).toEqual({
    kind: "builtin",
    name: "toolsearch",
  });
  expect(acpToolSignature("call_mcp_tool", gateway)).toEqual({
    kind: "builtin",
    name: "call_mcp_tool",
  });
  expect(
    acpMcpTarget(
      {
        server_name: gateway,
        tool_name: "execute-tool",
        arguments: { path: "discarded synthetic payload" },
      },
      gateway,
    ),
  ).toEqual({
    kind: "registered",
    tool: "execute-tool",
    via: "server-field",
  });
  expect(
    acpMcpTarget(
      {
        server_name: "other-synthetic-server",
        tool_name: "execute-tool",
      },
      gateway,
    ),
  ).toEqual({
    kind: "unrecognized",
    fingerprint: expect.stringMatching(/^[0-9a-f]{12}$/),
  });
  expect(
    acpMcpTarget(
      {
        ServerName: gateway,
        ToolName: "execute-tool",
        Arguments: { path: "discarded synthetic payload" },
      },
      gateway,
    ),
  ).toEqual({ kind: "registered", tool: "execute-tool", via: "server-field" });
  expect(acpToolSignature(`mcp__${gateway}__execute-tool`, gateway)).toEqual({
    kind: "gateway",
    shape: "mcp-double-underscore",
    tool: "execute-tool",
  });
  const freshGateway = "vibeabcdef012345";
  const anonymous = acpToolSignature(`mcp_${gateway}_private-name`, gateway);
  expect(anonymous).toEqual({
    kind: "unrecognized",
    fingerprint: expect.stringMatching(/^[0-9a-f]{12}$/),
  });
  expect(
    acpToolSignature(`mcp_${freshGateway}_private-name`, freshGateway),
  ).toEqual(anonymous);
});
