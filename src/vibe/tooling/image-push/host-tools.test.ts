import { spawnSync } from "node:child_process";
import {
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
import { HOST_TOOLS_INSTALL, readHostTools } from "./host-tools";

const COLLECTOR = "usr/local/lib/tools/host-evidence.py";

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
  const install = (tools: Buffer | null): number | null => {
    expect(tools).not.toBeNull();
    const command = haScriptCommand(
      "s2",
      "export HA_DOMAIN=example.com",
      HOST_TOOLS_INSTALL,
    );
    return spawnSync("bash", ["-c", command], {
      input: tools ?? undefined,
      env: { ...process.env, STAGE_ROOT: host, TMPDIR: join(root, "tmp") },
    }).status;
  };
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
      "HA_NODE=s2\nHA_LIB_DIR=/usr/local/lib/tools\n",
    );
    writeFileSync(join(host, "usr/local/sbin/ha-mail"), "", { mode: 0o755 });
    cpSync("ha/edge-lb", join(repo, "ha/edge-lb"), { recursive: true });
    for (const file of ["install.sh", "render-config.py"]) {
      cpSync(`ha/${file}`, join(repo, "ha", file));
    }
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
  });

  it("changes nothing when the archive is cut off", () => {
    const tools = readHostTools(repo, "HEAD");
    expect(install(tools)).toBe(0);
    const before = collector();
    expect(install(tools?.subarray(0, 4096) ?? null)).not.toBe(0);
    expect(collector()).toBe(before);
    expect(readdirSync(join(root, "tmp"))).toEqual([]);
  });

  it("has nothing to install from an unknown revision", () => {
    expect(readHostTools(repo, "0".repeat(40))).toBeNull();
  });
});
