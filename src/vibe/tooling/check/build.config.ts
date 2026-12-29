/**
 * Build Configuration for @next-vibe/checker
 *
 * Produces a standalone `vibe-check` binary + npm package.
 *
 * The `manifest` field tells the builder to automatically:
 *  - Generate a scoped endpoint registry (only check + config create + help)
 *  - Inject package plugins (scoped-generated, widget-stub, native-stub, etc.)
 *  - Set VIBE_PACKAGE_NAME and VIBE_PACKAGE_DEFAULT_ENDPOINT defines
 *
 * Usage:
 *   vibe builder --configPath="src/vibe/tooling/check/build.config.ts"
 */

import { readFileSync } from "node:fs";

import { z } from "zod";

import { CHECKER_BUILD_DIR } from "../../working-paths";
import type { BuildConfig } from "../builder/definition";
import {
  BunBuildTypeEnum,
  BunTargetEnum,
  OutputFormatEnum,
  SourcemapModeEnum,
} from "../builder/enum";
import manifest from "./package";

const { dependencies } = z
  .object({ dependencies: z.object({ vite: z.string() }) })
  .parse(
    JSON.parse(
      readFileSync(
        new URL("../../../../package.json", import.meta.url),
        "utf8",
      ),
    ),
  );

const ROOT_PACKAGE_FILES = [
  "check.config.ts",
  "LICENSING.md",
  "LICENSE-GPL-3.0",
  "LICENSE-MIT",
];

