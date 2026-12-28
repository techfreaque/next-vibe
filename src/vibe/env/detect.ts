/**
 * Server-mode detection — pure argv parsing, no side effects.
 * Imported by environment.ts (before dotenv) and env.ts (for defaults).
 */

import {
  BUILD_ALIAS,
  BUILD_SERVER_ALIAS,
} from "../platforms/web/build/constants";
import { DEV_ALIASES } from "../platforms/web/dev/constants";
import { REBUILD_ALIAS } from "../platforms/web/rebuild/constants";
import { START_ALIASES } from "../platforms/web/start/constants";

/** CLI-wide options whose value is an argument of its own. */
const VALUED_OPTIONS: ReadonlySet<string> = new Set([
  "-d",
  "--data",
  "-l",
  "--locale",
  "-o",
  "--output",
  "--platform",
  "--remote",
]);

/** The first argument that is neither an option nor the value of one. */
export function commandWord(args: readonly string[]): string | undefined {
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg !== undefined && VALUED_OPTIONS.has(arg)) {
      index++;
    } else if (arg !== undefined && !arg.startsWith("-")) {
      return arg;
    }
  }
  return undefined;
}

/** The CLI, and the Next.js servers and builds it starts. */
const COMMAND_ENTRY = /(?:^|[\\/])(?:vibe-runtime|vibe|next)(?:\.[cm]?[jt]s)?$/;

/**
 * The command a process was started with. A script has none: its arguments are
 * its own. Looking for the words anywhere once sent a test script called with
 * `b` to the Hermes database, as if it were `vibe b` (build).
 */
export function cliCommand(argv: readonly string[]): string | undefined {
  return COMMAND_ENTRY.test(argv[1] ?? "")
    ? commandWord(argv.slice(2))
    : undefined;
}

export function isDevCommandWord(command: string | undefined): boolean {
  return (
    DEV_ALIASES.some((alias) => alias === command) ||
    command === "vibe_platforms_web_dev_POST" ||
    command === "vibe/platforms/web/dev"
  );
}

const _argv =
  typeof process !== "undefined" && Array.isArray(process.argv)
    ? process.argv
    : [];
const _args = _argv.slice(2);
const _command = cliCommand(_argv);
const _hasLocalFlag = _args.includes("--preview") || _args.includes("--hermes");
const _isProduction = process.env["NODE_ENV"] === "production";
const _isDevCommand = isDevCommandWord(_command);
const _isStartCommand = [
  ...START_ALIASES,
  BUILD_ALIAS,
  BUILD_SERVER_ALIAS,
  REBUILD_ALIAS,
].some((alias) => alias === _command);
// Hermes tool commands use the Hermes database. The dev URL also names the
// local hub for commands that use realtime (for example reverse-ws routing).
// Direct HTTP CLI dispatch receives results from its peer instead.
const _isHermesDev = _hasLocalFlag && !_isStartCommand;
const _isMcpCommand = _command === "mcp";

/**
 * The instance an argv names explicitly, as an IS_PREVIEW_MODE value:
 * `--hermes`/`--preview` -> true (Hermes), a plain `dev` command -> false
 * (Atlas), anything else -> undefined (env and defaults decide). An explicit
 * argv choice must beat an inherited IS_PREVIEW_MODE: a parent vibe process
 * writes its own value into the env of everything it spawns, and
 * `vibe --hermes dev` under an Atlas-spawned shell once booted as Atlas and
 * killed the running Atlas dev (2026-12-07).
 */
export function argvPreviewMode(argv: readonly string[]): boolean | undefined {
  const args = argv.slice(2);
  if (args.includes("--preview") || args.includes("--hermes")) {
    return true;
  }
  const command = cliCommand(argv);
  if (isDevCommandWord(command)) {
    return false;
  }
  return undefined;
}

/**
 * Both env schemas must point a dev server's local hub at its explicit port.
 * One-shot Hermes commands retain the default for hub-based transports.
 */
export function localPreviewPort(): string {
  if (!_isHermesDev) {
    return process.env["PREVIEW_PORT"] ?? "3001";
  }
  if (_isDevCommand) {
    for (const [index, arg] of _args.entries()) {
      const explicit =
        arg === "--port" ? _args[index + 1] : arg.match(/^--port=(\d+)$/)?.[1];
      if (explicit && /^\d+$/.test(explicit)) {
        const port = Number(explicit);
        if (port > 0 && port <= 65535) {
          return String(port);
        }
      }
    }
  }
  return "3002";
}

export const isPreviewMode =
  _hasLocalFlag || (!_isProduction && _isStartCommand);

export const isDevCommand = _isDevCommand;
export const isHermesDev = _isHermesDev;
export const isMcpCommand = _isMcpCommand;
export const isStartCommand = _isStartCommand;
export const cliArgs = _args;
