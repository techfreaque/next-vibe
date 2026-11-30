/**
 * MCP Protocol Handler
 * Handles MCP JSON-RPC 2.0 protocol messages
 */

import "server-only";

import { getEnvAvailability } from "../../../agent/env-availability";
import { getUnavailableModelIds } from "../../../agent/models/all-models";
import type { IDefinitionLoader } from "../../../core/definition/loader";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { permissionsRegistry } from "../../../core/permissions/registry";
import {
  definitionsRegistry,
  type IDefinitionsRegistry,
} from "../../../core/route/definitions-registry";
import type { WidgetData } from "../../../core/utils/json";
import { parseError } from "../../../core/utils/parse-error";
import type { JwtPayloadType } from "../../../identity/auth/types";
import { filterUserPermissionRoles } from "../../../identity/roles/enum";
import type { EndpointLogger } from "../../../logger/types";
import { Platform } from "../../platforms";
import { MCPRegistry, mcpRegistry } from "../registry";
import type {
  JsonRpcError,
  JsonRpcRequest,
  JsonRpcResponse,
  MCPInitializeResult,
  MCPToolCallParams,
  MCPToolCallResult,
  MCPToolsListResult,
} from "../types";
import { MCPErrorCode, MCPMethod } from "../types";
import { endpointToMCPTool } from "./converter";

/**
 * MCP Protocol Handler Interface
 */
interface IMCPProtocolHandler {
  handleRequest(request: JsonRpcRequest): Promise<JsonRpcResponse>;
  handleInitialize(params: WidgetData): Promise<MCPInitializeResult>;
  handleToolsList(params: WidgetData): Promise<MCPToolsListResult>;
  handleToolCall(
    params: MCPToolCallParams,
    requestId?: string | number,
  ): Promise<MCPToolCallResult>;
  handlePing(): Promise<{ [key: string]: never }>;
  abortAllToolCalls(): void;
}

/**
 * MCP Protocol Handler Implementation
 */
class MCPProtocolHandler implements IMCPProtocolHandler {
  private initialized = false;
  /**
   * Pending initialization gate. Set synchronously as soon as an `initialize`
   * request with valid params is received so pipelined requests (`tools/list`,
   * `tools/call`) arriving before the `initialize` response is written queue
   * until initialization completes instead of failing with -32600.
   */
  private initializePromise: Promise<boolean> | null = null;
  private logger: EndpointLogger;
  private locale: CountryLanguage;
  private user: JwtPayloadType;
  private readonly registry: MCPRegistry;
  private readonly defRegistry: IDefinitionsRegistry;
  private readonly activeToolCalls = new Map<
    string | number,
    AbortController
  >();

  constructor(
    logger: EndpointLogger,
    locale: CountryLanguage,
    user: JwtPayloadType,
    registry: MCPRegistry = mcpRegistry,
    defRegistry: IDefinitionsRegistry = definitionsRegistry,
  ) {
    this.logger = logger;
    this.locale = locale;
    this.user = user;
    this.registry = registry;
    this.defRegistry = defRegistry;
  }

