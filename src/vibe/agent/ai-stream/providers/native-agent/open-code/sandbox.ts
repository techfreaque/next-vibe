import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join } from "node:path";

import { z } from "zod";

import type { VerifiedOpenCodeModel } from "./catalog";

export const OPENCODE_SANDBOX_CWD = "/workspace";
const profile = "/profile";
const authSchema = z.object({
  "opencode-go": z.object({ type: z.literal("api"), key: z.string().min(1) }),
});

function readSubscriptionAuth(): string | undefined {
  const xdg = process.env["XDG_DATA_HOME"];
  const data = xdg && isAbsolute(xdg) ? xdg : join(homedir(), ".local/share");
  try {
    const fd = openSync(
      join(data, "opencode/auth.json"),
      constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
    );
    try {
      const file = fstatSync(fd);
      if (
        !file.isFile() ||
        file.uid !== process.getuid?.() ||
        (file.mode & 0o077) !== 0 ||
        file.size > 64 * 1024
      ) {
        return undefined;
      }
      const auth = authSchema.safeParse(JSON.parse(readFileSync(fd, "utf8")));
      return auth.success ? auth.data["opencode-go"].key : undefined;
    } finally {
      closeSync(fd);
    }
  } catch {
    return undefined;
  }
}

export function openCodeSandboxArgs(params: {
  binary: string;
  profileDir: string;
  network: "offline" | "subscription";
  command: readonly string[];
}): string[] {
  return [
    "--unshare-all",
    ...(params.network === "subscription" ? ["--share-net"] : []),
    "--new-session",
    "--die-with-parent",
    "--cap-drop",
    "ALL",
    "--ro-bind",
    "/usr/lib",
    "/usr/lib",
    "--ro-bind-try",
    "/usr/lib64",
    "/usr/lib64",
    "--symlink",
    "usr/lib",
    "/lib",
    "--symlink",
    "usr/lib64",
    "/lib64",
    "--ro-bind-try",
    "/etc/ssl/certs",
    "/etc/ssl/certs",
    "--ro-bind-try",
    "/etc/pki/tls/certs",
    "/etc/pki/tls/certs",
    "--ro-bind-try",
    "/etc/resolv.conf",
    "/etc/resolv.conf",
    "--dev",
    "/dev",
    "--proc",
    "/proc",
    "--tmpfs",
    "/tmp",
    "--dir",
    OPENCODE_SANDBOX_CWD,
    "--bind",
    params.profileDir,
    profile,
    "--ro-bind",
    join(params.profileDir, "config"),
    `${profile}/config`,
    "--ro-bind",
    params.binary,
    "/runtime/opencode",
    "--remount-ro",
    "/",
    "--setenv",
    "HOME",
    `${profile}/home`,
    "--setenv",
    "PATH",
    "/no-programs",
    "--setenv",
    "TMPDIR",
    "/tmp",
    "--setenv",
    "XDG_CONFIG_HOME",
    `${profile}/config`,
    "--setenv",
    "XDG_DATA_HOME",
    `${profile}/data`,
    "--setenv",
    "XDG_CACHE_HOME",
    `${profile}/cache`,
    "--setenv",
    "XDG_STATE_HOME",
    `${profile}/state`,
    "--setenv",
    "OPENCODE_DISABLE_DEFAULT_PLUGINS",
    "1",
    "--setenv",
    "OPENCODE_DISABLE_AUTOUPDATE",
    "1",
    "--setenv",
    "OPENCODE_DISABLE_LSP_DOWNLOAD",
    "1",
    "--setenv",
    "OPENCODE_DISABLE_AUTOCOMPACT",
    "1",
    "--setenv",
    "BUN_CONFIG_REGISTRY",
    "http://127.0.0.1:0",
    "--chdir",
    OPENCODE_SANDBOX_CWD,
    "--",
    "/runtime/opencode",
    ...params.command,
  ];
}

export function openCodeConfig(model: string, system: string): string {
  const agent = {
    prompt: system,
    tools: { "*": false },
    permission: { edit: "deny", bash: "deny", webfetch: "deny" },
    maxSteps: 1,
  };
  // OpenCode expands env/file templates before parsing the config JSON.
  return JSON.stringify({
    $schema: "https://opencode.ai/config.json",
    share: "disabled",
    autoshare: false,
    autoupdate: false,
    enabled_providers: [model.split("/")[0]],
    model,
    small_model: model,
    agent: { build: agent, plan: agent },
    instructions: [],
    mcp: {},
    plugin: [],
    formatter: false,
    lsp: false,
  }).replace(/\{(?=(?:env|file):)/g, "\\u007b");
}

export function launchOpenCodeSandbox(params: {
  model: VerifiedOpenCodeModel;
  runDir: string;
  system: string;
}): ChildProcessWithoutNullStreams | null {
  if (process.platform !== "linux") {
    return null;
  }
  const auth = readSubscriptionAuth();
  if (!auth) {
    return null;
  }
  try {
    const binary = "/usr/bin/opencode";
    const sandbox = "/usr/bin/bwrap";
    if (!lstatSync(sandbox, { throwIfNoEntry: false })?.isFile()) {
      return null;
    }
    const root = mkdtempSync(join(params.runDir, "opencode-"));
    const config = join(root, "config/opencode");
    mkdirSync(config, { recursive: true, mode: 0o700 });
    writeFileSync(
      join(config, "opencode.json"),
      openCodeConfig(params.model.id, params.system),
      {
        mode: 0o600,
      },
    );
    writeFileSync(join(config, "package.json"), "{}", { mode: 0o600 });
    writeFileSync(join(config, ".gitignore"), "*\n", { mode: 0o600 });
    return spawn(
      sandbox,
      openCodeSandboxArgs({
        binary,
        profileDir: root,
        network: "subscription",
        command: ["acp", "--cwd", OPENCODE_SANDBOX_CWD, "--log-level", "ERROR"],
      }),
      {
        cwd: root,
        env: { NODE_ENV: "production", OPENCODE_API_KEY: auth },
        stdio: "pipe",
      },
    );
  } catch {
    return null;
  }
}
