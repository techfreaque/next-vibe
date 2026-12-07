import { expect, it, spyOn } from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes, fail } from "../../core/route/response.schema";
import * as remoteRunner from "../../execute-tool/repository/run-endpoint-remote";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { Platform } from "../../platforms/platforms";
import { RemoteConnectionRepository } from "../../remote-connection/repository";
import helpDefinition from "../definition";
import { scopedTranslation } from "../i18n";
import {
  extractParametersFromCapabilityFields,
  getToolsFromRemoteInstance,
} from "./remote";

const fixtureUser: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.CUSTOMER],
};

it("serves remote tool schemas directly from synced capability fields without blocking on a peer RPC", async () => {
  const instanceId = "fixture-peer";
  const connection = spyOn(
    RemoteConnectionRepository,
    "getConnectionForInstance",
  ).mockResolvedValue({
    transportMode: "reverse-ws",
    remoteTransportMode: "direct-http",
    remoteUrl: "https://example.test",
    localUrl: null,
    token: "fixture-token",
    leadId: fixtureUser.leadId,
    isReverseEntry: true,
    capabilities: [
      {
        toolName: "cortex-exec",
        instanceId,
        title: "Execute Command",
        description: "Run a shell command",
        aliases: ["cortex-exec"],
        isAsync: true,
        executionMode: "via-execute-route",
        fields: {
          type: "custom-widget",
          usage: { request: "data", response: true },
          children: {
            path: {
              type: "form_field",
              fieldType: "text",
              description: "SSH machine path",
              usage: { request: "data" },
              schema: { def: { type: "string" }, type: "string" },
            },
            timeoutMs: {
              type: "form_field",
              fieldType: "number",
              description: "Max execution time",
              usage: { request: "data" },
              schema: {
                type: "default",
                innerType: {
                  type: "optional",
                  innerType: { type: "number" },
                },
              },
            },
            mode: {
              type: "form_field",
              fieldType: "select",
              usage: { request: "data" },
              schema: {
                type: "optional",
                innerType: {
                  type: "enum",
                  options: ["fast", "safe"],
                },
              },
            },
            webOnlyOption: {
              type: "form_field",
              fieldType: "text",
              usage: { request: "data" },
              hiddenForPlatforms: [Platform.AI],
              schema: { type: "string" },
            },
            output: {
              type: "text",
              usage: { response: true },
              schema: { type: "string" },
            },
          },
        },
      },
      {
        toolName: "ping",
        instanceId,
        title: "Ping",
        description: "Zero-argument health check",
        isAsync: true,
        executionMode: "via-execute-route",
        fields: {
          type: "custom-widget",
          usage: { response: true },
          children: {
            ok: {
              type: "text",
              usage: { response: true },
              schema: { type: "boolean" },
            },
          },
        },
      },
    ],
  });
  const run = spyOn(remoteRunner, "runEndpointRemote").mockImplementation(
    () => {
      throw new Error("should not call remote peer when snapshot has fields");
    },
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  try {
    const result = await getToolsFromRemoteInstance(
      instanceId,
      helpDefinition.GET.requestSchema.parse({ toolName: "cortex-exec" }),
      fixtureUser,
      defaultLocale,
      Platform.AI,
      logger,
      true,
    );

    expect(run).toHaveBeenCalledTimes(0);
    expect(warn).toHaveBeenCalledTimes(0);
    expect(result).toMatchObject({
      success: true,
      data: {
        matchedCount: 1,
        tools: [
          {
            name: "fixture-peer__cortex-exec",
            parameters: {
              type: "object",
              properties: {
                path: { type: "string", description: "SSH machine path" },
                timeoutMs: {
                  type: "number",
                  description: "Max execution time",
                },
                mode: { type: "string", enum: ["fast", "safe"] },
              },
              required: ["path"],
            },
          },
        ],
      },
    });
    if (result.success) {
      const props = result.data.tools[0]?.parameters?.["properties"];
      expect(props).not.toHaveProperty("webOnlyOption");
      expect(props).not.toHaveProperty("output");
    }

    const pingResult = await getToolsFromRemoteInstance(
      instanceId,
      helpDefinition.GET.requestSchema.parse({ toolName: "ping" }),
      fixtureUser,
      defaultLocale,
      Platform.AI,
      logger,
      true,
    );
    expect(run).toHaveBeenCalledTimes(0);
    expect(pingResult).toMatchObject({
      success: true,
      data: {
        matchedCount: 1,
        tools: [{ name: "fixture-peer__ping", parameters: undefined }],
      },
    });
  } finally {
    run.mockRestore();
    connection.mockRestore();
    warn.mockRestore();
  }
});

it("extracts nested request objects and layout containers from capability fields", () => {
  const params = extractParametersFromCapabilityFields(
    {
      type: "custom-widget",
      usage: { request: "data" },
      children: {
        layoutGroup: {
          type: "container",
          usage: { request: "data" },
          children: {
            query: {
              type: "form_field",
              fieldType: "text",
              usage: { request: "data" },
              schema: { type: "string" },
            },
          },
        },
        range: {
          type: "container",
          schemaType: "object-optional",
          usage: { request: "data" },
          children: {
            from: {
              type: "form_field",
              fieldType: "text",
              usage: { request: "data" },
              schema: { type: "string" },
            },
          },
        },
        tags: {
          type: "container",
          schemaType: "array-optional",
          usage: { request: "data" },
          description: "Filter tags",
        },
      },
    },
    Platform.AI,
  );

  expect(params).toEqual({
    type: "object",
    properties: {
      query: { type: "string" },
      range: {
        type: "object",
        properties: { from: { type: "string" } },
        required: ["from"],
      },
      tags: { type: "array", description: "Filter tags" },
    },
    required: ["query"],
  });
});

it("falls back to remote schema lookup for legacy snapshots without fields and cancels on caller abort", async () => {
  const instanceId = "fixture-peer";
  const controller = new AbortController();
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const connection = spyOn(
    RemoteConnectionRepository,
    "getConnectionForInstance",
  ).mockResolvedValue({
    transportMode: "reverse-ws",
    remoteTransportMode: "direct-http",
    remoteUrl: "https://example.test",
    localUrl: null,
    token: "fixture-token",
    leadId: fixtureUser.leadId,
    isReverseEntry: true,
    capabilities: ["first", "second"].map((toolName) => ({
      toolName,
      instanceId,
      title: toolName,
      description: "Legacy fixture tool without serialized fields",
      isAsync: true,
      executionMode: "via-execute-route",
      fields: {},
    })),
  });
  const run = spyOn(remoteRunner, "runEndpointRemote").mockImplementation(
    ({ toolExecutionContext }) => {
      expect(toolExecutionContext?.abortSignal).toBe(controller.signal);
      controller.abort();
      return Promise.resolve(
        fail({
          message: t("get.errors.server.title"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
      );
    },
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  try {
    const result = await getToolsFromRemoteInstance(
      instanceId,
      helpDefinition.GET.requestSchema.parse({}),
      fixtureUser,
      defaultLocale,
      Platform.AI,
      logger,
      true,
      controller.signal,
    );

    expect(run).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      success: true,
      data: {
        tools: [
          { name: "fixture-peer__first", parameters: undefined },
          { name: "fixture-peer__second", parameters: undefined },
        ],
      },
    });
    expect(warn).toHaveBeenCalledWith(
      "[Tool Help] Remote schema lookup did not supply a result",
      expect.objectContaining({
        failureStage: "caller-aborted",
        snapshotParametersAvailable: false,
      }),
    );
  } finally {
    run.mockRestore();
    connection.mockRestore();
    warn.mockRestore();
  }
});
