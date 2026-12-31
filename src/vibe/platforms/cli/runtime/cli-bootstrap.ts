/**
 * Early CLI bootstrap.
 *
 * Imported as a side-effect import FIRST in every CLI entrypoint (`run-cli.ts`,
 * `vibe-runtime.ts`, `package-runtime.ts`) so `loadEnvironment()` and
 * `PROJECT_ROOT` isolation run BEFORE any module evaluates `coreEnv` or domain
 * env singletons. Side-effect imports stay pinned above named imports under
 * import sorting, preventing the order bug where `environment.ts` sorted below
 * modules that transitively import `coreEnv`.
 *
 * Deliberately kept out of `environment.ts` itself so non-CLI callers
 * (`setup-tests.ts`, `env-preload.ts`, e2e runners) are unaffected.
 */

import { resolve } from "node:path";

import { loadEnvironment } from "./environment";

const CLI_FLAGS_WITH_REQUIRED_VALUE = new Set([
  "-d",
  "--data",
  "-l",
  "--locale",
  "-o",
  "--output",
  "--platform",
  "--site",
]);

/**
 * True when the CLI was invoked with `mcp` as its subcommand (skipping leading
 * global options such as `-l en-US` or `--hermes`). MCP relies on an explicit
 * `PROJECT_ROOT` env var from `.mcp.json` to `chdir` into its workspace.
 */
export function isMcpCliInvocation(argv: readonly string[]): boolean {
  const args = argv.slice(2);
  let skipNext = false;
  for (const arg of args) {
    if (skipNext) {
      skipNext = false;
      continue;
    }
    if (CLI_FLAGS_WITH_REQUIRED_VALUE.has(arg)) {
      skipNext = true;
      continue;
    }
    if (arg === "--remote") {
      continue;
    }
    if (arg.startsWith("-")) {
      continue;
    }
    return arg === "mcp";
  }
  return false;
}

/**
 * Drops an inherited `PROJECT_ROOT` that points to a different checkout on
 * non-MCP CLI invocations so tools launched inside an external archive or
 * sibling checkout stay anchored on `cwd` instead of leaking back into a
 * parent repository.
 */
export function sanitizeCliProjectRoot(
  env: NodeJS.ProcessEnv,
  cwd: string,
  detectedProjectRoot: string | null,
  argv: readonly string[],
): boolean {
  if (isMcpCliInvocation(argv)) {
    return false;
  }
  const inherited = env["PROJECT_ROOT"];
  if (!inherited) {
    return false;
  }
  const activeRoot = resolve(detectedProjectRoot ?? cwd);
  if (resolve(inherited) !== activeRoot) {
    delete env["PROJECT_ROOT"];
    return true;
  }
  return false;
}

const bootstrappedEnv = loadEnvironment();
sanitizeCliProjectRoot(
  process.env,
  process.cwd(),
  bootstrappedEnv.projectRoot,
  process.argv,
);
