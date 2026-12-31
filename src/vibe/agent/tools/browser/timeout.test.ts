import "server-only";

import { spawn } from "node:child_process";

import { afterEach, expect, it, spyOn } from "bun:test";
import { DEFAULT_ENDPOINT_TIMEOUT_MS } from "next-vibe/core/definition/create";

import * as config from "./config";
import { sendRaw } from "./repository";

afterEach(() => {
  globalThis.__browserMCP = null;
});

it("answers before the route gives up on the tool", () => {
  expect(config.getChromeMCPConfig().timeout).toBeLessThan(
    DEFAULT_ENDPOINT_TIMEOUT_MS,
  );
});

it("ends a process that stays silent, so the next call gets a new one", async () => {
  const settings = spyOn(config, "getChromeMCPConfig").mockReturnValue({
    ...config.getChromeMCPConfig(),
    timeout: 50,
  });
  // Reads its input and never answers.
  const proc = spawn("cat", [], { stdio: ["pipe", "ignore", "ignore"] });
  const exited = new Promise((resolve) => {
    proc.once("exit", resolve);
  });
  const mcp: Parameters<typeof sendRaw>[0] = {
    proc,
    nextId: 2,
    pending: new Map(),
    initialized: true,
    mutex: Promise.resolve(),
    liveSnapshots: new Map(),
  };
  globalThis.__browserMCP = mcp;
  try {
    const answer = sendRaw(mcp, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {},
    });
    await expect(answer).rejects.toThrow("no answer within 50ms");
    await exited;
    expect(globalThis.__browserMCP).toBeNull();
    expect(mcp.pending.size).toBe(0);
  } finally {
    settings.mockRestore();
    proc.kill();
  }
});
