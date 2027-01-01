#!/usr/bin/env bun

/**
 * Vibe CLI Entry Point
 */

// Set process name for system monitor / ps (must happen before any async work)
import { writeFileSync } from "node:fs";

import { PREFERRED_DB_HOST_ENV } from "../../core/utils/process-shutdown";
import { CLI_BINARY_NAME } from "./types/cli-target";

const subcmd = process.argv[2] ?? "cli";
// `vibe dev` is the preferred PGlite host from its first database open (CLI
// authentication runs before the dev command), so the engine starts on its
// host thread at once instead of moving there after authentication.
if (process.argv.slice(2).find((arg) => !arg.startsWith("-")) === "dev") {
  process.env[PREFERRED_DB_HOST_ENV] = "1";
}
if (
  !process.env["VIBE_PG_APP_NAME"] &&
  !process.env["PGAPPNAME"] &&
  subcmd !== "start" &&
  subcmd !== "dev" &&
  !subcmd.startsWith("-")
) {
  process.env["VIBE_PG_APP_NAME"] = `${CLI_BINARY_NAME}-cli-${subcmd}`;
}

try {
  writeFileSync("/proc/self/comm", `${CLI_BINARY_NAME}-${subcmd}`.slice(0, 15));
} catch {
  // Non-Linux or permission denied - TODO: fix for all platforms
}

// Bootstrap CLI env & checkout isolation BEFORE plugin registration or any
// other module evaluates coreEnv.
import "./runtime/cli-bootstrap";
// Register Bun plugin for CLI widget overrides BEFORE any other imports.
import "./runtime/cli-widget-plugin";

import { redirectToSideGeneratedFiles } from "../../core/site/generated-files";
import { takeCpuShare } from "../../core/utils/cpu-share";
import { cpuShareOf } from "./runtime/cpu-share";
import { runCli } from "./runtime/run-cli";

redirectToSideGeneratedFiles();
const run = (): void => runCli({ name: CLI_BINARY_NAME });
const cpuShare = cpuShareOf(process.argv);
if (cpuShare) {
  void takeCpuShare(cpuShare).then(run);
} else {
  run();
}
