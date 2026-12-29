import { beforeAll, expect, it, mock } from "bun:test";

import { TOOL_CALL_FAILED } from "../../agent/ai-stream/repository/tools/tool-failure-log";
import type { IDefinitionsRegistry } from "../../core/route/definitions-registry";
import type { EndpointLogger } from "../../logger/types";
import { Platform } from "../platforms";

// Avoid loading ink/yoga-layout's top-level WASM through McpResultFormatter.
void mock.module("ink", () => ({
  Box: "ink-box",
  Static: "ink-static",
  Text: "ink-text",
}));

const noTools: IDefinitionsRegistry = {
  getEndpointsForUser: () => Promise.resolve([]),
  getEndpointCountByCategory: () => Promise.resolve({}),
  getSerializedToolsForUser: () => Promise.resolve([]),
};

// The registry pulls the whole tool graph; loading it is not the test.
beforeAll(async () => {
  await import("./registry");
}, 60_000);

it("writes one failure row for an MCP client's failed call", async () => {
  const { MCPRegistry } = await import("./registry");
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    error: mock<EndpointLogger["error"]>(),
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
  };
  const registry = new MCPRegistry(noTools);
  await registry.initialize(logger);
  const result = await registry.executeTool(
    {
      toolName: "no-such-tool-fixture",
      data: { privateValue: "private-argument" },
      user: { isPublic: true, leadId: crypto.randomUUID(), roles: [] },
      locale: "en-US",
      requestId: 1,
      platform: Platform.MCP,
      logger,
      timestamp: Date.now(),
      signal: new AbortController().signal,
    },
    logger,
  );
  expect(result.isError).toBe(true);
  expect(logger.error).toHaveBeenCalledTimes(1);
  expect(logger.error).toHaveBeenCalledWith(
    TOOL_CALL_FAILED,
    expect.objectContaining({ model: "mcp-client", callbackMode: "wait" }),
  );
});
