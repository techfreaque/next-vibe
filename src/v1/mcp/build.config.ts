/**
 * Build Configuration for @next-vibe/mcp
 *
 * Usage:
 *   vibe builder --configPath="src/v1/mcp/build.config.ts"
 */

import { readFileSync, writeFileSync } from "node:fs";

import type { BuildConfig } from "next-vibe/tooling/builder/definition";
import {
  BunBuildTypeEnum,
  BunTargetEnum,
  SourcemapModeEnum,
} from "next-vibe/tooling/builder/enum";
import { MCP_BUILD_DIR } from "next-vibe/working-paths";
import { z } from "zod";

import { MCP_REGISTRY_NAME, SERVICE_URL } from "./constants";
import manifest from "./package";
import { registryEntry } from "./registry-entry";

const CHROME_TOOLS = "chrome-devtools-mcp";

const { dependencies, version } = z
  .object({
    version: z.string(),
    dependencies: z.object({ [CHROME_TOOLS]: z.string() }),
  })
  .parse(
    JSON.parse(
      readFileSync(new URL("../../../package.json", import.meta.url), "utf8"),
    ),
  );

const LICENSE_FILES = ["LICENSING.md", "LICENSE-GPL-3.0", "LICENSE-MIT"];
const bin = manifest.bin ?? "vibe-mcp";

const config: BuildConfig = {
  manifest,

  foldersToClean: [MCP_BUILD_DIR],

  filesToCompile: [
    {
      input: "src/v1/mcp/cli.ts",
      output: `${MCP_BUILD_DIR}/bin/${bin}.js`,
      type: BunBuildTypeEnum.EXECUTABLE,
      bunOptions: {
        target: BunTargetEnum.NODE,
        sourcemap: SourcemapModeEnum.NONE,
      },
    },
  ],

  filesOrFoldersToCopy: [
    { input: "src/v1/mcp/README.md", output: `${MCP_BUILD_DIR}/README.md` },
    { input: "src/vibe/LICENSE", output: `${MCP_BUILD_DIR}/LICENSE` },
    {
      input: "src/vibe/LICENSE",
      output: `${MCP_BUILD_DIR}/src/vibe/LICENSE`,
    },
    ...LICENSE_FILES.map((input) => ({
      input,
      output: `${MCP_BUILD_DIR}/${input}`,
    })),
    // Our patched copy: npm would install the unpatched one.
    {
      input: `node_modules/${CHROME_TOOLS}`,
      output: `${MCP_BUILD_DIR}/node_modules/${CHROME_TOOLS}`,
    },
  ],

  npmPackage: {
    outputDir: MCP_BUILD_DIR,
    name: manifest.name,
    description: manifest.description,
    mcpName: MCP_REGISTRY_NAME,
    homepage: SERVICE_URL,
    // No "./" prefix: npm 12 drops bin entries that start with "./" on publish.
    bin: { [bin]: `bin/${bin}.js` },
    files: ["bin/", "src/", "README.md", "LICENSE", ...LICENSE_FILES],
    keywords: manifest.publish?.keywords,
    license: manifest.publish?.license,
    repository: manifest.publish?.repository,
    engines: { node: ">=22.12.0" },
    dependencies: { [CHROME_TOOLS]: dependencies[CHROME_TOOLS] },
    bundledDependencies: [CHROME_TOOLS],
  },

  hooks: {
    postBuild: () =>
      writeFileSync(
        `${MCP_BUILD_DIR}/server.json`,
        registryEntry(manifest.name, version),
      ),
  },
};

export default config;
