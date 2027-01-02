import { afterAll, describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { delimiter, join, resolve } from "node:path";

const GUARD = resolve("scripts/agent-bin");
mkdirSync(resolve(".tmp"), { recursive: true });
const fake = mkdtempSync(resolve(".tmp/process-guard-"));

// Stand-ins come first on PATH, so a hole in the guard never ends a real process.
for (const tool of ["pkill", "killall", "kill", "systemctl", "loginctl"]) {
  writeFileSync(join(fake, tool), '#!/bin/sh\necho "ran $*"\n');
  chmodSync(join(fake, tool), 0o755);
}

afterAll(() => {
  rmSync(fake, { recursive: true, force: true });
});

function guarded(command: string): { status: number | null; output: string } {
  const [tool = "", ...args] = command.split(" ");
  const run = spawnSync(join(GUARD, tool), args, {
    encoding: "utf8",
    env: { ...process.env, PATH: [fake, "/usr/bin"].join(delimiter) },
  });
  return { status: run.status, output: `${run.stdout}${run.stderr}` };
}

describe("process guard of coding agents", () => {
  it.each([
    "pkill -P 1",
    "pkill -f vibe",
    "killall node",
    "kill 1",
    "kill -9 -1",
    "kill -TERM 1",
    "kill -s TERM -- -1",
    "systemctl --user exit",
    "systemctl poweroff",
    "loginctl terminate-session 2",
  ])("refuses %s", (command) => {
    const { status, output } = guarded(command);
    expect(output).toContain("Refused");
    expect(output).not.toContain("ran");
    expect(status).toBe(1);
  });

  it.each([
    "kill 99999999",
    "kill -1 99999999",
    "kill -9 99999999",
    "kill -- -99999999",
    "systemctl --user status",
  ])("lets %s run", (command) => {
    const { status, output } = guarded(command);
    expect(output).toContain("ran");
    expect(status).toBe(0);
  });
});
