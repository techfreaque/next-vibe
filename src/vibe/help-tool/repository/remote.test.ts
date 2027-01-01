import { expect, it, spyOn } from "bun:test";
import { randomUUID } from "node:crypto";

import { createE2ECreditUser } from "../../agent/ai-stream/testing/e2e-credit-user";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes, fail } from "../../core/route/response.schema";
import { db } from "../../database";
import * as remoteRunner from "../../execute-tool/repository/run-endpoint-remote";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { Platform } from "../../platforms/platforms";
import { remoteConnections } from "../../remote-connection/db";
import { SyncScopeSchema } from "../../remote-connection/schema";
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

it("directs a role-filtered browser to the local catalog without reading the peer snapshot", async () => {
  const instanceId = "fixture-peer";
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const catalog = spyOn(RemoteConnectionRepository, "getCapabilityCatalog");
  const { t } = scopedTranslation.scopedT(defaultLocale);

  try {
    const result = await getToolsFromRemoteInstance(
      instanceId,
      helpDefinition.GET.requestSchema.parse({}),
      fixtureUser,
      defaultLocale,
      Platform.NEXT_API,
      logger,
      false,
    );

    expect(result).toMatchObject({
      success: true,
      data: {
        tools: [],
        totalCount: 0,
        matchedCount: 0,
        hint: t("get.hints.remoteCatalogRoleRestricted"),
      },
    });
    expect(catalog).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "Failed to get tools from remote",
      expect.objectContaining({ snapshotLookup: "role-filtered" }),
    );
  } finally {
    error.mockRestore();
    catalog.mockRestore();
  }
});

it("serves remote tool schemas directly from synced capability fields without blocking on a peer RPC", async () => {
  const instanceId = `fixture-peer-${randomUUID().slice(0, 8)}`;
  const owner = await createE2ECreditUser("remote-help-catalog", 0);
  const fixture = {
    userId: owner.user.id,
    instanceId,
    transportMode: "reverse-ws",
    remoteTransportMode: "direct-http",
    remoteUrl: "https://example.test",
    localUrl: null,
    token: "fixture-token",
    leadId: owner.user.leadId,
    isReverseEntry: true,
    syncScope: SyncScopeSchema.parse({}),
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
  } satisfies typeof remoteConnections.$inferInsert;
  const run = spyOn(remoteRunner, "runEndpointRemote").mockImplementation(
    () => {
      throw new Error("should not call remote peer when snapshot has fields");
    },
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const getFields = spyOn(
    RemoteConnectionRepository,
    "getCapabilityCatalogFields",
  );
  try {
    await db.insert(remoteConnections).values(fixture);
    const catalog = await RemoteConnectionRepository.getCapabilityCatalog(
      instanceId,
      owner.user.id,
    );
    expect(catalog?.tools?.map((tool) => tool.toolName)).toEqual([
      "cortex-exec",
      "ping",
    ]);
    expect(catalog?.tools?.every((tool) => !Object.hasOwn(tool, "fields"))).toBe(
      true,
    );
    expect(
      await RemoteConnectionRepository.getCapabilityCatalog(instanceId, fixtureUser.id),
    ).toBeNull();
    const result = await getToolsFromRemoteInstance(
      instanceId,
      helpDefinition.GET.requestSchema.parse({ toolName: "cortex-exec" }),
      owner.user,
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
            name: `${instanceId}__cortex-exec`,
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
    expect(getFields).toHaveBeenCalledWith(catalog?.connectionId, ["cortex-exec"]);

    const pingResult = await getToolsFromRemoteInstance(
      instanceId,
      helpDefinition.GET.requestSchema.parse({ toolName: "ping" }),
      owner.user,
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
        tools: [{ name: `${instanceId}__ping`, parameters: undefined }],
      },
    });
  } finally {
    run.mockRestore();
    warn.mockRestore();
    getFields.mockRestore();
    await owner.remove();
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
    "getCapabilityCatalog",
  ).mockResolvedValue({
    connectionId: "fixture-connection",
    canFetchSchemas: true,
    tools: ["first", "second"].map((toolName) => ({
      toolName,
      instanceId,
      title: toolName,
      description: "Legacy fixture tool without serialized fields",
      isAsync: true,
      executionMode: "via-execute-route",
    })),
  });
  const fields = spyOn(
    RemoteConnectionRepository,
    "getCapabilityCatalogFields",
  ).mockResolvedValue([
    { toolName: "first", fields: {} },
    { toolName: "second", fields: {} },
  ]);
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
    fields.mockRestore();
    warn.mockRestore();
  }
});
