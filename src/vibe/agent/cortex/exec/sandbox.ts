/**
 * The shell of a turn that may not leave its project folder. The disk is there
 * to read, without the places that hold keys and logins. Only the folder can be
 * written, and nothing at all in a read-only run. There is no network.
 */

import "server-only";

import { existsSync, realpathSync, statSync } from "node:fs";

import {
  BUBBLEWRAP,
  BUBBLEWRAP_ISOLATION,
  hasBubblewrap,
} from "../../ai-stream/providers/native-agent/bubblewrap";
import type { ProjectFolder } from "../../ai-stream/providers/native-agent/options/schema";
import { isPathWithinRoot } from "../../ai-stream/providers/native-agent/workspace";
import { gitFolder, privateDirs, secretPaths } from "../_shared/project-folder";
import { shellEnv } from "./shell-env";

/** Variables that lead to the person's session or to folders hidden here. */
const LEFT_OUT = [
  "CODEX_HOME",
  "DBUS_SESSION_BUS_ADDRESS",
  "DISPLAY",
  "SSH_AUTH_SOCK",
  "TEMP",
  "TMP",
  "WAYLAND_DISPLAY",
  "XDG_CACHE_HOME",
  "XDG_CONFIG_HOME",
  "XDG_DATA_HOME",
  "XDG_RUNTIME_DIR",
];

/** An empty folder or file in its place. */
function hide(path: string): string[] {
  const target = existsSync(path) ? realpathSync(path) : null;
  if (target === null) {
    return [];
  }
  return statSync(target).isDirectory()
    ? ["--tmpfs", target]
    : ["--ro-bind", "/dev/null", target];
}

/** Null: this computer has no sandbox, so nothing may run. */
export function sandboxedShell(
  folder: ProjectFolder,
  shell: readonly string[],
): { command: string; args: string[]; env: NodeJS.ProcessEnv } | null {
  if (!hasBubblewrap()) {
    return null;
  }
  const { path, sandbox } = folder;
  const git = gitFolder(folder);
  const hidden = privateDirs();
  const env = shellEnv();
  for (const key of LEFT_OUT) {
    delete env[key];
  }
  return {
    command: BUBBLEWRAP,
    args: [
      ...BUBBLEWRAP_ISOLATION,
      "--ro-bind",
      "/",
      "/",
      "--dev",
      "/dev",
      "--proc",
      "/proc",
      ...hidden.flatMap(hide),
      sandbox === "workspace-write" ? "--bind" : "--ro-bind",
      path,
      path,
      ...(existsSync(git) ? ["--ro-bind", git, git] : []),
      // After the folder: it may lie around one of these. The rest is hidden
      // already, unless the folder brought it back.
      ...secretPaths(folder)
        .filter(
          (secret) =>
            isPathWithinRoot(secret, path) ||
            !hidden.some((dir) => isPathWithinRoot(secret, dir)),
        )
        .flatMap(hide),
      "--chdir",
      path,
      "--",
      ...shell,
    ],
    env: {
      ...env,
      SHELL: "/bin/bash",
      TMPDIR: "/tmp",
      HISTFILE: "/dev/null",
      npm_config_cache: "/tmp/npm",
    },
  };
}
