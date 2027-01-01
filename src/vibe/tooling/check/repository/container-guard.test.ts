import { afterAll, describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";

const GUARD = resolve(
  import.meta.dir,
  "../../../../../scripts/agent-bin/docker",
);
const fake = mkdtempSync(join(tmpdir(), "container-guard-"));
// Stands in for the real program: no test may start a container.
writeFileSync(
  join(fake, "docker"),
  `#!/bin/sh
case "$*" in
  *"image inspect"*boots-itself) echo '{"Entrypoint":null,"Cmd":["/sbin/init"]}';;
  *"image inspect"*) echo '{"Entrypoint":["docker-entrypoint.sh"],"Cmd":["postgres"]}';;
  "compose -f harmful.yml config"*) echo '{"services":{"a":{"image":"postgres","privileged":true}}}';;
  "compose -f boots.yml config"*) echo '{"services":{"a":{"image":"boots-itself"}}}';;
  "compose"*" config"*) echo '{"services":{"a":{"image":"postgres","volumes":[{"type":"bind","source":"/home/me/data"}]}}}';;
  *) echo "ran: $*";;
esac
`,
  { mode: 0o755 },
);
afterAll(() => rmSync(fake, { recursive: true, force: true }));

function docker(command: string): { status: number | null; output: string } {
  const run = spawnSync("python3", [GUARD, ...command.split(" ")], {
    encoding: "utf8",
    env: { ...process.env, PATH: [fake, process.env.PATH].join(delimiter) },
  });
  return { status: run.status, output: run.stdout + run.stderr };
}

describe.skipIf(process.platform === "win32")("container guard", () => {
  it.each([
    "run --privileged debian bash",
    "run -d --rm --privileged=true debian",
    "container create --name x --privileged debian",
    "--context default run --privileged debian",
    "run -it -v /dev:/dev debian bash",
    "run -v /sys/fs/cgroup:/sys/fs/cgroup:rw debian",
    "run --mount type=bind,source=/dev/tty1,target=/dev/tty1 debian",
    "run --device=/dev/tty0 debian",
    "run -v /:/host debian",
    "run --cgroupns host debian",
    "run --cap-add SYS_ADMIN debian",
    "run -d debian /sbin/init",
    "run -d --entrypoint /lib/systemd/systemd debian",
    "run -d debian systemd --unit=multi-user.target",
    "run -d boots-itself",
    "exec --privileged box bash",
    "compose -f harmful.yml up -d",
    "compose -f boots.yml up -d",
  ])("refuses docker %s", (command) => {
    const { status, output } = docker(command);
    expect(output).toContain("Refused a container with");
    expect(status).toBe(1);
  });

  it.each([
    "ps -q",
    "run -d --rm -p 5432:5432 -e A=--privileged -v /home/me/data:/data postgres",
    "run --init --rm -it debian bash -c ls",
    "run --rm node npm init",
    "run --rm debian ls /etc/systemd",
    "run --privileged=false debian",
    "run -v /dev/null:/x -v /dev/shm:/dev/shm debian",
    "run -v data:/data debian",
    "run boots-itself bash",
    "exec -it box bash",
    "compose -f own.yml up -d",
    "compose -f harmful.yml down",
    "buildx create --name builder",
  ])("lets docker %s through unchanged", (command) => {
    expect(docker(command)).toEqual({ status: 0, output: `ran: ${command}\n` });
  });
});
