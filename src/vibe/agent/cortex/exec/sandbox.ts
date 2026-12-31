/**
 * The shell of a turn that may not leave its project folder. It sees
 * the folder, the system and the tools, and nothing else of the disk. Only the
 * folder can be written, and nothing at all in a read-only run. There is no
 * network.
 */

import "server-only";

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readlinkSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import {
  BUBBLEWRAP,
  BUBBLEWRAP_ISOLATION,
  hasBubblewrap,
} from "../../ai-stream/providers/native-agent/bubblewrap";
import { secretPaths } from "../../ai-stream/providers/native-agent/closed-places";
import type { ProjectFolder } from "../../ai-stream/providers/native-agent/options/schema";
import {
  isPathWithinRoot,
  nativeWorkspaceRoot,
} from "../../ai-stream/providers/native-agent/paths";
import { agentEnv } from "../../env";
import { gitFolder, SYSTEM_PATHS, toolPaths } from "../_shared/project-folder";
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

/** Empty folders of its own, gone with the shell. */
const SCRATCH = [
  homedir(),
  join(homedir(), ".cache"),
  // Here vibe keeps a key of its own; it makes a new one for the run.
  join(homedir(), ".vibe"),
  "/run",
  "/tmp",
  "/var/tmp",
];

/** Links such as `/lib64` stay links: programs name both sides. */
function show(path: string): string[] {
  if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) {
    return ["--symlink", readlinkSync(path), path];
  }
  return ["--ro-bind-try", path, path];
}

/** An empty file. A device in its place could not be opened: tools stop there. */
function emptyFile(): string {
  const root = nativeWorkspaceRoot(agentEnv.NATIVE_AGENT_WORKSPACE_ROOT);
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const path = join(root, "empty");
  writeFileSync(path, "", { mode: 0o600 });
  return path;
}

/** An empty folder or file in its place. */
function hide(path: string): string[] {
  const target = realpathSync(path);
  return statSync(target).isDirectory()
    ? ["--tmpfs", target]
    : ["--ro-bind", emptyFile(), target];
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
  const env = shellEnv();
  for (const key of LEFT_OUT) {
    delete env[key];
  }
  return {
    command: BUBBLEWRAP,
    args: [
      ...BUBBLEWRAP_ISOLATION,
      ...SYSTEM_PATHS.flatMap(show),
      "--dev",
      "/dev",
      "--proc",
      "/proc",
      ...SCRATCH.flatMap((dir) => ["--tmpfs", dir]),
      ...toolPaths().flatMap((tool) => ["--ro-bind-try", tool, tool]),
      sandbox === "workspace-write" ? "--bind" : "--ro-bind",
      path,
      path,
      ...(existsSync(git) ? ["--ro-bind", git, git] : []),
      // After the folder, which may lie around one of these. The rest of them
      // is not there anyway.
      ...secretPaths()
        .filter(
          (secret) =>
            existsSync(secret) && isPathWithinRoot(realpathSync(secret), path),
        )
        .flatMap(hide),
      // A file made beside the project would vanish: better it fails.
      ...["/", homedir()].flatMap((dir) => ["--remount-ro", dir]),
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
