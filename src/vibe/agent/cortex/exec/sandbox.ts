/**
 * The shell of a turn that may not leave its project folder. The disk is there
 * to read, without the places that hold keys and logins. Only the folder can be
 * written, and nothing at all in a read-only run. There is no network.
 */

import "server-only";

import { existsSync, readdirSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

import { coreEnv } from "next-vibe/core/env";

import {
  BUBBLEWRAP,
  BUBBLEWRAP_ISOLATION,
  hasBubblewrap,
} from "../../ai-stream/providers/native-agent/bubblewrap";
import type { ProjectFolder } from "../../ai-stream/providers/native-agent/options/schema";
import {
  isPathWithinRoot,
  nativeWorkspaceRoot,
  sensitiveHomePaths,
} from "../../ai-stream/providers/native-agent/workspace";
import { agentEnv } from "../../env";
import { shellEnv } from "./shell-env";

/** Sockets of other programs and files other programs left there. */
const PRIVATE_DIRS = ["/run", "/tmp", "/var/tmp"];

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

/** The keys of this server, unless the project is the one they belong to. */
function serverKeyFiles(project: string): string[] {
  const root = realpathSync(coreEnv.PROJECT_ROOT ?? process.cwd());
  return isPathWithinRoot(root, project)
    ? []
    : readdirSync(root)
        .filter((name) => name.startsWith(".env") && name !== ".env.example")
        .map((name) => join(root, name));
}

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
  const git = join(path, ".git");
  const cache = join(homedir(), ".cache");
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
      ...[...PRIVATE_DIRS, cache].flatMap(hide),
      sandbox === "workspace-write" ? "--bind" : "--ro-bind",
      path,
      path,
      // A hook or setting written here would run outside at the next commit.
      ...(existsSync(git) ? ["--ro-bind", git, git] : []),
      // After the folder: it may lie around one of these.
      ...[
        ...sensitiveHomePaths(),
        resolve(nativeWorkspaceRoot(agentEnv.NATIVE_AGENT_WORKSPACE_ROOT)),
        ...serverKeyFiles(path),
      ]
        // Hidden with the cache already, unless the folder brought it back.
        .filter(
          (hidden) =>
            isPathWithinRoot(hidden, path) || !isPathWithinRoot(hidden, cache),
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
