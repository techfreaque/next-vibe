import { spawnSync } from "node:child_process";
import {
  appendFileSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import { haScriptCommand, loadHaDeployConfig } from "./ha-config";
import { shellQuote } from "./transfer";

const repo = resolve(import.meta.dir, "../../../..");
const shared = "ha/ha.local.env";
const nodeFile = (node: string): string => `ha/failover/ha.env.${node}.local`;
const options = {
  primaryScript: "",
  secondaryScript: "",
  secondaryTag: "candidate-lane",
};
let root: string;

function load(): ReturnType<typeof loadHaDeployConfig> {
  return loadHaDeployConfig(root, options);
}

describe("workstation HA deployment config", () => {
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "image-push-ha-"));
    mkdirSync(join(root, "ha/failover"), { recursive: true });
    symlinkSync(join(repo, "scripts"), join(root, "scripts"));
    copyFileSync(join(repo, shared + ".example"), join(root, shared));
    for (const node of ["s1", "s2"]) {
      copyFileSync(
        join(repo, `ha/failover/ha.env.${node}.example`),
        join(root, nodeFile(node)),
      );
    }
  });

  afterEach(() => {
    spawnSync("find", [root, "-depth", "-delete"]);
  });

  it("exports only deploy values and preserves shell quoting through a nested script", () => {
    const cookie = "/private/ops team's/$(false)";
    appendFileSync(
      join(root, shared),
      "\nHA_S2_APP=fixture-app\nHA_S2_PROJECT=fixture-project\nHA_S1_WG=fixture-uplink\n",
    );
    for (const node of ["s1", "s2"]) {
      appendFileSync(join(root, nodeFile(node)), "\nHA_S1_WG=fixture-uplink\n");
    }
    appendFileSync(
      join(root, nodeFile("s2")),
      "\nHA_APP_CONTAINER=fixture-app\nHA_COMPOSE_PROJECT=fixture-project\n",
    );
    appendFileSync(
      join(root, nodeFile("s2")),
      `\nHA_PROBE_COOKIE_FILE=${shellQuote(cookie)}\nHA_MAIL_ALLOWED_TO=private-sentinel\n`,
    );
    const result = load();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.s1).not.toEqual(result.config.s2);
    expect(result.config.s2).not.toContain("private-sentinel");
    const nested =
      '. "$HA_NODE_ENV"; printf "%s\\n" "$HA_NODE" "$HA_PROBE_COOKIE_FILE" "$APP_CONTAINER_NAME" "$HA_COMPOSE_PROJECT" "$HA_S1_WG"';
    const run = spawnSync(
      "sh",
      [
        "-c",
        haScriptCommand(
          "s2",
          result.config.s2,
          `bash -c ${shellQuote(nested)}`,
        ),
      ],
      { encoding: "utf8" },
    );
    expect(run.status).toBe(0);
    expect(run.stdout.split("\n")).toEqual([
      "s2",
      cookie,
      "fixture-app",
      "fixture-project",
      "fixture-uplink",
      "",
    ]);
  });

  it.each([shared, nodeFile("s1"), nodeFile("s2")])(
    "refuses a missing %s",
    (path) => {
      renameSync(join(root, path), join(root, path + ".absent"));
      const result = load();
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toContain(path);
    },
  );

  it("names the missing or inconsistent identity before returning a command", () => {
    const secondary = join(root, nodeFile("s2"));
    appendFileSync(secondary, "\nHA_APP_CONTAINER=\n");
    expect(load()).toEqual({
      ok: false,
      error: secondary + ": missing HA_APP_CONTAINER",
    });
    appendFileSync(secondary, "HA_APP_CONTAINER=wrong-fixture-app\n");
    expect(load()).toEqual({
      ok: false,
      error: secondary + ": HA_APP_CONTAINER disagrees with HA_S2_APP",
    });
  });

  it("refuses swapped nodes, a mismatched project path and a reserved tag", () => {
    expect(
      loadHaDeployConfig(root, {
        ...options,
        primaryScript: "/wrong/scripts/deploy.sh",
      }).ok,
    ).toBe(false);
    expect(
      loadHaDeployConfig(root, { ...options, secondaryTag: undefined }).ok,
    ).toBe(false);
    expect(
      loadHaDeployConfig(root, { ...options, secondaryTag: "latest" }).ok,
    ).toBe(false);
    for (const candidateTag of [
      "latest",
      "rollback",
      "candidate-lane",
      "candidate-lane-rollback",
    ]) {
      expect(loadHaDeployConfig(root, { ...options, candidateTag }).ok).toBe(
        false,
      );
    }
    expect(
      loadHaDeployConfig(root, { ...options, copyPrimaryEnv: true }).ok,
    ).toBe(false);
    appendFileSync(join(root, nodeFile("s1")), "\nHA_NODE=s2\n");
    expect(load().ok).toBe(false);
  });

  it("checks only the configured replica in external database mode", () => {
    const log = join(root, "docker.calls");
    writeFileSync(
      join(root, "docker"),
      `#!/bin/sh
echo "$*" >> "$CALLS"
case "$1:$2:$*" in
  inspect:*:*State.Running*) echo true ;;
  inspect:*:*) echo fixture-image ;;
  image:inspect:*) echo PGDATA=/data ;;
  exec:fixture-replica:*) exit 0 ;;
  *) exit 1 ;;
esac
`,
      { mode: 0o700 },
    );
    const run = spawnSync(
      "bash",
      [join(repo, "scripts/pg-image-guard.sh"), "--external"],
      {
        env: {
          PATH: `${root}:${process.env.PATH}`,
          NODE_ENV: "test",
          CALLS: log,
          PG_CONTAINER_NAME: "other-db",
          HA_LOCAL_PG: "fixture-replica",
        },
      },
    );
    expect(run.status).toBe(0);
    const calls = readFileSync(log, "utf8");
    expect(calls).toContain("exec fixture-replica pg_isready");
    expect(calls).not.toContain("other-db");
    expect(calls).not.toContain("compose");
  });
});
