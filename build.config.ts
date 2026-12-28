/**
 * Build Configuration for next-vibe
 *
 * This config is used with `vibe builder` to build the CLI for npm distribution.
 * Stages the publishable package using the root package.json.
 *
 * Usage:
 *   vibe builder                              # Uses default build.config.ts
 *   vibe builder --configPath="build.config.ts"  # Explicit config
 */

import { tanstackBuildConfig } from "next-vibe/platforms/web/build/tanstack-config";
import {
  BunBuildTypeEnum,
  BunTargetEnum,
  OutputFormatEnum,
  SourcemapModeEnum,
} from "next-vibe/tooling/builder/enum";
import type { BuildConfig } from "next-vibe/tooling/builder/repository";
import { PACKAGE_BUILD_DIR } from "next-vibe/working-paths";

// Keep the bundle paths declared by the npm manifest inside the staging root.
const PACKAGE_BUNDLES_DIR = `${PACKAGE_BUILD_DIR}/.dist`;

// Bun cannot bundle ssh2's native bindings into the CLI or its plugins.
const NATIVE_BINDING_EXTERNALS = ["ssh2", "cpu-features"];

// The vibe-frame bundles run on third-party pages, where there is no `process`.
// Shared env code reads process.env.* — inline it away or the script throws
// "process is not defined" before mounting anything.
const BROWSER_EMBED_DEFINE = {
  "process.env.NODE_ENV": JSON.stringify("production"),
  "process.env": "{}",
};

const config: BuildConfig = {
  // In-process Bun compilation is sequential for stable bundle output.
  parallel: false,

  // Folders to clean before building
  foldersToClean: [PACKAGE_BUILD_DIR],

  // Build the CLI as an executable using Bun
  filesToCompile: [
    {
      input: "src/vibe/platforms/cli/vibe-runtime.ts",
      output: `${PACKAGE_BUNDLES_DIR}/bin/vibe-runtime.js`,
      type: BunBuildTypeEnum.EXECUTABLE,
      modulesToExternalize: [
        // React/Next.js should be peer dependencies
        "react",
        "react-dom",
        "next",
        // React Native / Expo for mobile builds
        "expo",
        "react-native",
        // Build tools that fail when bundled
        "vite",
        "@vitejs/plugin-react",
        "vite-plugin-css-injected-by-js",
        "vite-plugin-dts",
        "@tailwindcss/vite",
        "@tailwindcss/oxide",
        "tailwindcss",
        "rollup",
        "esbuild",
        "lightningcss",
        ...NATIVE_BINDING_EXTERNALS,
      ],
      bunOptions: {
        target: BunTargetEnum.BUN,
        sourcemap: SourcemapModeEnum.EXTERNAL,
        // Note: Bun automatically adds #!/usr/bin/env bun when target is "bun"
      },
    },
    {
      input:
        "src/vibe/tooling/check/repository/oxlint/plugins/restricted-syntax/src/index.ts",
      output: `${PACKAGE_BUNDLES_DIR}/oxlint-plugins/restricted-syntax.js`,
      type: BunBuildTypeEnum.MODULE,
      modulesToExternalize: NATIVE_BINDING_EXTERNALS,
      bunOptions: {
        target: BunTargetEnum.NODE,
        sourcemap: SourcemapModeEnum.NONE,
        format: OutputFormatEnum.ESM,
        minify: false,
      },
    },
    {
      input:
        "src/vibe/tooling/check/repository/oxlint/plugins/jsx-capitalization/src/index.ts",
      output: `${PACKAGE_BUNDLES_DIR}/oxlint-plugins/jsx-capitalization.js`,
      type: BunBuildTypeEnum.MODULE,
      modulesToExternalize: NATIVE_BINDING_EXTERNALS,
      bunOptions: {
        target: BunTargetEnum.NODE,
        sourcemap: SourcemapModeEnum.NONE,
        format: OutputFormatEnum.ESM,
        minify: false,
      },
    },
    {
      input:
        "src/vibe/tooling/check/repository/oxlint/plugins/i18n/src/index.ts",
      output: `${PACKAGE_BUNDLES_DIR}/oxlint-plugins/i18n.js`,
      type: BunBuildTypeEnum.MODULE,
      modulesToExternalize: NATIVE_BINDING_EXTERNALS,
      bunOptions: {
        target: BunTargetEnum.NODE,
        sourcemap: SourcemapModeEnum.NONE,
        format: OutputFormatEnum.ESM,
        minify: false,
      },
    },
    // ── Vibe Frame: browser IIFE (script tag) ───────────────────────────────
    // Exposes window.VibeFrame for <script src="/vibe-frame/vibe-frame.js"> usage.
    {
      input: "src/vibe/platforms/vibe-frame/embed.ts",
      output: "public/vibe-frame/vibe-frame.js",
      type: BunBuildTypeEnum.MODULE,
      modulesToExternalize: [],
      bunOptions: {
        target: BunTargetEnum.BROWSER,
        define: BROWSER_EMBED_DEFINE,
        sourcemap: SourcemapModeEnum.EXTERNAL,
        format: OutputFormatEnum.IIFE,
        minify: true,
      },
    },
    // ── Vibe Frame: ESM package (npm / bundler import) ───────────────────────
    // Library entry - no auto-init, no window exposure, full type exports.
    {
      input: "src/vibe/platforms/vibe-frame/embed-package.ts",
      output: "public/vibe-frame/vibe-frame-package.js",
      type: BunBuildTypeEnum.MODULE,
      modulesToExternalize: [],
      bunOptions: {
        target: BunTargetEnum.BROWSER,
        define: BROWSER_EMBED_DEFINE,
        sourcemap: SourcemapModeEnum.EXTERNAL,
        format: OutputFormatEnum.ESM,
        minify: false,
      },
    },
    // ── Vibe Frame: inside-bridge (loaded inside iframes) ───────────────────
    // Provides window.bridgeCall for widget code to call privileged parent APIs.
    {
      input: "src/vibe/platforms/vibe-frame/inside-bridge.ts",
      output: "public/vibe-frame/vibe-frame-inside-bridge.js",
      type: BunBuildTypeEnum.MODULE,
      modulesToExternalize: [],
      bunOptions: {
        target: BunTargetEnum.BROWSER,
        define: BROWSER_EMBED_DEFINE,
        sourcemap: SourcemapModeEnum.EXTERNAL,
        format: OutputFormatEnum.IIFE,
        minify: true,
      },
    },

    // Dev reads the TanStack entry from this config. The default package build
    // skips it, and the web build command compiles it only when requested.
    { ...tanstackBuildConfig, disabled: true },
  ],

  // Stage the manifest after the files it references.
  filesOrFoldersToCopy: [
    "README.md",
    "LICENSING.md",
    "LICENSE-MIT",
    "LICENSE-GPL-3.0",
    "check.config.ts",
    "src/vibe",
    "package.json",
  ].map((input) => ({ input, output: `${PACKAGE_BUILD_DIR}/${input}` })),
};

export default config;
