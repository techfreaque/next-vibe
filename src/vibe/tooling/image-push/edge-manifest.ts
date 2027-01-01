import "server-only";

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { z } from "zod";

/** Shipped to both HA boxes; host-evidence.py compares the host with it. */
export const EDGE_MANIFEST = "scripts/ha-edge-release.json";

const manifestRevision = z.object({
  commit: z.string().regex(/^[a-f0-9]{40}$/),
});

/** Stage the manifest without replacing the one for the currently serving app. */
export function edgeManifestSyncFile(
  dir: string,
): { from: string; to: string } | null {
  try {
    const data = manifestRevision.safeParse(
      JSON.parse(readFileSync(join(dir, EDGE_MANIFEST), "utf8")),
    );
    return data.success
      ? {
          from: EDGE_MANIFEST,
          to: `scripts/ha-edge-releases/${data.data.commit}.json`,
        }
      : null;
  } catch {
    return null;
  }
}

const EDGE = "ha/edge-lb";
const FAILOVER = "ha/failover";
const SMOKE = "ha/edge-smoke";
/** Files the installer copies unchanged, and where the host keeps them. */
const INSTALLED_FILES = new Map([
  [`${EDGE}/drill-db-path.sh`, "lib/drill-db-path.sh"],
  [`${EDGE}/edge-503-report.py`, "lib/edge-503-report.py"],
  [`${EDGE}/host-evidence.py`, "lib/host-evidence.py"],
  [`${EDGE}/install-routing.sh`, "lib/install-routing.sh"],
  [`${EDGE}/prewarm-s2.py`, "lib/prewarm-s2.py"],
  [`${EDGE}/readiness.cjs`, "lib/readiness.cjs"],
  [`${EDGE}/steal-shed.py`, "lib/steal-shed.py"],
  [`${EDGE}/switchover-gate.py`, "lib/switchover-gate.py"],
  [`${FAILOVER}/witness.py`, "lib/witness.py"],
  [`${FAILOVER}/ha-failover.sh`, "sbin/ha-failover"],
  [`${FAILOVER}/ha-mail.py`, "sbin/ha-mail"],
  [`${FAILOVER}/ha-peer-cmd.sh`, "sbin/ha-peer-cmd"],
  [`${SMOKE}/ha-edge-smoke.sh`, "sbin/ha-edge-smoke"],
  [`${SMOKE}/edge-smoke.mjs`, "lib/edge-smoke/edge-smoke.mjs"],
  [`${SMOKE}/edge-smoke-state.py`, "lib/edge-smoke/edge-smoke-state.py"],
  ["scripts/ha-node-drain.sh", "lib/ha-node-drain.sh"],
  ["scripts/ha-rollout-lock.sh", "lib/ha-rollout-lock.sh"],
]);
const DNS_HEALTH = "ha/edge-dns/health";
const DNS_WATCHER = `${DNS_HEALTH}/ha-dns-health.sh`;
/** Everything the manifest reads and the host installer needs. */
export const HOST_TOOL_PATHS = [
  EDGE,
  DNS_HEALTH,
  FAILOVER,
  SMOKE,
  "ha/scripts",
  "scripts/ha-node-drain.sh",
  "scripts/ha-rollout-lock.sh",
];
/** The patched edges carry this copy at the import path of the stock one. */
const PATCHED_OPTIONS = `${EDGE}/caddy-http-only/cleartext-options.caddy`;

interface EdgeFile {
  /** Git blob id of the file in the release. */
  blob: string;
  /** Earlier versions: a host file found here is behind, not hand-edited. */
  earlier: string[];
}

export interface EdgeManifest {
  commit: string;
  /** `routing/<name>` in the Caddy data folder, `lib/<name>` in HA_LIB_DIR,
   * `sbin/<name>` in /usr/local/sbin, `dns/<name>` in the DNS watcher's
   * container. */
  files: Record<string, EdgeFile>;
  s1Site: string;
  s2Edge: string;
}

function git(repoRoot: string, ...args: string[]): string | null {
  const result = spawnSync("git", args, {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return result.status === 0 ? result.stdout : null;
}

/** Where the host keeps a repository file, or null for files that stay here. */
function installedAs(path: string): string | null {
  const installed = INSTALLED_FILES.get(path);
  if (installed) {
    return installed;
  }
  const name = path.slice(path.lastIndexOf("/") + 1);
  if (path === PATCHED_OPTIONS) {
    return `routing/${name}`;
  }
  if (path === DNS_WATCHER) {
    return `dns/${name}`;
  }
  if (
    path === `${EDGE}/${name}` &&
    name.startsWith("host-evidence-") &&
    name.endsWith(".py")
  ) {
    return `lib/${name}`;
  }
  return path.startsWith(`${EDGE}/routing/`) &&
    name.endsWith(".caddy") &&
    name !== "cleartext-options.caddy"
    ? `routing/${name}`
    : null;
}

/**
 * The host-installed edge files of `revision`. A release replaces the app but
 * not these files: on 2026-12-28 six routing files had been behind on both
 * boxes for up to a day and nothing said so.
 */
export function readEdgeManifest(
  repoRoot: string,
  revision: string,
): EdgeManifest | null {
  const commit = git(repoRoot, "rev-parse", `${revision}^{commit}`)?.trim();
  if (!commit) {
    return null;
  }
  const tree = git(repoRoot, "ls-tree", "-r", commit, "--", ...HOST_TOOL_PATHS);
  const history = git(
    repoRoot,
    "log",
    "--format=",
    "--raw",
    "--no-abbrev",
    "--no-renames",
    commit,
    "--",
    ...HOST_TOOL_PATHS,
  );
  const s1Site = git(repoRoot, "show", `${commit}:${EDGE}/s1-site.caddy.tmpl`);
  const s2Edge = git(
    repoRoot,
    "show",
    `${commit}:${EDGE}/docker-compose.s2-edge.yml`,
  );
  if (tree === null || history === null || s1Site === null || s2Edge === null) {
    return null;
  }
  const files: Record<string, EdgeFile> = {};
  for (const line of tree.split("\n")) {
    const [, blob, path] = /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(line) ?? [];
    const target = path && installedAs(path);
    if (blob && target) {
      files[target] = { blob, earlier: [] };
    }
  }
  for (const line of history.split("\n")) {
    const [, blob, path] =
      /^:\d+ \d+ ([0-9a-f]+) [0-9a-f]+ \w+\t(.+)$/.exec(line) ?? [];
    const target = path && installedAs(path);
    const file = target ? files[target] : undefined;
    if (
      blob &&
      file &&
      blob !== file.blob &&
      !/^0+$/.test(blob) &&
      !file.earlier.includes(blob)
    ) {
      file.earlier.push(blob);
    }
  }
  return { commit, files, s1Site, s2Edge };
}

/** Writes the manifest of `revision` where syncHaFiles picks it up. */
export function writeEdgeManifest(
  repoRoot: string,
  revision: string,
  dir: string,
): boolean {
  const manifest = readEdgeManifest(repoRoot, revision);
  if (!manifest) {
    return false;
  }
  const path = join(dir, EDGE_MANIFEST);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(manifest));
  return true;
}
