/**
 * The environment of the signed-in desktop, for programs that need its screen.
 *
 * An agent, a timer and a server started at boot do not inherit it, so the
 * user's service manager is asked: the desktop tells it on every sign-in.
 */

import "server-only";

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const DESKTOP_KEYS = new Set([
  "DISPLAY",
  "WAYLAND_DISPLAY",
  "XAUTHORITY",
  "XDG_CURRENT_DESKTOP",
  "XDG_SESSION_TYPE",
  "KDE_FULL_SESSION",
  "KDE_SESSION_VERSION",
]);

export function hasScreen(env: NodeJS.ProcessEnv): boolean {
  return Boolean(env["DISPLAY"] || env["WAYLAND_DISPLAY"]);
}

/** This process's environment, with the desktop added when one is signed in. */
export function desktopSessionEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  if (process.platform !== "linux") {
    return env;
  }
  const runtimeDir =
    env["XDG_RUNTIME_DIR"] ?? `/run/user/${process.getuid?.() ?? 1000}`;
  env["XDG_RUNTIME_DIR"] = runtimeDir;
  const bus = join(runtimeDir, "bus");
  if (!env["DBUS_SESSION_BUS_ADDRESS"] && existsSync(bus)) {
    env["DBUS_SESSION_BUS_ADDRESS"] = `unix:path=${bus}`;
  }
  if (hasScreen(env)) {
    return env;
  }
  const known = spawnSync("systemctl", ["--user", "show-environment"], {
    env,
    encoding: "utf8",
    timeout: 3000,
  });
  for (const line of known.status === 0 ? known.stdout.split("\n") : []) {
    const split = line.indexOf("=");
    const key = line.slice(0, split);
    if (DESKTOP_KEYS.has(key)) {
      env[key] = line.slice(split + 1);
    }
  }
  return env;
}