  /**
   * Handle incoming JSON-RPC request
   */
  async handleRequest(request: JsonRpcRequest): Promise<JsonRpcResponse> {
    this.logger.debug("[MCP Protocol] Received request", {
      method: request.method,
      id: request.id,
    });

    try {
      // Validate JSON-RPC version
      if (request.jsonrpc !== "2.0") {
        return this.fail(
          request.id ?? null,
          MCPErrorCode.INVALID_REQUEST,
          "Invalid JSON-RPC version",
        );
      }

      // Route to appropriate handler

      let result:
        | MCPInitializeResult
        | MCPToolsListResult
        | MCPToolCallResult
        | { [key: string]: never };

      switch (request.method) {
        case MCPMethod.INITIALIZE: {
          if (!request.params) {
            return this.fail(
              request.id ?? null,
              MCPErrorCode.INVALID_PARAMS,
              // eslint-disable-next-line i18next/no-literal-string
              "Initialize params are required",
            );
          }
          result = await this.startInitialize(request.params);
          break;
        }

        case MCPMethod.PING:
          result = await this.handlePing();
          break;

        case MCPMethod.TOOLS_LIST:
          if (!(await this.ensureInitialized())) {
            return this.fail(
              request.id ?? null,
              MCPErrorCode.INVALID_REQUEST,
              // eslint-disable-next-line i18next/no-literal-string
              "Server not initialized. Call initialize first.",
            );
          }

          result = await this.handleToolsList();
          break;

        case MCPMethod.TOOLS_CALL:
          if (!(await this.ensureInitialized())) {
            return this.fail(
              request.id ?? null,
              MCPErrorCode.INVALID_REQUEST,
              // eslint-disable-next-line i18next/no-literal-string
              "Server not initialized. Call initialize first.",
            );
          }
          if (
            !request.params ||
            typeof request.params !== "object" ||
            !("name" in request.params) ||
            typeof request.params.name !== "string"
          ) {
            return this.fail(
              request.id ?? null,
              MCPErrorCode.INVALID_PARAMS,
              // eslint-disable-next-line i18next/no-literal-string
              "Tool call params are required",
            );
          }
          // Runtime check ensures params has name property
          const toolCallParams: MCPToolCallParams = {
            name: request.params.name,
            arguments:
              "arguments" in request.params &&
              typeof request.params.arguments === "object" &&
              !Array.isArray(request.params.arguments)
                ? (request.params.arguments as Record<string, WidgetData>)
                : undefined,
          };
          result = await this.handleToolCall(
            toolCallParams,
            request.id ?? undefined,
          );
          break;

        default:
          return this.fail(
            request.id ?? null,
            MCPErrorCode.METHOD_NOT_FOUND,
            // eslint-disable-next-line i18next/no-literal-string
            `Method not found: ${request.method}`,
          );
      }

      return this.success(request.id ?? null, result);
    } catch (error) {
      const parsedError = parseError(error);
      this.logger.error("[MCP Protocol] Request handling failed", parsedError, {
        method: request.method,
        error: parsedError.message,
      });

      return this.fail(
        request.id ?? null,
        MCPErrorCode.INTERNAL_ERROR,
        parsedError.message,
      );
    }
  }

  /**
   * Start initialization and expose a promise that concurrent requests can
   * await while initialization is in flight.
   */
  private startInitialize(params: WidgetData): Promise<MCPInitializeResult> {
    let ready: Promise<boolean> | null = null;
    const run = (async (): Promise<MCPInitializeResult> => {
      const initResult = await this.handleInitialize(params);
      this.initialized = true;
      return initResult;
    })();
    ready = run.then(
      () => true,
      () => {
        if (this.initializePromise === ready) {
          this.initializePromise = null;
        }
        return false;
      },
    );
    this.initializePromise = ready;
    return run;
  }

  /**
   * Return true once initialized, awaiting an in-flight `initialize` request
   * if one has already been received. Returns false when no `initialize`
   * request has been received yet (or initialization failed).
   */
  private async ensureInitialized(): Promise<boolean> {
    if (this.initialized) {
      return true;
    }
    if (!this.initializePromise) {
      return false;
    }
    return await this.initializePromise;
  }

  /**
   * Handle initialize request
   */
  async handleInitialize(params: WidgetData): Promise<MCPInitializeResult> {
    const typedParams = params;
    const clientInfo =
      typeof typedParams === "object" &&
      typedParams !== null &&
      "clientInfo" in typedParams &&
      typeof typedParams.clientInfo === "object" &&
      typedParams.clientInfo !== null
        ? typedParams.clientInfo
        : null;
    const clientName =
      clientInfo && "name" in clientInfo ? String(clientInfo.name) : "unknown";
    const clientVersion =
      clientInfo && "version" in clientInfo
        ? String(clientInfo.version)
        : "unknown";
    const protocolVersion =
      typeof typedParams === "object" &&
      typedParams !== null &&
      "protocolVersion" in typedParams
        ? String(typedParams.protocolVersion)
        : "unknown";
    this.logger.debug(
      `[MCP Protocol] Init client=${clientName}@${clientVersion} protocol=${protocolVersion}`,
    );

    // Initialize registry
    await this.registry.initialize(this.logger);

    const capabilities = {
      tools: true,
      prompts: false,
      resources: false,
    };

    return {
      protocolVersion: "2024-11-05",
      capabilities: {
        tools: capabilities.tools ? { listChanged: false } : undefined,
        prompts: capabilities.prompts ? { listChanged: false } : undefined,
        resources: capabilities.resources ? { subscribe: false } : undefined,
      },
      serverInfo: {
        // eslint-disable-next-line i18next/no-literal-string
        name: "Vibe MCP Server",
        version: "1.0.0",
      },
    };
  }

