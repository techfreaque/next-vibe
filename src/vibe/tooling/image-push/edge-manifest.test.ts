import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import {
  EDGE_MANIFEST,
  edgeManifestSyncFile,
  readEdgeManifest,
  writeEdgeManifest,
} from "./edge-manifest";

describe("edge file list of a release", () => {
  let repo = "";

  const git = (...args: string[]): string => {
    const result = spawnSync(
      "git",
      ["-c", "user.name=Test", "-c", "user.email=test@example.com", ...args],
      { cwd: repo, encoding: "utf8" },
    );
    expect(result.status).toBe(0);
    return result.stdout.trim();
  };
  const commit = (files: Record<string, string>): string => {
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(repo, path)), { recursive: true });
      writeFileSync(join(repo, path), content);
    }
    git("add", "-A");
    git("commit", "-q", "--no-verify", "-m", "change");
    return git("rev-parse", "HEAD");
  };

  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), "edge-manifest-"));
    git("init", "-q");
  });
  afterEach(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it("names the release's version and every earlier one, never a later one", () => {
    const edge = "ha/edge-lb";
    commit({
      [`${edge}/routing/select.caddy`]: "one",
      [`${edge}/routing/cleartext-options.caddy`]: "stock",
      [`${edge}/caddy-http-only/cleartext-options.caddy`]: "patched",
      [`${edge}/host-evidence.py`]: "tool",
      [`${edge}/host-evidence-journal.py`]: "classifier",
      [`${edge}/test-routing.py`]: "test",
      [`${edge}/s1-site.caddy.tmpl`]: "site",
      [`${edge}/docker-compose.s2-edge.yml`]: "labels",
      "ha/failover/witness.py": "witness",
      "ha/failover/ha-failover.sh": "controller",
      "ha/failover/test-ha-mail.py": "test",
      "ha/edge-smoke/edge-smoke.mjs": "browser check",
      "scripts/ha-node-drain.sh": "drain",
      "ha/edge-dns/health/ha-dns-health.sh": "watcher",
      "ha/edge-dns/health/install-watcher.py": "installer",
    });
    const release = commit({ [`${edge}/routing/select.caddy`]: "two" });
    commit({ [`${edge}/routing/select.caddy`]: "three" });

    const manifest = readEdgeManifest(repo, release);
    expect(Object.keys(manifest?.files ?? {}).toSorted()).toEqual([
      "dns/ha-dns-health.sh",
      "lib/edge-smoke/edge-smoke.mjs",
      "lib/ha-node-drain.sh",
      "lib/host-evidence-journal.py",
      "lib/host-evidence.py",
      "lib/witness.py",
      "routing/cleartext-options.caddy",
      "routing/select.caddy",
      "sbin/ha-failover",
    ]);
    const blob = (path: string, revision: string): string =>
      git("rev-parse", `${revision}:${edge}/${path}`);
    expect(manifest?.files["routing/select.caddy"]).toEqual({
      blob: blob("routing/select.caddy", release),
      earlier: [blob("routing/select.caddy", `${release}~1`)],
    });
    expect(manifest?.files["routing/cleartext-options.caddy"]?.blob).toBe(
      blob("caddy-http-only/cleartext-options.caddy", release),
    );
    expect(manifest?.s1Site).toBe("site");
    expect(manifest?.s2Edge).toBe("labels");

    const target = join(repo, "export");
    expect(edgeManifestSyncFile(target)).toBeNull();
    expect(writeEdgeManifest(repo, release, target)).toBe(true);
    expect(readFileSync(join(target, EDGE_MANIFEST), "utf8")).toBe(
      JSON.stringify(manifest),
    );
    expect(edgeManifestSyncFile(target)).toEqual({
      from: EDGE_MANIFEST,
      to: `scripts/ha-edge-releases/${release}.json`,
    });
    expect(writeEdgeManifest(repo, "missing", target)).toBe(false);
  });
});
