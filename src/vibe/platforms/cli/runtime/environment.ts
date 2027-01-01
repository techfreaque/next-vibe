// First: paths in the modules below depend on the site.
import "./site-bootstrap";

import { existsSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { pathToFileURL } from "node:url";

// Captured before dotenv runs — used as the "this process started now" fallback
// when VIBE_START_TIME is not already in the environment.
const MODULE_LOAD_TIME = Date.now();

import { config } from "dotenv";

import { recordDerivedEnvKeys } from "../../../env/derived-env";
import { argvPreviewMode, isHomeSiteCommand } from "../../../env/detect";
import { findProjectEnvironment } from "../../../env/project-environment";
import { sideSite } from "../../../env/site";
import { Platform } from "../../platforms";
import {
  ATLAS_BASE_PORT,
  devPidFileFor,
  LOCAL_BASE_PORT,
  readPidFilePort,
} from "../../web/pid";
import { runtimeEnvPlaceholder } from "./runtime-env-placeholders";

/**
 * `file:./data.db` / `file:data.db` -> absolute `file:///<root>/data.db`.
 * Absolute file URLs, Windows drive paths and non-file URLs return null.
 */
function anchorRelativeFileUrl(
  value: string | undefined,
  projectRoot: string,
): string | null {
  if (!value?.startsWith("file:") || value.startsWith("file:///")) {
    return null;
  }
  const path = value.replace(/^file:(\/\/)?/, "");
  if (path.length === 0 || isAbsolute(path) || /^[A-Za-z]:[\\/]/.test(path)) {
    return null;
  }
  return pathToFileURL(join(projectRoot, path)).href;
}

/** Points a side site at its own server. */
function applySideSite(root: string): void {
  const site = sideSite();
  if (site === undefined) {
    return;
  }
  if (isHomeSiteCommand) {
    // Next.js builds the one app folder of the project, the home site's.
    process.stderr.write(
      `A production build, server or release works for the site in .env only. Set VIBE_SITE=${site} there, or run "vibe dev --site=${site}" or "vibe image-push --site=${site}".\n`,
    );
    process.exit(1);
  }
  const isHermes = process.env["IS_PREVIEW_MODE"] === "true";
  const port =
    readPidFilePort(join(root, devPidFileFor(isHermes))) ??
    (isHermes ? LOCAL_BASE_PORT : ATLAS_BASE_PORT);
  process.env["NEXT_PUBLIC_APP_URL"] = `http://localhost:${String(port)}`;
  recordDerivedEnvKeys(process.env, ["NEXT_PUBLIC_APP_URL"]);
}

/** CLI-specific platforms (subset of Platform that applies to CLI environments) */
type CliPlatform = typeof Platform.CLI | typeof Platform.CLI_PACKAGE;

/** Result of environment loading */
export interface EnvironmentResult {
  /** Detected platform - always CLI or CLI_PACKAGE in CLI runtime */
  platform: CliPlatform;
  /** Path to .env file if found */
  envPath: string | null;
  /** Path to project root if found */
  projectRoot: string | null;
  /** Whether running from npm package */
  isPackage: boolean;
}

/** Global storage for environment result (set once at startup) */
let cachedEnvironmentResult: EnvironmentResult | null = null;

function detectIsPackage(): boolean {
  const mainScript = process.argv[1] || "";
  if (mainScript.includes("node_modules")) {
    return true;
  }
  if (existsSync(join(process.cwd(), "src"))) {
    return false;
  }
  if (mainScript.includes(".dist/bin/vibe-runtime")) {
    const root = join(dirname(mainScript), "../..");
    if (!existsSync(join(root, "src"))) {
      return true;
    }
  }
  return false;
}

/**
 * Load dotenv and stamp process.env with the startup-time values that domain
 * env singletons need to see when they evaluate. Domain env files (env.ts in
 * each feature) compute their own defaults from process.argv and write back to
 * process.env as a module-level side effect when first imported.
 */
export function loadEnvironment(): EnvironmentResult {
  if (cachedEnvironmentResult) {
    return cachedEnvironmentResult;
  }

  const isPackage = detectIsPackage();
  const located = findProjectEnvironment(process.cwd());
  const { envPath, projectRoot } = located;
  const examplePath = projectRoot ? join(projectRoot, ".env.example") : null;
  const configPath =
    envPath ?? (examplePath && existsSync(examplePath) ? examplePath : null);

  // Snapshot caller env before dotenv overwrites (MCP .mcp.json "env" block wins).
  const callerEnv = { ...process.env };

  if (configPath) {
    config({ path: configPath, quiet: true, override: true });
  }

  // Re-apply caller env — explicit process env wins over .env file.
  for (const key in callerEnv) {
    if (callerEnv[key] !== undefined && process.env[key] !== callerEnv[key]) {
      process.env[key] = callerEnv[key];
    }
  }

  // The instance named on the command line wins over an inherited value.
  const argvPreview = argvPreviewMode(process.argv);
  if (argvPreview !== undefined) {
    process.env["IS_PREVIEW_MODE"] = String(argvPreview);
    recordDerivedEnvKeys(process.env, ["IS_PREVIEW_MODE"]);
  }

  // A relative PGlite URL (`file:./data.db`, the .env.example default) belongs
  // to the project, not to whatever directory `vibe` was started from: anchor
  // it to the project root so every process opens the same database.
  if (projectRoot) {
    for (const key of ["DATABASE_URL", "HERMES_DATABASE_URL"]) {
      const anchored = anchorRelativeFileUrl(process.env[key], projectRoot);
      if (anchored) {
        process.env[key] = anchored;
      }
    }
  }

  if (projectRoot) {
    applySideSite(projectRoot);
  }

  // Stamp start time so domain env singletons see it in process.env when they evaluate.
  if (!process.env["VIBE_START_TIME"]) {
    process.env["VIBE_START_TIME"] = String(MODULE_LOAD_TIME);
  }

  // Docker prod build: bake placeholder sentinels into NEXT_PUBLIC_* so the
  // image works across instances. Runtime patches the bundle at container start.
  // Later modules re-write some NEXT_PUBLIC_* (env defaults, agent flags), so
  // the `next build` spawn re-applies this via withRuntimeEnvPlaceholders.
  if (process.env["VIBE_BUILD_PLACEHOLDER_ENV"] === "true") {
    for (const key of Object.keys(process.env)) {
      if (key.startsWith("NEXT_PUBLIC_")) {
        process.env[key] = runtimeEnvPlaceholder(key);
      }
    }
  }

  const platform = isPackage ? Platform.CLI_PACKAGE : Platform.CLI;
  cachedEnvironmentResult = { platform, envPath, projectRoot, isPackage };
  return cachedEnvironmentResult;
}

// Auto-load as module side effect — ensures dotenv is loaded before any domain
// env singleton evaluates (ES module imports are ordered by dependency graph).
loadEnvironment();
