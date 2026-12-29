import "server-only";

import { spawnSync } from "node:child_process";

/**
 * Installs the collectors from the release archive on stdin. A node that
 * already has them is left alone.
 */
export const HOST_TOOLS_INSTALL = [
  "set -e",
  `dir=$(mktemp -d "\${TMPDIR:-/tmp}/ha-host-tools.XXXXXX")`,
  `trap 'find "$dir" -delete' EXIT`,
  `tar -xf - -C "$dir"`,
  `bash "$dir/ha/install.sh" check evidence >/dev/null 2>&1 || bash "$dir/ha/install.sh" install evidence`,
].join("\n");

/** The host installer and its collectors as committed in `revision`. */
export function readHostTools(
  repoRoot: string,
  revision: string,
): Buffer | null {
  const result = spawnSync(
    "bash",
    [
      "-c",
      // Use the system Git for release exports, as the image builder does.
      'command -p git archive --format=tar "$1" -- ha/install.sh ha/render-config.py ha/edge-lb',
      "release-host-tools",
      revision,
    ],
    { cwd: repoRoot, maxBuffer: 64 * 1024 * 1024 },
  );
  return result.status === 0 ? result.stdout : null;
}
