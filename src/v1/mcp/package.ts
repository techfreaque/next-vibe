/**
 * @next-vibe/mcp - Package Manifest
 *
 * A lean MCP server: media generation and ai-run through an unbottled.ai API
 * key, browser and desktop tools on the person's own machine. It lists two
 * tools and reaches every other one through them.
 *
 * Browser and desktop tools are bundled. The media tools and ai-run are not:
 * the server lists and runs them (src/v1/tools), so a new one needs no new
 * package version.
 */

import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import type { PackageManifest } from "next-vibe/tooling/builder/repository/vibe-package/types";

import { GITHUB_REPO_URL } from "@/env/constants";

const manifest: PackageManifest = {
  name: "@next-vibe/mcp",
  description:
    "MCP server for images, video, music, speech, AI agents, your browser and your desktop. Two tools in the context, the rest on demand.",
  version: "source",

  endpoints: [],
  subCategories: ["Browser", "Desktop"],
  pinned: [TOOL_HELP_ALIAS, EXECUTE_TOOL_ALIAS],

  platforms: ["mcp"],
  headless: true,
  standalone: true,

  bin: "vibe-mcp",

  publish: {
    access: "public",
    keywords: [
      "mcp",
      "mcp-server",
      "model-context-protocol",
      "image-generation",
      "video-generation",
      "music-generation",
      "text-to-speech",
      "browser-automation",
      "computer-use",
      "ai-agent",
      "next-vibe",
    ],
    repository: { type: "git", url: GITHUB_REPO_URL },
    license: "MIT AND GPL-3.0-only",
  },
};

export default manifest;
