/** server.json for the official MCP registry, written into the package build. */

import { GITHUB_REPO_URL } from "@/env/constants";

import {
  DEFAULT_ASK_ABOVE_CREDITS,
  MCP_REGISTRY_NAME,
  SERVICE_URL,
} from "./constants";

const SCHEMA_URL =
  "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json";

export function registryEntry(packageName: string, version: string): string {
  return JSON.stringify(
    {
      $schema: SCHEMA_URL,
      name: MCP_REGISTRY_NAME,
      title: "unbottled.ai",
      // The registry allows 100 characters.
      description:
        "Images, video, music, speech, AI agents, browser and desktop behind two tools.",
      websiteUrl: SERVICE_URL,
      repository: {
        url: GITHUB_REPO_URL,
        source: "github",
        subfolder: "src/v1/mcp",
      },
      version,
      packages: [
        {
          registryType: "npm",
          identifier: packageName,
          version,
          transport: { type: "stdio" },
          environmentVariables: [
            {
              name: "UNBOTTLED_API_KEY",
              description:
                "Key for images, video, music, speech and ai-run. Browser and desktop tools work without it.",
              isRequired: false,
              isSecret: true,
              format: "string",
            },
            {
              name: "UNBOTTLED_ASK_ABOVE_CREDITS",
              description: "Ask before a media call that costs more credits.",
              isRequired: false,
              default: String(DEFAULT_ASK_ABOVE_CREDITS),
              format: "number",
            },
            {
              name: "UNBOTTLED_MCP_ALLOW",
              description:
                "browser, desktop or both, separated by a comma: allow them without a question.",
              isRequired: false,
              format: "string",
            },
          ],
        },
      ],
    },
    null,
    2,
  );
}
