import { describe, expect, it, mock } from "bun:test";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import { defaultLocale } from "../../../core/i18n/core/config";
import type {
  IDefinitionsRegistry,
  SerializableToolMetadata,
} from "../../../core/route/definitions-registry";
import type { JwtPayloadType } from "../../../identity/auth/types";
import { UserPermissionRole } from "../../../identity/roles/enum";
import { createEndpointLogger } from "../../../logger/server";
import type { EndpointLogger } from "../../../logger/types";
import type { Platform } from "../../platforms";
import type { MCPExecutionContext, MCPToolCallResult } from "../types";
import { MCPErrorCode, MCPMethod } from "../types";

// Avoid loading ink/yoga-layout's top-level WASM in unit tests when
// MCPRegistry imports McpResultFormatter.
void mock.module("ink", () => ({
  Box: "ink-box",
  Static: "ink-static",
  Text: "ink-text",
}));

class StubDefinitionsRegistry implements IDefinitionsRegistry {
  public listCalls = 0;

  async getEndpointsForUser(
    _platform: Platform,
    _user: JwtPayloadType,
    _logger: EndpointLogger,
  ): Promise<CreateApiEndpointAny[]> {
    this.listCalls++;
    await Promise.resolve();
    return [];
  }

  async getEndpointCountByCategory(
    _platform: Platform,
    _logger: EndpointLogger,
  ): Promise<Record<string, number>> {
    await Promise.resolve();
    return {};
  }

  async getSerializedToolsForUser(
    _platform: Platform,
    _user: JwtPayloadType,
    _locale: typeof defaultLocale,
    _logger: EndpointLogger,
  ): Promise<SerializableToolMetadata[]> {
    await Promise.resolve();
    return [];
  }
}

const TEST_USER: JwtPayloadType = {
  id: "mcp-test-user",
  leadId: "mcp-test-lead",
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
};

interface ControllableRegistryHandle {
  initCalls: number;
  executeCalls: string[];
  setInitGate(gate: Promise<void> | null): void;
  setInitError(error: Error | null): void;
}

async function makeHandler(): Promise<{
  handler: ReturnType<
    (typeof import("./protocol-handler"))["createMCPProtocolHandler"]
  >;
  registry: ControllableRegistryHandle;
  defRegistry: StubDefinitionsRegistry;
}> {
  const { MCPRegistry } = await import("../registry");
  const { createMCPProtocolHandler } = await import("./protocol-handler");

  class ControllableMCPRegistry
    extends MCPRegistry
    implements ControllableRegistryHandle
  {
    public initCalls = 0;
    public executeCalls: string[] = [];
    private initGate: Promise<void> | null = null;
    private initError: Error | null = null;

    setInitGate(gate: Promise<void> | null): void {
      this.initGate = gate;
    }

    setInitError(error: Error | null): void {
      this.initError = error;
    }

    override async initialize(logger: EndpointLogger): Promise<void> {
      this.initCalls++;
      if (this.initGate) {
        await this.initGate;
      }
      if (this.initError) {
        // oxlint-disable-next-line restricted/no-throw -- test harness simulating initialize failure
        throw this.initError;
      }
      await super.initialize(logger);
    }

    override async executeTool(
      context: MCPExecutionContext,
      _logger: EndpointLogger,
    ): Promise<MCPToolCallResult> {
      this.executeCalls.push(context.toolName);
      await Promise.resolve();
      return {
        content: [{ type: "text", text: `ran:${context.toolName}` }],
      };
    }
  }

  const logger = createEndpointLogger(false, defaultLocale);
  const defRegistry = new StubDefinitionsRegistry();
  const registry = new ControllableMCPRegistry(defRegistry);
  const handler = createMCPProtocolHandler(
    logger,
    defaultLocale,
    TEST_USER,
    registry,
    defRegistry,
  );
  return { handler, registry, defRegistry };
}

