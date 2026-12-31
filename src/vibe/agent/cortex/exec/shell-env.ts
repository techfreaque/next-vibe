/**
 * What a local shell sees of the environment of this server: where things are
 * and who is signed in, never the keys and passwords from `.env`. The shell
 * reads its own start files, so what the person set there is there too.
 */

import "server-only";

import { externalProcessEnv } from "next-vibe/env/derived-env";

import { buildNativeCliProcessEnv } from "../../ai-stream/providers/native-agent/cli-runners";

/** The desktop session and agents of the person this server runs as. */
const SESSION_KEYS = [
  "USER",
  "LOGNAME",
  "SHELL",
  "LC_ALL",
  "LC_CTYPE",
  "TZ",
  "XDG_RUNTIME_DIR",
  "DBUS_SESSION_BUS_ADDRESS",
  "SSH_AUTH_SOCK",
  "DISPLAY",
  "WAYLAND_DISPLAY",
] as const;

export function shellEnv(
  env: NodeJS.ProcessEnv = process.env,
): NodeJS.ProcessEnv {
  return externalProcessEnv({
    ...buildNativeCliProcessEnv(env),
    ...Object.fromEntries(SESSION_KEYS.map((key) => [key, env[key]])),
    // The mode of this server, not of the project a command works on.
    NODE_ENV: undefined,
    TERM: "xterm-256color",
    PS1: "$ ",
    PROMPT_COMMAND: "",
  });
}
