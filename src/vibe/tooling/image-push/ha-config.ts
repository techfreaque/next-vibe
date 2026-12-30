import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";

import { releaseCodeRoot } from "../ops/deploy/release-code";
import { PINNED_TAGS, remotePinnedTags } from "./cleanup-selection";
import { shellQuote } from "./transfer";

export interface HaDeployConfig {
  s1: string;
  s2: string;
}

export function loadHaDeployConfig(
  root: string,
  options: {
    primaryScript: string;
    secondaryScript: string;
    secondaryTag?: string;
    candidateTag?: string;
    copyPrimaryEnv?: boolean;
    primaryEnvPath?: string;
  },
): { ok: true; config: HaDeployConfig } | { ok: false; error: string } {
  const { primaryScript, secondaryScript, secondaryTag, candidateTag } =
    options;
  if (options.copyPrimaryEnv && !options.primaryEnvPath) {
    return {
      ok: false,
      error:
        "Set SSH_SERVER_ENV_PATH to the primary application environment file",
    };
  }
  if (!secondaryTag || PINNED_TAGS.includes(secondaryTag)) {
    return {
      ok: false,
      error: "Set SSH_SERVER2_IMAGE_TAG to a dedicated secondary tag",
    };
  }
  if (
    candidateTag &&
    remotePinnedTags("s2", secondaryTag).includes(candidateTag)
  ) {
    return {
      ok: false,
      error: "Use a candidate tag distinct from the active and rollback tags",
    };
  }
  const config = { s1: "", s2: "" };
  for (const node of ["s1", "s2"] as const) {
    const script = node === "s1" ? primaryScript : secondaryScript;
    const directory = script ? dirname(script).replace(/\/scripts$/, "") : "";
    const result = spawnSync(
      "bash",
      [
        join(releaseCodeRoot(root), "scripts/image-push-ha-config.sh"),
        node,
        root,
        directory,
      ],
      {
        encoding: "utf8",
        env: {
          PATH: process.env.PATH,
          HOME: process.env.HOME,
          NODE_ENV: process.env.NODE_ENV,
        },
      },
    );
    if (result.status !== 0 || !result.stdout.trim()) {
      return {
        ok: false,
        error:
          result.error?.message ??
          (result.stderr.trim() || "Could not read HA config"),
      };
    }
    config[node] = result.stdout.trim();
  }
  return { ok: true, config };
}

/** Keep host-specific overrides, then apply the workstation identities to all
 * descendants. /dev/null prevents nested drain and canary scripts from
 * sourcing the old node file a second time and undoing the overlay. */
export function haScriptCommand(
  node: "s1" | "s2",
  settings: string | undefined,
  command: string,
): string {
  if (!settings) {
    return command;
  }
  const body = [
    "set -e",
    "if [ -f /etc/ha-failover/ha.env ]; then set -a; . /etc/ha-failover/ha.env; set +a; " +
      `[ "$HA_NODE" = ${node} ] || { echo "Wrong HA node (expected ${node})" >&2; exit 1; }; fi`,
    settings,
    "export HA_NODE_ENV=/dev/null",
    command,
  ].join("\n");
  return `bash -c ${shellQuote(body)}`;
}
