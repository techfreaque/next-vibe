import "server-only";

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { z } from "zod";

import {
  EDGE_MANIFEST,
  HOST_TOOL_PATHS,
  writeEdgeManifest,
} from "./edge-manifest";

/** The release archive on stdin, in a folder that goes away with the shell. */
const UNPACK = [
  "set -e",
  `dir=$(mktemp -d "\${TMPDIR:-/tmp}/ha-host-tools.XXXXXX")`,
  `trap 'find "$dir" -delete' EXIT`,
  `tar -xf - -C "$dir"`,
];

/** The collector's own comparison, with the settings its timer runs with. */
const COMPARE =
  `env $(systemctl show -p Environment --value ha-host-evidence.service 2>/dev/null || true) ` +
  `python3 -I -B "$dir/ha/edge-lb/host-evidence.py" --release-difference "$dir/ha/ha-edge-release.json"`;

const installSet = (set: string): string =>
  `bash "$dir/ha/install.sh" check ${set} >/dev/null 2>&1 || bash "$dir/ha/install.sh" install ${set}`;

/** Prints how a node differs from the release and changes nothing. */
export const HOST_FILES_COMPARE = [...UNPACK, COMPARE].join("\n");

/**
 * Installs what runs beside the app from the release archive on stdin: the
 * failover controller and its mailer first, because the others send through
 * it. A set the node already has is left alone, and one that fails keeps its
 * previous files and does not hold back the next.
 */
export const HOST_TOOLS_INSTALL = [
  ...UNPACK,
  "failed=",
  ...["failover", "evidence", "edge-smoke", "rollout-recovery"].map(
    (set) => `{ ${installSet(set)}; } || failed="$failed ${set}"`,
  ),
  `[ -z "$failed" ] || { echo "Not installed:$failed" >&2; exit 1; }`,
].join("\n");

/**
 * Installs the routing, edge tools and DNS watcher of the release on a drained
 * node. The undrain that follows sends its canary through them before any
 * visitor. The watcher stops for a moment and keeps its previous script if the
 * new one does not run.
 */
export const HOST_EDGE_INSTALL = [
  ...UNPACK,
  installSet("edge"),
  `difference=$(${COMPARE})`,
  `case "$difference" in *routing/*) bash "$dir/ha/install.sh" routing "$HA_NODE" ;; esac`,
  `case "$difference" in *dns/*) bash "$dir/ha/install.sh" dns-watcher install ;; esac`,
].join("\n");

const differenceSchema = z.object({
  behindRelease: z.string().optional(),
  notInRelease: z.string().optional(),
  siteDiffers: z.string().optional(),
});

export function parseHostDifference(
  output: string,
): z.infer<typeof differenceSchema> | null {
  try {
    return differenceSchema.parse(JSON.parse(output));
  } catch {
    return null;
  }
}

/** The host installer, its files and their list as committed in `revision`. */
export function readHostTools(
  repoRoot: string,
  revision: string,
): Buffer | null {
  const dir = mkdtempSync(join(tmpdir(), "host-tools-"));
  try {
    if (!writeEdgeManifest(repoRoot, revision, dir)) {
      return null;
    }
    const result = spawnSync(
      "bash",
      [
        "-c",
        // Use the system Git for release exports, as the image builder does.
        'revision=$1 list=$2; shift 2; command -p git archive --format=tar --prefix=ha/ --add-file="$list" --prefix= "$revision" -- ha/install.sh ha/render-config.py "$@"',
        "release-host-tools",
        revision,
        join(dir, EDGE_MANIFEST),
        ...HOST_TOOL_PATHS,
      ],
      { cwd: repoRoot, maxBuffer: 64 * 1024 * 1024 },
    );
    return result.status === 0 ? result.stdout : null;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
