import { spawnSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import { haScriptCommand } from "./ha-config";
import {
  HOST_EDGE_INSTALL,
  HOST_FILES_COMPARE,
  HOST_TOOLS_INSTALL,
  parseHostDifference,
  readHostTools,
} from "./host-tools";

const COLLECTOR = "usr/local/lib/tools/host-evidence.py";
const MAILER = "usr/local/sbin/ha-mail";
const WATCHER = "ha/edge-dns/health/ha-dns-health.sh";

describe("host tools of a release", () => {
  let root = "";
  let repo = "";
  let host = "";

  const git = (...args: string[]): string => {
    const result = spawnSync(
      "git",
      ["-c", "user.name=Test", "-c", "user.email=test@example.com", ...args],
      { cwd: repo, encoding: "utf8" },
    );
    expect(result.status).toBe(0);
    return result.stdout.trim();
  };
  const run = (
    tools: Buffer | null,
    script: string,
  ): { status: number | null; stdout: string } => {
    expect(tools).not.toBeNull();
    const command = haScriptCommand(
      "s2",
      [
        "export HA_NODE=s2 HA_DOMAIN=example.com HA_APP_CONTAINER=app",
        "export HA_PEER_PUBLIC=203.0.113.1 HA_PEER_WG=192.0.2.1",
        `export HA_LIB_DIR=${join(host, "usr/local/lib/tools")}`,
        `export HA_SBIN_DIR=${join(host, "usr/local/sbin")}`,
        `export HA_ROUTING_INSTALL_LOCK=${join(root, "routing.lock")}`,
      ].join("\n"),
      script,
    );
    const result = spawnSync("bash", ["-c", command], {
      input: tools ?? undefined,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${join(root, "bin")}:${process.env.PATH}`,
        STAGE_ROOT: host,
        TMPDIR: join(root, "tmp"),
      },
    });
    return { status: result.status, stdout: result.stdout };
  };
  const install = (tools: Buffer | null): number | null =>
    run(tools, HOST_TOOLS_INSTALL).status;
  const difference = (
    revision: string,
  ): ReturnType<typeof parseHostDifference> =>
    parseHostDifference(
      run(readHostTools(repo, revision), HOST_FILES_COMPARE).stdout,
    );
  const collector = (): string => readFileSync(join(host, COLLECTOR), "utf8");

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "host-tools-"));
    repo = join(root, "repo");
    host = join(root, "host");
    mkdirSync(join(root, "tmp"));
    for (const dir of ["etc/ha-failover", "usr/local/sbin"]) {
      mkdirSync(join(host, dir), { recursive: true });
    }
    writeFileSync(
      join(host, "etc/ha-failover/ha.env"),
      "HA_NODE=s2\nHA_LIB_DIR=/usr/local/lib/tools\nHA_APP_CONTAINER=app\nHA_SELF_PUBLIC=203.0.113.2\nHA_SELF_WG=192.0.2.2\n",
    );
    writeFileSync(
      join(host, "etc/ha-failover/secrets.env"),
      "HA_MAIL_TO=ops@example.com\n",
    );
    cpSync("ha/edge-lb", join(repo, "ha/edge-lb"), { recursive: true });
    for (const path of [
      "ha/install.sh",
      "ha/render-config.py",
      "ha/edge-smoke",
      "ha/scripts",
      "ha/failover/ha-failover.sh",
      "ha/failover/ha-failover-watch.service",
      "ha/failover/ha-mail.py",
      "ha/failover/ha-peer-cmd.sh",
      "ha/failover/witness.py",
      "scripts/ha-node-drain.sh",
      "scripts/ha-rollout-lock.sh",
    ]) {
      cpSync(path, join(repo, path), { recursive: true });
    }
    // Stands in for the watcher's installer, which needs its container.
    mkdirSync(join(repo, "ha/edge-dns/health"), { recursive: true });
    writeFileSync(join(repo, WATCHER), "one");
    writeFileSync(join(root, "watcher"), "one");
    writeFileSync(
      join(repo, "ha/edge-dns/health/install-watcher.py"),
      `import shutil, sys\nshutil.copy(sys.argv[2], "${root}/watcher")\nopen("${root}/watcher-installs", "a").write("1")\n`,
    );
    // Stands in for the node's edge: its snippets are files, reloads pass.
    mkdirSync(join(root, "bin"));
    mkdirSync(join(root, "data/ha-routing"), { recursive: true });
    const docker = join(root, "bin/docker");
    writeFileSync(
      docker,
      `#!/bin/bash
echo "$*" >> "${root}/calls"
case "$1" in
  compose) echo '{"services":{"unbottled-edge":{"labels":{}}}}'; exit ;;
  inspect) echo '{}'; exit ;;
esac
shift; [ "$1" = -i ] && shift; shift
case "$1" in
  tar) tar "$2" - -C "${root}$5" . ;;
  sh) bash -c "$3" sh "${root}$5" ;;
  cat) cat "${root}/watcher" ;;
esac
`,
    );
    chmodSync(docker, 0o755);
    git("init", "-q");
    git("add", "-A");
    git("commit", "-q", "--no-verify", "-m", "old");
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("moves a node to the release and back, and leaves no files behind", () => {
    const old = git("rev-parse", "HEAD");
    const before = readFileSync("ha/edge-lb/host-evidence.py", "utf8");
    const after = `${before}# newer\n`;
    writeFileSync(join(repo, "ha/edge-lb/host-evidence.py"), after);
    git("commit", "-qam", "new", "--no-verify");

    expect(install(readHostTools(repo, "HEAD"))).toBe(0);
    expect(collector()).toBe(after);
    expect(install(readHostTools(repo, "HEAD"))).toBe(0);
    expect(install(readHostTools(repo, old))).toBe(0);
    expect(collector()).toBe(before);
    expect(readdirSync(join(root, "tmp"))).toEqual([]);
  }, 60_000);

  it("names what a node lacks, installs it and names it no more", () => {
    const old = git("rev-parse", "HEAD");
    const snippet = "ha/edge-lb/routing/select.caddy";
    const readiness = "ha/edge-lb/readiness.cjs";
    for (const file of [snippet, readiness]) {
      writeFileSync(
        join(repo, file),
        `${readFileSync(file, "utf8")}\n${file === snippet ? "# newer" : "// newer"}\n`,
      );
    }
    git("commit", "-qam", "new", "--no-verify");

    // The collectors come last, but routing reads the edge back with them.
    expect(install(readHostTools(repo, old))).toBe(0);
    writeFileSync(join(host, COLLECTOR), 'print("matches")\n');
    expect(run(readHostTools(repo, old), HOST_EDGE_INSTALL).status).toBe(0);
    expect(difference("HEAD")?.behindRelease).toBe(
      "lib/readiness.cjs, routing/select.caddy",
    );

    const edge = (revision: string): number | null =>
      run(readHostTools(repo, revision), HOST_EDGE_INSTALL).status;
    expect(edge("HEAD")).toBe(0);
    expect(difference("HEAD")?.behindRelease).toBeUndefined();
    expect(
      readFileSync(join(root, "data/ha-routing/select.caddy"), "utf8"),
    ).toEndWith("# newer\n");

    // An unchanged edge is not reloaded.
    const reloads = (): number =>
      readFileSync(join(root, "calls"), "utf8").split("caddy reload").length;
    const before = reloads();
    expect(edge("HEAD")).toBe(0);
    expect(reloads()).toBe(before);

    expect(difference(old)?.notInRelease).toContain("routing/select.caddy");
    expect(edge(old)).toBe(0);
    expect(difference(old)?.notInRelease).not.toContain("routing/");
    expect(readdirSync(join(root, "tmp"))).toEqual([]);
  }, 60_000);

  it("brings the DNS watcher of the release once, and the older one on a rollback", () => {
    const old = git("rev-parse", "HEAD");
    writeFileSync(join(repo, WATCHER), "two");
    git("commit", "-qam", "new", "--no-verify");
    const watcher = (file = "watcher"): string =>
      readFileSync(join(root, file), "utf8");

    const edge = (revision: string): number | null =>
      run(readHostTools(repo, revision), HOST_EDGE_INSTALL).status;

    expect(install(readHostTools(repo, old))).toBe(0);
    writeFileSync(join(host, COLLECTOR), 'print("matches")\n');
    expect(difference("HEAD")?.behindRelease).toContain("dns/ha-dns-health.sh");
    expect(edge("HEAD")).toBe(0);
    expect(edge("HEAD")).toBe(0);
    expect(watcher()).toBe("two");
    expect(watcher("watcher-installs")).toBe("1");
    expect(difference("HEAD")?.behindRelease ?? "").not.toContain("dns/");
    expect(edge(old)).toBe(0);
    expect(watcher()).toBe("one");
  }, 60_000);

  it("brings the failover, browser check and recovery files, and names them before", () => {
    const old = git("rev-parse", "HEAD");
    const changed = {
      "ha/failover/ha-mail.py": "sbin/ha-mail",
      "ha/edge-smoke/edge-smoke-state.py": "lib/edge-smoke/edge-smoke-state.py",
      "scripts/ha-node-drain.sh": "lib/ha-node-drain.sh",
    };
    for (const file of Object.keys(changed)) {
      writeFileSync(
        join(repo, file),
        `${readFileSync(file, "utf8")}\n# newer\n`,
      );
    }
    git("commit", "-qam", "new", "--no-verify");

    expect(install(readHostTools(repo, old))).toBe(0);
    writeFileSync(join(host, COLLECTOR), 'print("matches")\n');
    expect(run(readHostTools(repo, old), HOST_EDGE_INSTALL).status).toBe(0);
    expect(difference("HEAD")?.behindRelease?.split(", ").toSorted()).toEqual(
      Object.values(changed).toSorted(),
    );
    expect(install(readHostTools(repo, "HEAD"))).toBe(0);
    expect(difference("HEAD")?.behindRelease).toBeUndefined();
    expect(install(readHostTools(repo, old))).toBe(0);
    expect(difference(old)?.notInRelease).toBeUndefined();
  }, 60_000);

  it("installs the other sets when one does not parse, and says so", () => {
    const old = git("rev-parse", "HEAD");
    expect(install(readHostTools(repo, old))).toBe(0);
    const mailer = readFileSync(join(host, MAILER), "utf8");
    writeFileSync(join(repo, "ha/failover/ha-mail.py"), "newer\n");
    writeFileSync(join(repo, "ha/failover/ha-failover.sh"), "if\n");
    writeFileSync(join(repo, "ha/edge-lb/host-evidence.py"), "newer\n");
    git("commit", "-qam", "new", "--no-verify");

    expect(install(readHostTools(repo, "HEAD"))).not.toBe(0);
    expect(readFileSync(join(host, MAILER), "utf8")).toBe(mailer);
    expect(collector()).toBe("newer\n");
  }, 60_000);

  it("changes nothing when the archive is cut off", () => {
    const tools = readHostTools(repo, "HEAD");
    expect(install(tools)).toBe(0);
    const before = collector();
    expect(install(tools?.subarray(0, 4096) ?? null)).not.toBe(0);
    expect(collector()).toBe(before);
    expect(readdirSync(join(root, "tmp"))).toEqual([]);
  }, 60_000);

  it("has nothing to install from an unknown revision", () => {
    expect(readHostTools(repo, "0".repeat(40))).toBeNull();
  });
});
