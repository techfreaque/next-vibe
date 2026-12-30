/** The bundled tools: browser and desktop, run in this process. */

import { makeHeadlessContext } from "next-vibe/core/execution-context";
import {
  type ContentBlock,
  isContentResponse,
  isFileResponse,
  isStreamingResponse,
} from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createCliBypassUser } from "next-vibe/platforms/cli/auth/cli-bypass-user";
import { endpointToMCPTool } from "next-vibe/platforms/mcp/server/converter";
import type { MCPTool } from "next-vibe/platforms/mcp/types";
import { Platform } from "next-vibe/platforms/platforms";

import { pathToAliasMap } from "@/generated/endpoints/alias-map";
import { getEndpoint } from "@/generated/endpoints/endpoint";
import { getRouteHandler } from "@/generated/routes/handlers";

import { PACKAGE_LOCALE } from "./constants";

export interface LocalTool extends MCPTool {
  /** "browser" or "desktop": what the person is asked to allow. */
  group: string;
}

export interface ToolAnswer {
  ok: boolean;
  blocks: ContentBlock[];
}

let listed: Promise<LocalTool[]> | undefined;

async function load(): Promise<LocalTool[]> {
  const names = [...new Set<string>(Object.values(pathToAliasMap))];
  const tools = await Promise.all(
    names.map(async (name) => {
      const endpoint = await getEndpoint(name);
      return endpoint
        ? [
            {
              ...endpointToMCPTool(
                endpoint,
                PACKAGE_LOCALE,
                [UserPermissionRole.ADMIN],
                new Set(),
              ),
              group: (endpoint.subCategory ?? "").toLowerCase(),
            },
          ]
        : [];
    }),
  );
  return tools.flat().toSorted((a, b) => a.name.localeCompare(b.name));
}

export function listLocalTools(): Promise<LocalTool[]> {
  listed ??= load();
  return listed;
}

export async function runLocalTool(
  tool: LocalTool,
  input: Record<string, WidgetData>,
  logger: EndpointLogger,
  signal: AbortSignal,
): Promise<ToolAnswer> {
  const handler = await getRouteHandler(tool.name);
  if (!handler) {
    return textAnswer(false, `${tool.name} is missing from this package.`);
  }
  const answer = await handler({
    data: input,
    urlPathParams: {},
    user: createCliBypassUser(),
    locale: PACKAGE_LOCALE,
    logger,
    platform: Platform.MCP,
    toolExecutionContext: makeHeadlessContext(signal, undefined, "UTC"),
  });
  if (isContentResponse(answer)) {
    return { ok: true, blocks: answer.content };
  }
  if (isStreamingResponse(answer) || isFileResponse(answer)) {
    return textAnswer(false, `${tool.name} returned no readable result.`);
  }
  return answer.success
    ? textAnswer(!answer.isErrorResponse, JSON.stringify(answer.data))
    : textAnswer(false, answer.message);
}

export function textAnswer(ok: boolean, text: string): ToolAnswer {
  return { ok, blocks: [{ type: "text", text }] };
}