const config: BuildConfig = {
  manifest,

  foldersToClean: [CHECKER_BUILD_DIR],

  filesToCompile: [
    // ── Main binary ──────────────────────────────────────────────────────────
    {
      input: "src/vibe/tooling/check/package-cli.ts",
      output: `${CHECKER_BUILD_DIR}/bin/vibe-check.js`,
      type: BunBuildTypeEnum.EXECUTABLE,
      bunOptions: {
        target: BunTargetEnum.NODE,
        sourcemap: SourcemapModeEnum.NONE,
        external: ["esbuild"],
      },
    },

    // ── Oxlint JS plugins ────────────────────────────────────────────────────
    {
      input:
        "src/vibe/tooling/check/repository/oxlint/plugins/restricted-syntax/src/index.ts",
      output: `${CHECKER_BUILD_DIR}/oxlint-plugins/restricted-syntax.js`,
      type: BunBuildTypeEnum.MODULE,
      bunOptions: {
        target: BunTargetEnum.NODE,
        format: OutputFormatEnum.ESM,
        sourcemap: SourcemapModeEnum.NONE,
      },
    },
    {
      input:
        "src/vibe/tooling/check/repository/oxlint/plugins/jsx-capitalization/src/index.ts",
      output: `${CHECKER_BUILD_DIR}/oxlint-plugins/jsx-capitalization.js`,
      type: BunBuildTypeEnum.MODULE,
      bunOptions: {
        target: BunTargetEnum.NODE,
        format: OutputFormatEnum.ESM,
        sourcemap: SourcemapModeEnum.NONE,
      },
    },
    {
      input:
        "src/vibe/tooling/check/repository/oxlint/plugins/i18n/src/index.ts",
      output: `${CHECKER_BUILD_DIR}/oxlint-plugins/i18n.js`,
      type: BunBuildTypeEnum.MODULE,
      bunOptions: {
        target: BunTargetEnum.NODE,
        format: OutputFormatEnum.ESM,
        sourcemap: SourcemapModeEnum.NONE,
      },
    },
    {
      input:
        "src/vibe/tooling/check/repository/oxlint/plugins/boilerplate/src/index.ts",
      output: `${CHECKER_BUILD_DIR}/oxlint-plugins/boilerplate.js`,
      type: BunBuildTypeEnum.MODULE,
      bunOptions: {
        target: BunTargetEnum.NODE,
        format: OutputFormatEnum.ESM,
        sourcemap: SourcemapModeEnum.NONE,
      },
    },
    {
      input:
        "src/vibe/tooling/check/repository/oxlint/plugins/vibe-boundary/src/index.ts",
      output: `${CHECKER_BUILD_DIR}/oxlint-plugins/vibe-boundary.js`,
      type: BunBuildTypeEnum.MODULE,
      bunOptions: {
        target: BunTargetEnum.NODE,
        format: OutputFormatEnum.ESM,
        sourcemap: SourcemapModeEnum.NONE,
      },
    },
  ],

  filesOrFoldersToCopy: [
    {
      input: "src/vibe/tooling/check/README.md",
      output: `${CHECKER_BUILD_DIR}/README.md`,
    },
    { input: "src/vibe/LICENSE", output: `${CHECKER_BUILD_DIR}/LICENSE` },
    {
      input: "src/vibe/LICENSE",
      output: `${CHECKER_BUILD_DIR}/src/vibe/LICENSE`,
    },
    ...ROOT_PACKAGE_FILES.map((input) => ({
      input,
      output: `${CHECKER_BUILD_DIR}/${input}`,
    })),
    {
      input: "src/vibe/tooling/check/config/types.ts",
      output: `${CHECKER_BUILD_DIR}/system/tooling/check/config/types.ts`,
    },
    {
      input: "src/vibe/tooling/check/repository/oxlint/types.ts",
      output: `${CHECKER_BUILD_DIR}/system/tooling/check/repository/oxlint/types.ts`,
    },
    {
      input: "src/vibe/tooling/check/definition.ts",
      output: `${CHECKER_BUILD_DIR}/src/vibe-check/definition.ts`,
    },
    {
      input: "src/vibe/tooling/check/repository/repository.ts",
      output: `${CHECKER_BUILD_DIR}/src/vibe-check/repository.ts`,
    },
    {
      input: "src/vibe/tooling/check/config/definition.ts",
      output: `${CHECKER_BUILD_DIR}/src/config/definition.ts`,
    },
    {
      input: "src/vibe/tooling/check/config/types.ts",
      output: `${CHECKER_BUILD_DIR}/src/config/types.ts`,
    },
  ],

  npmPackage: {
    outputDir: CHECKER_BUILD_DIR,
    name: manifest.name,
    description: manifest.description,
    // No "./" prefix: npm 12 drops bin entries that start with "./" on publish.
    bin: { [manifest.bin ?? "vibe-check"]: "bin/vibe-check.js" },
    files: [
      "bin/vibe-check.js",
      "generated/",
      "oxlint-plugins/",
      "system/",
      "src/",
      "README.md",
      "LICENSE",
      ...ROOT_PACKAGE_FILES,
    ],
    exports: {
      "./tooling/check/config/types": "./system/tooling/check/config/types.ts",
      "./system/tooling/check/config/types":
        "./system/tooling/check/config/types.ts",
      "./system/tooling/check/oxlint/types":
        "./system/tooling/check/repository/oxlint/types.ts",
      "./oxlint-plugins/*": "./oxlint-plugins/*",
    },
    keywords: manifest.publish?.keywords,
    license: manifest.publish?.license,
    repository: manifest.publish?.repository,
    dependencies: { esbuild: "0.25.12", vite: dependencies.vite },
    peerDependencies: {
      oxlint: ">=1.0.0",
      oxfmt: ">=0.40.0",
      tsrs: ">=7.1.0-rc.1",
      eslint: ">=9.0.0",
      typescript: ">=5.0.0",
      "eslint-plugin-react-compiler": ">=19.0.0",
      "eslint-plugin-react-hooks": ">=5.0.0",
      "eslint-plugin-simple-import-sort": ">=12.0.0",
      "typescript-eslint": ">=8.0.0",
    },
    peerDependenciesMeta: {
      oxlint: { optional: true },
      oxfmt: { optional: true },
      tsrs: { optional: true },
      eslint: { optional: true },
      typescript: { optional: true },
      "eslint-plugin-react-compiler": { optional: true },
      "eslint-plugin-react-hooks": { optional: true },
      "eslint-plugin-simple-import-sort": { optional: true },
      "typescript-eslint": { optional: true },
    },
  },
};

export default config;
