import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import type { ResponseType } from "../../core/route/response.schema";
import { TOOL_HELP_ALIAS } from "../../help-tool/constants";
import { createLogger } from "../../logger/create-logger";
import { createCliBypassUser } from "../../platforms/cli/auth/cli-bypass-user";
import { Platform } from "../../platforms/platforms";
import configDefinition from "./config/definition";
import { ConfigCreateRepository } from "./config/repository";
import { VIBE_CHECK_ALIAS } from "./constants";
import checkDefinition from "./definition";
import { VibeCheckRepository } from "./repository/repository";

function toolResult<T>(response: ResponseType<T>): CallToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(response) }],
    isError: !response.success || response.isErrorResponse,
  };
}

export async function startCheckerMcp(
  name: string,
  version: string,
): Promise<void> {
  const server = new McpServer({ name, version });
  const logger = createLogger(false, "en-US");
  const user = createCliBypassUser();

  server.registerTool(
    VIBE_CHECK_ALIAS,
    {
      description: checkDefinition.POST.description,
      inputSchema: checkDefinition.POST.requestSchema,
    },
    async (data, { signal }) =>
      toolResult(
        await VibeCheckRepository.execute(
          data,
          logger,
          Platform.MCP,
          user,
          signal,
        ),
      ),
  );
  server.registerTool(
    "config",
    {
      description: configDefinition.POST.description,
      inputSchema: configDefinition.POST.requestSchema,
    },
    async (data) =>
      toolResult(
        await ConfigCreateRepository.execute(data, logger, Platform.MCP, true),
      ),
  );
  server.registerTool(
    TOOL_HELP_ALIAS,
    { description: "List the commands available in the standalone checker" },
    () => ({
      content: [
        {
          type: "text",
          text: `${VIBE_CHECK_ALIAS}: ${checkDefinition.POST.title}\nconfig: ${configDefinition.POST.title}\n${TOOL_HELP_ALIAS}: List checker commands`,
        },
      ],
    }),
  );

  await server.connect(new StdioServerTransport());
}
