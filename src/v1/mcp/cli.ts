#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { parseError } from "next-vibe/core/utils/parse-error";
import { enableMcpSilentMode } from "next-vibe/logger/debug";
import { z } from "zod";

import { cacheDir, DEFAULT_ASK_ABOVE_CREDITS, keysPageUrl } from "./constants";

declare const VIBE_PACKAGE_NAME: string;

const HELP = `Usage: ${VIBE_PACKAGE_NAME}

An MCP server over stdio. Your MCP client starts it; there is nothing to type here.

Environment:
  UNBOTTLED_API_KEY            Your key for images, video, music, speech and ai-run: ${keysPageUrl()}
  UNBOTTLED_ASK_ABOVE_CREDITS  Ask before a media call that costs more (default ${String(DEFAULT_ASK_ABOVE_CREDITS)})
  UNBOTTLED_MCP_ALLOW          browser, desktop or both, separated by a comma: no question before their first use

Options:
  --help     Show this text
  --version  Show the version
`;

async function main(): Promise<void> {
  const { version } = z
    .object({ version: z.string() })
    .parse(
      JSON.parse(
        readFileSync(new URL("../package.json", import.meta.url), "utf8"),
      ),
    );
  const [option] = process.argv.slice(2);
  if (option === "--version" || option === "-v") {
    process.stdout.write(`${version}\n`);
    return;
  }
  if (option) {
    process.stdout.write(HELP);
    process.exitCode = option === "--help" || option === "-h" ? 0 : 1;
    return;
  }
  // The browser tools read these when they are first loaded.
  process.env["CHROME_TABS_DIR"] ??= join(cacheDir(), "browser-tabs");
  process.env["CHROME_SANDBOX"] ??= "true";
  enableMcpSilentMode();
  const { startMcpServer } = await import("./server");
  await startMcpServer(VIBE_PACKAGE_NAME, version);
}

void main().catch((error: Error) => {
  process.stderr.write(`${parseError(error).message}\n`);
  process.exitCode = 1;
});