  /**
   * Handle tools/list request
   */
  async handleToolsList(): Promise<MCPToolsListResult> {
    this.logger.debug("[MCP Protocol] Listing tools");

    // Get full endpoints with field information for proper schema generation
    const endpoints = await this.defRegistry.getEndpointsForUser(
      Platform.MCP,
      this.user,
      this.logger,
    );

    // MCP tool discovery is opt-in: only expose endpoints marked MCP_VISIBLE.
    // Execution uses opt-out semantics (MCP_OFF/CLI_OFF), but listing is separate.
    const discoverableEndpoints = endpoints.filter(
      (endpoint) =>
        permissionsRegistry.checkMcpDiscoveryAccess(endpoint.allowedRoles)
          .allowed,
    );

    if (discoverableEndpoints.length === 0) {
      this.logger.debug("[MCP Protocol] Tools listed count=0");
      return { tools: [] };
    }

    // Convert to MCP tool format with proper JSON Schema and translated descriptions
    const userRoles = filterUserPermissionRoles(this.user.roles);
    const unavailableModelIds = getUnavailableModelIds(
      await getEnvAvailability(),
    );
    const tools = discoverableEndpoints.map((endpoint) =>
      endpointToMCPTool(endpoint, this.locale, userRoles, unavailableModelIds),
    );

    this.logger.debug(`[MCP Protocol] Tools listed count=${tools.length}`);

    return {
      tools,
      // No pagination for now
    };
  }

  /**
   * Handle tools/call request
   */
  async handleToolCall(
    params: MCPToolCallParams,
    requestId?: string | number,
  ): Promise<MCPToolCallResult> {
    this.logger.debug("[MCP Protocol] Calling tool", {
      toolName: params.name,
      argumentsKeys: Object.keys(params.arguments || {}),
      argumentsData: JSON.stringify(params.arguments),
    });

    const callId = requestId ?? Date.now();
    const abortController = new AbortController();
    this.activeToolCalls.set(callId, abortController);

    try {
      // Execute tool - params.arguments is already properly typed from MCPToolCallParams
      const result = await this.registry.executeTool(
        {
          toolName: params.name,
          data: params.arguments || {},
          user: this.user,
          locale: this.locale,
          requestId: callId,
          timestamp: Date.now(),
          logger: this.logger,
          platform: Platform.MCP,
          signal: abortController.signal,
        },
        this.logger,
      );

      this.logger.debug("[MCP Protocol] Tool call complete", {
        toolName: params.name,
        isError: result.isError,
      });

      return result;
    } finally {
      this.activeToolCalls.delete(callId);
    }
  }

  /**
   * Abort all in-flight tool calls (e.g. on transport disconnect)
   */
  abortAllToolCalls(): void {
    for (const [id, controller] of this.activeToolCalls) {
      this.logger.info("[MCP Protocol] Aborting in-flight tool call", { id });
      controller.abort(new Error("MCP connection closed"));
    }
    this.activeToolCalls.clear();
  }

  /**
   * Handle ping request
   */
  // eslint-disable-next-line @typescript-eslint/require-await
  async handlePing(): Promise<{ [key: string]: never }> {
    this.logger.debug("[MCP Protocol] Ping");
    return {};
  }

  /**
   * Create success response
   */
  private success(
    id: string | number | null,
    result:
      | MCPInitializeResult
      | MCPToolsListResult
      | MCPToolCallResult
      | { [key: string]: never },
  ): JsonRpcResponse {
    return {
      jsonrpc: "2.0",
      result,
      id,
    };
  }

  /**
   * Create error response
   */
  private fail(
    id: string | number | null,
    code: MCPErrorCode,
    message: string,
    data?: Record<string, WidgetData>,
  ): JsonRpcResponse {
    const error: JsonRpcError = {
      code,
      message,
      data,
    };

    return {
      jsonrpc: "2.0",
      error,
      id,
    };
  }
}

/**
 * Create protocol handler with CLI user
 */
export function createMCPProtocolHandler(
  logger: EndpointLogger,
  locale: CountryLanguage,
  user: JwtPayloadType,
  registry?: MCPRegistry,
  defRegistry?: IDefinitionsRegistry,
  definitionLdr?: IDefinitionLoader,
): MCPProtocolHandler {
  // If scoped registries were provided, wire them; otherwise use global singletons (defaults)
  const effectiveRegistry =
    registry ??
    (definitionLdr || defRegistry
      ? new MCPRegistry(defRegistry, definitionLdr)
      : undefined);

  return new MCPProtocolHandler(
    logger,
    locale,
    user,
    effectiveRegistry,
    defRegistry,
  );
}