describe("MCPProtocolHandler initialization queueing", () => {
  it("rejects tools/list and tools/call with -32600 when initialize was never received", async () => {
    const { handler, defRegistry, registry } = await makeHandler();

    const listRes = await handler.handleRequest({
      jsonrpc: "2.0",
      id: 1,
      method: MCPMethod.TOOLS_LIST,
    });
    expect(listRes.error?.code).toBe(MCPErrorCode.INVALID_REQUEST);
    expect(listRes.error?.message).toContain("Server not initialized");
    expect(defRegistry.listCalls).toBe(0);

    const callRes = await handler.handleRequest({
      jsonrpc: "2.0",
      id: 2,
      method: MCPMethod.TOOLS_CALL,
      params: { name: "ping", arguments: {} },
    });
    expect(callRes.error?.code).toBe(MCPErrorCode.INVALID_REQUEST);
    expect(callRes.error?.message).toContain("Server not initialized");
    expect(registry.executeCalls).toHaveLength(0);
  });

  it("queues tools/list and tools/call sent while initialize is still in flight", async () => {
    const { handler, registry, defRegistry } = await makeHandler();
    const initGate = Promise.withResolvers<void>();
    registry.setInitGate(initGate.promise);

    const completionOrder: string[] = [];

    const initPromise = handler
      .handleRequest({
        jsonrpc: "2.0",
        id: 1,
        method: MCPMethod.INITIALIZE,
        params: {
          protocolVersion: "2024-11-05",
          clientInfo: { name: "test-client", version: "1.0.0" },
        },
      })
      .then((res) => {
        completionOrder.push("initialize");
        return res;
      });

    const listPromise = handler
      .handleRequest({
        jsonrpc: "2.0",
        id: 2,
        method: MCPMethod.TOOLS_LIST,
      })
      .then((res) => {
        completionOrder.push("tools/list");
        return res;
      });

    const callPromise = handler
      .handleRequest({
        jsonrpc: "2.0",
        id: 3,
        method: MCPMethod.TOOLS_CALL,
        params: { name: "status", arguments: {} },
      })
      .then((res) => {
        completionOrder.push("tools/call");
        return res;
      });

    // Neither queued request should execute before initialize completes.
    await Promise.resolve();
    expect(defRegistry.listCalls).toBe(0);
    expect(registry.executeCalls).toHaveLength(0);

    initGate.resolve();

    const [initRes, listRes, callRes] = await Promise.all([
      initPromise,
      listPromise,
      callPromise,
    ]);

    expect(initRes.error).toBeUndefined();
    expect(initRes.id).toBe(1);
    expect(listRes.error).toBeUndefined();
    expect(listRes.id).toBe(2);
    expect(defRegistry.listCalls).toBe(1);
    expect(callRes.error).toBeUndefined();
    expect(callRes.id).toBe(3);
    expect(registry.executeCalls).toEqual(["status"]);
    expect(completionOrder[0]).toBe("initialize");
  });

  it("fails queued requests with -32600 if initialize fails and allows retry", async () => {
    const { handler, registry, defRegistry } = await makeHandler();
    const initGate = Promise.withResolvers<void>();
    registry.setInitGate(initGate.promise);
    registry.setInitError(new Error("registry boom"));

    const initPromise = handler.handleRequest({
      jsonrpc: "2.0",
      id: 10,
      method: MCPMethod.INITIALIZE,
      params: { protocolVersion: "2024-11-05" },
    });

    const queuedListPromise = handler.handleRequest({
      jsonrpc: "2.0",
      id: 11,
      method: MCPMethod.TOOLS_LIST,
    });

    initGate.resolve();

    const [initRes, queuedListRes] = await Promise.all([
      initPromise,
      queuedListPromise,
    ]);

    expect(initRes.error?.code).toBe(MCPErrorCode.INTERNAL_ERROR);
    expect(queuedListRes.error?.code).toBe(MCPErrorCode.INVALID_REQUEST);
    expect(defRegistry.listCalls).toBe(0);

    // Clear failure and verify a subsequent initialize + tools/list succeeds.
    registry.setInitGate(null);
    registry.setInitError(null);

    const retryInit = await handler.handleRequest({
      jsonrpc: "2.0",
      id: 12,
      method: MCPMethod.INITIALIZE,
      params: { protocolVersion: "2024-11-05" },
    });
    expect(retryInit.error).toBeUndefined();

    const retryList = await handler.handleRequest({
      jsonrpc: "2.0",
      id: 13,
      method: MCPMethod.TOOLS_LIST,
    });
    expect(retryList.error).toBeUndefined();
    expect(defRegistry.listCalls).toBe(1);
  });

  it("allows ping before and during initialize without blocking", async () => {
    const { handler, registry } = await makeHandler();

    const prePing = await handler.handleRequest({
      jsonrpc: "2.0",
      id: 20,
      method: MCPMethod.PING,
    });
    expect(prePing.error).toBeUndefined();

    const initGate = Promise.withResolvers<void>();
    registry.setInitGate(initGate.promise);

    const initPromise = handler.handleRequest({
      jsonrpc: "2.0",
      id: 21,
      method: MCPMethod.INITIALIZE,
      params: { protocolVersion: "2024-11-05" },
    });

    const duringPing = await handler.handleRequest({
      jsonrpc: "2.0",
      id: 22,
      method: MCPMethod.PING,
    });
    expect(duringPing.error).toBeUndefined();

    initGate.resolve();
    const initRes = await initPromise;
    expect(initRes.error).toBeUndefined();
  });

  it("does not mark server initialized when initialize params are missing", async () => {
    const { handler, defRegistry } = await makeHandler();

    const badInit = await handler.handleRequest({
      jsonrpc: "2.0",
      id: 30,
      method: MCPMethod.INITIALIZE,
    });
    expect(badInit.error?.code).toBe(MCPErrorCode.INVALID_PARAMS);

    const listRes = await handler.handleRequest({
      jsonrpc: "2.0",
      id: 31,
      method: MCPMethod.TOOLS_LIST,
    });
    expect(listRes.error?.code).toBe(MCPErrorCode.INVALID_REQUEST);
    expect(defRegistry.listCalls).toBe(0);
  });
});
