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
import { join, resolve } from "node:path";

import { afterEach, beforeEach, expect, it } from "bun:test";

import { imagePushEnv } from "./env";
import { inspectPair } from "./remote";
import { ROLLBACK_SCRIPT } from "./rollback";

const checkout = resolve(import.meta.dir, "../../../..");
const servers = {
  SSH_SERVER: "root@s1.example.com",
  SSH_SERVER_PWD: undefined,
  SSH_SERVER2: "root@s2.example.com",
  SSH_SERVER2_PWD: undefined,
};
const path = process.env.PATH;
const env = { ...imagePushEnv };
let dir = "";

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "inspect-pair-"));
  // Stands in for both servers: keeps what a node was sent, then answers.
  const ssh = join(dir, "ssh");
  writeFileSync(
    ssh,
    `#!/bin/sh
cat > "$(mktemp ${dir}/received-XXXXXX)"
printf 'running\\tsha256:${"a".repeat(64)}\\t${"b".repeat(40)}\\trunning\\nrollback\\t-\\ndrained\\tno\\n'
`,
  );
  chmodSync(ssh, 0o755);
  process.env.PATH = `${dir}:${path}`;
  Object.assign(imagePushEnv, servers);
});

afterEach(() => {
  process.env.PATH = path;
  Object.assign(imagePushEnv, env);
  rmSync(dir, { recursive: true, force: true });
});

const received = (): string[] =>
  readdirSync(dir)
    .filter((name) => name.startsWith("received-"))
    .map((name) => readFileSync(join(dir, name), "utf8"));

it("sends both nodes the inspection of the checkout or of an export", async () => {
  const exported = join(dir, "export");
  mkdirSync(join(exported, "scripts"), { recursive: true });
  cpSync(join(checkout, ROLLBACK_SCRIPT), join(exported, ROLLBACK_SCRIPT));
  for (const root of [checkout, exported]) {
    const pair = await inspectPair({ s1: "", s2: "" }, root);
    expect(pair.s1?.running.revision).toBe("b".repeat(40));
    expect(pair.s2?.drained).toBe(false);
  }
  const script = readFileSync(join(checkout, ROLLBACK_SCRIPT), "utf8");
  expect(received()).toEqual([script, script, script, script]);
});

it("contacts no node when the inspection is missing", async () => {
  await expect(
    inspectPair({ s1: "", s2: "" }, join(checkout, "scripts")),
  ).rejects.toThrow("ENOENT");
  expect(received()).toEqual([]);
});
